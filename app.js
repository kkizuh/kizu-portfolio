'use strict';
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
const traceButton=document.querySelector('.trace-button');
const cephMap=document.querySelector('.ceph-map');
if(traceButton && cephMap) {
  traceButton.hidden=false;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let traceTimer;
  traceButton.addEventListener('click',()=>{
    clearTimeout(traceTimer);
    cephMap.classList.remove('tracing','trace-static');
    document.querySelector('#trace-status').textContent=ru?'Условный путь S3: клиент, VIP, балансировщики, RGW, кластер Ceph по клиентской сети.':'Illustrative S3 path: client, VIP, load balancers, RGW, then Ceph over client network.';
    if(reduced.matches){cephMap.classList.add('trace-static');traceTimer=setTimeout(()=>cephMap.classList.remove('trace-static'),2600);return;}
    void cephMap.offsetWidth;
    cephMap.classList.add('tracing');
    traceTimer=setTimeout(()=>cephMap.classList.remove('tracing'),2600);
  });
}

const switchLink=document.querySelector('.lang-switch');if(switchLink)switchLink.addEventListener('click',()=>{if(location.hash)switchLink.hash=location.hash;});
