// The PDF is prepared before a user clicks an action. This preserves the
// transient user activation needed by Safari's native share sheet.
export function agreementPdfPanel(root,{isOpen=()=>root.isConnected}={}){
 root.innerHTML='<p role="status" class="agreement-pdf-status">PDF wird vorbereitet …</p><div class="agreement-pdf-actions" hidden></div>';
 const status=root.querySelector('[role=status]'),actions=root.querySelector('.agreement-pdf-actions');
 let url=null, generation=0;
 function dispose(){generation++;if(url){URL.revokeObjectURL(url);url=null;}actions.replaceChildren();actions.hidden=true;}
 async function show(doc,test=false){
  dispose();const ticket=generation;status.textContent='PDF wird vorbereitet …';
  try{
   const {createUsagePdf}=await import('./event-usage-pdf.js');
   const bytes=await createUsagePdf(doc,{test});
   if(!isOpen()||ticket!==generation)return;
   const name=(test?'TEST-':'')+'ECG-Nutzungsvereinbarung-'+String(doc.event.start).slice(0,10)+'.pdf';
   const file=new File([bytes],name,{type:'application/pdf'});
   url=URL.createObjectURL(file);
   function anchor(label){const a=document.createElement('a');a.className='btn';a.textContent=label;a.href=url;actions.append(a);return a;}
   const save=anchor('PDF speichern');save.download=name;
   const print=anchor('PDF öffnen / drucken');print.target='_blank';print.rel='noopener noreferrer';
   if(navigator.share&&navigator.canShare?.({files:[file]})){
    const share=document.createElement('button');share.type='button';share.className='btn';share.textContent='PDF teilen';
    share.onclick=async()=>{try{await navigator.share({files:[file],title:'ECG Nutzungsvereinbarung'});}catch(e){if(e.name!=='AbortError'&&isOpen())status.textContent='Teilen nicht möglich. Bitte PDF öffnen oder speichern.';}};
    actions.append(share);
   }
   status.textContent='PDF bereit. Zum Drucken die PDF öffnen und im PDF-Viewer „Drucken“ wählen. Auf dem iPhone über das Teilen-Menü.';
   actions.hidden=false;
  }catch(e){if(isOpen()&&ticket===generation){status.textContent='PDF konnte nicht erstellt werden. '+(e.message||'Bitte erneut versuchen.');const retry=document.createElement('button');retry.type='button';retry.className='btn';retry.textContent='Erneut versuchen';retry.onclick=()=>show(doc,test);actions.append(retry);actions.hidden=false;}}
 }
 return {show,dispose};
}
