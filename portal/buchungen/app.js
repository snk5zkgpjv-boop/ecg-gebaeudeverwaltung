import {setupParty,readParty,nextStep,showDocument} from './party.js';
const $=id=>document.getElementById(id),form=$('request'),fields=form.elements;
const labels={pending:'Angefragt',question:'Rückfrage',confirmed:'Bestätigt',failed:'Kalendereintrag ausstehend',syncing:'Kalender wird geprüft',rejected:'Abgelehnt',withdrawn:'Zurückgezogen'};
const fmt=new Intl.DateTimeFormat('de-DE',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Berlin'});
let uid,busy=false,key=crypto.randomUUID();
function berlin(value){
 const t=Date.parse(value+'Z');
 const format=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const matches=[1,2].map(n=>new Date(t-n*3600000)).filter(d=>format.format(d).replace(' ','T')===value);
 if(matches.length!==1)throw Error('Diese Uhrzeit ist wegen der Zeitumstellung nicht eindeutig. Bitte ändern.');
 return matches[0].toISOString();
}
setupParty(form);
$('view').onchange=()=>run();
function render(data,opened){
 renderGoogle(data);
 $('content').hidden=false;
 $('mode').textContent=data.test?'Testbetrieb · Kalendereinträge werden simuliert.':data.calendar?'':'Kalendereinträge sind noch deaktiviert. Anfragen sind möglich, Bestätigungen noch gesperrt.';
 const previous=new Set(selectedRooms());
 $('rooms').replaceChildren(...data.rooms.map(r=>{
  const label=document.createElement('label'),box=document.createElement('input');
  box.type='checkbox';box.name='room';box.value=r.id;box.checked=previous.has(r.id);
  label.append(box,[r.floor,r.name].filter(Boolean).join(' · '));
  return label;
 }));
 updateSelection();
 $('heading').textContent=data.review?'Anfragen zur Prüfung und eigene Buchungen':'Meine Anfragen';
 $('list').replaceChildren();
 const calendar=$('view').value==='calendar';
 if(calendar){
  $('heading').textContent=data.review?'Bestätigte Raumbuchungen':'Meine bestätigten Buchungen';
  data.items=data.items.filter(i=>i.status==='confirmed').sort((a,b)=>Date.parse(a.starts)-Date.parse(b.starts));
 }
 if(!data.items.length)$('list').textContent='Noch keine Anfragen.';
 for(const i of data.items){
  const card=document.createElement('article');
  const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;card.append(el);return el};
  add('strong',labels[i.status]+(i.mine?' · Meine Anfrage':' · '+i.person));
  add('h2',i.title);
  add('p',(i.roomIds||[i.room_id]).map(id=>data.rooms.find(r=>r.id===id)?.name||'Raum nicht verfügbar').join(', ')+' · '+fmt.format(new Date(i.starts))+' – '+fmt.format(new Date(i.ends)));
  if(i.note)add('p',i.note);
  const action=(id,label,comment=false)=>{
   const btn=add('button',label);
   if(id!=='approve')btn.className='light';
   btn.onclick=()=>{
    const note=comment?prompt(label+' – Nachricht eingeben')?.trim():'';
    if(comment&&!note)return;
    if(!comment&&!confirm(label+' – '+i.title+'?'))return;
    run({action:id,id:i.id,version:i.version,note});
   };
  };
  if(i.mine){
   if(i.status==='question')action('answer','Antworten',true);
   if(['pending','question'].includes(i.status))action('withdraw','Zurückziehen');
  }else if(data.review){
   if(i.status==='pending'){
    if(data.calendar)action('approve','Genehmigen und eintragen');
    action('question','Rückfrage',true);action('reject','Ablehnen',true);
   }
   if(data.calendar&&(i.status==='failed'||i.status==='syncing'&&Date.now()-Date.parse(i.updated)>120000))action('retry','Kalender erneut prüfen');
  }
  nextStep(card,i,data,run,i.id===opened);
  $('list').append(card);
 }
}
async function run(body){
 if(busy)return;
 busy=true;$('content').inert=true;$('info').textContent='Bitte warten …';
 try{
  const res=await fetch('/api/calendar-event?bookings=1',{method:body?'POST':'GET',cache:'no-store',headers:{'Content-Type':'application/json',...(uid?{'x-ecg-user-id':uid}:{})},body:JSON.stringify(body)});
  $('signin').hidden=res.status!==401;
  if([401,403,409].includes(res.status)&&(!body||res.status===401)){$('content').hidden=true;$('list').replaceChildren()}
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'Bitte neu anmelden.');
  if(data.uid)uid=data.uid;
  if(body?.action==='create'){form.reset();key=crypto.randomUUID()}
  if(data.document){
   showDocument(data.document,$('mode').textContent.startsWith('Testbetrieb'));
   busy=false;return await run();
  }
  render(data,body?.id);
  const status=data.items.find(i=>i.id===body?.id)?.status;
  $('info').textContent=status?'Aktueller Stand · '+labels[status]:'';
 }catch(e){$('info').textContent=e.message}
 finally{busy=false;$('content').inert=false}
}
function selectedRooms(){return new FormData(form).getAll('room')}
function updateSelection(){
 const chosen=[...$('rooms').querySelectorAll('input:checked')];
 $('selection').textContent=chosen.length?chosen.length+' ausgewählt · '+chosen.map(box=>box.parentElement.textContent).join(', '):'Wähle einen oder mehrere Räume für denselben Zeitraum.';
}
$('rooms').onchange=updateSelection;
form.onsubmit=e=>{
 e.preventDefault();
 const roomIds=selectedRooms();
 if(!roomIds.length){$('info').textContent='Bitte mindestens einen Raum auswählen.';$('rooms').querySelector('input')?.focus();return}
 try{run({action:'create',party:readParty(fields),id:key,roomIds,title:fields.namedItem('title').value,start:berlin(fields.start.value),end:berlin(fields.end.value)})}
 catch(err){$('info').textContent=err.message}
};
$('reload').onclick=()=>run();
window.addEventListener('pageshow',()=>run());
window.addEventListener('pagehide',()=>{$('content').hidden=true});

