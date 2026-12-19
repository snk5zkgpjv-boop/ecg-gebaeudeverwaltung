import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const path='.';
const browser=await chromium.launch();
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:844}});
  await page.setContent('<main></main>');
  await page.addScriptTag({content:fs.readFileSync(path+'/assets/time-summary.js','utf8')});
  const result=await page.evaluate(()=>{
   const row=(hours,userId='demo',volunteer=false)=>({userId,volunteer,start:'2026-12-07T06:00:00Z',end:new Date(Date.parse('2026-12-07T06:00:00Z')+hours*3600000).toISOString()});
   window.state={currentUserId:'demo',timeEntries:[row(13),row(8,'other'),row(1,'demo',true)]};
   Date.now=()=>Date.parse('2026-12-14T16:00:00Z');
   document.querySelector('main').innerHTML=personalTimeSummaryHtml();
   return personalOvertime(state.timeEntries,'demo').extra;
  });
  assert.equal(result,10800000);
  await page.getByText('Freizeitausgleich durchrechnen').click();
  await page.fill('#timeOffPreview','180');
  assert.match(await page.innerText('#timeOffPreview + output'),/7 Std.*Rest 0 Std/);
  await page.fill('#timeOffPreview','181');
  assert.match(await page.innerText('#timeOffPreview + output'),/Bitte/);
  await page.close();
  console.log('PASS',width);
 }
}finally{await browser.close()}
