import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {crc32,deflateSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {stateWithSql} from '../api/state.js';
import {hashPassword,createSession} from '../lib/auth.js';
import {writeKitchenPhoto} from '../lib/kitchen-media.js';

const db=new PGlite(), queries=[];
delete process.env.ORGANIZATION_API_URL;
async function sql(parts,...values){
 const statement=parts.reduce((s,p,i)=>s+'$'+i+p);
 queries.push(statement);
 return (await db.query(statement,values)).rows;
}
function png(){
 const int=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
 function chunk(type,bytes){
  const payload=Buffer.concat([Buffer.from(type),bytes]);
  return Buffer.concat([int(bytes.length),payload,int(crc32(payload))]);
 }
 const pixels=randomBytes(2049*768);
 for(let i=0;i<pixels.length;i+=2049)pixels[i]=0;
 const header=Buffer.concat([int(2048),int(768),Buffer.from([8,0,0,0,0])]);
 return 'data:image/png;base64,'+Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',header),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]).toString('base64');
}
const run=name=>db.exec(readFileSync('scripts/'+name+'.sql','utf8'));
const out=()=>run('move-photos-out'), back=()=>run('move-photos-back');
const current=async()=> (await sql`SELECT data,revision,pg_column_size(data) AS bytes FROM app_state`)[0];
const count=async()=> (await sql`SELECT count(*)::int AS n FROM ecg_issue_media`)[0].n;
const cookies={};
async function call(method,body,query={},role='admin',adapter=sql){
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},
  json(b){this.body=b;return this},send(b){this.body=b;return this},end(){return this}};
 await stateWithSql({method,headers:{cookie:cookies[role]},body,query},res,adapter);
 return res;
}
const users=['admin','member','coordinator'].map(role=>({id:role,role,active:true}));
const kitchen=randomBytes(160000).toString('base64');
const initial={users,rooms:[],issues:[0,1,2].map(n=>({id:'issue_'+n,photo:png(),text:'test'})),
 deletedIssues:{old:{issue:{id:'old',photo:'data:image/png;base64,YQ=='}}},kitchenPhotos:{sample:kitchen}};
async function readPhotos(){
 queries.length=0;
 for(const role of ['admin','coordinator','member']){
  for(const [query,data] of [[{issuePhoto:'issue_0'},initial.issues[0].photo.split(',')[1]],[{kitchenPhoto:'sample'},kitchen]]){
   const res=await call('GET',null,query,role);
   assert.equal(res.code,role==='member'?403:200);
   if(res.code===200)assert.ok(res.body.equals(Buffer.from(data,'base64')));
   assert.equal(res.headers['Cache-Control'],'private, no-store');
  }
 }
 assert.ok(!queries.some(q=>/SELECT\s+data\s+FROM/i.test(q)));
}
try{
 await run('schema');
 const hash=hashPassword('fixture-only');
 for(const {role} of users){
  const [user]=await sql`INSERT INTO ecg_app_users(app_user_id,email,name,password_hash,must_change_password)
    VALUES(${role},${role+'@example.test'},'Synthetic',${hash},false) RETURNING id`;
  await createSession({setHeader(k,v){cookies[role]=v.split(';')[0]}},sql,user.id,hash);
 }
 await sql`INSERT INTO app_state(id,data) VALUES ('main',${JSON.stringify(initial)}::jsonb)`;
 const before=await current();
 assert.ok(before.bytes>4*1024*1024);
 await readPhotos();
 await sql`INSERT INTO ecg_kitchen_media(photo_key,jpeg_base64) VALUES('sample','YQ==')`;
 for(const migrate of [out,back]){
  await assert.rejects(migrate,/conflicting kitchen/);
  await db.exec('ROLLBACK');
  assert.equal(await count(),0);
  assert.deepEqual(await current(),before);
 }
 await sql`UPDATE ecg_kitchen_media SET jpeg_base64=${kitchen}`;
 await out();
 const after=await current();
 console.log('photo-dominated bytes',before.bytes,after.bytes);
 assert.ok(after.bytes<=before.bytes/10);
 assert.ok(!JSON.stringify(after.data).includes('data:image'));
 await readPhotos();
 assert.ok(!queries.some(q=>q.includes('kitchenPhotos')||q.includes('jsonb_array_elements')));
 await out();
 assert.deepEqual(await current(),after);
 await back();
 assert.deepEqual((await current()).data,initial);
 await back();
 assert.deepEqual((await current()).data,initial);
 const small={users,issues:[{id:'issue_a',text:'a',photo:'data:image/png;base64,YQ=='}],rooms:[],
  other:randomBytes(80000).toString('base64'),kitchenPhotos:{}};
 await sql`UPDATE app_state SET data=${JSON.stringify(small)}::jsonb`;
 const size=(await current()).bytes;
 await out();
 console.log('metadata-dominated bytes',size,(await current()).bytes);
 const photo='data:image/png;base64,Yg==';
 const create={createIssue:{id:'issue_b',text:'b',photo}};
 for(let i=0;i<2;i++)assert.equal((await call('PATCH',create)).code,200);
 assert.equal(await count(),2);
 const issues=(await call('GET')).body.issues;
 const put={protocol:1,changes:{issues:{before:issues,after:issues.map(i=>i.id==='issue_a'?{...i,photo}:i)}}};
 const race=async(parts,...values)=>{
  if(parts[0].includes('WITH saved'))await sql`UPDATE app_state SET data=data||'{"flag":true}'::jsonb,revision=revision+1`;
  return sql(parts,...values);
 };
 assert.equal((await call('PUT',put,{},'admin',race)).code,409);
 assert.equal((await call('GET',null,{issuePhoto:'issue_a'})).body.toString(),'a');
 assert.equal((await call('PUT',put)).code,200);
 assert.equal((await call('GET',null,{issuePhoto:'issue_a'})).body.toString(),'b');
 assert.equal((await call('PUT',initial)).code,428);
 assert.equal((await call('PATCH',{deleteIssueId:'issue_b'})).code,200);
 assert.equal(await count(),1);
 assert.equal((await call('GET',null,{issuePhoto:'issue_b'})).code,404);
 let rev=(await current()).revision;
 const next=await writeKitchenPhoto(sql,'one','YQ==',rev);
 assert.ok(next);
 assert.equal(await writeKitchenPhoto(sql,'one',null,rev),undefined);
 rev=await writeKitchenPhoto(sql,'one','Yg==',next);
 assert.equal((await call('GET',null,{kitchenPhoto:'one'})).body.toString(),'b');
 rev=await writeKitchenPhoto(sql,'one',null,rev);
 assert.equal((await call('GET',null,{kitchenPhoto:'one'})).code,404);
 await writeKitchenPhoto(sql,'two','Yw==',rev);
 const media=()=>sql`SELECT * FROM ecg_issue_media`;
 const snapshot=await media();
 assert.equal((await call('PATCH',{shareTimes:true})).code,200);
 assert.deepEqual(await media(),snapshot);
 assert.ok(!JSON.stringify((await current()).data).includes('data:image'));
 await back();
 const restored=(await current()).data;
 assert.equal(restored.flag,true);
 assert.equal(restored.timeSharing.admin,true);
 assert.deepEqual(restored.kitchenPhotos,{two:'Yw=='});
 assert.deepEqual(restored.issues,[{id:'issue_a',text:'a',photo}]);
 assert.equal(await count(),0);
 console.log('PASS: media migration, rollback, access, concurrent changes and lifecycle');
}finally{await db.close()}
