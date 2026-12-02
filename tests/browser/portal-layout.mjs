import assert from 'node:assert/strict';
import {browserFixture} from './helpers/fixture.js';
const fixture=await browserFixture();
try{for(const width of [390,1280]){
 const page=await fixture.browser.newPage({viewport:{width,height:900}});let prefs={order:[],favorites:[],version:0},fail=false;
 await page.route('**/api/**',route=>{const url=new URL(route.request().url()),json=(body,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
  if(url.pathname==='/api/auth/session')return json({user:{appUserId:'test',role:'admin'}});
  if(url.searchParams.has('portalPreferences')){if(route.request().method()==='PATCH'){if(fail)return json({error:'Testfehler'},503);const body=route.request().postDataJSON();prefs={...body,version:body.version+1};}return json({preferences:prefs});}
  return json({duties:[]});
 });
 await page.goto(fixture.origin+'/portal/');const edit=page.getByRole('button',{name:'Bereiche anordnen',exact:true});await edit.click();
 await page.locator('[data-key=kitchen] .favorite-toggle').click();await page.getByRole('status').filter({hasText:'Für dein Konto gespeichert'}).waitFor();
 await page.locator('[data-key=kitchen] .move-before').click();await page.getByRole('status').filter({hasText:'Für dein Konto gespeichert'}).waitFor();assert.equal(prefs.order.at(-2),'kitchen');
 await page.getByRole('button',{name:'Fertig',exact:true}).click();assert.equal(await page.locator('.favorite-links > .tile').count(),1);
 await page.reload();await edit.click();assert.equal(await page.locator('#tiles > .area-card').nth(6).getAttribute('data-key'),'kitchen');
 // Actual pointer drag via the handle, leaving the link itself usable.
 const handle=page.locator('#tiles > [data-key=building] .drag-handle'),target=page.locator('#tiles > .area-card').first();await handle.scrollIntoViewIfNeeded();const a=await handle.boundingBox(),b=await target.boundingBox();await page.mouse.move(a.x+10,a.y+10);await page.mouse.down();await page.mouse.move(b.x+25,b.y+25,{steps:10});await page.mouse.up();await page.getByRole('status').filter({hasText:'Für dein Konto gespeichert'}).waitFor();assert.equal(prefs.order[0],'building');
 const previous=JSON.stringify(prefs);fail=true;await page.locator('#tiles > [data-key=building] .favorite-toggle').click();await page.getByRole('status').filter({hasText:'Testfehler'}).waitFor();assert.equal(JSON.stringify(prefs),previous);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.close();console.log(`PASS portal layout ${width}px sorting, favorites, reload, drag and failed save`);
}}finally{await fixture.close();}
