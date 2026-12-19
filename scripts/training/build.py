"""Build only for the separate training project, with its own empty database."""
from pathlib import Path
import subprocess,json,sys
out=Path(sys.argv[1])
out.mkdir()
for name in subprocess.check_output(['git','ls-files'],text=True).splitlines():
 if name.startswith(('.','docs/','scripts/training/')) or name.endswith('.md'):continue
 f=out/name
 f.parent.mkdir(parents=True,exist_ok=True)
 f.write_bytes(Path(name).read_bytes())
def replace(name,a,b):
 f=out/name
 s=f.read_text()
 assert a in s,name
 f.write_text(s.replace(a,b))
for f in out.rglob('*.html'):
 if 'tests' in f.parts:continue
 s=f.read_text()
 if '<body' in s:
  i=s.index('>',s.index('<body'))+1
  f.write_text(s[:i]+'''<div style="background:#7d153c;color:white;text-align:center;padding:6px;position:relative;z-index:5;font:600 14px system-ui">TESTBETRIEB · Nur Musterdaten eingeben · Keine externen Aktionen</div>'''+s[i:])
if 'Testbetrieb mit Musterdaten öffnen' in (out/'index.html').read_text():
 replace('index.html','<a href="https://ecg-app-testbetrieb-26.vercel.app/?einstieg=portal" rel="noreferrer" style="display:block;text-align:center;padding:12px 0;color:inherit;text-decoration:underline">Testbetrieb mit Musterdaten öffnen</a>','')
replace('index.html','<h2>ECG-App</h2>','<h2>ECG · Testbetrieb</h2><p>Gemeinsamer Übungsbereich. Nur Musterdaten verwenden.</p>')
replace('index.html','id="loginEmail" type="email"','id="loginEmail" value="test@ecg.example" type="email"')
replace('api/calendar-event.js','return bookings(req,res,sql);',"""return bookings(req,res,sql,{test:true,calendar:'test',async sync(row,rooms){
 const roomIds=[row.room_id,...row.extra_rooms],id='test'+row.id.replaceAll('-','');
 const event={id:'google_'+id,googleId:id,title:row.title,roomId:row.room_id,roomIds,
 location:roomIds.map(i=>rooms.find(r=>r.id===i).name).join(', '),start:row.starts,end:row.ends};
 await sql`UPDATE app_state SET data=jsonb_set(data,'{calendarEvents}',coalesce(data->'calendarEvents','[]'::jsonb)||${JSON.stringify([event])}::jsonb),revision=revision+1 WHERE id='main' AND NOT EXISTS(SELECT FROM jsonb_array_elements(data->'calendarEvents') e WHERE e->>'id'=${event.id})`;
 return id;
 }});""")
replace('lib/bookings.js','if(!own&&review)','if(review&&(!own||adapter?.test))')
replace('portal/buchungen/app.js','}else if(data.review){','}if(data.review&&(!i.mine||data.test)){')
replace('portal/buchungen/app.js','Kalendereinträge werden simuliert.', 'Eigene Anfragen dürfen hier genehmigt werden. Termine bleiben im Testkalender.')
f=out/'api/calendar.js'
s=f.read_text()
f.write_text(s[:s.index('  const calendarId =',s.index('export default async function handler'))]+"""  const [record]=await sql`SELECT data->'calendarEvents' as events FROM app_state WHERE id='main'`;
  return res.json({ok:true,configured:true,calendarName:'Testkalender',events:record?.events||[],syncedAt:new Date().toISOString()});
}
""")
replace('vercel.json','"npm test"','"node --check api/calendar.js && node --check api/calendar-event.js && node tests/bookings.mjs && node tests/booking-oauth.mjs"')
with (out/'assets/time-summary.js').open('a') as f:
 f.write('\n'+Path('scripts/training/hours.js').read_text())
replace('assets/time-summary.js','return `${personalOvertimeHtml()}<section aria-label="Meine Wochenstunden">','return `${trainingHoursHtml()}<section aria-label="Meine Wochenstunden">')
replace('index.html','time-summary.js?v=7','time-summary.js?v=5-test')

from community_build import integrate
integrate(out,replace)
