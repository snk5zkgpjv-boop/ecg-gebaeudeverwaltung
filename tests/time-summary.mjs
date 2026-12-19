import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const c=vm.createContext({state:{currentUserId:'me',timeEntries:[]}});
vm.runInContext(fs.readFileSync('assets/time-summary.js','utf8'),c);
const entry=(start,end,userId='me')=>({start,end,userId});
const now=Date.parse('2026-09-21T20:00:00+02:00');
const data=[entry('2026-09-21T08:10:00+02:00','2026-09-21T10:25:00+02:00'),entry('2026-09-20T06:00:00+02:00','2026-09-20T06:25:00+02:00'),entry('2026-09-19T18:10:00+02:00','2026-09-19T19:20:00+02:00'),entry('2026-09-18T14:15:00+02:00','2026-09-18T14:55:00+02:00'),entry('2026-09-21T08:00:00+02:00','2026-09-21T18:00:00+02:00','other')];
const before=JSON.stringify(data),weeks=c.personalTimeWeeks(data,'me',now);
assert.equal(weeks[0].label,'KW 39 / 2026');assert.equal(weeks[0].ms/60000,135);
assert.equal(weeks[1].label,'KW 38 / 2026');assert.equal(weeks[1].ms/60000,135);
assert.equal(c.timeSummaryDuration(weeks[0].ms),'2 Std. 15 Min.');
assert.equal(JSON.stringify(data),before);
const cross=c.personalTimeWeeks([entry('2026-09-20T23:30:00+02:00','2026-09-21T00:30:00+02:00')],'me',now);
assert.equal(cross[0].ms/60000,30);assert.equal(cross[1].ms/60000,30);
assert.equal(c.personalTimeWeeks([],'me',Date.parse('2021-01-01T12:00Z'))[0].label,'KW 53 / 2020');
assert.equal(c.personalTimeWeeks([],'me',now).length,2);
assert.equal(c.personalTimeWeeks([entry('bad','bad'),entry('2026-09-21T12:00Z',null),entry('2026-09-21T12:00Z','2026-09-21T10:00Z'),entry('2026-09-22T12:00Z','2026-09-22T13:00Z')],'me',now)[0].ms,0);
for(const [start,end,hours] of [['2026-03-29T01:30:00+01:00','2026-03-29T03:30:00+02:00',1],['2026-10-25T01:30:00+02:00','2026-10-25T03:30:00+01:00',3]]){
 const xs=c.personalTimeWeeks([entry(start,end)],'me',Date.parse('2026-12-01T12:00Z'));assert.equal(xs.reduce((s,x)=>s+x.ms,0)/3600000,hours);
}
const recent=c.recentPersonalTimeEntries(data,'me');assert.equal(recent.length,3);assert.equal(recent[0].start,data[0].start);assert.ok(recent.every(e=>e.userId==='me'));
c.state.timeEntries=data;const html=c.personalTimeSummaryHtml();assert.ok(html.includes('Meine Stunden je Kalenderwoche'));assert.ok(html.includes('Gesamt erfasst'));
const index=fs.readFileSync('index.html','utf8');assert.ok(index.includes('${personalTimeSummaryHtml()}'));assert.ok(index.includes('recentPersonalTimeEntries(state.timeEntries,state.currentUserId)'));
console.log('Wochen-, Jahreswechsel-, DST-, Datenschutz-, Dreierlimit- und HTML-Einbindungstests bestanden.');
// Drill-down and export must agree with totals and never include another user.
c.esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
c.timeEntryLabel=e=>e.workLabel||'Allgemein';c.currentUser=()=>({name:'Testperson'});
c.state.timeEntries=[...data, {...entry('2026-09-20T23:30:00+02:00','2026-09-21T00:30:00+02:00'),workLabel:'<script>Angriff</script>',note:'Notiz & Prüfung'}];
const totals=c.personalTimeWeeks(c.state.timeEntries,'me',now);
for(const w of totals){const rows=c.personalTimeWeekEntries(c.state.timeEntries,'me',w.monday,now);assert.equal(rows.reduce((s,r)=>s+r.ms,0),w.ms);assert.ok(rows.every(r=>r.entry.userId==='me'));}
const rows=c.personalTimeWeekEntries(c.state.timeEntries,'me',totals[0].monday,now);
assert.equal(rows[0].ms,30*60000);assert.equal(rows[0].partial,true);
assert.equal(c.personalTimeWeekEntries([entry('bad','bad'),entry('2026-09-21T12:00Z',null),entry('2026-09-22T12:00Z','2026-09-22T13:00Z')],'me',totals[0].monday,now).length,0);
const one=c.personalTimeExportHtml(totals[0].monday,now),all=c.personalTimeExportHtml(null,now);
assert.ok(one.includes('KW 39 / 2026'));assert.ok(!one.includes('KW 38 / 2026'));assert.ok(all.includes('KW 38 / 2026'));
assert.ok(one.includes('&lt;script&gt;'));assert.ok(!one.includes('<script>Angriff'));assert.ok(one.includes('Notiz &amp; Prüfung'));
assert.ok(one.includes('2 Std. 45 Min.'));assert.ok(one.includes('Wochenanteil'));assert.ok(all.includes('5 Std. 30 Min.'));
assert.ok(c.timeWeekEntryTable([]).includes('Keine abgeschlossenen'));
let opened='';c.modal=h=>{opened=h};c.openPersonalTimeWeek(totals[0].monday);assert.ok(opened.includes('Woche als PDF'));assert.ok(opened.includes('Zurück zur Übersicht'));
let printed='';c.window={ecgOpenDocumentWindow:()=>({document:{open(){},write(h){printed=h},close(){}},focus(){}})};
c.exportPersonalTimeWeeks(totals[0].monday);assert.ok(printed.includes('Arbeitszeitnachweis'));
c.state.currentRole='technician';printed='';opened='';c.exportPersonalTimeWeeks();c.openPersonalTimeWeek(totals[0].monday);assert.equal(printed,'');assert.equal(opened,'');
console.log('Wochen-Detailansicht, Exportfilter, Summengleichheit, HTML-Escaping und Technik-Sperre bestanden.');
const ledger=[
 entry('2026-09-14T06:00Z','2026-09-14T14:00Z'),
 entry('2026-09-15T06:00Z','2026-09-15T11:00Z'),
 {...entry('2026-09-16T08:00Z','2026-09-16T12:00Z'),volunteer:true},
 entry('2026-09-17T06:00Z','2026-09-17T14:00Z','other'),
 entry('2026-09-07T06:00Z','2026-09-07T13:00Z'),
 entry('2026-09-21T06:00Z','2026-09-21T17:00Z'),
 entry('2026-09-21T17:00Z',null),
 entry('2025-12-01T04:00Z','2025-12-01T17:00Z')
];
const snapshot=JSON.stringify(ledger);
const o=c.personalOvertime(ledger,'me',now);
assert.equal(o.extra,3*3600000);
assert.equal(o.worked,11*3600000);
assert.equal(o.closed.length,1);
assert.equal(c.personalOvertime(ledger,'other',now).extra,0);
assert.equal(c.personalOvertime([], 'me',now).extra,0);
assert.equal(JSON.stringify(ledger),snapshot);
console.log('PASS overtime, isolated users, voluntary service, incomplete weeks and timers');
const monthCheck=c.timeOverviewTotals([
 entry('2026-09-30T21:30Z','2026-09-30T22:30Z'),
 entry('2026-10-01T10:00Z','2026-10-01T11:00Z','other'),
 {...entry('2026-10-01T08:00Z','2026-10-01T09:00Z'),volunteer:true}
],'me',Date.parse('2026-10-01T12:00Z'));
assert.equal(monthCheck.today,1800000);
assert.equal(monthCheck.month,1800000);
assert.equal(monthCheck.worked,3600000);
assert.equal(monthCheck.voluntary,3600000);
