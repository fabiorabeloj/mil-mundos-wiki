// Palco 3D da wiki. Lê GLB em base64 (pasta 3d) para funcionar por duplo clique, sem servidor.
// Leitura e luz seguem o palco.js do Bestiário (sessão 06 do Mil Mundos).
(()=>{
'use strict';
const zero=[0,0,0],um=[0,0,0,1];
const mul=(a,b)=>b.map((_,i)=>a[i%4]*b[i&12]+a[4+i%4]*b[(i&12)+1]+a[8+i%4]*b[(i&12)+2]+a[12+i%4]*b[(i&12)+3]);
const mat=([x,y,z,w]=um,[a,b,c]=zero)=>[1-2*y*y-2*z*z,2*x*y+2*z*w,2*x*z-2*y*w,0,2*x*y-2*z*w,1-2*x*x-2*z*z,2*y*z+2*x*w,0,2*x*z+2*y*w,2*y*z-2*x*w,1-2*x*x-2*y*y,0,a,b,c,1];
const rot=(i,t)=>{const q=[0,0,0,Math.cos(t/2)];q[i]=Math.sin(t/2);return mat(q)};
const vista=(a,b)=>mul(rot(0,b),rot(1,a));
const prontos=new Map(),espera=new Map();
window.modelo=(id,nomes,b64)=>{const r=espera.get(id);if(r)r([nomes,b64])};
function abrir(id){
 if(!prontos.has(id))prontos.set(id,new Promise((ok,erro)=>{
  espera.set(id,ok);const s=document.createElement('script');s.src=(window.RAIZ||'')+'3d/'+id+'.js';s.onload=()=>s.remove();s.onerror=()=>{s.remove();prontos.delete(id);erro(Error('modelo '+id))};document.head.append(s);
 }).then(([n,b])=>ler(n,b)));
 return prontos.get(id);
}
// tira da memória um modelo que saiu do palco
const solta=id=>{if(id!=='jogador'){prontos.delete(id);espera.delete(id)}};
async function ler(nomes,b64){
 const u=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),tam=new DataView(u.buffer).getUint32(12,true);
 const d=JSON.parse(new TextDecoder().decode(u.subarray(20,20+tam))),base=28+tam;
 const le=i=>{const a=d.accessors[i],v=d.bufferViews[a.bufferView],T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
  return new T(u.buffer,base+(v.byteOffset||0)+(a.byteOffset||0),a.count*{VEC3:3,VEC2:2,VEC4:4,SCALAR:1}[a.type])};
 const malhas=d.meshes.map(m=>{const p=m.primitives[0],a=p.attributes,pos=le(a.POSITION);
  let ix=p.indices==null?Uint16Array.from({length:pos.length/3},(_,i)=>i):le(p.indices);if(ix.BYTES_PER_ELEMENT!==2)ix=new Uint16Array(ix);
  return{pos,nor:le(a.NORMAL),uv:le(a.TEXCOORD_0),ix}});
 const clipes=(d.animations||[]).map((a,i)=>{const c=a.channels.map(c=>{const s=a.samplers[c.sampler];return{no:c.target.node,k:c.target.path,t:le(s.input),v:le(s.output)}});
  return{nome:nomes[i]||a.name||'Movimento '+(i+1),c,dur:Math.max(.01,...c.map(x=>x.t[x.t.length-1]))}});
 const b=d.bufferViews[d.images[0].bufferView],o=base+(b.byteOffset||0),url=URL.createObjectURL(new Blob([u.subarray(o,o+b.byteLength)],{type:d.images[0].mimeType}));
 const tex=new Image();tex.src=url;await tex.decode();URL.revokeObjectURL(url);
 return{malhas,nos:d.nodes,raizes:d.scenes[d.scene||0].nodes,clipes,tex};
}
function pose(o,clipe,t,cam){
 const nos=o.nos.map(n=>({...n})),saida=[];
 if(clipe)for(const{no,k,t:T,v}of clipe.c){
  let i=1;while(i<T.length-1&&T[i]<t)i++;const n=k==='rotation'?4:3,p=Math.max(0,Math.min(i-1,T.length-1)),q=Math.min(i,T.length-1);
  const s=Math.max(0,Math.min(1,(t-T[p])/(T[q]-T[p]||1)));let sg=1,r=Array(n);
  if(n===4&&[0,1,2,3].reduce((a,b)=>a+v[p*4+b]*v[q*4+b],0)<0)sg=-1;
  for(let j=0;j<n;j++)r[j]=v[p*n+j]*(1-s)+sg*v[q*n+j]*s;
  if(n===4){const f=Math.hypot(...r)||1;r=r.map(x=>x/f)}
  nos[no][k]=r;
 }
 const anda=(i,pai)=>{const b=nos[i],l=mat(b.rotation,b.translation);if(b.scale)for(let j=0;j<12;j++)l[j]*=b.scale[j>>2];const m=mul(pai,l);if(b.mesh!=null)saida.push({m,g:o.malhas[b.mesh]});for(const c of b.children||[])anda(c,m)};
 o.raizes.forEach(r=>anda(r,cam));return saida;
}
function limites(gs){let l=1e9,r=-1e9,b=1e9,t=-1e9;for(const{g,m}of gs){const v=g.pos;for(let i=0;i<v.length;i+=3){const x=m[0]*v[i]+m[4]*v[i+1]+m[8]*v[i+2]+m[12],y=m[1]*v[i]+m[5]*v[i+1]+m[9]*v[i+2]+m[13];if(x<l)l=x;if(x>r)r=x;if(y<b)b=y;if(y>t)t=y}}return{l,r,b,t}}
function motor(cv){
 const gl=cv.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)return null;
 const pg=gl.createProgram(),sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(pg,o)};
 sh(gl.VERTEX_SHADER,'attribute vec3 p,n;attribute vec2 uv;uniform mat4 m;uniform vec3 sc;uniform vec2 of;varying vec2 tx;varying vec3 no;void main(){vec3 v=(m*vec4(p,1.)).xyz;gl_Position=vec4((v.xy+of)*sc.xy,v.z*sc.z,1.);no=mat3(m)*n;tx=uv;}');
 sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;varying vec2 tx;varying vec3 no;void main(){vec4 c=texture2D(t,tx);if(c.a<.35)discard;vec3 N=normalize(no);float d=max(0.,dot(N,normalize(vec3(-.45,.85,.65))));float g=smoothstep(.87,1.,c.r)*step(.26,c.g);vec3 k=mix(vec3(.68,.72,.78)+vec3(.58,.54,.46)*d,vec3(1.1,1.05,1.),g);gl_FragColor=vec4(c.rgb*k,1.);}');
 gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))return null;gl.useProgram(pg);gl.enable(gl.DEPTH_TEST);
 const u=k=>gl.getUniformLocation(pg,k),M=u('m'),S=u('sc'),O=u('of'),at=['p','n','uv'].map(k=>gl.getAttribLocation(pg,k));at.forEach(i=>gl.enableVertexAttribArray(i));
 const feitos=new Map();
 function sobe(o){if(feitos.has(o))return feitos.get(o);const T=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o.tex);
  for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  const buf=(a,t)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,a,gl.STATIC_DRAW);return b},B=new Map(o.malhas.map(g=>[g,{b:[g.pos,g.nor,g.uv].map(a=>buf(a,gl.ARRAY_BUFFER)),i:buf(g.ix,gl.ELEMENT_ARRAY_BUFFER)}]));
  const r={T,B};feitos.set(o,r);return r}
 return{solta(o){const f=feitos.get(o);if(!f)return;gl.deleteTexture(f.T);for(const x of f.B.values()){x.b.forEach(y=>gl.deleteBuffer(y));gl.deleteBuffer(x.i)}feitos.delete(o)},limpa(){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(16640)},
  desenha(o,gs,esc,x,y){const{T,B}=sobe(o);gl.bindTexture(gl.TEXTURE_2D,T);gl.uniform3f(S,2*esc/cv.width,2*esc/cv.height,-.012);gl.uniform2f(O,x,y);
   for(const{m,g}of gs){const q=B.get(g);gl.uniformMatrix4fv(M,false,m);q.b.forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(at[i],i===2?2:3,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q.i);gl.drawElements(gl.TRIANGLES,g.ix.length,gl.UNSIGNED_SHORT,0)}}};
}
window.Visor={abrir,solta,pose,limites,motor,vista};
})();
