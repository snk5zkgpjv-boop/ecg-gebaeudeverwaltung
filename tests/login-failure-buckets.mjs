import {readFileSync as readCanonicalSchema} from 'node:fs';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { hashPassword, tokenHash, verifyPassword } from '../lib/auth.js';
import { loginWithSql } from '../api/auth/login.js';
import { resetPasswordWithSql } from '../api/auth/reset-password.js';
import {
  clientIpFromRequest,
  pruneExpiredAuthAttempts,
} from '../lib/auth-rate-limit.js';

const db=new PGlite();
const observedSql=[];
const sql=async(strings,...values)=>{
 let query=strings[0];
 for(let i=0;i<values.length;i++)query+='$'+(i+1)+strings[i+1];
 observedSql.push(query);
 return (await db.query(query,values)).rows;
};
const response=()=>({code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(c){this.code=c;return this},json(data){this.body=data;return this}});
const email='fixture@example.test';
const original='synthetic-correct-password';
const replacement='synthetic-new-password';
const req=(ip,password,account=email)=>({method:'POST',headers:{'x-forwarded-for':ip+', 198.51.100.44'},body:{email:account,password}});
let checks=0;
function countedVerify(...args){checks++;return verifyPassword(...args)}
async function signIn(ip,password,account=email){const res=response();await loginWithSql(req(ip,password,account),res,sql,countedVerify);return res;}
try{
 await db.exec(readCanonicalSchema(new URL('../scripts/schema.sql',import.meta.url),'utf8'));
 
 const hash=hashPassword(original);
 const users=await sql`INSERT INTO ecg_app_users(app_user_id,email,name,password_hash,must_change_password,active) VALUES ('fixture-admin',${email},'Synthetic',${hash},false,true) RETURNING id`;
 const userId=users[0].id;
 await sql`INSERT INTO app_state(id,data) VALUES('main',${JSON.stringify({users:[{id:'fixture-admin',name:'Synthetic',role:'admin',active:true}]})}::jsonb)`;
 assert.equal(clientIpFromRequest({headers:{'x-forwarded-for':' 203.0.113.1 , 203.0.113.2','x-real-ip':'198.51.100.1'}}),'203.0.113.1');
 assert.equal(clientIpFromRequest({headers:{'x-real-ip':'198.51.100.1'}}),'198.51.100.1');
 assert.equal(clientIpFromRequest({headers:{}}),'unknown');

 observedSql.length=0;
 for(let i=0;i<5;i++)assert.equal((await signIn('203.0.113.10','wrong-password')).code,401);
 assert.equal(observedSql.filter(query=>/^\s*(?:CREATE|ALTER|DROP)\b/i.test(query)).length,0,
   'real login handler must not execute schema DDL');
 const blocked=await signIn('203.0.113.10',original);
 assert.equal(checks,5);
 assert.equal(blocked.code,429,'sixth failure from same IP is throttled');
 assert.ok(+blocked.headers['Retry-After']>0 && +blocked.headers['Retry-After']<=900);
 const otherIp=await signIn('203.0.113.11',original);
 assert.equal(otherIp.code,200,'correct password from another IP still works');
 assert.ok(otherIp.headers['Set-Cookie'],'valid login must issue a session');
 assert.deepEqual(await sql`SELECT id FROM ecg_auth_rate_limits`,[]);
 checks=0;
 const burst=await Promise.all(Array.from({length:20},()=>signIn('203.0.113.10','wrong-password')));
 assert.equal(checks,5);
 assert.equal(burst.filter(r=>r.code===429).length,15);
 await sql`UPDATE ecg_auth_rate_limits SET window_start=now()-interval '10 minutes'`;
 const starts=()=>sql`SELECT id,window_start::text FROM ecg_auth_rate_limits ORDER BY id`;
 const before=await starts();
 const retry=await signIn('203.0.113.10',original);
 assert.equal(retry.code,429);
 assert.ok(+retry.headers['Retry-After']>290 && +retry.headers['Retry-After']<=300);
 assert.deepEqual(await starts(),before);
 await sql`UPDATE ecg_auth_rate_limits SET window_start=now()-interval '16 minutes'`;
 assert.equal((await signIn('203.0.113.10',original)).code,200);
 checks=0;
 for(let i=0;i<30;i++){
  const result=await signIn('198.51.100.'+(i+1),'invalid-password');
  assert.equal(result.code,401,'failure '+(i+1)+' from distinct IP is within global allowance');
 }
 assert.equal((await signIn('198.51.100.41',original)).code,429);
 assert.equal(checks,30);
 const resetToken='only-synthetic-reset-token';
 await sql`INSERT INTO ecg_password_resets(user_id,token_hash,expires_at) VALUES(${userId},${tokenHash(resetToken)},now()+interval '1 hour')`;
 let r=response();
 await resetPasswordWithSql({method:'POST',body:{token:resetToken,newPassword:replacement}},r,sql);
 assert.equal(r.code,200,'real password reset handler succeeds');
 assert.deepEqual(await sql`SELECT id FROM ecg_auth_rate_limits`,[]);
 assert.equal((await signIn('192.0.2.50',replacement)).code,200,
   'new credential works immediately after reset');
 assert.equal((await signIn('192.0.2.50',original)).code,401,'old credential no longer works');

 // Unknown addresses always trigger the same scrypt verification, and
 // respond without disclosing whether an account exists.
 await sql`UPDATE ecg_app_users SET active=false`;
 checks=0;
 const inactive=await signIn('203.0.113.55',replacement);
 const nonexistent=await signIn('203.0.113.55','wrong-password','absent@example.test');
 assert.equal(checks,2);
 assert.equal(inactive.code,401);
 assert.deepEqual(inactive.body,nonexistent.body);
 assert.deepEqual(inactive.headers,nonexistent.headers);
 assert.equal(nonexistent.code,401);
 assert.equal(nonexistent.body.error,'E-Mail-Adresse oder Kennwort ist falsch.');

 await sql`INSERT INTO ecg_auth_rate_limits(id,attempts,window_start) VALUES('synthetic-expired-record',2,now()-interval '25 hours')`;
 await pruneExpiredAuthAttempts(sql);
 const old=await sql`SELECT id FROM ecg_auth_rate_limits WHERE id='synthetic-expired-record'`;
 assert.equal(old.length,0,'records older than 24 hours are removed');

 console.log('PASS: real login and reset handlers on isolated PostgreSQL engine, per-IP and global bounds, fixed windows, parallel reservations, password reset clearance, dummy verification and 24h pruning.');
}finally{await db.close();}
