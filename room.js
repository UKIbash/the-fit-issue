'use strict';
const products = [
  {id:'hoops',name:'Silver Hoops',colour:'Lilac',tint:'#c5afe1',fabric:'Cotton chambray',price:'₹2,990',path:'silver-hoops-kurta-set-in-lilac',cut:'A relaxed kurta with a tapered salwar. Try sitting down with your phone in your pocket to check the waistband.',out:[[],['XL']]},
  {id:'farshi',name:'Sudoku Farshi',colour:'Sage Green',tint:'#b3bd99',fabric:'Woven cotton',price:'₹2,990',path:'sudoku-farshi-sets-in-sage-green',cut:'A straight kurta and wide pants with an elasticated back. Walk a few steps in your shoes to check the hem.',out:[['S'],[]]},
  {id:'note',name:'Sticky Note',colour:'Zesty Green',tint:'#dbc445',fabric:'Cotton and lyocell',price:'₹3,190',path:'sticky-notes-set-in-zesty-green',cut:'The kurta comes up roomy. For a closer fit, try going down one kurta size while keeping your usual pants size.',out:[[],['S']]},
  {id:'blue',name:'Silver Hoops',colour:'Breezy Blue',tint:'#92a6cf',fabric:'Cotton chambray',price:'₹2,990',path:'silver-hoops-kurta-set-in-blue',cut:'The kurta has a relaxed cut. If you’d like a closer fit, try the next size down. Reach forward to check that you can still move freely.',out:[['XXL'],[]]}
];
const blueIndex=products.findIndex(p=>p.id==='blue');
// Follow each style's separate kurta and trouser selectors, not the generic size guide.
const throughXXXL=['XS','S','M','L','XL','XXL','XXXL'];
const through4XL=[...throughXXXL,'4XL'];
const sizesFor=look=>look.id==='note'?throughXXXL:through4XL;
const items=['Kurta','Pants'];
const $=s=>document.querySelector(s);
const icon=n=>'<svg class="icon" aria-hidden="true"><use href="#'+n+'"/></svg>';
const button=(act,label,cl='button')=>'<button class="'+cl+'" data-act="'+act+'">'+label+'</button>';
const source=p=>'https://surma.in/products/'+p.path;
const external=(url,label,cl='')=>'<a href="'+url+'" class="'+cl+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
const productLink=(label='Check online',cl='button')=>external(source(product),label,cl);
const small=(act,label)=>button(act,label,'link');
const quick=(...html)=>'<div class="quick">'+html.join('')+'</div>';
const quiet=(...html)=>'<div class="quiet">'+html.join('<i class="split"></i>')+'</div>';
const line=(key,value)=>'<div class="between"><span>'+key+'</span><strong>'+value+'</strong></div>';
const slip=(...contents)=>'<div class="slip">'+contents.join('')+'</div>';
const $panel=$('#panel'),modal=$('#modal');
let product,pi,view,stage,wear,want,pic,manual,waitStarted,missed,missing,scheduled,chosen,served,elapsed;
let trying,returns,cancelled,unavailableCount,inRoom,receiptShown,fitEdited;
let dialogSeq=0;
let omitSizes=false;
// During a whole-set colour trial, wear still belongs to the original set.
let colourTrial=null;
// A missing garment stays missing until the demo resets. Use an available
// sample as the starting pair even if the usual M is no longer in its drawer.
const sampleOrder=['M','L','S','XL','XS','XXL','XXXL','4XL'];
const sampleSize=(index,i)=>index===blueIndex&&!missing[index][i].has('L')?'L':sampleOrder.find(n=>sizesFor(products[index]).includes(n)&&!missing[index][i].has(n));
const alternateSize=(index,i,worn)=>sampleOrder.find(n=>n!==worn&&sizesFor(products[index]).includes(n)&&!missing[index][i].has(n));
const startingPair=index=>items.map((_,i)=>sampleSize(index,i));
function start(index=0,reset=false){
 clearTimeout(scheduled);
 // One fitting sample per size. Pass unused pieces back when changing sets.
 if(!reset&&inRoom&&!receiptShown)wear.forEach((size,i)=>toRail(i,size));
 inRoom=false;receiptShown=false;
 if(reset){omitSizes=false;shoe='';}
 till=null;colourTrial=null;
 if(reset){
    missed=new Map();missing=products.map(p=>p.out.map(s=>new Set(s)));manual=false;
    served=0;tagSize='M';tableCut=0;windowPick=false;stopIndex=0;
    cancelled=0;unavailableCount=0;returns=new Map();
 }
 pi=index;product=products[pi];stage='choose';view='shopper';pic=0;chosen=[];elapsed=null;fitEdited=false;
 wear=startingPair(pi);want=[...wear];
 const piece=pi===blueIndex?0:1,swap=alternateSize(pi,piece,wear[piece]);
 if(swap)want[piece]=swap;
 trying=[...wear];
}
function beginFitting(){
 if(inRoom)return;
 inRoom=true;
 wear.forEach((size,i)=>returns.delete(railKey(i,size)));
}
const pending=()=>stage==='asked'||stage==='fetch';
const changed=()=>items.map((_,i)=>i).filter(i=>wear[i]!==want[i]);
const summary=(ix,opts=want)=>ix.map(i=>opts[i]+' '+items[i].toLowerCase()).join(' and ');
const pair=(opts=wear)=>'Kurta '+opts[0]+' / Pants '+opts[1];
const railKey=(i,size,look=product)=>look.id+'-'+i+'-'+size;
function toRail(i,size,look=product){
 returns.set(railKey(i,size,look),{style:look.name,colour:look.colour,label:items[i]+' '+size,drawer:(i?'P':'K')+'–'+size});
}
function decideFit(next){
 if(colourTrial){
   for(const i of [0,1])toRail(i,wear[i],products[colourTrial.index]);
   colourTrial=null;
 }else for(const i of chosen)toRail(i,next[i]===wear[i]?want[i]:wear[i]);
 wear=[...next];want=[...wear];stage='done';
}
function otherColour(){
 return products.findIndex((look,index)=>look.name===product.name&&look.colour!==product.colour&&
   want.every((size,i)=>sizesFor(look).includes(size)&&!missing[index][i].has(size)));
}
function requestColour(){
 const index=otherColour();
 if(stage!=='out'||index<0||colourTrial)return;
 colourTrial={index:pi,pic,chosen};
 pi=index;product=products[pi];pic=0;
 // Both pieces travel together even when a size is unchanged.
 chosen=[0,1];waitStarted=Date.now();stage='asked';schedule();
}
function restoreColour(){
 pi=colourTrial.index;product=products[pi];pic=colourTrial.pic;
 chosen=colourTrial.chosen;colourTrial=null;trying=[...wear];stage='out';
}
const idPhoto=i=>'./assets/'+product.id+['','-detail','-fit'][i]+'.jpg';
const captions={
  hoops:['Lilac kurta and tapered salwar','Pleats at the ankle','Front view with sleeves rolled up'],
  farshi:['Short kurta and wide farshi','The checked hem over flats','Curved hem and button placket'],
  note:['Long kurta and cropped pants','Wide collar and side slit','Front view with sleeves down'],
  blue:['Blue kurta and tapered salwar','Side pocket and chambray weave','Collar and rolled sleeves']
};
const photoAlt=i=>product.name+' in '+product.colour+'. '+captions[product.id][i]+'.';
// A failed catalogue asset must never look like a missing garment.
const photoMisses=new Set();
// Defer the catalogue until the fitting is visible on direct links to the window or plan.
const hero=new Image();
hero.id='hero';
hero.className='portrait';
const photoOrder=()=>[0,1,2].filter(i=>!photoMisses.has(idPhoto(i)));
const staffImage=()=>['./assets/floor.jpg','./assets/plan.jpg'].find(src=>!photoMisses.has(src));
function retryPhotos(){
 if(!photoMisses.size)return;
 const focus=document.activeElement===$('#reload-photos');
 photoMisses.clear();
 updateVisual();
 if(modal.open&&$('#uncropped'))displayPhoto(0);
 if(focus) $('.enlarge').focus({preventScroll:true});
}
function handlePhotoLoss(e){
 const im=e.target;
 if(!(im instanceof HTMLImageElement)||!im.isConnected||!im.complete||im.naturalWidth)return;
 if(im.matches('#hero,#photos img,#uncropped')){
   const src=im.getAttribute('src');
   if(!src||photoMisses.has(src))return;
   photoMisses.add(src);
   const onPhoto=document.activeElement?.matches('.enlarge,[data-photo]');
   updateVisual();
   if(modal.open&&$('#uncropped'))displayPhoto(0);
   if(onPhoto&&!modal.open){
     const control=$('.enlarge').hidden?$('#reload-photos'):$('#photos [aria-pressed="true"]')||$('.enlarge');
     if(!control.hidden)control.focus({preventScroll:true});
   }
 }else if(im.closest('.table-photos')){
   recoverTablePhoto(im);
 }else if(im.matches('.choice img')){
   const swatch=document.createElement('i');
   swatch.className='look-colour';
   swatch.style.backgroundColor=products[+im.parentElement.dataset.look].tint;
   im.replaceWith(swatch);
 }else if(im.matches('.guidephoto,.demo-guide .pocket img,.shade-thumb img')){
   im.remove();
 }
}
document.addEventListener('error',handlePhotoLoss,true);
window.addEventListener('online',retryPhotos);
const missingIn=arr=>arr.filter(i=>missing[pi][i].has(want[i]));
const displayedStyle=()=>view==='table'?tableCut:walks()?0:pi;
const oneMissing=(index,original)=>{for(const i of [1,0])for(const n of missing[index][i])if(n!==original[i])return [i,n];return null};
function announce(message){$('#reader').textContent=message}
function revealFocus(el){
 if(!el)return;
 el.focus({preventScroll:true});
 el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}
