// Technicien ARCSAFE : corps articulé (humain.js), casque, écran facial, gilet, gants. Repère local : regarde vers +z.
window.HUM=(()=>{
let T,I,M=null,pret_=null;
const PI=Math.PI,O=()=>HUMAIN.os,ix={},R=[],TI=[];
const dec=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const image=s=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=s});
const tx=(i,srgb=1)=>{const t=new T.Texture(i);t.needsUpdate=true;t.anisotropy=8;if(srgb)t.encoding=T.sRGBEncoding;t.garde=1;return t};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=tx(c);t.garde=1;return t};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const S=(L)=>new T.MeshStandardMaterial(L);
// Gilet haute visibilité : tour du corps, face au bord, dos au centre
const gilet=lg=>(g,W,H)=>{g.fillStyle='#d4ee1c';g.fillRect(0,0,W,H);let r=11;const a=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<2600;i++){g.fillStyle=`rgba(${a()>.5?'255,255,210':'60,80,0'},${a()*.05})`;g.fillRect(a()*W,a()*H,a()*3+1,a()*26+4)}
 const bande=(x,y,w,h)=>{g.fillStyle='#f0761d';g.fillRect(x-(w<h?9:0),y-(w<h?0:11),w+(w<h?18:0),h+(w<h?0:22));g.fillStyle='#c9ced2';g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.5)';if(w>h)for(let q=0;q<W;q+=14)g.fillRect(q,y,2,h);else for(let q=y;q<y+h;q+=14)g.fillRect(x,q,w,2)};
 for(const u of[.115,.885,.385,.615])bande(W*u-24,0,48,H);bande(0,H*.8,W,50);bande(0,H*.555,W,50);
 g.fillStyle='#3c4448';g.fillRect(W-5,0,5,H);g.fillRect(0,0,5,H);g.fillStyle='#8a9296';for(let y=0;y<H;y+=9)g.fillRect(0,y,9,4),g.fillRect(W-9,y,9,4);
 g.fillStyle='#fff';g.fillRect(W*.5-205,H*.2,410,H*.17);g.fillStyle='#14361f';g.textAlign='center';g.font='800 84px Arial';g.fillText('ARCSAFE',W*.5,H*.2+116,390);g.drawImage(lg,0,0,234,227,W*.5-50,H*.08,100,118);g.font='800 40px Arial';g.fillText('CHARGÉ DE',W*.5,H*.43);g.fillText('CONSIGNATION',W*.5,H*.43+46);
 g.fillStyle='#fff';g.fillRect(W*.045,H*.4,126,44);g.drawImage(lg,W*.045+3,H*.4+6,120,30);
 g.strokeStyle='rgba(70,80,10,.5)';g.lineWidth=3;for(const x of[.03,.89])g.strokeRect(W*x,H*.64,W*.075,H*.14)};
