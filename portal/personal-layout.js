export async function setupPersonalLayout(user){
 const grid=document.querySelector('#tiles'),tiles=[...grid.children],keys=tiles.map(t=>t.dataset.key);
 const toolbar=document.createElement('section');toolbar.className='layout-toolbar';
 const edit=document.createElement('button');edit.textContent='Bereiche anordnen';edit.disabled=true;edit.setAttribute('aria-pressed','false');
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Persönliche Anordnung wird geladen …';toolbar.append(edit,status);grid.before(toolbar);
 const favorites=document.createElement('section');favorites.className='favorite-areas';favorites.hidden=true;grid.before(favorites);
 let prefs={order:[],favorites:[],version:0},editing=false,saving=false,dragged=null;
 const cards=new Map();
 const request=async(body)=>{
  const response=await fetch('/api/state?portalPreferences=1',{method:body?'PATCH':'GET',headers:{'Content-Type':'application/json','X-ECG-User-Id':user.appUserId},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(15000)});
  const data=await response.json();if(!response.ok)throw Error(data.error||'Anordnung konnte nicht gespeichert werden.');return data.preferences;
 };
 function render(){
  const ordered=[...prefs.order.filter(k=>keys.includes(k)),...keys.filter(k=>!prefs.order.includes(k))];
  for(const key of ordered){const card=cards.get(key);grid.append(card);card.querySelector('.layout-controls').hidden=!editing;card.querySelectorAll('button').forEach(b=>b.disabled=saving);const star=card.querySelector('.favorite-toggle');star.setAttribute('aria-pressed',String(prefs.favorites.includes(key)));star.textContent=prefs.favorites.includes(key)?'★ Favorit':'☆ Favorit';}
  ordered.forEach((key,i)=>{const card=cards.get(key);card.querySelector('.move-before').disabled=saving||i===0;card.querySelector('.move-after').disabled=saving||i===ordered.length-1;});
  favorites.replaceChildren();const selected=ordered.filter(k=>prefs.favorites.includes(k));favorites.hidden=!selected.length||editing;
  if(selected.length){const h=document.createElement('h2');h.textContent='Meine Favoriten';const links=document.createElement('div');links.className='favorite-links';favorites.append(h,links);for(const key of selected){const tile=tiles.find(t=>t.dataset.key===key),link=tile.cloneNode(true);link.removeAttribute('draggable');if(tile.tagName==='BUTTON')link.onclick=()=>tile.click();links.append(link);}}
  edit.disabled=saving;edit.setAttribute('aria-pressed',String(editing));edit.textContent=editing?'Fertig':'Bereiche anordnen';
 }
 async function save(next,focusKey){
  if(saving)return;const previous=prefs;prefs={...next,version:prefs.version};saving=true;render();status.textContent='Wird gespeichert …';
  try{prefs=await request(prefs);status.textContent='Für dein Konto gespeichert – auch auf deinen anderen Geräten.';}
  catch(error){prefs=previous;status.textContent=error.message+' Die letzte bestätigte Anordnung bleibt erhalten.';}
  finally{saving=false;render();if(focusKey)cards.get(focusKey)?.querySelector('.drag-handle').focus();}
 }
 function move(key,target){const order=[...grid.children].map(c=>c.dataset.key);const from=order.indexOf(key),to=order.indexOf(target);if(from<0||to<0||from===to||saving)return;order.splice(from,1);order.splice(to,0,key);save({...prefs,order},key);}
 for(const tile of tiles){
  const key=tile.dataset.key,title=tile.querySelector('b').textContent,card=document.createElement('div');card.className='area-card';card.dataset.key=key;tile.replaceWith(card);card.append(tile);cards.set(key,card);
  const controls=document.createElement('div');controls.className='layout-controls';controls.hidden=true;
  const button=(label,cls)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.setAttribute('aria-label',title+': '+label);controls.append(b);return b;};
  const handle=button('↕ Verschieben','drag-handle');handle.title='Zum Sortieren ziehen';
  const star=button('☆ Favorit','favorite-toggle');star.onclick=()=>save({...prefs,favorites:prefs.favorites.includes(key)?prefs.favorites.filter(k=>k!==key):[...prefs.favorites,key]},key);
  const before=button('← Nach vorn','move-before'),after=button('Nach hinten →','move-after');
  before.onclick=()=>move(key,card.previousElementSibling?.dataset.key);after.onclick=()=>move(key,card.nextElementSibling?.dataset.key);
  // Pointer events support mouse, pen and iPhone touch; only the handle disables page scrolling.
  handle.addEventListener('pointerdown',event=>{if(saving||!editing||event.button!==0)return;dragged={key,id:event.pointerId,target:null};handle.setPointerCapture(event.pointerId);card.classList.add('moving');});
  handle.addEventListener('pointermove',event=>{if(!dragged||dragged.id!==event.pointerId)return;const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('#tiles > .area-card');dragged.target=target?.dataset.key;for(const c of cards.values())c.classList.toggle('drop-target',c===target&&c!==card);});
  const finish=event=>{if(!dragged||dragged.id!==event.pointerId)return;const drop=dragged;dragged=null;for(const c of cards.values())c.classList.remove('moving','drop-target');if(event.type==='pointerup'&&drop.target)move(key,drop.target);};
  handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);handle.addEventListener('lostpointercapture',finish);
  card.append(controls);
 }
 edit.onclick=()=>{editing=!editing;render();status.textContent=editing?'Am Griff ziehen oder mit den Pfeilen verschieben. Mit dem Stern Favoriten auswählen.':'Änderungen werden automatisch gespeichert.';};
 async function load(){try{prefs=await request();render();status.textContent='';}catch(error){status.textContent=error.message;const retry=document.createElement('button');retry.textContent='Erneut laden';retry.onclick=()=>{retry.remove();load();};status.append(retry);}}
 await load();
}
