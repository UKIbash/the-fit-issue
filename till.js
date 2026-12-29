'use strict';
// Only the two labels for the current anonymous visit can make this demo receipt.
let till=null;
function scanLabel(piece,style,shade,size){
 if(!till||stage!=='done'||!modal.open)return;
 const label=items[piece];
 if(!label)return;
 if(style!==product.id||shade!==product.colour||size!==wear[piece]){
   till.alert=label+' '+size+' doesn’t match. Find '+product.name+' in '+product.colour+', size '+wear[piece]+'.';
   till.failed=true;
 }else if(till.checked.has(piece)){
   till.alert=label+' already checked. The price stays the same.';
   till.failed=false;
 }else{
   till.checked.add(piece);
   till.alert=label+' '+size+' checked.';
   till.failed=false;
 }
 renderTill(piece);
}
function openTill(){
 if(stage!=='done')return;
 till={checked:new Set(),alert:'',failed:false};
 dialog('One set, two labels','<div id="register"></div>');
 renderTill();
}
function renderTill(previous){
 const both=till.checked.size===2;
 const receipt=$('#register');
 const description=both?'Both labels match. Pack the pieces she tried. If she switches colour, offer another fitting.':'Tap each label to simulate a scan. Check the style, colour and size.';
 const scanButtons=items.map((label,i)=>{
   const checked=till.checked.has(i);
   return '<button class="scan" data-scan="'+i+'" aria-pressed="'+checked+'">'+
   '<span>'+label+'</span><strong>'+wear[i]+'</strong><span class="scan-state">'+(checked?icon('tick')+' Checked':'Scan label')+'</span></button>';
 }).join('');
 const missing=[0,1].find(i=>!till.checked.has(i));
 receipt.innerHTML='<p class="copy">'+description+'</p>'+
 '<div class="till-paper"><h3>'+product.name+'</h3><p>'+product.colour+'</p><div class="pair-labels">'+scanButtons+'</div>'+
 '<div class="total">'+line(both?'One set':'Labels checked',both?product.price:till.checked.size+' of 2')+'</div></div>'+
 '<p class="scan-feedback'+(till.failed?' mismatch':'')+'" role="status">'+till.alert+'</p>'+
 (both?quick(button('wrap','Show sample receipt')):quiet(small('wrong','Try a wrong size')))+
 '<p class="tip">Demo till only. No payment or order.</p>';
 if(previous!==undefined){
  const next=both?'[data-act="wrap"]':'[data-scan="'+missing+'"]';
  revealFocus(receipt.querySelector(next));
  announce(till.alert+' '+(both?'One set, '+product.price:''));
 }
}
function tillAction(b){
 const action=b.dataset.act;
 if(action==='till'){openTill();return true}
 if(!till||!modal.open||!$('#register')||stage!=='done')return false;
 if(b.dataset.scan!==undefined){
   const piece=Number(b.dataset.scan);
   scanLabel(piece,product.id,product.colour,wear[piece]);
   return true;
 }
 if(action==='wrong'){
   const piece=[1,0].find(i=>!till.checked.has(i));
   if(piece===undefined)return true;
   const alt=wear[piece]==='M'?'L':'M';
   scanLabel(piece,product.id,product.colour,alt);
   return true;
 }
 if(action==='wrap'&&till.checked.size===2){
   receiptShown=true;
   dialog('Sample receipt','<div class="till-paper receipt"><img class="logo" src="./assets/surma.svg" alt="Surma"><h3>'+product.name+'</h3><p>'+product.colour+'</p>'+
   line('Kurta',wear[0])+line('Pants',wear[1])+'<div class="total">'+line('1 set',product.price)+'</div><p class="demo-stamp">Sample only. No payment taken.</p></div>'+
   '<p class="copy">Both sizes stay on one receipt. Leave the price tags intact. Check the return rail before you call a size unavailable.</p>'+
   quick(button('card','My fit card'),button('resume','Back to fitting','button secondary'))+
   quiet(external('./index.html#rail','Try the next shopper’s request','link'),external('https://surma.in/pages/returns-and-exchange','Online policy','link')));
   revealFocus(modal.querySelector('.close'));announce('Sample receipt. One set '+product.price+'. No payment taken.');
   return true;
 }
 return false;
}