function renderGoogle(data){
 $('google').hidden=!data.oauth;
 if(!data.oauth)return;
 const connected=data.oauth.connected;
 $('disconnect').hidden=!connected;
 $('connect').textContent=connected?'Google-Konto erneut verbinden':'Google-Konto verbinden';
 const status=new URLSearchParams(location.search).get('google');
 const hint={expired:'Anmeldung abgelaufen. Bitte erneut verbinden.',permission:'Schreibrecht für den Gemeindekalender fehlt oder wurde nicht bestätigt.',cancelled:'Anmeldung abgebrochen.',error:'Google-Verbindung fehlgeschlagen.'};
 $('googleState').textContent=(Object.hasOwn(hint,status)?hint[status]+' ':'')+(connected?
  (data.calendar?'Verbindung eingerichtet.':'Verbunden. Buchungen sind noch nicht zum Eintragen freigegeben.'):
  'Google erteilt Zugriff auf Termine aller zugänglichen Kalender. Die Buchungsfunktion verwendet nur den hier angegebenen Gemeindekalender.');
}
async function configureGoogle(action){
 if(action==='disconnect'&&!confirm('Gespeicherten Google-Zugang der App entfernen? Bestehende Termine bleiben erhalten. Die Google-Freigabe kann separat im Google-Konto widerrufen werden.'))return;
 try{
  const result=await fetch('/api/calendar-event?oauth='+action,{method:'POST',headers:{'x-ecg-user-id':uid}});
  if(!result.ok)throw Error();
  const data=await result.json();
  if(action==='start')location.assign(data.url);
  else location.replace('/portal/buchungen/');
 }catch{$('info').textContent='Verbindung konnte nicht geändert werden.'}
}
$('connect').onclick=()=>configureGoogle('start');
$('disconnect').onclick=()=>configureGoogle('disconnect');
