// Lecture et écriture DXF (ASCII). DXF.read(buffer) -> {canvas,texts,json} ; DXF.write(svg,w,h,json) -> octets R12, codage Windows-1252
window.DXF=(()=>{
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]],R=Math.PI/180;
const clair=s=>s.replace(/\\U\+([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/%%c/gi,'Ø').replace(/%%d/gi,'°').replace(/%%p/gi,'±').replace(/%%[uok]/gi,'');
const mtxt=s=>clair(s).replace(/\\P/g,' ').replace(/\\S([^;]*);/g,'$1').replace(/\\[ACcFfHQTWp][^;]*;/g,'').replace(/\\[LlOoKk~]/g,' ').replace(/\\([\\{}])/g,'$1').replace(/[{}]/g,'');
function read(buf){
 const tete=new TextDecoder('latin1').decode(buf.slice(0,22));
 if(/^AC10\d\d/.test(tete))throw{code:'dwg'};if(/^AutoCAD Binary DXF/.test(tete))throw{code:'dxfbin'};
 let s;try{s=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{s=new TextDecoder('windows-1252').decode(buf)}
 const l=s.split(/\r\n|\r|\n/),ents=[],blocs={};let sec='',cur=null,bl=null,com='';
 for(let i=0;i+1<l.length;i+=2){const c=+l[i],v=l[i+1];
  if(c===999){if(v.startsWith('UNIFILAIRE:'))com+=v.slice(11);continue}
  if(c===0){const t=v.trim();cur={t,g:[]};if(t==='SECTION'){sec='?';continue}if(t==='ENDSEC'){sec='';continue}
   if(sec==='BLOCKS'){if(t==='BLOCK'){bl={def:cur,e:[]};continue}if(t==='ENDBLK'){if(bl)blocs[val(bl.def,2,'').trim()]=bl;bl=null;continue}if(bl)bl.e.push(cur)}
   else if(sec==='ENTITIES')ents.push(cur);continue}
  if(c===2&&sec==='?'){sec=v.trim();continue}
  if(cur)cur.g.push([c,v])}
 if(!ents.length)throw{code:'vide'};
 let json=null;if(com)try{json=JSON.parse(decodeURIComponent(com))}catch{}
 if(json)return{json};
 const seg=[],txt=[];let nb=0;
 const go=(L,m,p)=>{for(let i=0;i<L.length;i++){const e=L[i],f=(c,d=0)=>num(e,c,d);if(++nb>250000)return;
  const arc=(x,y,r,a,b)=>{const q=[];if(b<=a)b+=360;const n=Math.max(6,Math.ceil((b-a)/15));for(let k=0;k<=n;k++){const t=(a+(b-a)*k/n)*R;q.push(ap(m,x+r*Math.cos(t),y+r*Math.sin(t)))}seg.push(q)};
  if(e.t==='LINE')seg.push([ap(m,f(10),f(20)),ap(m,f(11),f(21))]);
  else if(e.t==='CIRCLE')arc(f(10),f(20),f(40),0,360);else if(e.t==='ARC')arc(f(10),f(20),f(40),f(50),f(51));
  else if(e.t==='ELLIPSE'){const q=[],a=f(11),b=f(21),r=f(40,1),u=f(41),w=f(42,2*Math.PI);for(let k=0;k<=24;k++){const t=u+(w-u)*k/24;q.push(ap(m,f(10)+a*Math.cos(t)-b*r*Math.sin(t),f(20)+b*Math.cos(t)+a*r*Math.sin(t)))}seg.push(q)}
  else if(e.t==='LWPOLYLINE'||e.t==='SPLINE'){const q=[];let x=null;for(const[c,v]of e.g){if(c===10)x=+v;if(c===20&&x!=null){q.push(ap(m,x,+v));x=null}}if(e.t==='LWPOLYLINE'&&f(70)&1&&q[0])q.push(q[0]);if(q.length>1)seg.push(q)}
  else if(e.t==='SOLID'||e.t==='TRACE')seg.push([[10,20],[11,21],[13,23],[12,22],[10,20]].map(([a,b])=>ap(m,f(a),f(b))));
  else if(e.t==='POLYLINE'){const q=[];while(L[i+1]?.t==='VERTEX'){i++;q.push(ap(m,num(L[i],10),num(L[i],20)))}if(f(70)&1&&q[0])q.push(q[0]);if(q.length>1)seg.push(q)}
  else if(e.t==='TEXT'||e.t==='MTEXT'||e.t==='ATTRIB'){if(e.t==='ATTRIB'&&f(70)&1)continue;const M=e.t==='MTEXT',s=M?mtxt(e.g.filter(q=>q[0]===3||q[0]===1).map(q=>q[1]).join('')):clair(val(e,1,''));if(!s.trim())continue;
   const h72=f(72),al=!M&&(h72||f(73)),[x,y]=ap(m,al?f(11):f(10),al?f(21):f(20)),at=M?f(71,1):0;txt.push({x,y,h:Math.abs(f(40,2.5))*Math.hypot(m[2],m[3]),r:Math.atan2(m[1],m[0])+f(50)*R,s:s.trim().slice(0,200),a:M?(at-1)%3:h72===1||h72===4?1:h72===2?2:0,v:M?Math.floor((at-1)/3):-1})}
  else if(e.t==='INSERT'&&p<8){const b=blocs[val(e,2,'').trim()];if(b){const a=f(50)*R,c=Math.cos(a),n=Math.sin(a),sx=f(41,1),sy=f(42,1);go(b.e,mul(mul(m,[c*sx,n*sx,-n*sy,c*sy,f(10),f(20)]),[1,0,0,1,-num(b.def,10),-num(b.def,20)]),p+1)}}}};
 const mod=ents.filter(e=>num(e,67)!==1);go(mod.length?mod:ents,[1,0,0,1,0,0],0);
 const X=[],Y=[];for(const q of seg)for(const[x,y]of q)if(isFinite(x)&&isFinite(y)){X.push(x);Y.push(y)}for(const t of txt){X.push(t.x);Y.push(t.y)}
 if(X.length<2)throw{code:'vide'};X.sort((a,b)=>a-b);Y.sort((a,b)=>a-b);
 const z=X.length>400?Math.floor(X.length*.002):0,x0=X[z],x1=X[X.length-1-z],y0=Y[z],y1=Y[Y.length-1-z],W=Math.max(x1-x0,1e-6),H=Math.max(y1-y0,1e-6),k=3800/Math.max(W,H),b=100;
 const c=document.createElement('canvas');c.width=Math.max(400,W*k+2*b);c.height=Math.max(400,H*k+2*b);const g=c.getContext('2d'),PX=x=>(x-x0)*k+b,PY=y=>(y1-y)*k+b;g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.strokeStyle=g.fillStyle='#000';g.lineWidth=2.5;
 for(const q of seg){g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(PX(x),PY(y)):g.moveTo(PX(x),PY(y)));g.stroke()}
 for(const t of txt){g.save();g.translate(PX(t.x),PY(t.y));g.rotate(-t.r);g.font=`${Math.max(4,t.h*k*1.35)}px Arial`;g.textAlign=['left','center','right'][t.a];g.textBaseline=t.v<0?'alphabetic':['top','middle','bottom'][t.v]||'top';g.fillText(t.s,0,0);g.restore()}
 let n=0;const texts=[];for(const t of txt.sort((a,b)=>b.y-a.y||a.x-b.x)){const s=`${Math.round(PX(t.x)/c.width*100)},${Math.round(PY(t.y)/c.height*100)} ${t.s}`;if((n+=s.length+1)>24000)break;texts.push(s)}
 return{canvas:c,texts}}
function val(e,c,d){const q=e.g.find(q=>q[0]===c);return q?q[1]:d}
function num(e,c,d=0){const v=parseFloat(val(e,c));return isFinite(v)?v:d}

// Logo : R12 n'accepte pas d'image, on le trace en aplats de couleur (bloc LOGO)
const PAL=[[1,255,0,0],[2,255,255,0],[3,0,255,0],[4,0,255,255],[5,0,0,255],[6,255,0,255],[250,51,51,51],[251,80,80,80],[252,105,105,105],[253,130,130,130],[254,190,190,190]];
for(let i=10;i<250;i++){const h=(Math.floor(i/10)-1)*15,v=[1,.65,.5,.3,.15][Math.floor(i%10/2)],q=i%2?.5:1,f=n=>{const k=(n+h/60)%6;return Math.round(255*v*(1-q*Math.max(0,Math.min(k,4-k,1))))};PAL.push([i,f(5),f(3),f(1)])}
async function logo(u){const g=new Image();await new Promise((ok,no)=>{g.onload=ok;g.onerror=no;g.src=u});const c=document.createElement('canvas'),k=Math.min(1,140/g.naturalWidth,90/g.naturalHeight),W=c.width=Math.max(1,Math.round(g.naturalWidth*k)),H=c.height=Math.max(1,Math.round(g.naturalHeight*k)),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(g,0,0,W,H);
 const d=x.getImageData(0,0,W,H).data,M=new Map(),aci=(r,v,b)=>{if(r>232&&v>232&&b>232)return 0;const q=(r>>4)<<8|(v>>4)<<4|b>>4;if(!M.has(q)){let m=1e9,z=7;for(const[i,a,e,f]of PAL){const t=(a-r)**2+(e-v)**2+(f-b)**2;if(t<m){m=t;z=i}}if(r**2+v**2+b**2<m)z=250;M.set(q,z)}return M.get(q)},R=[];
 for(let y=0;y<H;y++){let x0=0,a=0;for(let x=0;x<=W;x++){const i=(y*W+x)*4,q=x<W?aci(d[i],d[i+1],d[i+2]):-1;if(q!==a){if(a>0)R.push([x0,y,x,a]);x0=x;a=q}}}return{w:W,h:H,r:R}}
function write(svg,w,h,json,lg){
 const K=.3,box=document.createElement('div');box.style.cssText='position:fixed;left:-99999px;top:0';box.innerHTML=svg;document.body.append(box);const S=box.firstChild;S.setAttribute('width',w);S.setAttribute('height',h);
 const o=[],p=(...a)=>{for(let i=0;i<a.length;i+=2)o.push(a[i],a[i+1])},N=v=>String(+v.toFixed(3)),esc=s=>[...s.replace(/\s+/g,' ')].map(c=>c.charCodeAt(0)>126&&!(c>='\u00a0'&&c<='\u00ff')?'\\U+'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'):c).join('');
 const ent=(e,inv,fx,fy)=>{ // une forme SVG -> entités, repère relatif à inv
  const m=inv.multiply(e.getCTM()),P=(x,y)=>[fx(m.a*x+m.c*y+m.e),fy(m.b*x+m.d*y+m.f)],A=n=>+e.getAttribute(n)||0,t=e.tagName,al=e.getAttribute('fill')==='#c43e00',st=e.getAttribute('stroke');
  if(st==='none'&&!al&&t!=='text')return;if(st==='#bbb')return;
  const la=al||st==='#c43e00'?'A_VERIFIER':st==='#1d8a3a'?'TERRE':st==='#1f6fd0'?'NEUTRE':e.closest('[data-l]')?.dataset.l||'PUISSANCE',lt=e.getAttribute('stroke-dasharray')?'DASHED':'CONTINUOUS',gr=+e.getAttribute('stroke-width')>=4?.9:0;
  const poly=(q,f)=>{if(q.length===2&&!gr)return p(0,'LINE',8,la,6,lt,10,N(q[0][0]),20,N(q[0][1]),30,0,11,N(q[1][0]),21,N(q[1][1]),31,0);p(0,'POLYLINE',8,la,6,lt,66,1,10,0,20,0,30,0,70,f?1:0,40,gr,41,gr);for(const[x,y]of q)p(0,'VERTEX',8,la,10,N(x),20,N(y),30,0);p(0,'SEQEND',8,la)};
  if(t==='path')for(const d of e.getAttribute('d').match(/M[^M]*/g)){if(/[a-z]/.test(d)){const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d',d);const n=q.getTotalLength();poly(Array.from({length:19},(_,i)=>{const z=q.getPointAtLength(n*i/18);return P(z.x,z.y)}));continue}
    const q=[];let x=0,y=0,z=0;for(const[,c,a]of d.matchAll(/([MLHVZ])([^MLHVZ]*)/g)){const n=(a.match(/-?\d*\.?\d+/g)||[]).map(Number);if(c==='Z'){z=1;continue}if(c==='H')x=n[0];else if(c==='V')y=n[0];else[x,y]=n;q.push(P(x,y))}if(q.length>1)poly(q,z)}
  else if(t==='rect'){const x=A('x'),y=A('y'),W=A('width'),H=A('height');poly([P(x,y),P(x+W,y),P(x+W,y+H),P(x,y+H)],1)}
  else if(t==='circle'){const[x,y]=P(A('cx'),A('cy'));p(0,'CIRCLE',8,la,10,N(x),20,N(y),30,0,40,N(A('r')*K))}
  else if(t==='ellipse')poly(Array.from({length:24},(_,i)=>P(A('cx')+A('rx')*Math.cos(i*Math.PI/12),A('cy')+A('ry')*Math.sin(i*Math.PI/12))),1);
  else if(t==='text'){const[x,y]=P(A('x'),A('y')),mid=e.getAttribute('text-anchor')==='middle';p(0,'TEXT',8,'TEXTES',10,N(x),20,N(y),30,0,40,N((A('font-size')||12)*.7*K),1,esc(e.textContent),7,e.getAttribute('font-weight')?'GRAS':'NORMAL');if(mid)p(72,1,11,N(x),21,N(y),31,0)}};
 const cj=encodeURIComponent(JSON.stringify(json));for(let i=0;i<cj.length;i+=200)p(999,'UNIFILAIRE:'+cj.slice(i,i+200));
 p(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$DWGCODEPAGE',3,'ANSI_1252',9,'$EXTMIN',10,0,20,0,30,0,9,'$EXTMAX',10,N(w*K),20,N(h*K),30,0,0,'ENDSEC',0,'SECTION',2,'TABLES');
 p(0,'TABLE',2,'LTYPE',70,2,0,'LTYPE',2,'CONTINUOUS',70,0,3,'',72,65,73,0,40,0,0,'LTYPE',2,'DASHED',70,0,3,'_ _ _',72,65,73,2,40,1.5,49,1,49,-.5,0,'ENDTAB');
 p(0,'TABLE',2,'LAYER',70,11);for(const[n,c]of[['0',7],['PUISSANCE',7],['APPAREILS',7],['TEXTES',7],['A_VERIFIER',30],['TERRE',3],['NEUTRE',5],['CARTOUCHE',7],['TABLEAU',8],['RENVOIS',94],['LOGO',7]])p(0,'LAYER',2,n,70,0,62,c,6,'CONTINUOUS');p(0,'ENDTAB');
 p(0,'TABLE',2,'STYLE',70,2);for(const[n,f]of[['NORMAL','arial.ttf'],['GRAS','arialbd.ttf']])p(0,'STYLE',2,n,70,0,40,0,41,.95,50,0,71,0,42,2.5,3,f,4,'');p(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'BLOCKS');
 const G=[...S.querySelectorAll('g[data-b]')],vu=new Set(),FO='path,rect,circle,ellipse,text';
 for(const g of G){const n=g.dataset.b;if(vu.has(n))continue;vu.add(n);p(0,'BLOCK',8,'0',2,n,70,0,10,0,20,0,30,0,3,n);g.querySelectorAll(FO).forEach(e=>ent(e,g.getCTM().inverse(),x=>x*K,y=>-y*K));p(0,'ENDBLK',8,'0')}
 if(lg){p(0,'BLOCK',8,'0',2,'LOGO',70,0,10,0,20,0,30,0,3,'LOGO');for(const[a,y,b,c]of lg.r)p(0,'SOLID',8,'LOGO',62,c,10,a,20,-y,30,0,11,b,21,-y,31,0,12,a,22,-y-1,32,0,13,b,23,-y-1,33,0);p(0,'ENDBLK',8,'0')}
 p(0,'ENDSEC',0,'SECTION',2,'ENTITIES');const inv=S.getCTM()?.inverse()||S.createSVGMatrix();
 S.querySelectorAll(FO).forEach(e=>{if(!e.closest('g[data-b]'))ent(e,inv,x=>x*K,y=>(h-y)*K)});
 for(const g of G){const m=inv.multiply(g.getCTM());p(0,'INSERT',8,'APPAREILS',2,g.dataset.b,10,N(m.e*K),20,N((h-m.f)*K),30,0)}
 if(lg)for(const e of S.querySelectorAll('image')){const m=inv.multiply(e.getCTM()),A=n=>+e.getAttribute(n)||0;p(0,'INSERT',8,'LOGO',2,'LOGO',10,N((m.a*A('x')+m.e)*K),20,N((h-m.d*A('y')-m.f)*K),30,0,41,N(m.a*A('width')*K/lg.w),42,N(m.d*A('height')*K/lg.h))}
 p(0,'ENDSEC',0,'EOF');box.remove();return Uint8Array.from(o.join('\r\n')+'\r\n',c=>c.charCodeAt(0)<256?c.charCodeAt(0):63)}
return{read,write,logo}})();