function maille(k,mat,sk,G){const d=HUMAIN[k],g=new T.BufferGeometry(),p=dec(d.p,Int16Array),n=dec(d.n,Int8Array),u=dec(d.u,Uint16Array);g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,x=>x/16000),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(n,x=>x/127),3));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(u,x=>x/65535),2));g.setAttribute('skinIndex',new T.BufferAttribute(dec(d.j,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(dec(d.w,Uint8Array),x=>x/255),4));g.setIndex(new T.BufferAttribute(dec(d.i,Uint16Array),1));g.garde=1;const o=new T.SkinnedMesh(g,mat);mat.skinning=true;mat.garde=1;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;G.add(o);o.bind(sk,new T.Matrix4());return o}
// Casque : calotte, bord, nervures, jugulaire, écran facial. Repère de la tête au repos.
function casque(p,lg){const G=new T.Group(),c=S({color:0xffffff,roughness:.28,metalness:0,map:cv(1024,512,(g,W,H)=>{g.fillStyle='#fafaf7';g.fillRect(0,0,W,H);g.drawImage(lg,0,0,234,227,W*.5-44,H*.47,88,120);g.fillStyle='#1c7a35';for(const u of[.25,.75]){g.textAlign='center';g.save();g.translate(W*u,H*.72);g.scale(.8,1.35);g.font='800 46px Arial';g.fillText('ARCSAFE',0,0);g.restore()}})}),b=S({color:0xf4f4f0,roughness:.3}),n=S({color:0x1b1d1f,roughness:.7});
 const L=[];for(let i=0;i<=22;i++){const a=i/22*PI/2;L.push(new T.Vector2(Math.pow(Math.cos(a),.72)||0,Math.pow(Math.sin(a),.92)))}const s=new T.Mesh(new T.LatheGeometry(L,56),c);s.scale.set(.111,.118,.133);s.rotation.y=PI;G.add(s);
 // bord : plus long devant
 const N=64,P=[],D=[];for(let i=0;i<=N;i++){const a=i/N*2*PI,f=Math.max(0,Math.cos(a)),e=.012+.034*Math.pow(f,2.2);for(const[k,y]of[[-.003,.006],[.4,.004],[1,-.003-.006*f],[1,-.008-.006*f],[-.003,-.004]])P.push(Math.sin(a)*(.111+e*k),y,Math.cos(a)*(.133+e*k))}for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=i*5+j,q=a+5;D.push(a,a+1,q,q,a+1,q+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(D);g.computeVertexNormals();b.side=T.DoubleSide;G.add(new T.Mesh(g,b));
 for(const x of[-.028,0,.028]){const Q=[];for(let i=0;i<=14;i++){const a=PI*(.14+.72*i/14);const r=Math.sqrt(1-Math.pow(x/.111,2));Q.push(V(x,.119*Math.pow(Math.sin(a),.92)*r+.0005,-.1335*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.72)*r))}G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Q),30,x?.0035:.005,8),b))}
 for(const q of[-1,1])G.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(q*.1,-.006,-.01),V(q*.092,-.05,.01),V(q*.078,-.1,.035),V(q*.045,-.142,.066),V(0,-.152,.08)]),24,.0032,6),n));
 const vi=new T.Mesh(new T.CylinderGeometry(1,1.02,.2,40,1,true,-1.25,2.5),new T.MeshPhysicalMaterial({color:0xdff3e4,transparent:true,opacity:.17,roughness:.04,metalness:0,side:T.DoubleSide,depthWrite:false}));vi.scale.set(.136,1,.163);vi.position.y=-.104;vi.renderOrder=5;vi.name='ecran';G.add(vi);
 const ar=new T.Mesh(new T.TorusGeometry(1,.026,6,40,2.5),n);ar.rotation.set(-PI/2,0,-(PI/2+1.25)+PI);ar.scale.set(.137,.164,.12);ar.position.y=-.006;ar.rotation.z=PI/2-1.25;ar.rotation.x=PI/2;G.add(ar);
 for(const q of[-1,1]){const m=new T.Mesh(new T.CylinderGeometry(.017,.017,.012,20),n);m.rotation.z=PI/2;m.position.set(q*.121,.004,.03);G.add(m)}
 G.traverse(o=>{if(o.isMesh){o.castShadow=o.name!=='ecran';o.geometry.garde=1;o.material.garde=1}});G.position.copy(p);return G}
// --- Construction, une seule fois par moteur 3D
async function charge(I_){if(M&&T===I_.T)return M;if(pret_)return pret_;I=I_;T=I.T;return pret_=(async()=>{const X=HUMAIN.tx,J='data:image/jpeg;base64,',[te,tn,pe,ch,ye,cr,lg,co]=await Promise.all([J+X.tenue,J+X.tenueN,J+X.peau,J+X.chaus,J+X.yeux,'data:image/webp;base64,'+X.chev,ARCSAFE.logo,'data:image/png;base64,'+HUMAIN.coupe].map(image));
 O().forEach((b,i)=>{ix[b[0]]=i;R[i]=V(b[2],b[3],b[4]);TI[i]=V(b[5],b[6],b[7])});const G=new T.Group(),bones=O().map((b,i)=>{const o=new T.Bone();o.name=b[0];o.position.copy(R[i]);G.add(o);return o});G.updateMatrixWorld(true);const sk=new T.Skeleton(bones);
 maille('tenue',S({map:tx(te),normalMap:tx(tn,0),roughness:.86,metalness:0,side:T.DoubleSide}),sk,G);maille('chaus',S({map:tx(ch),roughness:.5}),sk,G);const p=maille('peau',S({map:tx(pe),roughness:.58,color:new T.Color(.86,.75,.64)}),sk,G);maille('yeux',S({map:tx(ye),roughness:.12}),sk,G);maille('chev',S({map:tx(cr),alphaTest:.45,roughness:.75,side:T.DoubleSide,color:new T.Color(.35,.33,.32)}),sk,G);
 const gi=maille('gilet',S({map:cv(2048,1024,gilet(lg)),alphaMap:tx(co,0),alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-400,roughness:.7,metalness:0,side:T.DoubleSide}),sk,G);
 const h=bones[ix.head],c=casque(V(0,1.806,.118).sub(R[ix.head]),lg);h.add(c);G.garde=1;M={G,bones,sk,peau:p,casque:c};G.traverse(o=>o.garde=1);return M})()}
