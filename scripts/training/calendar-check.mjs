import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const path=process.argv[2],browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:390,height:850}});
 const user={id:'demo',appUserId:'demo',name:'Test',role:'admin',permissions:{},active:true};
 const state={version:6,users:[user],rooms:[],settings:{cloudSync:true},calendarEvents:[{title:'Muster',start:'2026-12-15T10:00Z',end:'2026-12-15T11:00Z'}]};
 await page.clock.setFixedTime(new Date('2026-12-14T14:00Z'));
 await page.route('**/*',route=>{
  const u=new URL(route.request().url()),p=u.pathname;
  if(p.startsWith('/api/'))return route.fulfill({json:p==='/api/calendar'?{events:u.searchParams.has('community')?[{title:'Gottesdienst',start:'2026-12-20T10:00Z',end:'2026-12-20T11:00Z'}]:state.calendarEvents,source:'Auswahl',syncedAt:'2026-12-14T10:00Z'}:{state,user}});
  const file=path+p+(p.endsWith('/')?'index.html':'');
  return fs.existsSync(file)?route.fulfill({path:file}):route.abort();
 });
 await page.goto('http://localhost/?bereich=kalender');
 await page.getByText('Gottesdienst',{exact:true}).waitFor({timeout:4000});
 assert.equal(await page.getByText('Muster',{exact:true}).count(),0);
 await page.getByText('Wochenplan',{exact:true}).last().click({timeout:3000});
 await page.locator('.event').waitFor({timeout:3000});
 assert.equal(await page.locator('.event input').nth(2).inputValue(),'Gottesdienst');
 assert.match(await page.locator('h2').nth(1).innerText(),/Heute/);
 await page.selectOption('#source','demo');
 await page.waitForFunction(()=>document.querySelector('.event input[aria-label="Veranstaltung"]')?.value==='Muster',null,{timeout:3000});
 console.log('PASS');
}finally{await browser.close()}
