import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PDFDocument,PDFArray,decodePDFRawStream,PDFRawStream} from 'pdf-lib';
import {createUsagePdf} from '../assets/event-usage-pdf.js';
import {buildUsageDocument} from '../assets/event-usage-model.js';
const state={rooms:[{id:'room',name:'Freizeitraum',floor:'DG'},{id:'u',name:'Speisesaal',floor:'UG'},{id:'e',name:'Gemeindesaal',floor:'EG'}],calendarEvents:[{id:'event',title:'Testfeier – Müller',start:'2026-12-03T12:00:00Z',end:'2026-12-03T16:00:00Z'}],eventDocumentSettings:{accountHolder:'Testverein',bankAccount:'TEST-IBAN',contactLines:['Testkontakt']}};
const raw={eventId:'event',eventType:'private',roomIds:['room'],name:'Testperson Müller',fee:50,caretaker:'Test-Hausmeister',cleaningLocation:'Testschrank',address:'Teststraße 1',contact:'0123 4567',notes:'Sonderhinweis & Zusatz <Test>',toiletsUsed:true};
const loadImage=url=>readFile(new URL('..'+url,import.meta.url));
{
 for(const wedding of [false,true]){
  const d=buildUsageDocument({...raw,...(wedding?{eventType:'wedding',roomIds:['u','e'],fee:200}:{})},state,{id:'synthetic'});
  const bytes=await createUsagePdf(d,{loadImage,test:wedding});
  assert.equal(Buffer.from(bytes).subarray(0,5).toString(),'%PDF-');
  const doc=await PDFDocument.load(bytes);
  assert.ok(doc.getPageCount()>=3);
  assert.ok(doc.getPages().every(p=>Math.abs(p.getWidth()-595.28)<1&&Math.abs(p.getHeight()-841.89)<1));
  // Extract the actual document, not the generating source.
  const extracted=doc.getPages().flatMap(p=>{const streams=p.node.Contents();return (streams instanceof PDFArray?streams.asArray().map(r=>doc.context.lookup(r)):[streams]).filter(s=>s instanceof PDFRawStream).flatMap(stream=>{const content=Buffer.from(decodePDFRawStream(stream).decode()).toString('ascii');return [...content.matchAll(/<([0-9A-Fa-f]+)> Tj/g)].map(m=>new TextDecoder('windows-1252').decode(Buffer.from(m[1],'hex')));});}).join(' ');
  const flat=extracted.replace(/\s+/g,' ');
  for(const s of ['Testperson Müller','Teststraße 1','0123 4567','TEST-IBAN','Sonderhinweis & Zusatz <Test>','Abnahme nach Feier und Reinigung','Nutzer / Unterschrift','Testschrank','Testkontakt'])assert.ok(flat.includes(s),s);
  assert.equal(flat.includes('Kautionsvereinbarung'),wedding);
  assert.equal(flat.includes('TEST · NICHT ZUR VERWENDUNG'),wedding);
  if(!wedding){assert.match(flat,/F1 – Stühle und E-Piano/);assert.match(flat,/F3 – Kühlschrank/);assert.ok(doc.getPages().some(p=>p.node.Resources().toString().includes('/XObject')));}
  for(const section of d.sections)for(const task of section.items)assert.ok(flat.includes(task.replace(/\s+/g,' ')),task);
  console.log('PASS real A4 PDF, '+doc.getPageCount()+' pages, content and '+(wedding?'deposit/test watermark':'photo references/no deposit'));
 }
 await assert.rejects(createUsagePdf(buildUsageDocument(raw,state,{id:'synthetic'}),{loadImage:async()=>{throw Error('image unavailable')}}),/image unavailable/);
}
