import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {buildUsageDocument} from '../../assets/event-usage-model.js';
import {browserFixture} from './helpers/fixture.js';
const fixture=await browserFixture();
try{
 for(const width of [390,1280]){
  const page=await fixture.browser.newPage({viewport:{width,height:850}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/calendar-event?bookings=1',route=>route.fulfill({json:{uid:'test',review:true,oauth:{connected:false},calendar:false,rooms:[{id:'room',name:'Saal'},{id:'second',name:'Küche'}],items:[]}}));
  await page.goto(fixture.origin+'/portal/buchungen/');
  await page.locator('#connect').waitFor({timeout:8000});
  assert.equal(await page.locator('#privateFields').isVisible(),false);
  await page.getByLabel('Saal').check();
  await page.getByLabel('Küche').check();
  assert.match(await page.locator('#selection').innerText(),/2 ausgewählt/);
  await page.locator('[name=title]').fill('Probe');
  await page.locator('[name=start]').fill('2099-01-01T10:00');
  await page.locator('[name=end]').fill('2099-01-01T12:00');
  const sent=page.waitForRequest(req=>req.method()==='POST'&&req.url().includes('bookings=1'));
  await page.getByText('Anfrage senden').click();
  assert.deepEqual((await sent).postDataJSON().roomIds,['room','second']);
  await page.getByText(/Wähle einen/).waitFor({timeout:5000});
  assert.equal(await page.locator('#rooms input:checked').count(),0);
  await page.locator('[name=kind]').selectOption('wedding');
  assert.equal(await page.locator('[name=reason]').inputValue(),'Hochzeit');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  const doc=buildUsageDocument({eventId:'synthetic-event',eventType:'private',roomIds:['room'],name:'Testperson',fee:50,caretaker:'Testperson',cleaningLocation:'Testschrank'}, {rooms:[{id:'room',name:'Freizeitraum',floor:'DG'}],calendarEvents:[{id:'synthetic-event',title:'Testfeier',start:'2026-12-03T12:00:00Z',end:'2026-12-03T16:00:00Z'}]}, {id:'synthetic'});
  await page.evaluate(async doc=>{const {showDocument}=await import('/portal/buchungen/party.js');await showDocument(doc,true);},doc);
  const pdf=page.getByRole('link',{name:'PDF speichern'});await pdf.waitFor({timeout:15000});
  const data=await pdf.evaluate(async x=>Array.from(new Uint8Array(await (await fetch(x.href)).arrayBuffer())));
  assert.ok((await PDFDocument.load(Uint8Array.from(data))).getPageCount()>=3);
  const download=page.waitForEvent('download');await pdf.click();assert.match((await download).suggestedFilename(),/^TEST-.*\.pdf$/);
  await page.getByRole('button',{name:'← Zurück zu den Buchungen'}).click();assert.equal(await page.locator('#viewer').evaluate(d=>d.open),false);
  // Reopen after close; old blob URL must not be usable.
  await page.evaluate(async doc=>{const {showDocument}=await import('/portal/buchungen/party.js');await showDocument(doc,true);},doc);
  await page.getByRole('link',{name:'PDF speichern'}).waitFor({timeout:15000});
  await page.getByRole('button',{name:'← Zurück zu den Buchungen'}).click();
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await fixture.close()}
