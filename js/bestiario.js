// Lista do bestiário 3D. O palco vem de wiki.js.
(()=>{
'use strict';
const $=s=>document.querySelector(s),L=[...document.querySelectorAll('.best-lista a[data-m]')],p=$('.palco'),limpo=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let i=-1;
const abre=(n,rola)=>{i=n;const a=L[n],d=a.dataset;L.forEach(x=>x===a?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));
 $('#best-nome').textContent=d.nome;$('#best-papel').textContent=[d.papel,d.alt&&d.alt+' blocos de altura'].filter(Boolean).join('. ');document.querySelectorAll('#best-nivel span[data-n]').forEach(s=>s.hidden=s.dataset.n!==d.n);
 const l=$('#best-link');l.hidden=!d.u;if(d.u)l.href=d.u;
 const f=p.querySelector('img');f.src='img/m/'+d.m+'.webp';f.alt=d.nome;if(p.troca)p.troca(d.m,d.nome,d.esc,d.item==='1');
 if(rola){const r=$('.best-rolo');if(r.scrollHeight>r.clientHeight+4)r.scrollTop+=a.getBoundingClientRect().top-r.getBoundingClientRect().top-r.clientHeight/2+50;else if(r.scrollWidth>r.clientWidth+4)r.scrollLeft+=a.getBoundingClientRect().left-r.getBoundingClientRect().left-r.clientWidth/2+50}};
const vai=(n,rola=true)=>{history.replaceState(null,'','#'+L[n].dataset.m);abre(n,rola)};
L.forEach((a,n)=>a.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();vai(n,false);if(innerWidth<=920)$('.best-palco').scrollIntoView({block:'start'})});
document.querySelectorAll('[data-passo]').forEach(b=>b.onclick=()=>{let n=i;do n=(n+ +b.dataset.passo+L.length)%L.length;while(L[n].closest('li').hidden&&n!==i);vai(n)});
const cx=$('#best-busca'),filtra=()=>{const q=limpo(cx.value.trim()).split(/\s+/);let c=0;L.forEach(a=>{const li=a.closest('li'),t=limpo(a.dataset.nome+' '+li.dataset.g+' '+a.dataset.papel),v=q.every(x=>t.includes(x));li.hidden=!v;c+=v});document.querySelectorAll('[data-grupo]').forEach(g=>g.hidden=!g.querySelector('li:not([hidden])'));$('#best-quantos').textContent=c?c+(c===1?' modelo':' modelos'):'Nenhum modelo com esse nome.'};
cx.oninput=filtra;filtra();
const doLink=()=>{const n=L.findIndex(a=>a.dataset.m===decodeURIComponent(location.hash.slice(1)));abre(n<0?0:n,true)};
addEventListener('hashchange',doLink);doLink();
})();
