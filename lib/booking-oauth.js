import {createCipheriv,createDecipheriv,randomBytes,createHash} from 'node:crypto';
import {requireUser} from './auth.js';
import {googleBookings} from './booking-google.js';

const scope='https://www.googleapis.com/auth/calendar.events';
const callback='/api/calendar-event?oauth=callback';
const cookie='__Host-ecg-booking';
const hash=v=>createHash('sha256').update(v).digest('base64url');
const random=()=>randomBytes(32).toString('base64url');
function config(env){
 if(env.VERCEL_ENV!=='production'||!env.BOOKING_GOOGLE_CLIENT_ID||!env.BOOKING_GOOGLE_CLIENT_SECRET||
    !env.BOOKING_GOOGLE_CALENDAR_ID||!/^[a-f0-9]{64}$/.test(env.BOOKING_GOOGLE_KEY))return null;
 const origin='https://ecg-gebaeudeverwaltung-jn5h.vercel.app';
 return {origin,key:Buffer.from(env.BOOKING_GOOGLE_KEY,'hex'),calendar:env.BOOKING_GOOGLE_CALENDAR_ID,
  client_id:env.BOOKING_GOOGLE_CLIENT_ID,client_secret:env.BOOKING_GOOGLE_CLIENT_SECRET};
}
function crypt(c,purpose,value,decode=false){
 const raw=Buffer.from(value,decode?'base64url':'utf8');
 const iv=decode?raw.subarray(0,12):randomBytes(12);
 const cipher=(decode?createDecipheriv:createCipheriv)('aes-256-gcm',c.key,iv);
 cipher.setAAD(Buffer.from(JSON.stringify([purpose,c.calendar,c.client_id])));
 if(decode){
  cipher.setAuthTag(raw.subarray(12,28));
  return Buffer.concat([cipher.update(raw.subarray(28)),cipher.final()]).toString();
 }
 const data=Buffer.concat([cipher.update(raw),cipher.final()]);
 return Buffer.concat([iv,cipher.getAuthTag(),data]).toString('base64url');
}
async function exchange(c,params,request){
 const res=await request('https://oauth2.googleapis.com/token',{method:'POST',signal:AbortSignal.timeout(10000),
  body:new URLSearchParams({client_id:c.client_id,client_secret:c.client_secret,...params})});
 if(!res.ok)throw Error('oauth');
 const result=await res.json();
 if(!result.access_token)throw Error('token');
 return result;
}
async function connection(sql,c){
 const [row]=await sql`SELECT encrypted_token,connected_by FROM ecg_booking_oauth WHERE calendar_id=${c.calendar}
 AND EXISTS(SELECT 1 FROM app_state s,jsonb_array_elements(s.data->'users') u WHERE s.id='main'
 AND u->>'id'=connected_by AND u->>'role'='admin' AND u->>'active' IS DISTINCT FROM 'false')`;
 return row;
}
export async function oauthAdapter(sql,env=process.env,request=fetch){
 const c=config(env);
 if(!c||env.BOOKING_GOOGLE_ENABLED!=='true'||!await connection(sql,c))return null;
 return googleBookings({GOOGLE_CALENDAR_ID:c.calendar,GOOGLE_CALENDAR_WRITE_ENABLED:'true'},request,async()=>{
  const row=await connection(sql,c);
  if(!row)throw Error('disconnected');
  const refresh_token=crypt(c,'refresh:'+row.connected_by,row.encrypted_token,true);
  return (await exchange(c,{grant_type:'refresh_token',refresh_token},request)).access_token;
 });
}
export async function bookingOAuth(req,res,sql,env=process.env,request=fetch){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 const c=config(env);
 const fail=(n,error)=>res.status(n).json({error});
 if(!c)return fail(503,'Google-Verbindung noch nicht eingerichtet.');
 const auth=await requireUser(req,res,sql,{profileOnly:true});
 if(!auth)return;
 const user=auth.profile.id;
 if(auth.profile.role!=='admin')return fail(403,'Nur für Administratoren.');
 const op=req.query.oauth;
 const finish=status=>{res.setHeader('Location','/portal/buchungen/?google='+status);return res.status(303).end()};
 const setCookie=(value,age)=>res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; Max-Age='+age+'; Secure; HttpOnly; SameSite=Lax');
 const bind='state:'+user+':'+hash(req.headers.cookie?.match(/(?:^|; *)ecg_session=([^;]+)/)?.[1]||'');
 try{
  if(op==='callback'&&req.method==='GET'){
   const raw=req.headers.cookie?.split(/; */).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1);
   setCookie('',0);
   if(!raw)return finish('expired');
   const data=JSON.parse(crypt(c,bind,raw,true));
   if(data.state!==req.query.state||Date.now()>data.until)return finish('expired');
   if(req.query.error||typeof req.query.code!=='string')return finish('cancelled');
   const tokens=await exchange(c,{grant_type:'authorization_code',code:req.query.code,redirect_uri:c.origin+callback,code_verifier:data.verifier},request);
   if(!tokens.refresh_token||!tokens.scope?.split(' ').includes(scope))return finish('permission');
   const check=await request('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(c.calendar)+'/events?maxResults=1&fields=accessRole',
    {headers:{Authorization:'Bearer '+tokens.access_token},signal:AbortSignal.timeout(9000)});
   if(!check.ok||!['owner','writer'].includes((await check.json()).accessRole))return finish('permission');
   const blob=crypt(c,'refresh:'+user,tokens.refresh_token);
   await sql`INSERT INTO ecg_booking_oauth(calendar_id,connected_by,encrypted_token)
    VALUES(${c.calendar},${user},${blob}) ON CONFLICT(calendar_id) DO UPDATE SET
    connected_by=excluded.connected_by,encrypted_token=excluded.encrypted_token,updated_at=now()`;
   return finish('connected');
  }
  if(req.method!=='POST'||req.headers.origin!==c.origin||req.headers['x-ecg-user-id']!==user)return fail(403,'Bitte neu anmelden.');
  if(op==='disconnect'){
   await sql`DELETE FROM ecg_booking_oauth WHERE calendar_id=${c.calendar}`;
   setCookie('',0);return res.json({ok:true});
  }
  if(op!=='start')return fail(400,'Unbekannte Aktion.');
  const state=random(),verifier=random();
  setCookie(crypt(c,bind,JSON.stringify({state,verifier,until:Date.now()+600000})),600);
  const params=new URLSearchParams({client_id:c.client_id,redirect_uri:c.origin+callback,scope,response_type:'code',
   access_type:'offline',prompt:'consent select_account',state,code_challenge:hash(verifier),code_challenge_method:'S256'});
  return res.json({url:'https://accounts.google.com/o/oauth2/v2/auth?'+params});
 }catch{return op==='callback'?finish('error'):fail(503,'Google-Verbindung derzeit nicht verfügbar.')}
}
export async function oauthStatus(sql,env=process.env){
 const c=config(env);
 return c?{connected:!!await connection(sql,c)}:null;
}
