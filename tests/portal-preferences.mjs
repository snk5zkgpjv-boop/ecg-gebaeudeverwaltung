import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {createSession,hashPassword} from '../lib/auth.js';
import {portalPreferences,validatePortalPreferences} from '../lib/portal-preferences.js';
const db=new PGlite(),sql=async(strings,...values)=>{let query=strings[0];values.forEach((v,i)=>query+='$'+(i+1)+strings[i+1]);return(await db.query(query,values)).rows;};
const response=()=>({code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(c){this.code=c;return this},json(b){this.body=b;return this}});
try{
 await db.exec(readFileSync('scripts/schema.sql','utf8'));
 await sql`INSERT INTO app_state(id,data) VALUES('main',${JSON.stringify({users:[{id:'one',role:'member',active:true},{id:'two',role:'admin',active:true}],rooms:[{id:'keep'}]})}::jsonb)`;
 const cookies={};for(const id of ['one','two']){const hash=hashPassword('synthetic-password');const [user]=await sql`INSERT INTO ecg_app_users(app_user_id,email,name,password_hash,must_change_password) VALUES(${id},${id+'@example.test'},${id},${hash},false) RETURNING id`;const res=response();await createSession(res,sql,user.id,hash);cookies[id]=res.headers['Set-Cookie'].split(';')[0];}
 const run=async(id,body,header=id)=>{const res=response();await portalPreferences({method:body?'PATCH':'GET',headers:{cookie:cookies[id]||'','x-ecg-user-id':header},body},res,sql);return res;};
 assert.equal((await run('unknown')).code,401);assert.equal((await run('one',null,'two')).code,409);
 assert.deepEqual((await run('one')).body.preferences,{order:[],favorites:[],version:0});
 const first={order:['kitchen','building'],favorites:['kitchen'],version:0};assert.equal((await run('one',first)).code,200);
 assert.deepEqual((await run('two')).body.preferences.favorites,[]);
 assert.equal((await run('one',first)).code,409);
 assert.equal((await run('two',{order:['finance'],favorites:['finance'],version:0})).code,200);
 assert.deepEqual((await run('one')).body.preferences.favorites,['kitchen']);
 for(const body of [{...first,order:['unknown']},{...first,favorites:['building','building']},{...first,version:-1},{...first,userId:'two'}])assert.throws(()=>validatePortalPreferences(body));
 assert.deepEqual((await sql`SELECT data->'rooms' AS rooms FROM app_state WHERE id='main'`)[0].rooms,[{id:'keep'}]);
 await sql`UPDATE ecg_app_users SET must_change_password=true WHERE app_user_id='one'`;assert.equal((await run('one')).code,403);
 console.log('PASS personal layout: real sessions, owner isolation, member access, stale revisions, validation and unchanged domain data');
}finally{await db.close();}
