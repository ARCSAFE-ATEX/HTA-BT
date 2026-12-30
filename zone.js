// Découpe d'une zone dans une photo déjà prise : 4 coins libres, redressement de perspective
window.ZONE=(()=>{
// Homographie du rectangle w×h vers le quadrilatère q (coins HG, HD, BD, BG)
function homo(q,w,h){const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3,dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,D=dx1*dy2-dx2*dy1||1e-9,g=(sx*dy2-dx2*sy)/D,k=(dx1*sy-sx*dy1)/D;
 return[(x1-x0+g*x1)/w,(x3-x0+k*x3)/h,x0,(y1-y0+g*y1)/w,(y3-y0+k*y3)/h,y0,g/w,k/h]}
// Fonction (x,y photo) -> (u,v) entre 0 et 1 dans le quadrilatère redressé
function plan(q){const[a,b,c,d,e,f,g,h]=homo(q,1,1),A=e-f*h,B=c*h-b,C=b*f-c*e,D=f*g-d,E=a-c*g,F=c*d-a*f,G=d*h-e*g,H=b*g-a*h,I=a*e-b*d;return(x,y)=>{const w=G*x+H*y+I||1e-9;return[(A*x+B*y+C)/w,(D*x+E*y+F)/w]}}
const L=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const taille=q=>[Math.max(L(q[0],q[1]),L(q[3],q[2])),Math.max(L(q[0],q[3]),L(q[1],q[2]))];
function redresse(img,q){const[nw,nh]=taille(q),k=Math.min(3,Math.max(1,1500/Math.max(nw,nh)),2800/Math.max(nw,nh)),w=Math.max(8,Math.round(nw*k)),h=Math.max(8,Math.round(nh*k));
 const X=q.map(p=>p[0]),Y=q.map(p=>p[1]),bx=Math.max(0,Math.floor(Math.min(...X))-1),by=Math.max(0,Math.floor(Math.min(...Y))-1),bw=Math.min(img.naturalWidth,Math.ceil(Math.max(...X))+2)-bx,bh=Math.min(img.naturalHeight,Math.ceil(Math.max(...Y))+2)-by;
 const c=document.createElement('canvas');c.width=bw;c.height=bh;const g=c.getContext('2d');g.drawImage(img,bx,by,bw,bh,0,0,bw,bh);const S=g.getImageData(0,0,bw,bh).data;
 const o=document.createElement('canvas');o.width=w;o.height=h;const G=o.getContext('2d'),I=G.createImageData(w,h),D=I.data,m=homo(q,w,h);
 for(let v=0,i=0;v<h;v++)for(let u=0;u<w;u++,i+=4){const z=m[6]*u+m[7]*v+1,x=Math.max(0,Math.min(bw-1.001,(m[0]*u+m[1]*v+m[2])/z-bx)),y=Math.max(0,Math.min(bh-1.001,(m[3]*u+m[4]*v+m[5])/z-by)),a=x|0,b=y|0,f=x-a,e=y-b,p=(b*bw+a)*4,r=p+bw*4;
  for(let n=0;n<3;n++)D[i+n]=(S[p+n]*(1-f)+S[p+4+n]*f)*(1-e)+(S[r+n]*(1-f)+S[r+4+n]*f)*e;D[i+3]=255}
 G.putImageData(I,0,0);c.width=0;return o}
let c,g,img,q,s=1,tx=0,ty=0,ro;const P=new Map();let act=null,d0=0,m0;
const E=p=>[p[0]*s+tx,p[1]*s+ty],inv=(x,y)=>[(x-tx)/s,(y-ty)/s];
function dessin(){if(!img||!c)return;const r=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=W*r;c.height=H*r}g.setTransform(r,0,0,r,0,0);g.fillStyle='#15181a';g.fillRect(0,0,W,H);g.drawImage(img,tx,ty,img.naturalWidth*s,img.naturalHeight*s);
 const e=q.map(E);g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.rect(0,0,W,H);e.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill('evenodd');g.strokeStyle='#ffd500';g.lineWidth=2.5;g.beginPath();e.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.stroke();
 for(const p of e){g.beginPath();g.arc(...p,11,0,7);g.fillStyle='#ffd500';g.fill();g.strokeStyle='#15181a';g.lineWidth=2;g.stroke()}}
const cadre=()=>{s=Math.min(c.clientWidth/img.naturalWidth,c.clientHeight/img.naturalHeight);tx=(c.clientWidth-img.naturalWidth*s)/2;ty=(c.clientHeight-img.naturalHeight*s)/2;dessin()};
const zoom=(f,x=c.clientWidth/2,y=c.clientHeight/2)=>{const n=Math.max(.02,Math.min(6,s*f));tx=x-(x-tx)*n/s;ty=y-(y-ty)*n/s;s=n;dessin()};
const dedans=(x,y)=>{let r=false;const e=q.map(E);for(let i=0,j=3;i<4;j=i++)if((e[i][1]>y)!==(e[j][1]>y)&&x<(e[j][0]-e[i][0])*(y-e[i][1])/(e[j][1]-e[i][1])+e[i][0])r=!r;return r};
const borne=p=>[Math.max(0,Math.min(img.naturalWidth,p[0])),Math.max(0,Math.min(img.naturalHeight,p[1]))];
const convexe=z=>{let o=0;for(let i=0;i<4;i++){const a=z[i],b=z[(i+1)%4],d=z[(i+2)%4],k=(b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0]);if(k<=20)return false;o++}return o===4};
function init(cv){c=cv;g=c.getContext('2d');c.style.touchAction='none';const xy=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);const p=xy(e);P.set(e.pointerId,p);d0=0;if(P.size>1){act=null;return}const k=q.map(E).map(z=>L(z,p)),i=k.indexOf(Math.min(...k));act=k[i]<32?{t:'c',i}:dedans(...p)?{t:'m'}:{t:'p'}};
 c.onpointermove=e=>{const a=P.get(e.pointerId);if(!a)return;const p=xy(e),dx=p[0]-a[0],dy=p[1]-a[1];P.set(e.pointerId,p);
  if(P.size>1){const[u,v]=[...P.values()],d=L(u,v),m=[(u[0]+v[0])/2,(u[1]+v[1])/2];if(d0){tx+=m[0]-m0[0];ty+=m[1]-m0[1];zoom(d/d0,...m)}d0=d;m0=m;return}
  if(!act)return;if(act.t==='c'){const z=q.slice();z[act.i]=borne([q[act.i][0]+dx/s,q[act.i][1]+dy/s]);if(convexe(z))q=z}else if(act.t==='m'){const z=q.map(p=>[p[0]+dx/s,p[1]+dy/s]);if(z.every(p=>p[0]>=0&&p[1]>=0&&p[0]<=img.naturalWidth&&p[1]<=img.naturalHeight))q=z}else{tx+=dx;ty+=dy}dessin()};
 c.onpointerup=c.onpointercancel=e=>{P.delete(e.pointerId);d0=0;act=null};c.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.88:1.14,...xy(e))};ro=new ResizeObserver(dessin);ro.observe(c)}
return{ouvre(cv,im,haut){if(c!==cv)init(cv);img=im;const W=im.naturalWidth,H=im.naturalHeight,h=haut?.8:.14;q=[[W*.12,H*(.5-h/2)],[W*.88,H*(.5-h/2)],[W*.88,H*(.5+h/2)],[W*.12,H*(.5+h/2)]];if(haut)q=q.map(([x,y],i)=>[W*(i===0||i===3?.3:.7),y]);cadre()},
 suivante(){const dy=(q[3][1]-q[0][1]+q[2][1]-q[1][1])/2*1.08,m=img.naturalHeight-Math.max(...q.map(p=>p[1])),k=Math.min(dy,Math.max(0,m));q=q.map(p=>[p[0],p[1]+k]);dessin()},
 zoom,cadre,taille:()=>taille(q),image:()=>redresse(img,q),decoupe:redresse,plan,cotes:taille,valide:convexe,coins:()=>q.map(E),fixe(z){q=z;dessin()}}})();
