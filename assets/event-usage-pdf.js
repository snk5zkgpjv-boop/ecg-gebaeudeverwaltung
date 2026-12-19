import { PDFDocument, StandardFonts, rgb } from './vendor/pdf-lib-1.17.1.js';
import { usagePrintContent } from './event-usage-print.js';

// Use the same escaped content as the existing agreement, not a second legal template.
const decode=s=>s.replace(/&(?:amp|lt|gt|quot|#39);/g,x=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"}[x]));
function parse(html){
 const root={tag:'root',attrs:'',children:[]}, stack=[root];
 for(const m of html.matchAll(/<\/?[a-z][^>]*>|[^<]+/gi)){
  const token=m[0], parent=stack.at(-1);
  if(!token.startsWith('<')){parent.children.push(decode(token));continue}
  const tag=token.match(/^<\/?([a-z0-9]+)/i)[1];
  if(token.startsWith('</')){if(stack.at(-1).tag!==tag)throw Error('Ungültiger Dokumentabschnitt');stack.pop();continue}
  const node={tag,attrs:token,children:[]};parent.children.push(node);
  if(!['br','img'].includes(tag))stack.push(node);
 }
 if(stack.length!==1)throw Error('Unvollständiger Dokumentabschnitt');
 return root.children;
}
const text=node=>typeof node==='string'?node:node.tag==='br'?'\n':node.children.map(text).join('');
const cls=(n,k)=>typeof n!=='string'&&new RegExp('class="[^"]*\\b'+k+'\\b').test(n.attrs);
const child=(n,k)=>n.children.find(x=>typeof x!=='string'&&x.tag===k);
const clean=s=>String(s??'').replace(/[\u00a0\u202f]/g,' ').replace(/☐/g,'[ ]').normalize('NFC');
export async function createUsagePdf(d,{test=false,loadImage=async url=>{
 const r=await fetch(url,{cache:'force-cache'});if(!r.ok)throw Error('Briefkopf oder Raumfoto konnte nicht geladen werden.');return r.arrayBuffer();
}}={}){
 const pdf=await PDFDocument.create();
 const normal=await pdf.embedFont(StandardFonts.Helvetica), bold=await pdf.embedFont(StandardFonts.HelveticaBold);
 const logo=await pdf.embedJpg(await loadImage('/assets/ecg-letterhead.jpeg'));
 const {groups,contacts}=usagePrintContent(d);
 const W=595.28,H=841.89,L=48,R=W-48, bottom=105, color=rgb(.13,.12,.13);
 let page,y,title;
 const pages=[];
 function wrap(input,font,size,width){
  const out=[];
  for(const para of clean(input).split('\n')){
   let line='';
   for(const word of para.split(/\s+/)){
    const candidate=line?line+' '+word:word;
    if(font.widthOfTextAtSize(candidate,size)<=width){line=candidate;continue}
    if(line){out.push(line);line=''}
    for(const ch of word){
     if(font.widthOfTextAtSize(line+ch,size)>width){out.push(line);line=''}
     line+=ch;
    }
   }
   out.push(line);
  }
  return out;
 }
 function draw(s,x,yy,size=10,font=normal){
  page.drawText(clean(s),{x,y:yy,size,font,color});
 }
 function line(x1,x2,yy){page.drawLine({start:{x:x1,y:yy},end:{x:x2,y:yy},thickness:.6,color});}
 function newPage(continuation=false){
  page=pdf.addPage([W,H]);pages.push(page);
  const a=logo.scaleToFit(207,45);page.drawImage(logo,{x:R-a.width,y:H-30-a.height,width:a.width,height:a.height});
  line(L,R,H-79);y=H-105;
  for(const s of wrap(title+(continuation?' · Fortsetzung':''),bold,17,R-L)){draw(s,L,y,17,bold);y-=21;}
  const subtitle=d.event.title+' · '+new Date(d.event.start).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'});
  for(const s of wrap(subtitle,normal,9,R-L)){draw(s,L,y,9);y-=12;}
  if(test){draw('TEST · NICHT ZUR VERWENDUNG',L,y,11,bold);y-=16;}
  y-=8;
  // Footer remains separate from the flowing agreement.
  line(L,R,87);
  const f=contacts?'Bei Fragen stehen wir gerne zur Verfügung:\n'+text({tag:'root',children:parse(contacts)}):d.caretaker+(d.caretakerContact?'\n'+d.caretakerContact:'');
  const footer=wrap(f,normal,8,R-L);
  // Long contact information is retained in the agreement body; footer avoids collisions.
  footer.slice(0,6).forEach((s,i)=>draw(s,L,76-i*10,8));
 }
 function ensure(n){if(y-n<bottom)newPage(true);}
 function paragraph(input,{font=normal,size=10,indent=0,gap=5,box=false}={}){
  const rows=wrap(input,font,size,R-L-indent),leading=size+4;
  if(box){ensure(leading+gap);page.drawRectangle({x:L,y:y-2,width:9,height:9,borderColor:color,borderWidth:.7});}
  for(const s of rows){ensure(leading);draw(s,L+indent,y,size,font);y-=leading;}
  y-=gap;
 }
 async function block(n){
  if(typeof n==='string'){if(n.trim())paragraph(n);return}
  if(cls(n,'heading')){ensure(44);paragraph(text(n),{font:bold,size:11,gap:3});return}
  if(cls(n,'task')){paragraph(text(n),{indent:16,box:true,gap:3});return}
  if(cls(n,'signatures')){
   ensure(67);const col=(R-L-25)/2;
   n.children.filter(x=>typeof x!=='string').forEach((item,i)=>{
    const x=L+i*(col+25);line(x,x+col,y-30);
    wrap(text(item),normal,8,col).forEach((s,j)=>draw(s,x,y-43-j*10,8));
   });y-=66;return;
  }
  if(cls(n,'write-field')){
   const label=child(n,'b'), value=n.children.find(x=>cls(x,'write-line'));
   ensure(45);paragraph(text(label),{font:bold,size:10,gap:0});paragraph(text(value)||' ',{gap:0});line(L,R,y+3);y-=8;return;
  }
  if(cls(n,'inventory-reference')){
   const img=child(n,'img');
   if(img){
    const src=img.attrs.match(/src="(\/assets\/room-reference\/[a-z0-9-]+\.jpeg)"/)?.[1];
    if(!src)throw Error('Ungültige Bildreferenz');
    const picture=await pdf.embedJpg(await loadImage(src)),a=picture.scaleToFit(R-L,170);
    ensure(a.height+70);paragraph(text(child(n,'b')),{font:bold});
    page.drawImage(picture,{x:L+(R-L-a.width)/2,y:y-a.height,width:a.width,height:a.height});y-=a.height+14;
    for(const c of n.children)if(typeof c!=='string'&&c.tag==='div')paragraph(text(c),{size:9});
    return;
   }
  }
  if(n.tag==='p'||n.tag==='b'){paragraph(text(n),{font:n.tag==='b'?bold:normal});return}
  for(const c of n.children)await block(c);
 }
 for(const [name,html] of groups){
  title=name;newPage();for(const n of parse(html))await block(n);
 }
 // Preserve all contact lines even if a long footer exceeds its reserved space.
 if(contacts){title='Kontakt';const all=text({tag:'root',children:parse(contacts)});if(wrap(all,normal,8,R-L).length>5){newPage();paragraph(all);}}
 pages.forEach((p,i)=>p.drawText('Seite '+(i+1)+' von '+pages.length,{x:R-75,y:18,font:normal,size:8,color}));
 pdf.setTitle('ECG Nutzungsvereinbarung');return pdf.save();
}
