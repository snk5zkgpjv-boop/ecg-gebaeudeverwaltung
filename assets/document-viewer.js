// Keep documents inside the app, preserving the underlying dialog and its draft.
(function(){
 window.ecgOpenDocumentWindow=()=>{
  const layer=window.modal('<div class="document-toolbar"><button type="button" class="btn document-back">← Zurück</button><h2>Dokumentvorschau</h2><button type="button" class="btn document-print">Drucken</button></div><iframe class="document-frame" title="Dokumentvorschau"></iframe>');
  layer.classList.add('document-layer');
  const frame=layer.querySelector('iframe');
  const close=()=>{if(layer.isConnected&&layer===document.getElementById('modalRoot').lastElementChild)window.closeModal();};
  layer.querySelector('.document-back').onclick=close;
  const win=frame.contentWindow;
  layer.querySelector('.document-print').onclick=()=>{win.focus();win.print();};
  // Escape inside an HTML frame must also close the preview, not trap keyboard users.
  frame.addEventListener('load',()=>{
   try{frame.contentDocument.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});}catch{}
  });
  return {get document(){return frame.contentDocument;},get closed(){return !layer.isConnected;},close,focus:()=>frame.focus(),print:()=>{if(layer.isConnected){win.focus();win.print();}},layer,frame};
 };
 window.ecgOpenImage=url=>{const preview=window.ecgOpenDocumentWindow(),img=preview.document.createElement('img');img.src=url;img.alt='QR-Code';img.style.maxWidth='100%';preview.document.body.append(img);};
 window.ecgOpenPdf=async(url,title)=>{
  const preview=window.ecgOpenDocumentWindow(),controller=new AbortController();let objectUrl;
  preview.layer.querySelector('h2').textContent=title||'Anleitung';
  preview.layer.querySelector('.document-print').hidden=true;
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent='PDF wird geladen …';
  preview.frame.before(status);
  const observer=new MutationObserver(()=>{if(preview.closed){controller.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);observer.disconnect();}});
  observer.observe(document.getElementById('modalRoot'),{childList:true});
  try{
   const response=await fetch(url,{headers:await authHeaders(),cache:'no-store',signal:controller.signal});
   if(!response.ok)throw Error(response.status===401?'Bitte erneut anmelden.':'PDF konnte nicht geladen werden.');
   if(!response.headers.get('content-type')?.includes('application/pdf'))throw Error('Die Antwort enthält keine PDF-Datei.');
   const blob=await response.blob();if(preview.closed)return;
   objectUrl=URL.createObjectURL(blob);preview.frame.src=objectUrl;
   status.textContent='Die Anleitung wird unten angezeigt. Über „Zurück“ gelangst du wieder zum Gerät.';
  }catch(error){if(!preview.closed)status.textContent=error.message;}
 };
})();
