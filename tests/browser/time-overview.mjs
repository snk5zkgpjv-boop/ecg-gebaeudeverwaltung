import {browserFixture} from './helpers/fixture.js';
import assert from 'node:assert/strict';
const fixture=await browserFixture();
try{
 for(const width of [390,1280]){
  const page=await fixture.browser.newPage({viewport:{width,height:844}});
  const user={id:'me',appUserId:'me',name:'Alex Muster',role:'admin',active:true,permissions:{}};
  const entry=(id,date,end,userId='me',volunteer=false)=>({id,userId,start:date+'T07:00:00Z',end:date+'T'+end+':00Z',workLabel:'Rundgang',volunteer});
  const state={version:6,users:[user],rooms:[],settings:{cloudSync:true},timeEntries:[entry('a','2026-12-16','09:30'),entry('b','2026-12-15','11:00'),entry('c','2026-12-08','20:00'),entry('d','2026-12-16','11:00','other'),entry('e','2026-12-14','08:00','me',true)]};
  await page.clock.setFixedTime(new Date('2026-12-16T13:00Z'));
  page.on('pageerror',e=>console.log(e.message));
  await page.route('**/api/**',route=>route.fulfill({json:route.request().url().includes('entry=1')?{user,state}:route.request().url().includes('/session')?{user}:state}));
  await page.goto(fixture.origin+'/?bereich=arbeitszeit');
  await page.waitForTimeout(500);
  if(process.env.SHOT)await page.screenshot({path:'/tmp/overview'+width+'.png'});
  const overview=await page.locator('.hours-overview').innerText();
  for(const label of ['6 h 30 min','3 h 30 min','2 h 30 min','19 h 30 min','+3 h 00 min'])assert.ok(overview.includes(label),overview);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.ok((await page.locator('.hours-extra b').boundingBox()).height<45);
  await page.getByText('Wochenberichte und Ausgleich').click();
  await page.getByText('Meine Stunden je Kalenderwoche').waitFor({timeout:3000});
  await page.getByRole('button',{name:'Schließen',exact:true}).last().click();
  await page.getByText('Raum und Tätigkeit zum Timer').click();
  await page.locator('#timeNote').fill('Kontrolle');
  await page.getByText('Arbeitszeit starten',{exact:true}).click();
  await page.locator('#liveTimer').waitFor({timeout:3000});
  await page.getByText('Arbeitszeit beenden').waitFor({timeout:3000});
  console.log('PASS',width);
  await page.close();
 }
}finally{await fixture.close()}
