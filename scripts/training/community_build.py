from pathlib import Path
def integrate(out,replace):
 replace('api/calendar.js',"  const [record]=await sql`SELECT data->'calendarEvents'", """  if(req.query?.community==='1'){
   try{
    const feed=await communityCalendar(sql);
    return res.json({events:feed.events,syncedAt:feed.syncedAt,source:feed.source});
   }catch{return res.status(503).json({error:'Gemeindekalender derzeit nicht verfügbar.'})}
  }
  const [record]=await sql`SELECT data->'calendarEvents'""")
 with (out/'api/calendar.js').open('a') as f:
  f.write(Path('scripts/training/community.js').read_text())
 replace('wochenplan/index.html','<h1>Wochenplan</h1>','''<h1>Wochenplan</h1><p><label>Kalender <select id="source"><option value="community">Gemeindekalender · Auswahl</option><option value="demo">Testkalender · Musterdaten</option></select></label></p><p id="origin" role="status"></p>''')
 replace('wochenplan/index.html','src="week.js"','src="week.js?v=community1"')
 replace('wochenplan/week.js',"const token=++seq;","const community=el('source').value==='community';el('origin').textContent='';const token=++seq;")
 replace('wochenplan/week.js',"fetch('/api/calendar?week='+start","fetch('/api/calendar?week='+start+(community?'&community=1':'')")
 replace('wochenplan/week.js'," groups=[];", """ el('origin').textContent=community?data.source+' · '+format(new Date(data.syncedAt),{dateStyle:'short',timeStyle:'short'})+' Uhr · Nur ausgewählte Termine. Änderungen betreffen nur das PDF.':'Nur Musterdaten';
 groups=[];""")
 replace('wochenplan/week.js',"checked:regular||special","checked:community||regular||special")
 replace('wochenplan/week.js',"d===0?'Heute","key===dateKey(new Date())?'Heute")
 replace('wochenplan/week.js',"el('start').onchange=load;","el('source').onchange=load;el('start').onchange=load;")
 replace('lib/week-pdf.js',"['Heute','Montag'","['Sonntag','Montag'")
 replace('lib/week-pdf.js', 'Veranstaltungen der Woche  ', 'Testbetrieb · Terminauswahl  ')
 replace('index.html','function calendarView(eventsOnly=false){',"""function calendarView(eventsOnly=false){
 if(!eventsOnly&&currentSection()?.id==='kalender'){
  const demo=new URLSearchParams(location.search).get('demo')==='1';
  const actions='<div class="row wrap"><a class="btn soft" href="/?bereich=kalender">Gemeindekalender</a><a class="btn soft" href="/?bereich=kalender&demo=1">Testkalender</a><a class="btn" href="/wochenplan/">Wochenplan</a></div>';
  if(demo)return actions+'<p>Musterdaten · Buchungen bleiben im Testbereich.</p>'+calendarView(true);
  const view=readCalendarState();
  if(!view.snapshot&&!view.loading&&!view.error)queueMicrotask(()=>{if(readCalendarViewState===view&&!view.snapshot&&!view.loading)refreshReadOnlyCalendar()});
  return actions+readOnlyCalendar();
 }""")
 replace('index.html','work-sections.js?v=2','work-sections.js?v=community1')
 replace('assets/work-sections.js','/api/calendar?readOnly=1','/api/calendar?readOnly=1&community=1')
 replace('assets/work-sections.js','snapshot?.events||state.calendarEvents||[]','snapshot?.events||[]')
 replace('assets/work-sections.js','snapshot?.syncedAt||state.settings?.calendarLastSync','snapshot?.syncedAt')
 replace('assets/work-sections.js',"const source=snapshot?'Direkt geladener Stand dieser Ansicht.':'Gespeicherter Kalenderstand; Änderungen seit der letzten Aktualisierung können fehlen.';","const source=snapshot?snapshot.source+' · Nur ausgewählte Termine. Keine Änderungen am Gemeindekalender möglich.':'Auswahl aus dem Gemeindekalender';")
 replace('assets/work-sections.js','snapshot={events:body.events','snapshot={source:body.source,events:body.events')
