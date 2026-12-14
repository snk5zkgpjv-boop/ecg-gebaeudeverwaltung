import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {createSession,hashPassword} from '../lib/auth.js';
import {bookRoom} from '../api/calendar-event.js';

Object.assign(process.env,{GOOGLE_CALENDAR_ID:'synthetic',GOOGLE_SERVICE_ACCOUNT_JSON:'fixture',GOOGLE_CALENDAR_WRITE_ENABLED:'true'});
const db=new PGlite(), queries=[], writes=[];
async function sql(parts,...values){
 const statement=parts.reduce((s,p,i)=>s+'$'+i+p);
 queries.push(statement);
 return (await db.query(statement,values)).rows;
}
try{
 await db.exec(readFileSync('scripts/schema.sql','utf8'));
 const profile={id:'fixture',name:'Synthetic',role:'admin',active:true};
 const state={users:[profile],rooms:[{id:'a',name:'Alpha',calendarAliases:['A']},{id:'b',name:'Beta'}]};
 await sql`INSERT INTO app_state(id,data) VALUES ('main',${JSON.stringify(state)}::jsonb)`;
 const hash=hashPassword('synthetic-only');
 const [user]=await sql`INSERT INTO ecg_app_users(app_user_id,email,name,password_hash,must_change_password,active)
 VALUES ('fixture','test@example.test','Synthetic',${hash},false,true) RETURNING id`;
 let cookie, calls=0;
 await createSession({setHeader(k,v){cookie=v.split(';')[0]}},sql,user.id,hash);
 const start='2026-11-20T16:00:00Z',end='2026-11-20T17:00:00Z';
 async function book(roomId,gate,items=[],fail=false){
  const res={status(code){this.code=code;return this},json(body){this.body=body;return this}};
  const req={method:'POST',headers:{cookie},body:{roomId,title:'Test',start,end,ecgCreatedByName:'Spoofed',ecgCreatedById:'spoof'}};
  return bookRoom(req,res,sql,async()=>'fixture',async(url,options)=>{
   calls++;
   assert.ok(options.signal instanceof AbortSignal);
   if(options.method==='POST'){
    writes.push(JSON.parse(options.body));
    return {ok:true,json:async()=>({id:'synthetic'})};
   }
   if(gate){gate.enter.resolve();await gate.exit.promise}
   if(fail)throw Error('synthetic failure');
   return {ok:true,json:async()=>({items})};
  });
 }
 const pause=()=>({enter:Promise.withResolvers(),exit:Promise.withResolvers()});
 const locks=()=>sql`SELECT locked_until::text AS lease FROM ecg_room_booking_locks`;
 const expire=()=>sql`UPDATE ecg_room_booking_locks SET locked_until=now()-interval '1 second'`;
 queries.length=0;
 const gate=pause(), first=book('a',gate);
 await gate.enter.promise;
 const busy=await book('a');
 assert.equal(busy.code,409);
 assert.equal(busy.body.error,'Der Raum wird gerade gebucht. Bitte in einigen Sekunden erneut versuchen.');
 assert.equal((await book('b')).code,201);
 gate.exit.resolve();
 assert.equal((await first).code,201);
 assert.deepEqual(writes.map(x=>x.location),['Beta','Alpha']);
 const meta=writes[1].extendedProperties.private;
 assert.equal(meta.ecgCreatedById,profile.id);
 assert.equal(meta.ecgCreatedByName,profile.name);
 assert.equal(meta.ecgRoomId,'a');
 assert.ok(Number.isFinite(Date.parse(meta.ecgCreatedAt)));
 assert.deepEqual(await locks(),[]);
 const old=pause(), oldResult=book('a',old);
 await old.enter.promise;
 await expire();
 const fresh=pause(), freshResult=book('a',fresh);
 await fresh.enter.promise;
 const held=await locks();
 assert.equal(held.length,1);
 old.exit.resolve();
 assert.equal((await oldResult).code,409);
 assert.deepEqual(await locks(),held);
 fresh.exit.resolve();
 assert.equal((await freshResult).code,201);
 assert.equal((await book('a',null,[],true)).code,502);
 assert.deepEqual(await locks(),[]);
 assert.equal((await book('a',null,[{location:'A',start:{dateTime:start},end:{dateTime:end}}])).code,409);
 assert.deepEqual(await locks(),[]);
 assert.equal(writes.length,3);
 const prior=calls;
 process.env.GOOGLE_CALENDAR_WRITE_ENABLED='false';
 assert.equal((await book('a')).code,503);
 process.env.GOOGLE_CALENDAR_WRITE_ENABLED='true';
 profile.role='cleaner';
 await sql`UPDATE app_state SET data=${JSON.stringify(state)}::jsonb`;
 assert.equal((await book('a')).code,403);
 assert.equal(calls,prior);
 const reads=queries.filter(q=>/FROM app_state/i.test(q));
 assert.ok(reads.length>0);
 assert.ok(reads.every(q=>/SELECT data->'(users|rooms)' AS (users|rooms) FROM app_state/i.test(q)),reads.join('\n'));
 console.log('PASS: room leases, parallel bookings, ownership, upstream errors, conflict, creator, permissions, projected reads');
}finally{await db.close()}
