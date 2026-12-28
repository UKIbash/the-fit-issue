'use strict';
// Storefront and fabric table share the fitting room's single, anonymous visit.
let tagSize='M', tableCut=0;
const walks=()=>view==='window'||view==='table';
const cutNames=['Tapered','Wide'];
const cutGuide=[
  'The lilac salwar narrows at the ankle. Slip your phone into a pocket and sit down. Does the waist still feel right?',
  'The checked farshi falls in wide folds. Walk a few steps in your own shoes. Where does the hem fall?'
];
const trialNotes=[
  ['Sit with your phone in a pocket.','A waistband that feels fine in the mirror can pinch on the ride home. Try sitting on the bench before you decide.'],
  ['Take a few steps in your flats.','The wide folds are meant to skim the floor. Check the hem as you walk, then sit to feel the elasticated back.'],
  ['Reach for the top shelf.','Try the sleeves folded up, then reach forward. For a closer fit, try one size down in the kurta and keep your usual pants.']
];
function updateWindow(){
 const changed=tagSize==='L', $sign=$('#flip-letter');
 $sign.textContent=tagSize;
 $('#window-result').textContent=changed?'M kurta, L pants. The set costs the same.':'Both pieces are M. Try changing just the pants.';
 $('#turn-tag').setAttribute('aria-label','Pants '+tagSize+'. Flip to '+(changed?'M':'L'));
 $('#turn-key').textContent=changed?'Flip back to M':'Flip the tag to L';
}
function showWindow(){
 return '<div class="window-frame"><div class="glass"><img src="./assets/window.jpg" alt="A lilac set in Surma’s proposed shop window. The cream kurta tag stays on M." width="1650" height="929">'+
 '<button id="turn-tag" data-act="flip"><span id="flip-letter"></span></button></div></div>'+
 '<div class="welcome"><p class="place">At the window</p><h1>Which two are yours?</h1>'+
 '<div class="labelled"><strong>Silver Hoops</strong><span>'+products[0].price+' for the set</span></div>'+
 '<p class="lead" id="window-result" role="status"></p>'+
 '<button class="button yellow" data-act="flip" id="turn-key"></button>'+
 button('table','Step inside')+
 '<p class="hint">Choose your kurta and pants sizes separately.</p></div>';
}
function switchTable(i){
 tableCut=i;
 const p=products[i];
 document.querySelectorAll('[data-cut]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.cut===i)));
 const strip=$('#cut-description');
 strip.innerHTML='<div class="labelled"><strong>'+p.name+'</strong><span>'+p.price+'</span></div><p class="copy">'+cutGuide[i]+'</p>';
 $('#other-cut').textContent=i?'Compare the tapered cut':'Compare the wide cut';
 $('#take-in').textContent='Try '+p.name;
}
function showTable(){
 return '<div class="table-photos"><div class="table-scene"><img src="./assets/floor.jpg" alt="Proposed touch table with the lilac tapered salwar beside wide sage checks.">'+
 cutNames.map((name,i)=>'<button class="pick-cut" data-cut="'+i+'" aria-label="Compare the '+name.toLowerCase()+' cut">'+name+'</button>').join('')+
 '</div><div class="samples" role="group" aria-label="Compare the hems in Surma’s catalogue">'+
 '<button class="hem-button" data-cut="0" aria-label="Choose the tapered lilac salwar"><img src="./assets/hoops-detail.jpg" alt="The Silver Hoops salwar narrows at the ankle"></button>'+
 '<button class="hem-button" data-cut="1" aria-label="Choose the wide checked farshi"><img src="./assets/farshi-detail.jpg" alt="The wide Sudoku Farshi trousers fall over the shoes"></button></div></div>'+
 '<div class="welcome">'+small('window','Back to the window')+
 '<h1>How much room do you like?</h1>'+
 '<p class="lead">Compare the hems in Surma’s photos. Tap either pair to choose a cut.</p>'+
 '<div id="cut-description" aria-live="polite"></div><button class="link" id="other-cut" data-act="other-cut"></button><button class="button" id="take-in" data-act="take"></button>'+
 '<p class="hint">Each pair comes with its own matching kurta.</p></div>';
}
function presentStore(options){
 const browsing=walks();
 $('#stage').hidden=browsing;
 const cardTool=$('.tools [data-act="card"]');
 cardTool.hidden=browsing;
 $('#hero').fetchPriority=browsing?'low':'high';
 const walk=$('#walk');
 walk.hidden=!browsing;
 if(!browsing){walk.replaceChildren();return false}
 const outside=view==='window';
 walk.className=outside?'street':'table';
 walk.innerHTML=outside?showWindow():showTable();
 if(outside)updateWindow();else switchTable(tableCut);
 document.title=(outside?'Window':'Cut table')+' · The Fit Issue for Surma';
 if(!options.still)animate(walk,'enter');
 if(options.toTop){
   const heading=walk.querySelector('h1');
   heading.tabIndex=-1;
   heading.focus({preventScroll:true});
   window.scrollTo({top:0,behavior:'instant'});
 }
 return true;
}
function moodTest(){
 const [title,advice]=trialNotes[pi];
 return '<section class="trial"><h2>'+title+'</h2><p>'+advice+'</p></section>';
}
function walkAction(act,data){
 if((data.cut!==undefined||act==='other-cut')&&view==='table'){
  switchTable(act==='other-cut'?1-tableCut:+data.cut);
  animate($('#cut-description'),'photo-show');
  return true;
 }
 if(act==='flip'&&view==='window'){
   tagSize=tagSize==='M'?'L':'M';
   updateWindow();
   animate($('#flip-letter'),'flipped');
   return true;
 }
 if(act==='table'||act==='window'){
   if(pending()||stage==='review'){
     dialog('One swap in progress','<p class="copy">Finish the fitting or cancel the request before starting another visit. Your current pair is still in Room 02.</p>'+quick(button('resume','Return to Room 02')));
     return true;
   }
   view=act;
 }else if(act==='take'&&view==='table'){
   if(pi!==tableCut)start(tableCut);
   view='shopper';
   if(stage==='choose'&&requestCount===0&&pi===0)want=['M',tagSize];
 }else return false;
 draw({toTop:true});
 return true;
}
