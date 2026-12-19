import {bookingRooms} from './booking-rooms.js';
import {buildUsageDocument,cleaningLocationFor,suggestedFee,depositFor} from '../assets/event-usage-model.js';

export function partyDetails(input){
 if(input===undefined||input?.kind==='internal')return {};
 if(!['private','wedding'].includes(input?.kind)||!Number.isSafeInteger(input.count)||input.count<1||
    typeof input.reason!=='string'||!input.reason.trim()||input.reason.length>160)return null;
 return {kind:input.kind,count:input.count,reason:input.reason.trim()};
}

export function agreementInfo(row,state,profile){
 if(!row.party?.kind||row.status!=='confirmed'||!row.event_id)return null;
 const rooms=bookingRooms(row).map(id=>state.rooms.find(r=>r.id===id));
 if(rooms.some(r=>!r))return null;
 const google='google_'+row.event_id;
 const byBooking=(state.eventUsageAgreements||[]).find(d=>d.bookingId===row.id);
 const event=(state.calendarEvents||[]).find(e=>e.id===google||e.googleId===row.event_id+'@google.com');
 const id=byBooking?.eventId||event?.id||google;
 const saved=byBooking||(state.eventUsageAgreements||[]).find(d=>d.eventId===id);
 const blocked=event&&(event.cancelled||Date.parse(event.start)!==Date.parse(row.starts)||Date.parse(event.end)!==Date.parse(row.ends)||event.roomId&&event.roomId!==row.room_id);
 return {id,saved,blocked:!!blocked,fee:suggestedFee(rooms),deposit:depositFor(row.party.kind),
  name:state.users.find(u=>u.id===row.owner_id)?.name||'',caretaker:profile.name||'',
  cleaning:cleaningLocationFor(rooms)};
}

export async function saveBookingAgreement(sql,res,auth,row,b){
 const {state,profile}=auth;
 const fail=(n,error)=>res.status(n).json({error});
 const info=agreementInfo(row,state,profile);
 if(!info||info.blocked)return fail(409,'Bestätigten Termin und Raum prüfen.');
 if(!info.saved&&process.env.GOOGLE_CALENDAR_ICAL_URL&&info.id.startsWith('google_')&&row.calendar!=='test')
  return fail(409,'Bitte zuerst den Veranstaltungskalender aktualisieren, damit der Termin eindeutig verknüpft wird.');
 if(info.saved&&info.saved.bookingId!==row.id)return fail(409,'Vorhandene Vereinbarung bitte im Veranstaltungskalender bearbeiten.');
 if((info.saved?.version||0)!==b.docVersion)return fail(409,'Vereinbarung wurde geändert. Bitte aktualisieren.');
 const event={id:info.id,title:row.title,start:new Date(row.starts).toISOString(),end:new Date(row.ends).toISOString()};
 let doc;
 try{
  doc=buildUsageDocument({eventId:event.id,eventType:row.party.kind,roomIds:bookingRooms(row),name:b.name,
    caretaker:b.caretaker,cleaningLocation:b.cleaning,fee:b.fee,feeNote:b.feeNote,
    toiletsUsed:true,notes:'Anlass: '+row.party.reason+'\nPersonenanzahl: '+row.party.count},
    {...state,calendarEvents:[event]},profile);
 }catch(e){return fail(400,e.message)}
 if(info.saved)return fail(409,'Vereinbarung bereits vorhanden. Änderungen über den Veranstaltungskalender vornehmen.');
 Object.assign(doc,{bookingId:row.id,version:1,updatedAt:new Date().toISOString()});
 const result=await sql`UPDATE app_state SET data=jsonb_set(data,'{eventUsageAgreements}',
 COALESCE(data->'eventUsageAgreements','[]'::jsonb)||${JSON.stringify([doc])}::jsonb),
 revision=revision+1,updated_at=now() WHERE id='main' AND data=${JSON.stringify(state)}::jsonb RETURNING revision`;
 if(!result.length)return fail(409,'Daten wurden geändert. Bitte aktualisieren.');
 return res.json({document:doc});
}