// --- Pose : chaque os est placé directement, sans hiérarchie
const q_=()=>new T.Quaternion(),base=(d,n)=>{const z=n.clone().addScaledVector(d,-n.dot(d)).normalize(),x=d.clone(),y=new T.Vector3().crossVectors(z,x);return new T.Matrix4().makeBasis(x,y,z)},
 rel=(d0,n0,d,n)=>q_().setFromRotationMatrix(base(d,n)).multiply(q_().setFromRotationMatrix(base(d0,n0)).invert());
const eu=(x,y,z)=>q_().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const met=(n,p,q)=>{const b=M.bones[ix[n]];b.position.copy(p);b.quaternion.copy(q);return p};
const suit=(n,pere,pp,qp)=>R[ix[n]].clone().sub(R[ix[pere]]).applyQuaternion(qp).add(pp);
// Deux segments : épaule/coude/poignet ou hanche/genou/cheville
function deux(A,C,a,b,pole){const d=C.clone().sub(A);let l=d.length();const mx=(a+b)*.995;if(l>mx){d.multiplyScalar(mx/l);l=mx}const u=d.clone().normalize(),x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x)),p=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();return{m:A.clone().addScaledVector(u,x).addScaledVector(p,h),c:A.clone().add(d)}}
// p : {bas,av,pen,tor,vue:[lacet,tangage],mg,md (poignets, repère local),cg,cd (pôles des coudes),pg,pd:{x,y,z,t}}
function pose(p){const pen=p.pen||0,q0=eu(pen*.35,(p.tor||0)*.3,0),P0=V(p.lat||0,R[0].y-(p.bas||0),(p.av||0));met('root',P0,q0);
 const q1=eu(pen*.7,(p.tor||0)*.65,0),P1=met('spine03',suit('spine03','root',P0,q0),q1),q2=eu(pen,(p.tor||0),0),P2=met('spine01',suit('spine01','spine03',P1,q1),q2),vl=p.vue||[0,0],q3=eu(pen*.6+vl[1]*.4,vl[0]*.45,0),P3_=met('neck01',suit('neck01','spine01',P2,q2),q3),q4=eu(vl[1],vl[0],0);met('head',suit('head','neck01',P3_,q3),q4);
 const out={};for(const[s,sg]of[['L',1],['R',-1]]){const w=s==='L'?p.mg:p.md,pc=(s==='L'?p.cg:p.cd)||V(sg*.5,-.8,-.4),Pc=suit('clavicle.'+s,'spine01',P2,q2);let qc=q2.clone();let Pa=R[ix['upperarm01.'+s]].clone().sub(R[ix['clavicle.'+s]]).applyQuaternion(qc).add(Pc);
  const hi=Math.max(0,Math.min(.35,(w.y-Pa.y)*.7));if(hi){qc=eu(0,0,sg*hi).premultiply(q2);Pa=R[ix['upperarm01.'+s]].clone().sub(R[ix['clavicle.'+s]]).applyQuaternion(qc).add(Pc)}met('clavicle.'+s,Pc,qc);
  const A0=R[ix['upperarm01.'+s]],B0=R[ix['lowerarm01.'+s]],C0=R[ix['wrist.'+s]],a=A0.distanceTo(B0),b=B0.distanceTo(C0),k=deux(Pa,w,a,b,pc),u0=B0.clone().sub(A0).normalize(),f0=C0.clone().sub(B0).normalize(),n0=new T.Vector3().crossVectors(u0,f0).normalize(),u=k.m.clone().sub(Pa).normalize(),f=k.c.clone().sub(k.m).normalize();let n=new T.Vector3().crossVectors(u,f);if(n.lengthSq()<1e-5)n=new T.Vector3().crossVectors(u,pc).negate();n.normalize();
  const qu=rel(u0,n0,u,n),qf=rel(f0,n0,f,n);met('upperarm01.'+s,Pa,qu);met('lowerarm01.'+s,k.m,qf);met('wrist.'+s,k.c,qf);out[s]={e:Pa,c:k.m,p:k.c,f};
  const F=s==='L'?p.pg:p.pd,Ph=suit('upperleg01.'+s,'root',P0,q0),h0=R[ix['upperleg01.'+s]],g0=R[ix['lowerleg01.'+s]],a0=R[ix['foot.'+s]],X=V(1,0,0),z=deux(Ph,V(F.x,a0.y+(F.y||0),F.z),h0.distanceTo(g0),g0.distanceTo(a0),V(sg*.12,.1,1)),d1=g0.clone().sub(h0).normalize(),d2=a0.clone().sub(g0).normalize();met('upperleg01.'+s,Ph,rel(d1,X,z.m.clone().sub(Ph).normalize(),X));met('lowerleg01.'+s,z.m,rel(d2,X,z.c.clone().sub(z.m).normalize(),X));const qp=eu(F.t||0,sg*(.12),0);met('foot.'+s,z.c,qp);const qt=eu(Math.min(0,F.t||0)*0+(F.t>0?0:F.t||0),sg*.12,0);met('toe1-1.'+s,R[ix['toe1-1.'+s]].clone().sub(a0).applyQuaternion(qp).add(z.c),F.t>0?qt:qp)}
 return out}
