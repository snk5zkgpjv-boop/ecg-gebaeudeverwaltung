export const bookingRooms=row=>[row.room_id,...(row.extra_rooms||[])];

export function roomProperties(ids){
 const properties={ecgRoomId:ids[0]};
 if(ids.length>1){
  properties.ecgRoomCount=String(ids.length);
  ids.slice(1).forEach((id,i)=>properties['ecgRoom'+(i+2)]=id);
 }
 return properties;
}

export function googleRoomIds(event){
 const p=event.extendedProperties?.private;
 if(!p?.ecgRoomCount)return p?.ecgRoomId?[p.ecgRoomId]:[];
 const n=Number(p.ecgRoomCount);
 if(!Number.isInteger(n)||n<2||n>80)throw Error('conflict');
 const ids=Array.from({length:n},(_,i)=>i?p['ecgRoom'+(i+1)]:p.ecgRoomId);
 if(ids.some(id=>!id)||new Set(ids).size!==n)throw Error('conflict');
 return ids;
}

// iCal omits private Google properties. Match only exact IDs of confirmed bookings.
export async function attachBookingRooms(sql,events,rooms){
 const key=e=>String(e.googleId||'').replace(/@google\.com$/,'');
 const ids=events.map(key).filter(id=>/^ec6[a-f0-9]{32}$/.test(id));
 if(!ids.length)return;
 const rows=await sql`SELECT event_id,room_id,extra_rooms FROM ecg_bookings
   WHERE status='confirmed' AND event_id IN (SELECT jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb))`;
 const byId=new Map(rows.map(row=>[row.event_id,bookingRooms(row)]));
 for(const event of events){
  if(event.cancelled)continue;
  const assigned=byId.get(key(event));
  if(!assigned||!assigned.every(id=>rooms.some(r=>r.id===id)))continue;
  if(event.roomId&&!assigned.includes(event.roomId))continue;
  Object.assign(event,{roomIds:assigned,roomId:assigned[0],roomMatchStatus:'matched'});
 }
}
