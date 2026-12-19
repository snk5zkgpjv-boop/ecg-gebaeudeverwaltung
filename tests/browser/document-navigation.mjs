import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {buildUsageDocument} from '../../assets/event-usage-model.js';
import {browserFixture} from './helpers/fixture.js';
const pdf=await PDFDocument.create();pdf.addPage();const pdfBytes=Buffer.from(await pdf.save());
const fixture=await browserFixture();const {browser,origin}=fixture;
try{for(const width of [390,1280]){
 const page=await browser.newPage({viewport:{width,height:844},...(width===390?{isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'}:{})}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
 let pdfFailure=true;
 const user={id:'synthetic',appUserId:'synthetic',name:'Synthetic',role:'admin',permissions:{}};
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());if(url.origin!==origin)return route.abort();if(!url.pathname.startsWith('/api/'))return route.continue();
  if(url.searchParams.has('eventUsage')){const document=buildUsageDocument({eventId:'event',eventType:'private',roomIds:['room'],name:'Testperson',fee:50,caretaker:'Test',cleaningLocation:'Testschrank'}, {rooms:[{id:'room',name:'Freizeitraum',floor:'DG'}],calendarEvents:[{id:'event',title:'Testfeier',start:'2026-12-03T12:00:00Z',end:'2026-12-03T16:00:00Z'}]}, {id:'synthetic'});return route.fulfill({contentType:'application/json',body:JSON.stringify({ok:true,document:{...document,version:route.request().method()==='PATCH'?2:1}})});}
  const json=body=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
  if(url.pathname==='/api/auth/session')return json({user});
  if(url.searchParams.has('maintenanceDocuments'))return pdfFailure?route.fulfill({status:503,contentType:'application/json',body:'{}'}):route.fulfill({contentType:'application/pdf',body:pdfBytes});
  if(url.pathname==='/api/state'){
   const state=await page.evaluate(()=>{const x=structuredClone(initialState);for(const k of Object.keys(x))if(Array.isArray(x[k]))x[k]=[];x.settings={cloudSync:true,calendarLastSync:new Date().toISOString()};return x;});
   state.users=[{id:'synthetic',name:'Synthetic',role:'admin'}];state.rooms=[{id:'room',name:'Test Room',qrId:'test-room-qr',floor:'EG',type:'Room',tasks:[]}];return json({user,state});
  }
  return json({events:[]});
 });
 await page.goto(origin+'/?bereich=raeume');await page.getByRole('button',{name:'Aufgaben',exact:true}).waitFor();
 await page.getByRole('button',{name:'Aufgaben',exact:true}).click();
 await page.evaluate(()=>modal('<h2>Entwurf</h2><input id="draft-test" value="Ungespeichert">'));
 await page.evaluate(()=>exportRoomChecklist('room'));
 assert.equal(page.context().pages().length,1);
 await page.frameLocator('.document-frame').getByText('Drucken / als PDF sichern',{exact:true}).waitFor();
 const back=page.getByRole('button',{name:'← Zurück',exact:true});assert(await back.isVisible());
 await page.frameLocator('.document-frame').locator('body').evaluate(el=>el.scrollTop=10000);
 const bounds=await back.boundingBox();assert(bounds.y>=0&&bounds.y+bounds.height<=844);
 await back.click();assert.equal(await page.locator('#draft-test').inputValue(),'Ungespeichert');
 await page.evaluate(()=>ecgOpenPdf('/api/state?maintenanceDocuments=1&assetId=test','Testanleitung'));
 await page.getByRole('status').filter({hasText:'PDF konnte nicht geladen werden'}).waitFor();await page.getByRole('button',{name:'← Zurück',exact:true}).click();
 assert.equal(await page.locator('#draft-test').inputValue(),'Ungespeichert');
 pdfFailure=false;await page.evaluate(()=>ecgOpenPdf('/api/state?maintenanceDocuments=1&assetId=test','Testanleitung'));await page.waitForFunction(()=>document.querySelector('.document-frame')?.src.startsWith('blob:'));await page.getByRole('button',{name:'← Zurück',exact:true}).click();assert.equal(await page.locator('#draft-test').inputValue(),'Ungespeichert');
 // Delayed saves must not reopen a dismissed document preview.
 await page.evaluate(()=>{window.pendingPreview=ecgOpenDocumentWindow();pendingPreview.document.body.textContent='Wird gespeichert';});
 await page.getByRole('button',{name:'← Zurück',exact:true}).click();assert.equal(await page.evaluate(()=>pendingPreview.closed),true);
 await page.getByRole('button',{name:'Fenster schließen',exact:true}).last().click();await page.getByRole('button',{name:'Fenster schließen',exact:true}).last().click();
 assert.equal(await page.locator('#modalRoot > div').count(),0);assert.equal(await page.locator('#app').evaluate(el=>el.inert),false);
 await page.evaluate(()=>{state.calendarEvents=[{id:'event',title:'Testfeier',start:'2026-12-03T12:00:00Z',end:'2026-12-03T16:00:00Z'}];state.rooms[0].name='Freizeitraum';createEventAgreement('event');});
 // Test the actual PDF actions and browser download using the saved synthetic document.
 await page.evaluate(()=>{Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async({files})=>{window.sharedPdf=await files[0].arrayBuffer();}});});
 await page.getByRole('button',{name:'Gespeicherte Fassung öffnen'}).click();
 const download=page.getByRole('link',{name:'PDF speichern'});await download.waitFor({timeout:15000});
 const data=await download.evaluate(async x=>Array.from(new Uint8Array(await (await fetch(x.href)).arrayBuffer())));
 assert.ok((await PDFDocument.load(Uint8Array.from(data))).getPageCount()>=3);
 const saved=page.waitForEvent('download');await download.click();assert.match((await saved).suggestedFilename(),/\.pdf$/);
 await page.getByRole('button',{name:'PDF teilen'}).click();await page.waitForFunction(()=>window.sharedPdf?.byteLength>1000);
 const print=page.getByRole('link',{name:'PDF öffnen / drucken'});assert.equal(await print.getAttribute('target'),'_blank');assert.equal(await print.getAttribute('href'),await download.getAttribute('href'));
 await page.getByRole('button',{name:'← Zurück zur Vereinbarung'}).click();assert.equal(await page.locator('#eu-name').inputValue(),'Testperson');
 await page.getByRole('button',{name:'Speichern und PDF / Drucken',exact:true}).click();
 await page.getByRole('link',{name:'PDF speichern'}).waitFor({timeout:15000});
 await page.getByRole('button',{name:'Fenster schließen',exact:true}).last().click();
 await page.locator('#eu-status').filter({hasText:'Auf dem Server gespeichert'}).waitFor();
 await page.getByRole('button',{name:'Schließen',exact:true}).click();assert.equal(await page.locator('#modalRoot > div').count(),0);
 assert.deepEqual(errors,[]);console.log(`PASS ${width}px document return, preserved draft, visible toolbar, PDF error recovery, PDF download and share`);
 await page.close();
}}finally{await fixture.close();}
