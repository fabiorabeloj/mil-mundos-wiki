(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const limpo=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// menu no celular
const ab=$('.abre'),la=$('.lado');if(ab)ab.onclick=()=>{const v=la.classList.toggle('aberto');ab.setAttribute('aria-expanded',v)};
// busca
const cx=$('.busca input'),ul=$('.achados');let vez=-1;
if(cx){
 const idx=(window.INDICE||[]).map(x=>({...x,q:limpo(x.t),r:limpo(x.t+' '+x.d+' '+(x.k||''))}));
 const some=()=>{ul.hidden=true;vez=-1;cx.setAttribute('aria-expanded','false')};
 const mostra=()=>{const q=limpo(cx.value.trim());if(!q)return some();const ps=q.split(/\s+/);
  const a=idx.filter(x=>ps.every(p=>x.r.includes(p))).map(x=>[x,(x.q===q?0:x.q.startsWith(q)?1:x.q.includes(q)?2:3)]).sort((m,n)=>m[1]-n[1]).slice(0,9);
  ul.replaceChildren(...(a.length?a.map(([x],i)=>{const li=document.createElement('li'),l=document.createElement('a');l.href=x.u;l.id='achado'+i;l.setAttribute('role','option');const im=x.i?new Image():document.createElement('i');if(x.i){im.src=x.i;im.alt=''}const b=document.createElement('b'),s=document.createElement('small');b.textContent=x.t;s.textContent=x.d;l.append(im,b,s);li.append(l);return li}):[Object.assign(document.createElement('li'),{innerHTML:'<p>Nada com esse nome. Tente um povo, um chefe, um item ou uma versão.</p>'})]));
  ul.hidden=false;vez=-1;cx.setAttribute('aria-expanded','true')};
 cx.oninput=mostra;cx.onfocus=mostra;
 cx.onkeydown=e=>{const l=$$('a',ul);if(e.key==='Escape')return some();if(e.key==='Enter'){const a=l[Math.max(0,vez)];if(a&&!ul.hidden){e.preventDefault();location.href=a.href}return}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'||!l.length)return;e.preventDefault();vez=(vez+(e.key==='ArrowDown'?1:-1)+l.length)%l.length;l.forEach((a,i)=>a.classList.toggle('vez',i===vez));l[vez].scrollIntoView({block:'nearest'});cx.setAttribute('aria-activedescendant','achado'+vez)};
 cx.form.onsubmit=e=>e.preventDefault();
 document.addEventListener('click',e=>{if(!e.target.closest('.busca'))some()});
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();cx.focus()}});
}
// filtros do bestiário
const el=$('[data-filtravel]');
if(el){const li=$$('li',el),ord=[...li],est={g:'',n:''};
 const aplica=()=>{let c=0;li.forEach(x=>{const v=(!est.g||x.dataset.g===est.g)&&(!est.n||x.dataset.n===est.n);x.hidden=!v;c+=v});$('#quantos').textContent=c===1?'1 criatura':c+' criaturas'};
 $$('.filtros button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='alt'){const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',v);el.append(...(v?[...li].sort((a,c)=>c.dataset.h-a.dataset.h):ord));return}
  est[k]=b.dataset.v;$$(`.filtros button[data-k=${k}]`).forEach(o=>o.setAttribute('aria-pressed',o===b));aplica()});
 const h=new URLSearchParams(location.search).get('povo');if(h){const b=$(`.filtros button[data-v="${h}"]`);if(b)b.click()}aplica();
}
// palco 3D: p.troca(id,nome,escala,item) muda o modelo sem recarregar a página
const escalaBocasAnim={"bc-anim-calheiro":0.033847066,"bc-anim-coletor":0.040472066,"bc-anim-guarda":0.040472066,"bc-anim-moedor":0.040472066,"bc-anim-morador":0.040472066,"bc-anim-viveirista":0.040472066};
const escalaBocas={"viveirista":0.076362415,"bc13-broto-lirio":0.5,"bc13-broto":0.5,"bc13-calheira":0.076362415,"bc13-coletora":0.076362415,"bc13-guarda":0.076362415,"bc13-lirio":0.076362415,"bc13-moedora":0.076362415,"bc13-morador":0.076362415,"bc13-muda":0.579999983,"bc13-viveirista":0.076362415};
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
const montaPalco=p=>{
 if(!window.Visor)return;const cv=document.createElement('canvas'),rg=document.createElement('canvas');rg.className='regua';
 const m=Visor.motor(cv);if(!m){p.dataset.sem3d=1;return}
 let o=null,eu=null,esc=1,item=false,a=-.55,b=.08,clipe=null,t0=0,comp=true,ult=0,parado=calma,pausaTempo=0,cx0,alvo,pedido=0,atual='';
 cv.setAttribute('role','img');cv.tabIndex=0;const av=document.createElement('p');av.className='espera';av.setAttribute('role','status');av.hidden=true;p.append(rg,cv,av);
 const bs=p.nextElementSibling&&p.nextElementSibling.matches('.botoes')?p.nextElementSibling:null;
 // uma caixa por movimento, medida em dez momentos e três lados: o palco só se afasta quando o golpe pede espaço
 const mede=()=>{let h=0,w=0,b=0;for(let f=0;f<(clipe?1:.1);f+=.1)for(const y of[-.55,.9,2.4]){const l=Visor.limites(Visor.pose(o,clipe,clipe?clipe.dur*f:0,Visor.vista(y,.08)));h=Math.max(h,l.t);b=Math.min(b,l.b);w=Math.max(w,-l.l,l.r)}alvo={h:h*esc,w:w*esc,b:b*esc};if(parado||!cx0)cx0=alvo};
 const quadro=agora=>{
  const r=p.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d);if(!W)return;
  if(cv.width!==W||cv.height!==H){cv.width=rg.width=W;cv.height=rg.height=H}
  if(cx0!==alvo){const q=k=>cx0[k]+(alvo[k]-cx0[k])*.14;cx0=Math.abs(alvo.h-cx0.h)+Math.abs(alvo.w-cx0.w)<.02?alvo:{h:q('h'),w:q('w'),b:q('b')}}
  const cc=comp&&eu&&!item,chao=H*.13,lj=cc?1.5:.2,larg=cx0.w*2+lj+1.1,k=item?Math.min(W*.8/(cx0.w*2),H*.8/(cx0.h-cx0.b)):Math.min(W*.94/larg,(H-chao)*.93/Math.max(cx0.h,2)),t=parado?pausaTempo:(agora-t0)/1000;
  const base=item?-(cx0.h+cx0.b)/2:-H/2/k+chao/k,xm=item?0:(lj+1.1)/2;
  m.limpa();const cam=Visor.vista(a,b),g=Visor.pose(o,clipe,clipe?t%clipe.dur:0,cam);
  m.desenha(o,g,k*esc,xm/esc,base/esc+(escalaBocas[atual]||escalaBocasAnim[atual]||0)*Math.cos(b));
  if(cc)m.desenha(eu,Visor.pose(eu,null,0,Visor.vista(-.45,.08)),k*.9,(-W/2/k+1.75)/.9,base/.9);
  const c=rg.getContext('2d');c.clearRect(0,0,W,H);
  if(!item){const n=Math.floor((H-chao)/k),x=6*d,ps=n>18?5:n>9?2:1;c.fillStyle='#2a252e';c.font=`600 ${13*d}px Bahnschrift, "Segoe UI", sans-serif`;c.textBaseline='middle';
   for(let i=0;i<=n;i++){const y=H-chao-i*k;c.fillRect(x,y-d,(i%ps?7:14)*d,2*d);if(i&&i%ps===0&&y>12*d)c.fillText(i,x+19*d,y)}c.fillRect(x,0,2*d,H-chao)}
 };
 const botoes=()=>{if(!bs)return;bs.replaceChildren();const cria=(t,f,pr)=>{const x=document.createElement('button');x.type='button';x.textContent=t;x.setAttribute('aria-pressed',!!pr);x.onclick=()=>f(x);bs.append(x);return x};
  let play;const atualizarPlay=()=>{if(play){play.textContent=parado?'Reproduzir':'Pausar';play.setAttribute('aria-pressed',!parado)}};
  if(o.clipes.length){play=cria(parado?'Reproduzir':'Pausar',()=>{if(parado){t0=performance.now()-pausaTempo*1000;parado=false}else{pausaTempo=(performance.now()-t0)/1000;parado=true}atualizarPlay();ult=1},!parado);play.className='play-control'};
  const cs=o.clipes.map((c,i)=>cria(c.nome,x=>{clipe=c;t0=performance.now();pausaTempo=0;parado=false;atualizarPlay();mede();cs.forEach(y=>y.setAttribute('aria-pressed',y===x))},i===0));
  if(!item)cria('Jogador ao lado',x=>{comp=!comp;x.setAttribute('aria-pressed',comp);ult=1},comp)};
 p.troca=async(id,nome,escala=1,it=false)=>{
  const n=++pedido,demora=setTimeout(()=>{if(n===pedido){av.textContent='Carregando o modelo…';av.hidden=false}},250);
  try{const[novo,j]=await Promise.all([Visor.abrir(id),Visor.abrir('jogador')]);if(n!==pedido)return;
   if(atual&&atual!==id){m.solta(o);Visor.solta(atual)}
   o=novo;eu=j;atual=id;esc=Object.hasOwn(escalaBocas,id)?0.4:(+escala||1);item=it;a=-.55;b=.08;clipe=o.clipes[0]||null;t0=performance.now();pausaTempo=0;parado=calma;cx0=null;mede();botoes();
   cv.setAttribute('aria-label','Modelo 3D de '+nome+'. Arraste ou use as setas para girar.');av.hidden=true;p.classList.add('vivo');ult=1}
  catch(e){if(n===pedido){av.textContent='Este modelo não abriu. Verifique a conexão e tente de novo.';av.hidden=false}}
  finally{clearTimeout(demora)}};
 let vis=true;new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting}).observe(p);
 const laco=ag=>{if(o&&vis&&(!parado||ult)){quadro(ag);ult=0}requestAnimationFrame(laco)};requestAnimationFrame(laco);
 addEventListener('resize',()=>ult=1);
 let px=null;cv.onpointerdown=e=>{px=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!px)return;a+=(e.clientX-px[0])*.011;b=Math.max(-.25,Math.min(.8,b+(e.clientY-px[1])*.006));px=[e.clientX,e.clientY];ult=1};cv.onpointerup=cv.onpointercancel=()=>px=null;
 cv.onkeydown=e=>{const v={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(v){e.preventDefault();a+=v;ult=1}};
 if(!p.dataset.espera)p.troca(p.dataset.modelo,p.dataset.nome,p.dataset.escala,p.dataset.item==='1');
};
$$('.palco[data-modelo]').forEach(montaPalco);
// álbuns de fotos e de vídeos
const alb=$$('[data-album]');
if(alb.length){const fb=$$('.filtros button[data-k=g]'),so=v=>{alb.forEach(s=>s.hidden=!!v&&s.dataset.album!==v);fb.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))};
 fb.forEach(b=>b.onclick=()=>{so(b.dataset.v);history.replaceState(null,'',b.dataset.v?'#'+b.dataset.v:location.pathname)});
 const h=location.hash.slice(1);if(alb.some(s=>s.dataset.album===h))so(h);
 addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(alb.some(s=>s.dataset.album===h))so(h)})}
