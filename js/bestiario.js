// Lista do bestiário 3D. O palco vem de wiki.js.
(()=>{
'use strict';
const $=s=>document.querySelector(s),L=[...document.querySelectorAll('.best-lista a[data-m]')],p=$('.palco'),limpo=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let i=-1;
const videos={
 'ent-tumba':[['golpes-0421','Conjunto de golpes · 0.4.21'],['danca-0413','Dança do Sino'],['meditacao','Meditação'],['lua-0411','Lua de Aruá'],['refluxo-0417','Refluxo de Aruá'],['punhos-0415','Punhos']],
 'ent-soberano_da_cheia':[['golpes-0421','Golpes e movimentos · 0.4.21'],['luta-do-soberano','Luta do Soberano']],
 'morador-horta':[['festa-da-lagoa','Roda da Lagoa']],
 'tiamat':[['tiamat-golpes','Conjunto de golpes'],['tiamat-sopros','Cinco sopros'],['tiamat-mordidas','Mordidas'],['tiamat-covil','Covil e vigília']],
};
function mostrarVideo(id){
 const box=$('#best-video'),prev=box.querySelector('video');if(prev)prev.pause();
 box.replaceChildren();const list=videos[id];box.hidden=!list;if(!list)return;
 const title=document.createElement('h3');title.textContent='Movimentos em vídeo';
 const select=document.createElement('select');select.setAttribute('aria-label','Escolher vídeo de movimento');
 list.forEach(([f,n])=>select.add(new Option(n,f)));
 const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='none';
 const set=()=>{video.poster='video/'+select.value+'.webp';video.src='video/'+select.value+'.mp4'};
 const note=document.createElement('p');note.textContent='Registro ou ensaio histórico. Veja os efeitos completos no vídeo.';
 select.onchange=set;set();box.append(title,select,video,note);
}
const abre=(n,rola)=>{i=n;const a=L[n],d=a.dataset;L.forEach(x=>x===a?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));
 $('#best-nome').textContent=d.nome;mostrarVideo(d.m);$('#best-papel').textContent=[d.papel,d.alt&&d.alt+' blocos de altura'].filter(Boolean).join('. ');document.querySelectorAll('#best-nivel span[data-n]').forEach(s=>s.hidden=s.dataset.n!==d.n);
 const g=$('#best-golpes');const golpeId=window.GOLPES_ALIAS[d.m]||d.m;g.href='golpes-3d.html#'+golpeId;g.hidden=!window.GOLPES[golpeId];g.textContent='Ver golpes';const l=$('#best-link');l.hidden=!d.u;if(d.u)l.href=d.u;
 const f=p.querySelector('img');f.src='img/m/'+d.m+'.webp';f.alt=d.nome;if(p.troca)p.troca(d.m,d.nome,d.esc,d.item==='1');
 if(rola){const r=$('.best-rolo');if(r.scrollHeight>r.clientHeight+4)r.scrollTop+=a.getBoundingClientRect().top-r.getBoundingClientRect().top-r.clientHeight/2+50;else if(r.scrollWidth>r.clientWidth+4)r.scrollLeft+=a.getBoundingClientRect().left-r.getBoundingClientRect().left-r.clientWidth/2+50}};
const vai=(n,rola=true)=>{history.replaceState(null,'','#'+L[n].dataset.m);abre(n,rola)};
L.forEach((a,n)=>a.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();vai(n,false);if(innerWidth<=920)$('.best-palco').scrollIntoView({block:'start'})});
document.querySelectorAll('[data-passo]').forEach(b=>b.onclick=()=>{let n=i;do n=(n+ +b.dataset.passo+L.length)%L.length;while(L[n].closest('li').hidden&&n!==i);vai(n)});
const cx=$('#best-busca'),filtra=()=>{const q=limpo(cx.value.trim()).split(/\s+/);let c=0;L.forEach(a=>{const li=a.closest('li'),t=limpo(a.dataset.nome+' '+li.dataset.g+' '+a.dataset.papel),v=q.every(x=>t.includes(x));li.hidden=!v;c+=v});document.querySelectorAll('[data-grupo]').forEach(g=>g.hidden=!g.querySelector('li:not([hidden])'));$('#best-quantos').textContent=c?c+(c===1?' modelo':' modelos'):'Nenhum modelo com esse nome.'};
cx.oninput=filtra;filtra();
const doLink=()=>{const n=L.findIndex(a=>a.dataset.m===decodeURIComponent(location.hash.slice(1)));abre(n<0?Math.max(0,L.findIndex(x=>x.dataset.m==='ent-tumba')):n,true)};
addEventListener('hashchange',doLink);doLink();
})();
