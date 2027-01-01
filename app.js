'use strict';
// Project filters and localized result count.
const ru=document.documentElement.lang==='ru';
const filterBar=document.querySelector('.filters'),entries=Array.from(document.querySelectorAll('.entry'));
if (filterBar) {
 filterBar.hidden=false;
 filterBar.addEventListener('click',e=>{
  const button=e.target.closest('button[data-filter]'); if(!button)return;
  filterBar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const selected=button.dataset.filter;
  let count=0;
  entries.forEach(entry=>{entry.hidden=selected!=='all' && entry.dataset.kind!==selected; if(!entry.hidden)count++;});
  document.querySelector('#results').textContent=ru?'Показано проектов: '+count:count+' '+(count===1?'case':'cases')+' shown.';
 });
}
// Retain the anchor when switching language.
document.querySelectorAll('.lang-switch a:not([aria-current])').forEach(link=>link.addEventListener('click',()=>{if(location.hash)link.hash=location.hash;}));
// Open the Ceph card from the hero diagram.
const cephCase=document.querySelector('#ceph'),jump=document.querySelector('[data-ceph-jump]');
if(jump&&cephCase)jump.addEventListener('click',()=>{
 if(cephCase.hidden)filterBar?.querySelector('[data-filter=all]')?.click();
 cephCase.open=true;
});
// Ceph explorer: independent state and timers for each diagram.
const explorer=document.querySelector('.ceph-explainer');
if(explorer){
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const mode=explorer.querySelector('.demo-mode');
 const panels=Array.from(explorer.querySelectorAll('[data-demo-panel]'));
 const states=new Map(panels.map(panel=>[panel,{index:0,timer:null}]));
 const stop=panel=>{const state=states.get(panel);clearTimeout(state.timer);state.timer=null;panel.classList.remove('playing');};
 // Mark the active diagram nodes and update the step caption.
 function setStep(panel,index,animate=false){
  const stepButtons=Array.from(panel.querySelectorAll('[data-demo-step]')),state=states.get(panel);
  const position=Math.max(0,Math.min(index,stepButtons.length-1));state.index=position;
  stepButtons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===position)));
  panel.querySelectorAll('[data-stage]').forEach(node=>{
   node.classList.remove('is-current');
   if(node.dataset.stage.split(' ').includes(String(position)))node.classList.add('is-current');
  });
  panel.querySelector('[data-step-caption]').textContent=stepButtons[position].dataset.caption;
  if(!animate)panel.classList.remove('playing');
 }
 // Play once; stop when hidden, closed or reduced motion is requested.
 function play(panel){
  stop(panel);const state=states.get(panel),max=panel.querySelectorAll('[data-demo-step]').length-1;
  if(reduced.matches){setStep(panel,max);return;}
  panel.classList.add('playing');setStep(panel,0,true);
  function next(){
   if(panel.hidden||!cephCase?.open||reduced.matches){stop(panel);return;}
   if(state.index>=max){stop(panel);return;}
   setStep(panel,state.index+1,true);
   state.timer=setTimeout(next,1120);
  }
  state.timer=setTimeout(next,1120);
 }
 // Switch between the data-placement and RGW diagrams.
 function selectPanel(key){
  mode.querySelectorAll('[data-demo-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demoMode===key)));
  panels.forEach(panel=>{stop(panel);panel.hidden=panel.dataset.demoPanel!==key;});
 }
 mode.hidden=false;panels.forEach(panel=>{panel.querySelector('.demo-controls').hidden=false;setStep(panel,0);});
 selectPanel('write');
 mode.addEventListener('click',e=>{const button=e.target.closest('[data-demo-mode]');if(button)selectPanel(button.dataset.demoMode);});
 panels.forEach(panel=>panel.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.dataset.demoAction==='play'){play(panel);return;}
  stop(panel);
  const state=states.get(panel);
  if('demoStep' in button.dataset)setStep(panel,Number(button.dataset.demoStep));
  else if(button.dataset.demoAction==='previous')setStep(panel,state.index-1);
  else if(button.dataset.demoAction==='next')setStep(panel,state.index+1);
 }));
 cephCase?.addEventListener('toggle',()=>{if(!cephCase.open)panels.forEach(stop);});
 reduced.addEventListener('change',()=>{if(reduced.matches)panels.forEach(stop);});
}

