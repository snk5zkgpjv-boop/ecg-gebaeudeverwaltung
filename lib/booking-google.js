import {bookingRooms,googleRoomIds,roomProperties} from './booking-rooms.js';
import {serviceAccountAccessToken} from './google-calendar-token.js';
import {matchCalendarRoom} from './room-calendar.js';

export function googleBookings(env=process.env,request=fetch,login=serviceAccountAccessToken){
 const calendar=env.GOOGLE_CALENDAR_ID?.trim();
 if(!calendar||env.GOOGLE_CALENDAR_WRITE_ENABLED!=='true'||env.VERCEL_ENV==='preview')return null;
 const url='https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(calendar)+'/events';
 return {calendar,async sync(row,rooms){
  const token=await login('https://www.googleapis.com/auth/calendar.events');
  if(!token)throw Error('credentials');
  const headers={Authorization:'Bearer '+token,'Content-Type':'application/json'};
  const call=(target,options={})=>request(target,{headers,signal:AbortSignal.timeout(9000),...options});
  const ids=bookingRooms(row);
  const names=ids.map(id=>rooms.find(r=>r.id===id).name).join(', ');
  const id='ec6'+row.id.replaceAll('-','');
  const start=new Date(row.starts).toISOString(),end=new Date(row.ends).toISOString();
  const verify=e=>{
   if(e.id!==id||e.extendedProperties?.private?.ecgBooking!==row.id||
      JSON.stringify(googleRoomIds(e))!==JSON.stringify(ids)||e.status!=='confirmed'||
      Date.parse(e.start?.dateTime)!==Date.parse(start)||Date.parse(e.end?.dateTime)!==Date.parse(end))throw Error('verify');
   return id;
  };
  const existing=await call(url+'/'+id);
  if(existing.ok)return verify(await existing.json());
  if(existing.status!==404)throw Error('lookup');
  const params=new URLSearchParams({timeMin:start,timeMax:end,singleEvents:'true',maxResults:'2500'});
  for(let page=0;;page++){
   if(page>=10)throw Error('pages');
   const result=await call(url+'?'+params);
   if(!result.ok)throw Error('list');
   const data=await result.json();
   if(!Array.isArray(data.items))throw Error('list');
   for(const e of data.items){
    if(e.status==='cancelled'||e.transparency==='transparent')continue;
    if(e.id===id)return verify(e);
    const declared=googleRoomIds(e);
    if(declared.length){
     if(declared.some(id=>ids.includes(id)||!rooms.some(r=>r.id===id)))throw Error('conflict');
     continue;
    }
    const match=matchCalendarRoom({location:e.location,googleRoomId:e.extendedProperties?.private?.ecgRoomId},rooms);
    if(!match.roomId||ids.includes(match.roomId))throw Error('conflict');
   }
   if(!data.nextPageToken)break;
   params.set('pageToken',data.nextPageToken);
  }
  const created=await call(url+'?sendUpdates=none',{method:'POST',body:JSON.stringify({
    id,summary:'Raumbuchung · '+names,location:names,
    extendedProperties:{private:{ecgBooking:row.id,...roomProperties(ids)}},
    start:{dateTime:start,timeZone:'Europe/Berlin'},end:{dateTime:end,timeZone:'Europe/Berlin'}
  })});
  if(!created.ok)throw Error('create');
  return verify(await created.json());
 }};
}
