import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {createSession,hashPassword} from '../lib/auth.js';
import {bookingOAuth,oauthAdapter,oauthStatus} from '../lib/booking-oauth.js';

const db=new PGlite(),sql=async(strings,...values)=>{let query=strings[0];values.forEach((v,i)=>query+='$'+(i+1)+strings[i+1]);return(await db.query(query,values)).rows;};
const response=()=>({code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(c){this.code=c;return this},end(){},json(b){this.body=b;return this}});
try{
 await db.exec(readFileSync('scripts/schema.sql','utf8'));
 await sql`INSERT INTO app_state(id,data) VALUES('main',${JSON.stringify({users:[{id:'one',role:'cleaner',active:true},{id:'two',role:'admin',active:true}],rooms:[{id:'keep',name:'Saal'}]})}::jsonb)`;
 const cookies={};for(const id of ['one','two']){const hash=hashPassword('synthetic-password');const [user]=await sql`INSERT INTO ecg_app_users(app_user_id,email,name,password_hash,must_change_password) VALUES(${id},${id+'@example.test'},${id},${hash},false) RETURNING id`;const res=response();await createSession(res,sql,user.id,hash);cookies[id]=res.headers['Set-Cookie'].split(';')[0];}
 const env={VERCEL_ENV:'production',BOOKING_GOOGLE_KEY:'a'.repeat(64),BOOKING_GOOGLE_CLIENT_ID:'client',BOOKING_GOOGLE_CLIENT_SECRET:'fixture',BOOKING_GOOGLE_CALENDAR_ID:'room@example.test'};
 const origin='https://ecg-gebaeudeverwaltung-jn5h.vercel.app';
 let role='reader',calls=0;
 const request=async(url,options)=>{
  calls++;
  if(url.includes('oauth2.googleapis.com')){
   if(options.body.has('refresh_token'))assert.equal(options.body.get('refresh_token'),'synthetic-refresh');
   return Response.json({scope:'https://www.googleapis.com/auth/calendar.events',refresh_token:'synthetic-refresh',access_token:'temporary'});
  }
  assert.ok(url.includes('room%40example.test'));
  assert.equal(options.headers.Authorization,'Bearer temporary');
  if(url.includes('fields=accessRole'))return Response.json({accessRole:role});
  if(url.includes('?timeMin'))return Response.json({items:[]});
  if(options.method==='POST')return Response.json({...JSON.parse(options.body),status:'confirmed'});
  return new Response(null,{status:404});
 };
 const run=async(id,oauth,extra='',state='',site=origin)=>{
  const res=response();
  await bookingOAuth({query:{oauth,state,code:'synthetic'},method:oauth==='callback'?'GET':'POST',
   headers:{origin:site,'x-ecg-user-id':id,cookie:cookies[id]+extra}},res,sql,env,request);return res;
 };
 assert.equal((await run('one','start')).code,403);
 assert.equal((await run('two','start','','','https://example.test')).code,403);
 const flow=async(valid=true)=>{
  const start=await run('two','start'),u=new URL(start.body.url);
  assert.equal(u.searchParams.get('access_type'),'offline');
  assert.equal(u.searchParams.get('code_challenge_method'),'S256');
  assert.equal(u.searchParams.get('redirect_uri'),origin+'/api/calendar-event?oauth=callback');
  return (await run('two','callback','; '+start.headers['Set-Cookie'].split(';')[0],valid?u.searchParams.get('state'):'wrong')).headers.Location;
 };
 assert.match(await flow(false),/expired/);assert.equal(calls,0);
 assert.match(await flow(),/permission/);assert.equal((await oauthStatus(sql,env)).connected,false);
 role='writer';assert.match(await flow(),/connected/);
 assert.equal((await oauthStatus(sql,env)).connected,true);
 assert.equal(await oauthAdapter(sql,env),null);
 env.BOOKING_GOOGLE_ENABLED='true';
 assert.equal(await oauthAdapter(sql,{...env,VERCEL_ENV:'preview'}),null);
 const [row]=await sql`SELECT encrypted_token FROM ecg_booking_oauth`;
 assert.ok(!row.encrypted_token.includes('synthetic-refresh'));
 const adapter=await oauthAdapter(sql,env,request);
 assert.equal(await adapter.sync({id:'abc',starts:'2099-01-01T10:00:00Z',ends:'2099-01-01T11:00:00Z',room_id:'keep'},[{id:'keep',name:'Saal'}]),'ec6abc');
 await run('two','disconnect');assert.equal(await oauthAdapter(sql,env),null);
 console.log('PASS OAuth flow, scope, role, encryption, refresh, calendar target, disconnect');
}finally{await db.close()}