const debout=(x={})=>({bas:.012,av:0,pen:.03,vue:[0,.05],mg:V(.29,.87,.13),md:V(-.29,.87,.13),pg:{x:.115,z:.02},pd:{x:-.115,z:.05},...x});
// Marche : u = phase en cycles, k = amplitude 0 à 1. Le pied d'appui reste fixe au sol.
const PAS=1.36;
function marche(u,k=1){const pied=ph=>{ph-=Math.floor(ph);const ap=.6,L=PAS*ap/2*k;if(ph<ap){const s=ph/ap;return{z:L*(1-2*s),y:s>.72?Math.pow((s-.72)/.28,2)*.045*k:0,t:s<.14?-.28*(1-s/.14)*k:s>.62?.62*(s-.62)/.38*k:0}}const s=(ph-ap)/(1-ap),e=s*s*(3-2*s);return{z:L*(2*e-1),y:(.045*(1-s)+.085*Math.sin(PI*s))*k,t:(s<.5?.62-1.6*s*.7:.06-.68*(s-.5))*k}},g=pied(u),d=pied(u+.5),b=Math.cos(u*2*PI*2),sw=Math.cos(u*2*PI);
 const br=(sg,c)=>V(sg*(.27+.02*k),.875+.05*k*Math.abs(c),.13+.02*k-(-.27)*c*k);
 return{bas:.03*k+.012+.014*k*b,av:0,lat:.018*k*Math.sin(u*2*PI)*-1,pen:.05+.03*k,tor:.1*k*sw,vue:[0,.03],mg:br(1,-sw),md:br(-1,sw),pg:{x:.09,...g},pd:{x:-.09,...d}}}
const melange=(a,b,u)=>{const m=(x,y)=>x===undefined?y:y===undefined?x:x+(y-x)*u,o={};for(const k of['bas','av','lat','pen','tor'])o[k]=m(a[k]||0,b[k]||0);o.vue=[m(a.vue[0],b.vue[0]),m(a.vue[1],b.vue[1])];for(const k of['mg','md'])o[k]=a[k].clone().lerp(b[k],u);for(const k of['cg','cd']){const z=k==='cg'?1:-1;o[k]=(a[k]||V(z*.5,-.8,-.4)).clone().lerp(b[k]||V(z*.5,-.8,-.4),u)}for(const k of['pg','pd'])o[k]={x:m(a[k].x,b[k].x),y:m(a[k].y||0,b[k].y||0),z:m(a[k].z,b[k].z),t:m(a[k].t||0,b[k].t||0)};return o};
return{charge,pose,debout,marche,melange,PAS,get M(){return M},os:n=>R[ix[n]],oublie:()=>{M=null;pret_=null}}})();
