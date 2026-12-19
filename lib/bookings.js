import {bookingRooms} from './booking-rooms.js';
import {oauthAdapter,oauthStatus} from './booking-oauth.js';
import {partyDetails,agreementInfo,saveBookingAgreement} from './booking-agreements.js';
import {requireUser} from './auth.js';
import {googleBookings} from './booking-google.js';

export async function bookings(req,res,sql,adapter){
 const fail=(n,error)=>res.status(n).json({error});
 res.setHeader('Cache-Control','private, no-store');
 try{
 const auth=await requireUser(req,res,sql);
 if(!auth)return;
 const {profile,state}=auth,uid=profile.id;
 if(adapter===undefined)adapter=process.env.BOOKING_GOOGLE_CALENDAR_ID?await oauthAdapter(sql):googleBookings();
 const review=profile.role==='admin'||profile.permissions?.approveBookings===true;
 const documents=review&&(profile.role==='admin'||(profile.role!=='technician'&&(profile.permissions?.manageCalendar??profile.role==='coordinator')));
 const rooms=(state.rooms||[]).filter(r=>r.id&&r.name&&r.bookable!==false).map(({id,name,floor})=>({id,name,floor}));
 const post=req.method==='POST';
 if(!post&&req.method!=='GET')return fail(405,'Methode nicht erlaubt.');
 if(post&&(req.headers['x-ecg-user-id']!==uid||req.headers['content-type']?.split(';')[0]!=='application/json'))return fail(409,'Bitte Seite neu laden.');

 const b=req.body||{};
 if(post){
  if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(b.id))return fail(400,'Buchungsnummer fehlt.');
  const note=typeof b.note==='string'?b.note.trim():'';
  if(note.length>500)return fail(400,'Maximal 500 Zeichen.');
  if(b.action==='create'){
   const party=partyDetails(b.party);
   if(!party)return fail(400,'Bitte Personenanzahl und Anlass angeben.');
   const title=typeof b.title==='string'?b.title.trim():'';
   const from=Date.parse(b.start),to=Date.parse(b.end);
   const ids=b.roomIds===undefined?[b.room]:b.roomIds;
   if(!Array.isArray(ids)||!ids.length||ids.length>80||new Set(ids).size!==ids.length||
      !ids.every(id=>typeof id==='string'&&rooms.some(r=>r.id===id))||!title||title.length>140||
     ![b.start,b.end].every(v=>typeof v==='string'&&v.endsWith('Z')&&Number.isFinite(Date.parse(v)))||
     from<=Date.now()||to<=from||to-from>14*86400000)return fail(400,'Raum, Titel und zukünftigen Zeitraum bis 14 Tage prüfen.');
   const busy=await sql`SELECT 1 FROM ecg_bookings WHERE array_prepend(room_id,extra_rooms) && ARRAY(SELECT jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb)) AND status IN ('syncing','failed','confirmed') AND starts<${b.end} AND ends>${b.start}`;
   if(busy.length)return fail(409,'Mindestens ein gewählter Raum ist bereits reserviert.');
   const inserted=await sql`INSERT INTO ecg_bookings(id,owner_id,room_id,extra_rooms,title,starts,ends,party) VALUES(${b.id},${uid},${ids[0]},ARRAY(SELECT jsonb_array_elements_text(${JSON.stringify(ids.slice(1))}::jsonb)),${title},${b.start},${b.end},${JSON.stringify(party)}::jsonb) ON CONFLICT(id) DO NOTHING RETURNING id`;
   if(!inserted.length)return fail(409,'Bereits eingereicht. Bitte aktualisieren.');
  }else{
   const [old]=await sql`SELECT * FROM ecg_bookings WHERE id=${b.id} AND (owner_id=${uid} OR ${review})`;
   if(!old)return fail(404,'Anfrage nicht gefunden.');
   if(old.version!==b.version)return fail(409,'Anfrage wurde geändert. Bitte aktualisieren.');
   const own=old.owner_id===uid;
   if(b.action==='agreement'){
    if(!documents)return fail(403,'Berechtigung für Vereinbarungen fehlt.');
    return saveBookingAgreement(sql,res,auth,old,b);
   }
   const pending=old.status==='pending';
   const retry=old.status==='failed'||(old.status==='syncing'&&Date.now()-Date.parse(old.updated)>120000);
   let status;
   if(own&&['pending','question'].includes(old.status)&&b.action==='withdraw')status='withdrawn';
   if(own&&old.status==='question'&&b.action==='answer'&&note)status='pending';
   if(!own&&review){
    if(pending&&b.action==='reject'&&note)status='rejected';
    if(pending&&b.action==='question'&&note)status='question';
    if((pending&&b.action==='approve')||(retry&&b.action==='retry'))status='syncing';
   }
   if(!status)return fail(403,'Aktion nicht zulässig oder Begründung fehlt.');
   if(status==='syncing'){
    if(!adapter||old.calendar&&old.calendar!==adapter.calendar)return fail(503,'Kalender-Schreibzugriff fehlt oder Kalender wurde gewechselt.');
    if(!bookingRooms(old).every(id=>rooms.some(r=>r.id===id))||Date.parse(old.starts)<=Date.now())return fail(409,'Raum oder Zeitraum nicht mehr verfügbar.');
   }
   const log=JSON.stringify([{by:uid,at:new Date(),status,note}]);
   const [row]=await sql`UPDATE ecg_bookings SET status=${status},note=${note},history=history||${log}::jsonb,
    calendar=${status==='syncing'?adapter.calendar:null},version=version+1,updated=now()
    WHERE id=${b.id} AND version=${old.version} RETURNING *`;
   if(!row)return fail(409,'Bitte aktualisieren.');
   if(status==='syncing'){
    let event=null,reason='';
    try{event=await adapter.sync(row,rooms)}catch(e){reason=e.message==='conflict'?'Kalenderkonflikt oder unklare Raumzuordnung.':'Kalendereintrag nicht bestätigt. Bitte prüfen.'}
    const result=event?'confirmed':'failed';
    const done=await sql`UPDATE ecg_bookings SET status=${result},event_id=${event},note=${reason},version=version+1,updated=now(),
      history=history||${JSON.stringify([{at:new Date(),status:result}])}::jsonb WHERE id=${row.id} AND version=${row.version} RETURNING id`;
    if(!done.length)return fail(409,'Status neu laden.');
   }
  }
 }
 const list=await sql`SELECT id,owner_id,room_id,extra_rooms,title,starts,ends,status,note,version,updated,party,event_id,calendar FROM ecg_bookings WHERE owner_id=${uid} OR ${review} ORDER BY updated DESC`;
 return res.json({uid,review,rooms,oauth:profile.role==="admin"&&!adapter?.test?await oauthStatus(sql):null,test:adapter?.test===true,calendar:!!adapter,items:list.map(({owner_id,event_id,calendar,...item})=>({...item,roomIds:bookingRooms(item),
  agreement:documents?agreementInfo({...item,owner_id,event_id},state,profile):null,mine:owner_id===uid,person:state.users.find(u=>u.id===owner_id)?.name||'Mitarbeiter'}))});
 }catch(e){
 if(e.code==='23P01')return fail(409,'Mindestens ein gewählter Raum wurde inzwischen reserviert.');
 return fail(500,'Buchungsstatus unklar. Bitte aktualisieren.');
 }
}