function moveToStart(el){
 window.scrollTo({top:0,behavior:'instant'});
 revealFocus(el);
}
function animate(el,name){el.classList.remove(name);void el.offsetWidth;el.classList.add(name)}
function updateVisual(){
 document.querySelectorAll('nav [data-act]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.act===(walks()?'window':view))));
 $('#count').hidden=!pending();
 hero.fetchPriority=walks()?'low':'high';
 if(walks())return;
 const staff=view==='staff',loc=$('#location'),gallery=$('#photos'),visual=$('#visual');
 if(!hero.isConnected)visual.prepend(hero);
 const order=staff?[]:photoOrder();
 if(!staff&&!order.includes(pic))pic=order.includes(2)?2:order[0]??0;
 const src=staff?staffImage():order.length?idPhoto(pic):null;
 visual.classList.toggle('staff-visual',staff);
 visual.classList.toggle('no-photo',!src);
 hero.hidden=!src;
 if(!src)hero.removeAttribute('src');
 else if(hero.getAttribute('src')!==src){hero.src=src;animate(hero,'photo-show')}
 hero.classList.toggle('closeup',!staff&&pic===1);hero.classList.toggle('other',!staff&&pic===2);hero.alt=staff?'Concept for the shop floor at Surma':photoAlt(pic);
 hero.classList.toggle('hem',!staff&&pic===1&&['hoops','farshi'].includes(product.id));
 if(staff&&src==='./assets/plan.jpg')hero.alt='Illustrated plan of the shop floor at Surma';
 $('.enlarge').hidden=staff||!src;
 $('#reload-photos').hidden=staff||!!src;
 loc.textContent=staff?'Shop floor':'Room 02';
 $('#tags').hidden=staff;gallery.hidden=order.length<2;
 const key=product.id+':'+order.join('');
 if(gallery.dataset.shots!==key){
   gallery.dataset.shots=key;
   gallery.innerHTML=gallery.hidden?'':order.map(i=>'<button aria-label="'+captions[product.id][i]+'" data-photo="'+i+'"><img alt="" src="'+idPhoto(i)+'"></button>').join('');
 }
 gallery.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.photo===pic)));
 let shown=stage==='review'?trying:['done','out'].includes(stage)?wear:want;
 ['#k','#p'].forEach((t,i)=>{let el=$(t);if(el.textContent!==shown[i])animate(el.parentElement,'flash');el.textContent=shown[i];el.dataset.chars=shown[i].length});
}
const radioState=selected=>'role="radio" aria-checked="'+selected+'" tabindex="'+(selected?'0':'-1')+'"';
function selectRow(i){
 const sizes=sizesFor(product);
 return '<fieldset><legend><span class="between"><span>'+items[i]+'</span><span class="now">In the room &nbsp;<b>'+wear[i]+'</b></span></span></legend><div class="sizes" style="--size-count:'+sizes.length+'" role="radiogroup" aria-label="'+items[i]+' size">'+
 sizes.map(z=>'<button class="size" data-piece="'+i+'" data-size="'+z+'" '+radioState(want[i]===z)+' aria-label="'+items[i]+' '+z+'">'+z+'</button>').join('')+'</div></fieldset>';
}
function choosePanel(){
 const list=changed();
 const intro=pi===blueIndex&&!fitEdited&&wear.every(size=>size==='L')&&want[0]==='M'?'The pants fit. Try a smaller kurta.':'Choose each size separately. One set price.';
 const cta=list.length===0?button('keep','Keep this fit'):button('ask',icon('hanger')+'Request '+summary(list));
 const info=list.length===1?'Keep your '+wear[1-list[0]]+' '+items[1-list[0]].toLowerCase()+' on. We’ll bring just the '+items[list[0]].toLowerCase()+'.':list.length?'We’ll bring both pieces to your fitting room.':'Both pieces are already in the room.';
 return '<div class="between"><span class="eyeline">Room 02 / Demo</span>'+small('looks',icon('swap')+'Change set')+'</div>'+
 '<div class="productline"><h1>'+product.name+'</h1><span class="price">'+product.price+'</span></div>'+
 '<p class="details"><span class="fabric" style="background:'+product.tint+'"></span>'+product.colour+'<i class="sep"></i>'+product.fabric+'</p>'+
 '<p class="intro">'+intro+'</p>'+selectRow(0)+selectRow(1)+
 '<p class="fitnote">'+info+'</p>'+quick(cta)+quiet(small('fit','Fit advice'),...(list.length?[small('keep','Keep '+wear[0]+' + '+wear[1])]:[]),small('guide','Demo guide'));
}
const pendingRail=()=>stage==='asked'?chosen.filter(i=>returns.has(railKey(i,want[i]))):[];
const reqLines=()=>chosen.map(i=>line(items[i]+' '+want[i],stage==='fetch'?'With associate':returns.has(railKey(i,want[i]))?'Return rail':'Drawer '+(i?'P':'K')+'–'+want[i]));
function checkRail(position=0){
 const i=pendingRail()[position];
 if(i===undefined)return;
 const size=want[i];
 const other=size==='M'?'L':'M';
 const alt=products.find(p=>p.colour!==product.colour&&p.name===product.name)||products.find(p=>p.colour!==product.colour);
 const ticket=(label,colour,z,act)=>button('rail-'+act,label+' · '+colour+' · '+items[i]+' '+z,'button secondary');
 const ok=ticket(product.name,product.colour,size,'match');
 const wrongSize=ticket(product.name,product.colour,other,'size');
 const wrongColour=ticket(alt.name,alt.colour,size,'colour');
 dialog('Which label matches?', '<p class="copy">Room 02 needs '+product.name+' in '+product.colour+', '+items[i].toLowerCase()+' '+size+'. Check the actual garment before leaving the rail.</p>'+
 '<div class="rail-check"><strong>Practice labels</strong><br>Compare style, colour and size. Keep the original price tag on.</div>'+
 '<div class="rail-options" data-position="'+position+'">'+(i?[wrongColour,ok,wrongSize]:[wrongSize,wrongColour,ok]).join('')+'</div>'+
 '<p id="rail-clue" class="notice" role="status"></p>'+quiet(small('dismiss','Back to request')));
}
function railVisit(){
 // Separate example. The first M/L pair has already left this sample shop.
 start(0,true);missing[0][0].add('M');missing[0][1].add('L');
 wear=['L','S'];trying=[...wear];want=['L','M'];toRail(1,'M');
 view='staff';manual=true;request();
}
const reqHeading=()=>'<div class="between"><span class="eyeline">Room 02 / '+product.name+'</span><span id="clock"></span></div>';
function comparePieces(){
 const row=(label,i)=>'<div class="match-row" role="radiogroup" aria-label="'+label+' to keep"><strong>'+label+'</strong>'+
 [wear[i],want[i]].map((size,k)=>'<button data-match="'+i+'" data-fit="'+size+'" '+radioState(trying[i]===size)+' aria-label="'+label+' '+(k?'new':'original')+' '+size+'">'+
 '<span>'+(k?'New':'Original')+'</span> '+size+'</button>').join('')+'</div>';
 return '<span class="eyeline">Room 02 / '+product.name+'</span><h1 class="step-title">Which pieces fit?</h1>'+
 '<p class="copy">Keep the pieces you like from either pair. We’ll put the others back.</p>'+
 '<div class="matching">'+items.map(row).join('')+'</div>'+
 '<p class="your-pair">'+pair(trying)+'</p>'+
 quick(button('accept','Keep this pairing'))+
 quiet(small('fit','Fit advice'),small('reject','Keep both originals'));
}
function colourChoice(look){
 return '<button type="button" class="shade-swap" data-act="colour">'+
  '<span class="shade-thumb" style="background:'+look.tint+'"><img src="./assets/'+look.id+'.jpg" alt=""></span>'+
  '<span><strong>Request '+look.colour+'</strong><span>'+summary([0,1])+' ·&nbsp;'+look.price+'</span></span>'+
  '<span aria-hidden="true">→</span></button>';
}
function compareColours(){
 const prior=products[colourTrial.index].colour;
 return '<span class="eyeline">'+product.name+' in '+product.colour+'</span><h1 class="step-title">How’s the fit?</h1>'+
  '<p class="copy">Fit can vary by colour. Try the full set. Reach forward, then sit to check the waist.</p>'+
  slip(line(prior,pair()),line(product.colour,pair(want)))+
  quick(button('accept','Keep '+product.colour),button('reject','Back to '+prior,'button secondary'));
}
function lostPanel(){
 const unavailable=missingIn(chosen),left=chosen.filter(i=>!unavailable.includes(i));
 const message=summary(unavailable),alt=products[otherColour()];
 return '<span class="eyeline">'+product.name+' in '+product.colour+' / Demo</span><h1>Out of stock here</h1>'+
  '<p class="copy">We don’t have the '+message+' in '+product.colour+'. '+(alt?'Would you try both pieces in another colour?':'Check the same set online or choose what to try next.')+'</p>'+
  (alt?colourChoice(alt):'')+
 slip(line('Still in the room',pair()),line('Missing',message))+
 quick(left.length?button('partial','Request only '+summary(left)):productLink('Check Surma online'),button('choose','Choose again','button secondary'))+
 quiet(...(left.length?[productLink('Check online','link')]:[]),small('keep','Keep current fit'),small('staff','See shop floor'));
}
function customer(){
 if(stage==='choose')return choosePanel();
 if(stage==='out')return lostPanel();
 if(pending()){
 const desc=stage==='asked'?(colourTrial?'Keep the '+products[colourTrial.index].colour+' set with you. We’ll bring both pieces in '+product.colour+'.':'The shop team has your request. You can stay in the room.'):'An associate will knock. Reach around the curtain when you’re ready.';
 return reqHeading()+'<h1 class="step-title">'+(stage==='asked'?'Request sent':'On the way')+'</h1><p class="copy">'+desc+'</p>'+
 (colourTrial?slip(line(product.colour,pair(want)),line(products[colourTrial.index].colour,pair())):
  slip(line('Bringing',summary(chosen)),line('In the room',pair())))+
 (manual?'<p class="notice">You’re playing both roles. Switch to the shop floor to continue.</p>':'<p class="fitnote">The demo team will respond automatically. You can also take over on the shop floor.</p>')+
 quick(button('staff','See shop floor'),button('cancel','Cancel request','button secondary'));
 }
 if(stage==='review'){
 if(colourTrial)return compareColours();
 if(chosen.length===2)return comparePieces();
 return '<span class="eyeline">Delivered to Room 02</span><h1 class="step-title">How does it feel?</h1>'+moodTest()+
 slip(line('Original',pair()),line('Trying now',pair(want)))+
 quick(button('accept','Keep '+summary(chosen)),button('reject','Stay with original','button secondary'))+quiet(small('choose','Try another size'));
 }
 return '<span class="eyeline">'+product.name+' in '+product.colour+'</span><h1 class="step-title">That’s your pair</h1><p class="copy">Ready to wrap it up? Check both labels at the demo till. If you’d like more time, take a fit card home.</p>'+
 slip(line('Kurta',wear[0]),line('Pants',wear[1]),line('One set',product.price))+
 quick(button('till','Take to the till'),button('card',icon('wallet')+'My fit card','button secondary'))+
 quiet(small('choose','Adjust fit'),small('looks','Try another set'),small('print','Print fitting kit'));
}
function staffPanel(){
 let html='';
 if(pending()){
   const fromRail=pendingRail().length>0;
   const pickNote=fromRail?'The drawer looks empty. A shopper just handed back the piece you need. Check the rail before reporting a shortage.':colourTrial?'Match both labels to this colour. Leave the '+products[colourTrial.index].colour+' set with her.':'Let her know you’ve got the request. Check the style, colour and size. Leave what fits in the room.';
   html=reqHeading()+'<h1 class="step-title">'+(stage==='asked'?'Pick '+summary(chosen):'Ready to hand over')+'</h1><p class="copy">'+product.name+' in '+product.colour+'. '+(stage==='asked'?pickNote:'Knock once. Wait for her cue, then pass the swap around the closed curtain.')+'</p>'+
   '<div role="status" id="wait-reminder"></div>'+slip(...reqLines())+quick(stage==='asked'?(fromRail?button('pick','Check the return rail'):button('pick','Mark picked up')):button('give','Mark delivered'))+
   quiet(...chosen.map(i=>small('missing'+i,(pendingRail().includes(i)?'Can’t find ':'Missing ')+items[i].toLowerCase())),small('shopper','Back to room'));
 }else if(stage==='review'){
   html='<span class="eyeline">Room 02</span><h1 class="step-title">Delivered</h1><p class="copy">Give her time to try the new fit. Collect only what she hands back.</p>'+slip(line(colourTrial?product.colour:'Delivered',summary(chosen)),line('Wait time',duration(elapsed)))+quick(button('shopper',colourTrial?'Compare both sets':'Compare sizes in the room'));
 }else if(stage==='done'){
   html='<span class="eyeline">Room 02 / Ready to wrap</span><h1 class="step-title">One set, two scans</h1><p class="copy">Check the style and colour on both labels. Scan each size separately and charge for one set if she buys.</p>'+slip(line(product.name,product.colour),line('Sizes',pair()),line('Set total',product.price))+quick(button('till','Check both labels'),button('clear','Clear room','button secondary'))+quiet(small('card','View fit card'));
 }else if(stage==='out'){
   const alt=products[otherColour()];
   html='<span class="eyeline">Room 02 / Missing stock</span><h1 class="step-title">Check another option</h1><p class="copy">'+
    (alt?'Both sizes are here in '+alt.colour+'. Ask if she’d like to try that set before you fetch it.':'Offer to check the product page together.')+
    ' The missing sizes are in the restock list below.</p>'+quick(button('shopper','Return to fitting room'));
 }else{
   html='<span class="eyeline">Shop floor / Room 02</span><h1 class="step-title">Ready for a request</h1><p class="copy">When a shopper asks for a new size, you’ll see the piece, drawer and room number here.</p>'+
   slip(line('Room 02',product.name),line('Current fit',pair()))+quick(button('shopper','Return to fitting room'));
 }
 if(returns.size&&!pendingRail().length){
  html+='<div class="list put-back"><div class="between"><strong>Return to rail</strong>'+small('returned','Mark returned')+'</div>'+
  Array.from(returns.values()).map(r=>'<div class="return-piece"><span>'+r.style+' / '+r.colour+'</span>'+line(r.label,'Drawer '+r.drawer)+'</div>').join('')+'</div>';
 }else if(stage==='done')html+='<p class="fitnote">All pieces accounted for.</p>';
 html+='<div class="list"><strong>Restock list</strong>'+(missed.size?Array.from(missed.values()).map(r=>'<p>'+r.label+' × '+r.count+' / '+r.colour+'</p>').join(''):'<p>No missing sizes this session.</p>')+'</div>';
 const counts=[served+' delivered',...(unavailableCount?[unavailableCount+' unavailable']:[]),...(cancelled?[cancelled+' cancelled']:[]),...(pending()?['1 open']:[])];
 html+='<div class="list service-counts"><span>'+counts.join(', ')+'</span>'+small('mode',manual?'Turn on auto response':'Handle manually')+'</div>';
 html+=quiet(external('./pilot.html#rush','Try two rooms','link'),external('./pilot.html#cost','Cost the trial','link'));
 return html;
}
function draw(options={}){
 updateVisual();
 if(presentStore(options))return;
 windowPick=false;
 beginFitting();
 document.title=(view==='staff'?'Shop floor':'Room 02')+' · The Fit Issue for Surma';
 $panel.innerHTML=view==='shopper'?customer():staffPanel();
 if(!options.still)animate($panel,'enter');
 if(options.focus)revealFocus($panel.querySelector(options.focus));
 else if(options.toTop){const h=$panel.querySelector('h1,h2');if(h)h.tabIndex=-1;moveToStart(h)}
 const focus=$panel.querySelector('h1,h2');announce(focus?.textContent||'');
 tick();
}
function duration(ms){let t=Math.max(0,Math.floor((ms||0)/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
// Keep the original start through pickup and view changes. Only staff see the prompts.
function tick(){
 const x=$('#clock');if(!x)return;
 const ms=Math.max(0,Date.now()-waitStarted);
 const time=duration(ms);
 if(x.textContent!==time)x.textContent=time;
 const status=$('#wait-reminder');
 if(!status)return;
 const message=ms>180000?'Over three minutes. Check in now and ask if she still wants to wait.':
   ms>=60000?'One minute has passed. Give her an update and ask a colleague to cover the other room.':'';
 if(status.textContent===message)return;
 status.textContent=message;
 status.classList.toggle('notice',!!message);
}
function schedule(){
 clearTimeout(scheduled);
 if(!pending()||manual||view==='staff'||modal.open)return;
 scheduled=setTimeout(()=>{if(stage==='asked'){
   const action=$panel.contains(document.activeElement)?document.activeElement.dataset.act:null;
   collect();draw(action?{focus:'[data-act="'+action+'"]'}:{});schedule();
 }else if(stage==='fetch'){deliver();draw({toTop:true})}},stage==='asked'?2400:4000);
}
function collect(){chosen.forEach(i=>returns.delete(railKey(i,want[i])));stage='fetch'}
function deliver(){clearTimeout(scheduled);elapsed=Date.now()-waitStarted;served++;trying=[...want];stage='review'}
function recordMiss(i){
 const key=railKey(i,want[i]);
 const label=product.name+', '+items[i]+' '+want[i];
 missed.set(key,{label,colour:product.colour,count:(missed.get(key)?.count||0)+1});
}
function request(){
 chosen=changed();if(!chosen.length)return;
 fitEdited=true;
 if(missingIn(chosen).length){
   unavailableCount++;stage='out';missingIn(chosen).forEach(recordMiss);
 }else{waitStarted=Date.now();stage='asked';schedule()}
}
// The paper test can cover both curtains. Its room number never changes the live fitting.
const paperChoice=()=>modal.open&&$('#print-room')?.value==='01'?'01':'02';
let printingRoom=null;
function printKit(){
 const room=printingRoom||paperChoice();
 const look=products[displayedStyle()];
 const sizes=sizesFor(look);
 const flags=items.map(label=>'<section class="paper-tag">'+
  '<div class="tag-head"><i></i><h3>'+label+'</h3><span>Room '+room+'</span></div>'+
  '<div class="tag-style"><strong>'+look.name+'</strong><span>'+look.colour+'</span></div>'+
  '<div class="tag-track" style="--size-count:'+sizes.length+'">'+sizes.map(v=>'<b><span>'+v+'</span><i></i></b>').join('')+'</div>'+
  '<div class="clip-key">Clip the edge or circle a size.</div></section>').join('');
 const pocket='<div class="pattern"><section class="pocket-face"><div class="pocket-number">'+room+'</div>'+
  '<h3>Please knock.</h3><p>I’ll let you know when I’m ready.</p>'+
  '<img class="pocket-logo" alt="Surma" src="./assets/surma.svg"></section>'+
  '<div class="tab left-tab">Fold back</div><div class="tab right-tab">Fold back</div><div class="tab bottom-tab">Fold back</div>'+
  '<div class="check-ruler"><span></span>30 mm at actual size</div></div>';
 const steps='<div class="kit-steps">'+
  '<section><h3>01 &nbsp; Test the reach</h3><p>Tape the tabs to a board where two curtains overlap. Face the pocket out. Leave the top open. Can you reach it from the bench?</p></section>'+
  '<section><h3>02 &nbsp; Hide the size</h3><p>Use a 25 mm paper clip to mark '+(look.id==='blue'?'M on the kurta':'L on the pants')+'. Slip the tag in to the dark line. Check from outside that the size is hidden.</p></section>'+
  '<section><h3>03 &nbsp; Bring the swap</h3><p>Say “I’ve got your tag.” Shield the clip. Use one apron pocket per room. Check the labels in private. Knock and wait for a reply.</p></section></div>';
 const card='<div class="paper-card"><section class="take-home"><div><img class="brand" alt="Surma" src="./assets/surma.svg"><strong>My fit</strong></div>'+
  '<h3>'+look.name+'</h3><p>'+look.colour+' / '+look.fabric+'</p>'+
  '<div class="sizes-in-ink">Kurta <span></span> Pants <span></span></div>'+
  '<p class="home-how">The QR code carries only the product link.<br>On surma.in, tap “Want Different Sizes”.</p></section>'+
  '<section class="colour-home"><div class="wear-with">I’ll wear it with <span></span></div>'+
  '<div class="swatch-half"><div class="patch">Attach fabric here</div><strong>Match at home</strong></div>'+
  '<a href="'+source(look)+'" target="_blank" rel="noopener noreferrer"><img alt="Product QR" src="./assets/'+look.id+'-qr.png">Open this set</a></section>'+
  '<div class="shade-band" style="background:'+look.tint+'"><div><img alt="Surma" src="./assets/surma.svg"><strong>'+look.colour+'</strong></div></div></div>';
 $('#paper').innerHTML='<header class="print-head"><img alt="Surma" src="./assets/surma.svg"><h2>The fitting pocket</h2><strong>Room '+room+' &nbsp; / &nbsp; A4</strong></header>'+
  '<div class="cut-line"><span>Print at 100% on opaque card.</span><span>Cut on solid outlines.</span><span>Fold on dashed lines.</span></div>'+
  '<div class="printpair">'+flags+pocket+'</div>'+steps+
  '<div class="card-head"><strong>Take the colour home</strong><span>Offer a clean matching offcut. Ask before writing her sizes.</span></div>'+card+
  '<footer class="kit-foot"><span>The Fit Issue &nbsp; / &nbsp; BRICK &amp; BOLD</span><span>Fold the sizes over the swatch. Write a styling tip beside the colour strip if she asks.</span></footer>';
}
const imageReady=async url=>{const im=new Image();im.src=url;await im.decode();return im};
async function loadCardArt(p){
 const front=imageReady('./assets/'+p.id+'.jpg').catch(()=>imageReady('./assets/'+p.id+'-fit.jpg'));
 return Promise.all([imageReady('./assets/'+p.id+'-qr.png'),imageReady('./assets/surma.svg'),front,imageReady('./assets/'+p.id+'-detail.jpg').catch(()=>null),...[400,500,600].map(w=>document.fonts.load(w+' 32px Outfit'))]);
}
function makeCard(canvas,p,fit,[qr,logo,photo,detail]){
 const ctx=canvas.getContext('2d');canvas.width=1200;canvas.height=810;
 canvas.setAttribute('aria-label',p.name+' in '+p.colour+'. '+(fit?pair(fit):'Outfit and fabric detail, no sizes.'));
 ctx.fillStyle='#fffaf2';ctx.fillRect(0,0,1200,810);
 const w=452;const cropped=photo.height*w/810;
 ctx.drawImage(photo,(photo.width-cropped)/2,0,cropped,photo.height,0,0,w,810);
 ctx.drawImage(logo,513,57,224,63);
 const label=(txt,x,y,sz,wt=500,c='#211918')=>{ctx.fillStyle=c;ctx.font=wt+' '+sz+'px Outfit, Arial';ctx.fillText(txt,x,y)};
 label(fit?'MY FIT CARD':'THE LOOK',fit?943:987,94,28,600,'#822334');
 label(p.name,510,245,76);label(p.colour+' / '+p.fabric,513,305,34,400);
 ctx.fillStyle=p.tint;ctx.fillRect(515,357,624,8);
 if(fit){
   label('Kurta',515,442,34);label('Pants',836,442,34);
   label(fit[0],512,546,91,600);label(fit[1],834,546,91,600);
 }else{
   const crop={hoops:[.49,.37,.36],farshi:[.51,.33,.42],note:[.55,.15,.61],blue:[.52,.36,.77]}[p.id];
   const image=detail||photo,[x,y,fraction]=detail?crop:[.5,.45,.46];
   const sw=image.width*fraction,sh=sw*180/624;
   ctx.drawImage(image,image.width*x-sw/2,image.height*y-sh/2,sw,sh,515,388,624,180);
 }
 ctx.imageSmoothingEnabled=false;ctx.drawImage(qr,951,588,188,188);ctx.imageSmoothingEnabled=true;
 const note=shoeNote(p);
 if(note){
   canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' '+note);
   const words=note.split(' ');let first='',second='';
   ctx.font='500 28px Outfit, Arial';
   for(const word of words){
     if(!second&&ctx.measureText((first+' '+word).trim()).width<412)first=(first+' '+word).trim();
     else second=(second+' '+word).trim();
   }
   label(first,512,616,28,500,'#822334');label(second,512,653,28,500,'#822334');
   label('Find this set on surma.in',512,708,26);
   label(fit&&fit[0]===fit[1]?'Choose '+fit[0]+' for both pieces.':'Tap “Want Different Sizes”',512,748,25,500,'#625455');
   return;
 }
 label('Find this set on surma.in',512,635,31);
 label(fit&&fit[0]===fit[1]?'Choose '+fit[0]+' for both pieces.':'Tap “Want Different Sizes”',512,683,30,500,'#822334');
 label('BRICK & BOLD  /  STORE CONCEPT',512,751,22,600,'#685e55');
}
function dialog(title,content){clearTimeout(scheduled);dialogSeq++;$('#inside').innerHTML='<h2 id="modal-title">'+title+'</h2>'+content;if(!modal.open)modal.showModal();modal.scrollTop=0;return dialogSeq}
function showPhoto(){
 dialog(product.name+' / '+product.colour,'<figure class="whole-photo"><img id="uncropped" alt=""><figcaption>'+
  '<button data-act="previous-photo" aria-label="Previous photo">'+icon('photo-arrow')+'</button>'+
  '<p id="photo-label" role="status" aria-atomic="true"></p>'+
  '<button data-act="next-photo" aria-label="Next photo">'+icon('photo-arrow')+'</button>'+
  '</figcaption></figure>');
 displayPhoto(0);
}
function displayPhoto(step){
 const image=$('#uncropped');
 if(!modal.open||!image)return;
 const names=captions[product.id],order=photoOrder();
 if(!order.length){
   modal.close();
   $('#reload-photos').focus({preventScroll:true});
   announce('Photos unavailable. You can still choose a size.');
   return;
 }
 const pos=(Math.max(order.indexOf(pic),0)+step+order.length)%order.length;
 pic=order[pos];
 image.alt=photoAlt(pic);
 if(image.getAttribute('src')!==idPhoto(pic))image.src=idPhoto(pic);
 const single=order.length===1;
 for(const arrow of modal.querySelectorAll('.whole-photo button')){
   if(single&&document.activeElement===arrow)modal.querySelector('.close').focus();
   arrow.hidden=single;
 }
 $('#photo-label').textContent=(pos+1)+' / '+order.length+' · '+names[pic];
 if(step)updateVisual();
}
function showCard(){
 const look=product,sizes=[...wear],confirmed=stage==='done',shopper=view==='shopper';
 const n=dialog('My fit card','<canvas id="cardart" width="1200" height="810" role="img" aria-label="Preparing your card"></canvas>'+
 shoeMenu('card-shoes')+'<p class="shoe-note" aria-live="polite"></p>'+
  '<label class="card-choice"><input type="checkbox" id="card-sizes" autocomplete="off" '+(confirmed&&shopper&&!omitSizes?'checked ':'')+'disabled><span>'+(shopper?(confirmed?'Include my sizes':'Include the sizes in the room'):'Include sizes with her permission')+'</span></label>'+
 '<p class="card-hint" role="status"></p>'+
 quick('<button class="button" data-act="download" disabled>Save as image</button>',button('print','Print fitting kit','button secondary'))+quiet(productLink('View this set on Surma','link')));
 const canvas=$('#cardart'),toggle=$('#card-sizes'),save=$('#inside [data-act=download]'),hint=$('#inside .card-hint');
 loadCardArt(look).then(art=>{
   if(n!==dialogSeq||!modal.open||!canvas.isConnected)return;
   function preview(){
     const fit=toggle.checked?sizes:null;
     makeCard(canvas,look,fit,art);
     const note=$('#inside .shoe-note');
     note.hidden=!shoe;note.textContent=shoeNote(look);
     hint.textContent=!fit?'Save the look for a second opinion. The image and link leave out both sizes.':
       !confirmed?'These are the sizes already in the room. Confirm your pair to save a swap.':
       'The sizes appear on the image only. Untick to save just the look.';
     save.textContent=fit?'Save my fit':'Save the look';
   }
   $('#card-shoes').addEventListener('change',e=>{shoe=e.target.value;preview()});
   toggle.addEventListener('change',()=>{if(shopper)omitSizes=!toggle.checked;preview()});
   preview();toggle.disabled=false;save.disabled=false;
 }).catch(()=>{
   if(n!==dialogSeq||!$('#cardart'))return;
   const details=toggle.checked?[line('Kurta',sizes[0]),line('Pants',sizes[1])]:[];
   $('#card-shoes').closest('label').remove();$('#inside .shoe-note').remove();
   canvas.outerHTML=slip(line(look.name,look.colour),...details);
   hint.textContent='The image couldn’t load. Open the set on Surma or print the blank card in the fitting kit.';
   toggle.closest('label').remove();save.remove();
 });
}
function showGuide(){
 if(colourTrial)return dialog('Trying another colour','<p class="copy">Keep the '+products[colourTrial.index].colour+' set in the room while you try both pieces in '+product.colour+'. Fit can vary between colours. Choose one complete set before saving your card.</p>'+quick(button('dismiss','Back to demo')));
 const index=displayedStyle(),look=products[index],original=index===pi?wear:startingPair(index);
 const miss=oneMissing(index,original);
 const blue=index===blueIndex,change=blue?0:1;
 const available=alternateSize(index,change,original[change]);
 const article=blue?(available==='4XL'?'a ':'an '):'';
 const request=available?'Keep the '+original[1-change]+' '+items[1-change].toLowerCase()+' and request '+article+available+' '+items[change].toLowerCase()+'.':'Try changing the other piece or keep both sizes.';
 const service=manual?'Switch to Shop floor to deliver the swap.':'Wait a few seconds or switch to Shop floor to deliver the swap yourself.';
 const step=(label,desc)=>'<p><strong>'+label+'</strong> '+desc+'</p>';
 dialog('Try a fitting','<div class="demo-guide">'+
 (blue?step('Breezy Blue.','In a '+external(source(look)+'#pdp-reviews','review on Surma')+', a shopper liked her L pants and wished she’d chosen an M kurta.'):step('Start at the window.','Flip the tag, compare the hems and take a set into Room 02.'))+
 step('Try '+look.name+'.',request+' '+service)+
 (miss?step('See what’s out of stock.','Request the '+miss[1]+' '+items[miss[0]].toLowerCase()+'. Check the restock list on Shop floor.'):'')+
 step('Check both labels.','Take your fit to the till for one set price. Or save a fit card for later.')+
 '<div class="pocket"><img src="./assets/pocket.jpg" alt="Only the top of a yellow pants tag shows above the curtain pocket"><div><h3>Try it on paper</h3><p>Clip a size. Slide the tag in until the dark line meets the pocket edge. Is the size hidden?</p>'+
 '<label class="paper-room">Print for <select id="print-room"><option value="02">Room 02</option><option value="01">Room 01</option></select></label></div></div></div>'+
 quick(button('dismiss','Back to demo'),button('print','Print fitting kit','button secondary'))+
 quiet(external('./pilot.html#study','Run a fitting test','link'),external('./pilot.html#evidence','Field report','link'))+
 '<p class="tip">Both roles run on your device. Sample stock only. No orders.</p>');
}
function showLooks(){dialog('Choose a set',products.map((p,j)=>'<button class="choice" data-look="'+j+'" aria-pressed="'+(j===pi)+'"><img src="./assets/'+p.id+'.jpg" alt=""><span><strong>'+p.name+'</strong>'+p.colour+' / '+p.price+'</span>'+(pi===j?icon('tick'):'')+'</button>').join('')+'<p class="copy">Try a kurta swap in Breezy Blue or a pants swap in the other sets. Save your fit card before changing sets.</p>')}
function showCredits(){dialog('About the concept','<div class="credits"><p class="copy">The Fit Issue is an independent proposal for BRICK &amp; BOLD. This demo uses sample inventory and does not send orders to Surma.</p><h3>Product photography and styling</h3>'+products.map(p=>external(source(p),'Surma, '+p.name+' in '+p.colour)).join('')+external('https://surma.in/','Surma wordmark and online store')+'<p class="copy">Prices reflect the catalogue on 28 December 2026. Check the official store for current sizes and availability.</p><h3>Store concepts</h3><p class="copy">The shop window, floor plan, fabric table and curtain pocket are AI concept images made for this study. The plan shows a proposed layout without a fixed scale.</p><h3>Typefaces</h3>'+external('./assets/outfit-OFL.txt','Outfit licence')+external('./assets/montserrat-OFL.txt','Montserrat licence')+'</div>')}
modal.addEventListener('close',()=>{if(!modal.open){dialogSeq++;schedule()}});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('keydown',e=>{
 if(!$('#uncropped')||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();displayPhoto(e.key==='ArrowRight'?1:-1);
});
$panel.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||!e.target.matches('[role="radio"]'))return;
 const row=[...e.target.closest('[role="radiogroup"]').querySelectorAll('[role="radio"]')];
 const i=row.indexOf(e.target),n=row.length;
 const next={ArrowRight:i+1,ArrowDown:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:n-1}[e.key];
 if(typeof next!=='number')return;
 e.preventDefault();
 row[(next+n)%n].click();
 document.activeElement.scrollIntoView({block:'nearest',inline:'nearest'});
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const a=b.dataset.act,d=b.dataset;
 if(tillAction(b))return;
 if(walkAction(a,d))return;
 if(d.match!==undefined&&stage==='review'&&chosen.length===2){
    const i=+d.match;
    if(![wear[i],want[i]].includes(d.fit))return;
    trying[i]=d.fit;
    draw({still:true,focus:'[data-match="'+i+'"][data-fit="'+d.fit+'"]'});
    announce('Your pairing. '+pair(trying));return;
 }
 if(d.photo!==undefined){pic=+d.photo;updateVisual();$('[data-photo="'+pic+'"]')?.focus({preventScroll:true});return}
 if(d.piece!==undefined&&stage==='choose'){
    fitEdited=true;
    want[+d.piece]=d.size;draw({still:true,focus:'[data-piece="'+d.piece+'"][data-size="'+d.size+'"]'});announce('Selected '+pair(want));return;
 }
 if(d.look!==undefined){modal.close();if(+d.look!==pi)start(+d.look);draw({toTop:true});return}
 switch(a){
 case 'resume':modal.close();view='shopper';schedule();return draw({toTop:true});
 case 'guide':return showGuide();
 case 'enlarge':if(view==='shopper'&&photoOrder().length)showPhoto();return;
 case 'reload-photos':retryPhotos();return;
 case 'previous-photo':return displayPhoto(-1);
 case 'next-photo':return displayPhoto(1);
 case 'fit':return dialog(product.name+' fit','<img class="guidephoto" src="'+idPhoto(1)+'" alt="Detail of '+product.name+'"><p class="copy">'+product.cut+'</p>'+quick(button('dismiss','Back to the fitting room'))+quiet(productLink('See Surma’s size guide','link')));
 case 'dismiss':return modal.close();
 case 'card':return showCard();
 case 'credits':return showCredits();
 case 'looks':return showLooks();
 case 'print':{
   printingRoom=paperChoice();
   if(modal.open)modal.close();
   printKit();
   await Promise.allSettled([...Array.from($('#paper').querySelectorAll('img'),i=>i.decode()),...[400,500,600].map(n=>document.fonts.load(n+' 14px Outfit'))]);
   window.print();return;
 }
 case 'download':{
   const name=($('#card-sizes').checked?'fit-card-':'look-')+product.id+'.png';$('#cardart').toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000)},'image/png');return;
 }
 case 'staff':case 'shopper':view=a;schedule();break;
 case 'reset':resetVisit();break;
 case 'rail-start':modal.close();railVisit();break;
  case 'blue-visit':modal.close();start(blueIndex);break;
 case 'clear':shoe='';omitSizes=false;windowPick=false;tagSize='M';tableCut=0;start(0);break;
 case 'returned':returns.clear();break;
 case 'mode':manual=!manual;schedule();break;
 case 'ask':if(stage!=='choose')return;request();break;
 case 'colour':requestColour();break;
 case 'partial':if(stage!=='out')return;missingIn(chosen).forEach(i=>want[i]=wear[i]);request();break;
 case 'choose':case 'cancel':
   clearTimeout(scheduled);
   receiptShown=false;fitEdited=true;
   if(stage==='fetch'||stage==='review')chosen.forEach(i=>toRail(i,want[i]));
   if(pending())cancelled++;
   if(colourTrial){restoreColour();break}
   stage='choose';view='shopper';break;
 case 'missing0':case 'missing1':case 'absent0':case 'absent1':{
   if(!pending())return;const i=Number(a.slice(-1));if(!chosen.includes(i))return;
   if(a.startsWith('missing')&&pendingRail().includes(i)){
     dialog('Check both places first','<p class="copy">The return rail lists '+product.name+' in '+product.colour+', '+items[i].toLowerCase()+' '+want[i]+'. Check there and in drawer '+(i?'P':'K')+'–'+want[i]+' before marking it unavailable.</p>'+quick(button('dismiss','Back to request'),button('absent'+i,'Missing in both','button secondary')));return;
   }
   if(a.startsWith('absent'))modal.close();
   clearTimeout(scheduled);
   returns.delete(railKey(i,want[i]));
   if(stage==='fetch')chosen.filter(j=>j!==i).forEach(j=>toRail(j,want[j]));
   unavailableCount++;missing[pi][i].add(want[i]);recordMiss(i);
   if(colourTrial)restoreColour();else stage='out';
   break;
 }
 case 'rail-colour':case 'rail-size':{
   if(!modal.open||!$('#rail-clue')||!pendingRail().length)return;
   $('#rail-clue').textContent=a==='rail-size'?'Right style and colour, wrong size. Check the size again.':'Check the style and colour. Keep every piece in the requested set.';
   $('#rail-clue').scrollIntoView({block:'nearest'});return;
 }
 case 'rail-match':{
   if(!modal.open||!$('#rail-clue')||stage!=='asked'||!pendingRail().length)return;
   const next=Number($('#inside .rail-options').dataset.position)+1;
   // Commit both rail movements together so backing out never loses a piece.
   if(next<pendingRail().length)return checkRail(next);
   modal.close();collect();break;
 }
 case 'pick':if(stage!=='asked')return;if(pendingRail().length)return checkRail();collect();break;
 case 'give':if(stage!=='fetch')return;deliver();break;
 case 'accept':if(stage!=='review')return;decideFit(trying);break;
 case 'reject':
   if(stage!=='review')return;
   if(colourTrial){chosen.forEach(i=>toRail(i,want[i]));restoreColour()}
   else decideFit(wear);
   break;
 case 'keep':want=[...wear];stage='done';break;
 default:return;
 }
 draw({toTop:true});
});
window.addEventListener('beforeprint',printKit);
window.addEventListener('afterprint',()=>{printingRoom=null});
function previewPair(route){
 if(protectFitting())return;
 if(stage!=='done'){
   // Only a fresh demonstration can use the slide's sample M/L pair.
   // Never replace a visitor's work or check out a piece marked missing.
   if(fitEdited||pi!==0||windowPick||wear[0]!=='M'||want[1]!=='L'){
     dialog('Choose your pair first','<p class="copy">Your '+product.name+' fitting is still open. Confirm which two pieces to keep in Room 02, then '+(route==='card'?'save your card.':'take them to the till.')+'</p>'+quick(button('resume','Return to Room 02')));
     return;
   }
   start(0);
   wear=['M','L'];want=[...wear];stage='done';
 }
 if(route==='card'){view='shopper';draw({toTop:true});showCard()}
 else{view='staff';draw({toTop:true});openTill()}
}
function protectFitting(){
 if(!pending()&&stage!=='review')return false;
 const message=stage==='review'?(colourTrial?'Both colours are in Room 02. Choose which set to keep.':'Your swap is in Room 02. Try both sizes and choose the pieces to keep.'):'Your request is still open. Finish the swap or cancel it in Room 02 before moving on.';
 dialog('One swap in progress','<p class="copy">'+message+'</p>'+quick(button('resume','Return to Room 02')));
 return true;
}
function resetVisit(){
 photoMisses.clear();
 const route=location.hash.slice(1);
 start(route==='kurta'?blueIndex:0,true);
 if(route==='rail')railVisit();else if(isWalk(route))view=route;
}
function tryBlue(){
 if(protectFitting())return;
 if(pi!==blueIndex){
  if(pi!==0||fitEdited||stage!=='choose'||windowPick){
   dialog('Try a different set?','<p class="copy">The kurta swap starts a new fitting in Breezy Blue. Keep your current fitting if you’d like to save your card first.</p>'+quick(button('resume','Keep my fitting'),button('blue-visit','Try Breezy Blue','button secondary')));
   return;
  }
  start(blueIndex);
 }
 view='shopper';draw({toTop:true});
}
resetVisit();
window.addEventListener('hashchange',()=>{
 const next=location.hash.slice(1);
 if(next==='rail'){
   if(protectFitting())return;
   if(modal.open)modal.close();
   if(fitEdited||stage!=='choose'||windowPick||pi!==0){
     dialog('Start the rail example?','<p class="copy">This starts a new sample fitting. Save your card first if you want to keep it.</p>'+quick(button('resume','Keep my visit'),button('rail-start','Start the example','button secondary')));return;
   }
   railVisit();draw({toTop:true});return;
 }
 if(next&&!isWalk(next)&&!['till','kurta','card'].includes(next))return;
 if(modal.open)modal.close();
 if(isWalk(next))walkAction(next,{});
 else if(next==='kurta')tryBlue();
 else if(next==='till'||next==='card')previewPair(next);
 else if(!next){view='shopper';schedule();draw({toTop:true})}
});
if(['#till','#card'].includes(location.hash))previewPair(location.hash.slice(1));else draw();
setInterval(tick,500);
