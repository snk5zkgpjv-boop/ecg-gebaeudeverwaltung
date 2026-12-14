import assert from 'node:assert/strict';
import {stateWithSql} from '../api/state.js';
import {authSessionFixture} from './fixtures/auth-session.js';

const {user,cookie}=await authSessionFixture('fixture');
async function load(role,issuePhoto='issue_fixture',session=cookie){
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},
  json(b){this.body=b;return this},send(b){this.body=b;return this}};
 const sql=async(parts,...values)=>{
  if(parts[0].includes('ecg_app_sessions'))return [user];
  if(parts[0].includes("data->'users'"))return [{users:[{id:'fixture',role,active:true}]}];
  assert.equal(role,'admin');
  assert.equal(values[0],'issue_fixture');
  return [{photo:'data:image/jpeg;base64,YWJj'}];
 };
 await stateWithSql({method:'GET',headers:{cookie:session},query:{issuePhoto}},res,sql);
 return res;
}
const r=await load('admin');
assert.equal(r.code,200);
assert.equal(r.headers['Content-Type'],'image/jpeg');
assert.equal(r.headers['Cache-Control'],'private, no-store');
assert.equal(r.body.toString(),'abc');
assert.equal((await load('admin','issue_fixture','')).code,401);
assert.equal((await load('financeDeacon')).code,403);
assert.equal((await load('admin','../bad')).code,400);
console.log('PASS: authenticated photo access, MIME, caching, credentials, permissions and invalid ID');
