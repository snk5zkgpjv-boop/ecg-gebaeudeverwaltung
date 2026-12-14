import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {suggestedFee,depositFor,buildUsageDocument,cleaningLocationFor} from '../assets/event-usage-model.js';
import {usagePrintHtml} from '../assets/event-usage-print.js';
import {eventUsage} from '../lib/event-usage.js';
const rooms=[{id:'f',name:'Freizeitraum',floor:'DG'},{id:'u',name:'Speisesaal',floor:'UG'},{id:'e',name:'Gemeindesaal',floor:'EG'},{id:'k',name:'Küche',floor:'UG'},{id:'w',name:'WC',floor:'EG'},{id:'x',name:'Besprechung',floor:'1. OG'}];
const actor={id:'tester',role:'admin',active:true};
const state={users:[actor],rooms,calendarEvents:[{id:'event1',title:'Testveranstaltung',start:'2026-11-08T12:00:00+01:00',end:'2026-11-08T23:00:00+01:00'}],eventDocumentSettings:{contactLines:['Testkontakt'],accountHolder:'Testverein',bankAccount:'Testkonto'}};
const raw={eventId:'event1',eventType:'private',roomIds:['f'],name:'Testperson',fee:50,feeNote:'',caretaker:'Test-Hausmeister',cleaningLocation:'1. OG, Technikraum, im Putzschrank',kitchenUsed:true,toiletsUsed:true};
assert.equal(suggestedFee([rooms[0]]),50);
assert.equal(suggestedFee([rooms[1]]),100);
assert.equal(suggestedFee([rooms[1],rooms[2],rooms[3],rooms[4]]),200);
assert.equal(suggestedFee([rooms[2]]),null);
assert.equal(suggestedFee([rooms[0],rooms[1]]),null);
assert.equal(suggestedFee([rooms[3]]),null);
assert.match(cleaningLocationFor([rooms[0]]),/Technikraum/);
assert.match(cleaningLocationFor([rooms[1]]),/Hauswirtschaftsraum/);
assert.match(cleaningLocationFor([rooms[2]]),/Erste-Hilfe-Raum/);
assert.match(cleaningLocationFor([rooms[1],rooms[2]]),/Hauswirtschaftsraum.*Erste-Hilfe-Raum/);
assert.equal(cleaningLocationFor([rooms[5]]),'');
assert.equal(depositFor('private'),0);assert.equal(depositFor('wedding'),300);
let doc=buildUsageDocument({...raw,deposit:999},state,actor);
assert.equal(doc.deposit,0);assert.equal(doc.fee,50);
assert.ok(doc.sections.some(s=>s.items.some(t=>t.includes('Teller, Tassen, Gläser, Besteck'))));
assert.ok(doc.sections.some(s=>s.title==='Toiletten'));
assert.ok(!doc.sections.some(s=>s.title.includes('Speisesaal')));
doc=buildUsageDocument({...raw,eventType:'wedding',roomIds:['u','e'],fee:200},state,actor);
assert.equal(doc.deposit,300);assert.ok(doc.sections.some(s=>s.items.some(t=>t.includes('Bühne'))));
for(const bad of [{fee:-1},{fee:50.001},{roomIds:['missing']},{roomIds:['f','f']},{eventType:'other'},{name:''},{fee:55},{tasks:[[]]}])assert.throws(()=>buildUsageDocument({...raw,...bad},state,actor));
assert.equal(buildUsageDocument({...raw,fee:55,feeNote:'Sondervereinbarung'},state,actor).fee,55);
assert.throws(()=>buildUsageDocument(raw,{...state,calendarEvents:[{...state.calendarEvents[0],cancelled:true}]},actor));
const attack=buildUsageDocument({...raw,name:'<img src=x onerror=alert(1)>'},state,actor);
let html=usagePrintHtml(attack,'http://localhost/logo.jpeg');
assert.ok(!html.includes('<img src=x'));assert.ok(html.includes('&lt;img'));
assert.ok(!html.includes('Kautionsvereinbarung</h1>'));assert.ok(!html.includes('Grundlage:'));
assert.ok(usagePrintHtml(doc,'/logo.jpeg').includes('Kautionsvereinbarung'));
let db=structuredClone(state),revision=1,collisions=0;
const sql=async(strings,...values)=>{
 if(strings.join('').startsWith('SELECT'))return [{data:structuredClone(db),revision}];
 if(collisions){collisions--;revision++;return [];}
 if(values[1]!==revision)return [];
 db.eventUsageAgreements=JSON.parse(values[0]);revision++;return [{revision}];
};
const has=p=>p.role==='admin'||(p.role==='coordinator'&&p.permissions?.manageCalendar!==false);
const run=async(input,profile=actor,method='PATCH')=>{const res={setHeader(){},status(n){this.code=n;return this},json(x){this.body=x;return this}};await eventUsage({method,query:{eventId:'event1'},body:{eventUsage:input}},res,sql,{state:db,profile},has);return res};
let input={document:raw,expectedVersion:0,mutationId:'operation_000001'};
assert.equal((await run(input,{id:'tech',role:'technician'})).code,403);
assert.equal((await run(input)).code,200);assert.equal(db.eventUsageAgreements.length,1);
assert.equal((await run(input)).body.document.version,1); // lost response retry
assert.equal((await run({...input,document:{...raw,fee:60,feeNote:'x'}})).code,409);
assert.equal((await run({...input,mutationId:'operation_000002'})).code,409);
collisions=1;
assert.equal((await run({...input,expectedVersion:1,mutationId:'operation_000003',document:{...raw,eventType:'wedding'}})).code,200);
assert.equal(db.eventUsageAgreements[0].deposit,300);
assert.equal((await run(null,actor,'GET')).body.document.version,2);
db.users[0].active=false;assert.equal((await run({...input,expectedVersion:2,mutationId:'operation_000004'})).code,403);
db.users[0].active=true;
assert.equal((await run({...input,expectedVersion:2,mutationId:'operation_000005',document:{...raw,eventType:'private'}})).body.document.deposit,0);
// Snapshot fields are not part of general app reads/uploads; stale writes preserve current data.
import {stateWithSql} from '../api/state.js';
import {authSessionFixture} from './fixtures/auth-session.js';
import {PGlite} from '@electric-sql/pglite';
const engine=new PGlite();
delete process.env.ORGANIZATION_API_URL;
try{
 await engine.exec(fs.readFileSync('scripts/schema.sql','utf8'));
 const {cookie,user}=await authSessionFixture(actor.id);
 const adapter=async(parts,...values)=>{
  const query=parts.reduce((s,p,i)=>s+'$'+i+p);
  if(query.includes('ecg_app_sessions'))return [user];
  return (await engine.query(query,values)).rows;
 };
 await adapter`INSERT INTO app_state(id,data) VALUES ('main',${JSON.stringify(db)}::jsonb)`;
 const response={setHeader(){},status(n){this.code=n;return this},json(b){this.body=b;return this}};
 const request={method:'GET',query:{},headers:{cookie}};
 await stateWithSql(request,response,adapter);
 assert.equal(response.code,200);
 assert.equal(response.body.eventUsageAgreements,undefined);
 await stateWithSql({...request,method:'PUT',body:{protocol:1,changes:{eventUsageAgreements:{after:[]}}}},response,adapter);
 assert.equal(response.code,200);
 const [row]=await adapter`SELECT data FROM app_state`;
 assert.deepEqual(row.data.eventUsageAgreements,db.eventUsageAgreements);
}finally{await engine.close()}
const index=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
for(const m of index.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){if(!m[1].includes('src=')&&!m[1].includes('type="module"'))new vm.Script(m[2]);}
console.log('PASS: room tariffs, wedding-only deposit, validation, room-specific tasks, escaping, rights, idempotency, conflicts, stale writes and inline syntax');
