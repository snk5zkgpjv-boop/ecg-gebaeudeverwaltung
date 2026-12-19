
async function communityCalendar(sql){
 const [row]=await sql`SELECT events,refreshed FROM training_program WHERE id=1`;
 if(!row||!Array.isArray(row.events))throw Error('missing');
 return {events:row.events.map(({title,start,end})=>({title,start,end})),syncedAt:row.refreshed,source:'Gemeindekalender · Momentaufnahme 13.12.2026 bis 10.01.2027'};
}
