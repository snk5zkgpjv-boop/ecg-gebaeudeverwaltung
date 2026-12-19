import {usagePrintHtml} from '/assets/event-usage-print.js';

export function setupParty(form){
 const kind=form.elements.kind,extra=document.getElementById('privateFields');
 const change=()=>{
  const wedding=kind.value==='wedding';
  extra.hidden=extra.disabled=kind.value==='internal';
  if(wedding)form.elements.reason.value='Hochzeit';
  else if(form.elements.reason.value==='Hochzeit')form.elements.reason.value='';
 };
 kind.onchange=change;
 form.addEventListener('reset',()=>queueMicrotask(change));
 change();
}
export function readParty(fields){
 return fields.kind.value==='internal'?undefined:{kind:fields.kind.value,count:fields.count.valueAsNumber,reason:fields.reason.value};
}
export function showDocument(doc,test){
 const dialog=document.getElementById('viewer'),frame=dialog.querySelector('iframe');
 const html=usagePrintHtml(doc,location.origin+'/assets/ecg-letterhead.jpeg');
 frame.srcdoc=html.replace(/<script>[\s\S]*?<\/script>/,'<script src="/assets/booking-print.js"></script>')
  .replace('<h1></h1>', '<h1></h1>'+(test?'<b>TEST · NICHT ZUR VERWENDUNG</b>':''));
 dialog.onclose=()=>frame.removeAttribute('srcdoc');
 dialog.showModal();
}
export function nextStep(card,item,data,run,open){
 const party=item.party;
 if(!party?.kind)return;
 const add=(parent,tag,text)=>{
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 };
 add(card,'p',(party.kind==='wedding'?'Hochzeit':'Private Feier')+' · '+party.count+' Personen · '+party.reason);
 const info=item.agreement;
 if(!info)return;
 if(info.blocked){add(card,'p','Kalenderdaten haben sich geändert. Bitte Termin prüfen.');return}
 if(info.saved){
  const doc=info.saved;
  add(card,'p','Nutzungsgebühr '+doc.fee+' € · Kaution '+doc.deposit+' €');
  add(card,'button',doc.deposit?'Nutzungs- und Kautionsvereinbarung öffnen':'Nutzungsvereinbarung öffnen').onclick=()=>showDocument(doc,data.test);
  return;
 }
 const details=add(card,'details','');details.open=open;
 add(details,'summary','Nächster Schritt · Nutzungsvereinbarung');
 const f=add(details,'form','');
 const field=(title,key,value,max)=>{
  const label=add(f,'label',title);
  const el=add(label,'input','');el.name=key;el.required=true;el.value=value??'';el.maxLength=max;return el;
 };
 field('Verantwortliche Person','name',info.name,200);
 field('Abnahme durch','caretaker',info.caretaker,200);
 field('Standort der Putzmittel','cleaning',info.cleaning,300);
 const price=field('Nutzungsgebühr in €','fee',info.fee,8);
 price.type='number';price.min='0';price.step='0.01';price.max='10000';
 add(f,'p',info.fee===null?'Kein Standardtarif. Preis individuell festlegen.':'Preisvorschlag für diesen Raum · '+info.fee+' €');
 const reason=field('Begründung für individuellen Preis','feeNote','',600);
 price.oninput=()=>{reason.required=info.fee===null||price.valueAsNumber!==info.fee;reason.parentElement.hidden=!reason.required};
 price.oninput();
 add(f,'strong',info.deposit?'Kaution · '+info.deposit+' € separat, bar vor der Hochzeit':'Keine Kaution laut bestehender Regelung');
 add(f,'p','Bitte Angaben prüfen. Die Vereinbarung wird mit Reinigung und Übergabe gespeichert. Es erfolgt kein Versand.');
 add(f,'button',info.deposit?'Vereinbarung mit Kautionsblatt erstellen':'Nutzungsvereinbarung erstellen');
 f.onsubmit=e=>{
  e.preventDefault();
  run({...Object.fromEntries(new FormData(f)),fee:price.valueAsNumber,feeNote:reason.required?reason.value:'',
   id:item.id,version:item.version,action:'agreement',docVersion:0});
 };
}