// ampliar foto
const fts=$$('a[data-foto]');
if(fts.length&&window.HTMLDialogElement){
 const dg=document.createElement('dialog');dg.className='ampla';dg.setAttribute('aria-label','Foto ampliada');dg.innerHTML='<img alt=""><div><p></p><span></span><button type="button" data-v="-1">Anterior</button><button type="button" data-v="1">Próxima</button><a target="_blank" rel="noopener">Tamanho real</a><button type="button" data-v="0">Fechar</button></div>';document.body.append(dg);
 const im=$('img',dg),lg=$('p',dg),ct=$('span',dg),ab=$('a',dg);let l=[],i=0;
 const poe=n=>{i=(n+l.length)%l.length;const x=l[i];im.removeAttribute('src');im.width=x.dataset.w;im.height=x.dataset.h;im.src=x.href;im.alt=x.dataset.leg;ab.href=x.href;lg.textContent=x.dataset.leg+(x.dataset.ctx?', '+x.dataset.ctx:'');ct.textContent=`${i+1} de ${l.length}`;new Image().src=l[(i+1)%l.length].href};
 fts.forEach(x=>x.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();l=fts.filter(y=>!y.closest('[hidden]'));poe(l.indexOf(x));dg.showModal()});
 dg.onclick=e=>{const b=e.target.closest('button');if(b)+b.dataset.v?poe(i+ +b.dataset.v):dg.close();else if(e.target===dg)dg.close()};
 dg.onkeydown=e=>{const v={ArrowLeft:-1,ArrowRight:1}[e.key];if(v){e.preventDefault();poe(i+v)}};
 let tx=null;im.onpointerdown=e=>tx=e.clientX;im.onpointerup=e=>{if(tx!==null&&Math.abs(e.clientX-tx)>50)poe(i+(e.clientX<tx?1:-1));tx=null};im.draggable=false;
 dg.onclose=()=>{const f=l[i];if(f)f.focus()};
}
// sons e vídeos não tocam juntos
$$('audio,video').forEach(m=>m.addEventListener('play',()=>$$('audio,video').forEach(o=>o!==m&&o.pause())));
// a fila da primeira tela começa pelos menores no celular
})();
