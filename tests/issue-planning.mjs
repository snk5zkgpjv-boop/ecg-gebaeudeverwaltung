import assert from 'node:assert/strict';
import {issuesView,saveIssuePlan} from '../assets/issues.js';
import {stateWithSql} from '../api/state.js';
import {authSessionFixture} from './fixtures/auth-session.js';

const issue={id:'issue_test',text:'Test',status:'open'};
const data={users:[{id:'one',role:'admin'},{id:'two',role:'admin'}],issues:[issue],
 issuePlanning:{one:{issue_test:{estimatedMinutes:30}},two:{issue_test:{note:'private'}}}};
const {cookie,user}=await authSessionFixture('one');
const res={setHeader(){},status(code){this.code=code;return this},json(b){this.body=b}};
await stateWithSql({method:'GET',headers:{cookie},query:{}},res,async parts=>
 parts[0].includes('ecg_app_sessions')?[user]:[{data}]);
assert.equal(res.code,200);
assert.deepEqual(res.body.myIssuePlanning,data.issuePlanning.one);
assert.equal(res.body.issuePlanning,undefined);
let rendered;
Object.assign(globalThis,{state:{...res.body,rooms:[],outdoorAreas:[],inventory:[]},
 esc:String,can:()=>true,localStorage:{setItem(){}},closeModal(){},modal(html){rendered=html},
 authHeaders:async()=>({}),$:()=>({value:'15',checked:false}),
 fetch:async(_,options)=>({ok:true,json:async()=>({plan:JSON.parse(options.body).issuePlan})})});
assert.match(issuesView(),/30 Min\./);
await saveIssuePlan(issue.id);
assert.equal(state.myIssuePlanning.issue_test.estimatedMinutes,15);
assert.match(rendered,/15 Min\./);
