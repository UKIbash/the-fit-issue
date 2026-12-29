'use strict';
// Storefront and fabric table share the fitting room's single, anonymous visit.
let tagSize='M', tableCut=0, windowPick=false;
const isWalk=v=>['window','table','plan'].includes(v);
const walks=()=>isWalk(view);
let stopIndex=0;
// The illustrated route is a paper-service example. It never edits a fitting or sample stock.
const stops=[
 ['The window','The pants tag flips from M to L. The kurta stays M. Silver Hoops still costs ₹2,990.',
  'If the last L sells','Check the drawers. Change the display to a pair the shop can still offer.'],
 ['The fabric table','She mentions her silver juttis. Let her feel both hems. Offer to bring the tapered salwar and wide farshi to her room.',
  'If she wants to browse alone','Point out the fitting rooms and step back. Leave both cuts in reach and both prices in view.'],
 ['Room 02','The pants pinch as she sits on the bench inside. She clips L on the pants tag and slips it into the curtain pocket.',
  'If both rooms need help','Acknowledge both tags. Cover the clips and use one apron pocket per room. Ask a colleague to watch for new tags while you fetch the pieces.'],
 ['The size drawers','The associate matches “Silver Hoops, Lilac, L” to the pants label. She brings only the pants to Room 02, knocks and waits.',
  'If the drawer is empty','Tell her right away. If both sizes are available in another colour, ask if she’d like to try that set. Record the missing piece.'],
 ['The till','The M kurta and L pants go on one receipt. Two labels, one charge of ₹2,990.',
  'If she wants to think it over','Offer a swatch. Add sizes only if she asks. If she wants advice, write “I’d pick the tapered hem for your silver juttis.”']
];
function showPlan(){
 return '<div class="plan-art" role="group" aria-label="Select a stop in the store">'+
 '<img src="./assets/plan.jpg" width="1254" height="1254" alt="The window sits left of the entrance. Walk around the steel table to the two fitting rooms at the back. The open room shows the bench inside. Size drawers line the left wall. The till is by the door.">'+
 stops.map(([title],i)=>'<button class="pin" data-stop="'+i+'" aria-label="'+(i+1)+'. '+title+'" aria-controls="stop-story">'+(i+1)+'</button>').join('')+
 '</div><div class="welcome plan-copy">'+
 '<div class="plan-kicker"><p>A visit without a phone</p><span id="stop-n"></span></div>'+
 '<div id="stop-story" role="status" aria-atomic="true"></div>'+
 '<div class="plan-controls"><button class="button secondary" data-act="plan-back">Back</button>'+
 '<button class="button" data-act="plan-next"></button></div>'+
 '<p class="hint">Select a number to explore the store.</p></div>';
}
function mountPlan(){
 const drawing=$('.plan-art img');
 const missingDrawing=()=>{
   if(!drawing.isConnected)return;
   drawing.hidden=true;
   $('#walk').classList.add('plan-list');
 };
 drawing.addEventListener('error',missingDrawing,{once:true});
 if(drawing.complete&&!drawing.naturalWidth)missingDrawing();
 setStop(stopIndex);
}
function setStop(i){
 const [title,story,issue,response]=stops[i];
 stopIndex=i;
 document.querySelectorAll('[data-stop]').forEach(pin=>pin.setAttribute('aria-pressed',String(+pin.dataset.stop===i)));
 $('#stop-n').textContent='0'+(i+1)+' / 0'+stops.length;
 $('#stop-story').innerHTML='<h1>'+title+'</h1><p>'+story+'</p><h2>'+issue+'</h2><p>'+response+'</p>';
 $('[data-act="plan-back"]').disabled=!i;
 $('[data-act="plan-next"]').textContent=i===stops.length-1?'Try the fitting room':'Next · '+stops[i+1][0];
}
const cutNames=['Tapered','Wide'];
// A volunteered detail stays in this fitting only. The QR always points to the product.
let shoe='';
const shoeLabels={juttis:'Silver juttis',trainers:'Trainers',heels:'Low heels'};
const hemNotes={
 hoops:{juttis:'I’d pick the tapered hem for your silver juttis.',trainers:'Try the tapered hem just above your trainers.',heels:'Try the ankle pleats with your low heels.'},
 farshi:{juttis:'Let the wide hem skim your silver juttis.',trainers:'Check the wide hem clears your trainer soles.',heels:'Walk in your low heels to check the wide hem.'},
 note:{juttis:'Try the cropped pants with your silver juttis.',trainers:'Let the cropped hem show your trainers.',heels:'Try the cropped hem with your low heels.'}
};
const shoeNote=look=>shoe?hemNotes[look.id==='blue'?'hoops':look.id][shoe]:'';
function shoeMenu(id){
 return '<label class="styling" for="'+id+'"><span>My shoes <small>Optional</small></span><select id="'+id+'"><option value="">Skip the note</option>'+Object.entries(shoeLabels).map(([key,val])=>'<option value="'+key+'" '+(shoe===key?'selected':'')+'>'+val+'</option>').join('')+'</select></label>';
}
const cutGuide=[
  'The lilac salwar narrows at the ankle. Slip your phone into a pocket and sit down. Does the waist still feel right?',
  'Turn up the hem. The checks are woven into the cloth. Try the wide farshi with your shoes and see where it falls.'
];
const trialNotes=[
  ['Sit with your phone in a pocket.','A waistband that feels fine in the mirror can pinch on the ride home. Try sitting on the bench before you decide.'],
  ['Take a few steps in your flats.','The wide folds are meant to skim the floor. Check the hem as you walk, then sit to feel the elasticated back.'],
  ['Reach for the top shelf.','Try the sleeves folded up, then reach forward. For a closer fit, try one size down in the kurta and keep your usual pants.'],
  ['Reach both arms forward.','Does the kurta pull across your back? Try the same movement in both sizes before you decide.']
];
// The physical panel has two faces. A missing piece retires its example pairing.
function windowSizes(){
 if(missing[0][0].has('M'))return [];
 return sampleOrder.filter(size=>!missing[0][1].has(size)).slice(0,2);
}
function updateWindow(){
 const faces=windowSizes(), sign=$('#flip-letter'), tag=$('#turn-tag'), key=$('#turn-key');
 if(!faces.length)return;
 if(!faces.includes(tagSize))tagSize=faces[0]||'M';
 const next=faces.find(s=>s!==tagSize);
 const old=$('#flip-out');
 old.textContent=sign.textContent;
 old.dataset.chars=old.textContent.length;
 sign.textContent=tagSize;
 sign.dataset.chars=tagSize.length;
 tag.disabled=key.hidden=!next;
 tag.setAttribute('aria-label','Pants '+tagSize+(next?'. Flip to '+next:''));
 key.textContent=!next?'':next==='M'?'Flip back to M':'Flip the tag to '+next;
 $('#window-result').textContent=!next?'Only '+tagSize+' pants are left for this set. Compare both cuts inside.':
  tagSize==='M'&&next?'Both pieces are M. Try '+next+' pants.':
  'M kurta, '+tagSize+' pants. Same price.';
}
function showWindow(){
 if(!windowSizes().length){
   return '<div class="window-frame"><div class="glass"><img src="./assets/floor.jpg" alt="Two sets on the fabric table inside the store."></div></div>'+
   '<div class="welcome"><p class="place">At the window</p><h1>We’re changing the display.</h1>'+
   '<p class="lead">The lilac M kurta is out of stock here. Step inside to try another size or compare the two cuts.</p>'+
   button('table','Step inside')+'</div>';
 }
 return '<div class="window-frame"><div class="glass"><img src="./assets/window.jpg" alt="Silver Hoops in Lilac. The cream kurta tag stays on M. The window reads Pick each size. ₹2,990 for the set." width="1672" height="941">'+
 '<span class="backup-shirt">Kurta <strong>M</strong></span>'+
 '<button id="turn-tag" data-act="flip"><span id="flip-out" aria-hidden="true"></span><span id="flip-letter"></span></button></div></div>'+
 '<div class="welcome"><p class="place">At the window</p><h1>Which two are yours?</h1>'+
 '<div class="labelled"><strong>Silver Hoops</strong><span>'+products[0].price+' for the set</span></div>'+
 '<p class="lead" id="window-result" role="status"></p>'+
 '<div class="street-steps"><button class="button yellow" data-act="flip" id="turn-key"></button>'+
 button('table','Step inside')+'</div>'+
 '<p class="hint">Choose your kurta and pants sizes separately.</p></div>';
}
function mountWindow(){
 const photo=$('.glass img');
 const recover=()=>{
   if(!photo.isConnected)return;
   photo.hidden=true;
   const holder=photo.parentElement;
   if(holder.querySelector('#turn-tag'))holder.classList.add('tag-pair');
   else{holder.parentElement.hidden=true;$('#walk').classList.add('no-window')}
 };
 photo.addEventListener('error',recover,{once:true});
 if(photo.complete&&!photo.naturalWidth)recover();
 updateWindow();
}
function switchTable(i){
 tableCut=i;
 const p=products[i];
 document.querySelectorAll('[data-cut]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.cut===i)));
 const strip=$('#cut-description');
 strip.innerHTML='<div class="labelled"><strong>'+p.name+'</strong><span>'+p.price+'</span></div><p class="copy">'+(shoeNote(p)||cutGuide[i])+'</p>';
 $('#other-cut').textContent=i?'Compare the tapered cut':'Compare the wide cut';
 $('#take-in').textContent='Try '+p.name;
}
document.addEventListener('change',e=>{
 if(e.target.id!=='table-shoes')return;
 shoe=e.target.value;switchTable(tableCut);
});
function recoverTablePhoto(im){
 const photos=im.closest('.table-photos');
 im.hidden=true;
 photos.classList.add(im.closest('.table-scene')?'no-floor':'no-detail');
 $('#walk.table .lead').textContent='Choose a cut to compare the fit of the two sets.';
 const focused=photos.querySelector('button:focus');
 if(focused&&!focused.getClientRects().length){
   const target=[...photos.querySelectorAll('button[aria-pressed="true"]')].find(b=>b.getClientRects().length);
   target?.focus({preventScroll:true});
 }
}
function showTable(){
 return '<div class="table-photos"><div class="table-scene"><img src="./assets/floor.jpg" alt="Proposed touch table with the lilac tapered salwar beside wide sage checks.">'+
 cutNames.map((name,i)=>'<button class="pick-cut" data-cut="'+i+'" aria-label="Compare the '+name.toLowerCase()+' cut">'+name+'</button>').join('')+
 '</div><div class="samples" role="group" aria-label="Compare the hems in Surma’s catalogue">'+
 '<button class="hem-button" data-cut="0" aria-label="Choose the tapered lilac salwar"><img src="./assets/hoops-detail.jpg" alt="The Silver Hoops salwar narrows at the ankle"><span class="cut-name">Tapered</span></button>'+
 '<button class="hem-button" data-cut="1" aria-label="Choose the wide checked farshi"><img src="./assets/farshi-detail.jpg" alt="The wide Sudoku Farshi trousers fall over the shoes"><span class="cut-name">Wide</span></button></div></div>'+
 '<div class="welcome">'+small('window','Back to the window')+
 '<h1>Which shoes would you wear with these?</h1>'+
 '<p class="lead">Tap a hem to compare cuts. Pick your shoes for a note on your card.</p>'+shoeMenu('table-shoes')+
 '<div id="cut-description" aria-live="polite"></div><button class="link" id="other-cut" data-act="other-cut"></button><button class="button" id="take-in" data-act="take"></button>'+
 '<p class="hint">Each pair comes with its own matching kurta.</p></div>';
}
function presentStore(options){
 const browsing=walks();
 $('#stage').hidden=browsing;
 const cardTool=$('.tools [data-act="card"]');
 cardTool.hidden=browsing||!!colourTrial;
 const walk=$('#walk');
 walk.hidden=!browsing;
 if(!browsing){walk.replaceChildren();return false}
 const outside=view==='window',plan=view==='plan';
 walk.className=plan?'plan':outside?'street':'table';
 walk.innerHTML=plan?showPlan():outside?showWindow():showTable();
 if(plan)mountPlan();else if(outside)mountWindow();else switchTable(tableCut);
 document.title=(plan?'Store plan':outside?'Window':'Cut table')+' · The Fit Issue for Surma';
 if(!options.still)animate(walk,'enter');
 if(options.toTop){
   const target=walk.querySelector(plan?'.pin[aria-pressed="true"]':'h1');
   if(!plan)target.tabIndex=-1;
   moveToStart(target);
 }
 return true;
}
function moodTest(){
 const [title,advice]=trialNotes[pi===blueIndex&&chosen[0]===1?0:pi];
 return '<section class="trial"><h2>'+title+'</h2><p>'+advice+'</p></section>';
}
function walkAction(act,data){
 if(view==='plan'&&(data.stop!==undefined||act==='plan-next'||act==='plan-back')){
   const i=data.stop!==undefined?+data.stop:stopIndex+(act==='plan-next'?1:-1);
   if(i===stops.length){view='shopper';draw({toTop:true});return true}
   if(!stops[i])return true;
   setStop(i);
   if(act==='plan-back'&&!i)revealFocus($('[data-act="plan-next"]'));
   animate($('#stop-story'),'photo-show');
   return true;
 }
 if((data.cut!==undefined||act==='other-cut')&&view==='table'){
  switchTable(act==='other-cut'?1-tableCut:+data.cut);
  animate($('#cut-description'),'photo-show');
  return true;
 }
 if(act==='flip'&&view==='window'){
   const next=windowSizes().find(s=>s!==tagSize);
   if(!next)return true;
   tagSize=next;tableCut=0;windowPick=true;
   updateWindow();
   animate($('#turn-tag'),'flipped');
   return true;
 }
 if(isWalk(act)){
   if(protectFitting())return true;
   view=act;
 }else if(act==='take'&&view==='table'){
   if(pi!==tableCut)start(tableCut);
   view='shopper';
   // Reopen a completed fitting only when she explicitly changes the display.
   if(pi===0&&windowSizes().includes(tagSize)&&(windowPick||!inRoom||stage==='out')){
     if(windowPick)fitEdited=true;
     want=['M',tagSize];
     if(stage!=='done'||changed().length){stage='choose';receiptShown=false}
   }
   windowPick=false;
 }else return false;
 draw({toTop:true});
 return true;
}
