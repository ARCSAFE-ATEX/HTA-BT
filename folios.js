// Schéma en folios : découpe avec renvois, cartouche, page de garde, nomenclature. FOLIOS(dépendances) -> {pages, svg, compo, bande, nomen}
window.FOLIOS=D=>{
const {E,T,cut,wrap,K,SL,kids,get,lignes,symb,fin,carac,ha,ou,barr,lecture,tetec,prot,difde}=D,S=()=>D.S();
// Page de 1400 x 990 : A3 paysage à 0,3 mm par unité. 10 colonnes, repérées 1 à 10 dans le cadre
const PW=1400,PH=990,G=20,X1=1380,CH=112,YC=PH-20-CH,LM=116,NC=10,W=(X1-LM)/NC,YT=YC-60,Y0=106,PMAX=5;
const LG={b:'font-weight="700"',p:'font-size="9" style="fill:#555"',v:'style="fill:#0b6b43"',a:'style="fill:#b93a00"'};

// --- Découpe : groupes de 10 colonnes au plus et 5 niveaux au plus. Un appareil coupé porte le renvoi vers son folio
function decoupe(){
 const coupe=new Set(),part=new Map(),G=[],kv=x=>coupe.has(x.id)?[]:part.get(x.id)||kids(x.id),col=x=>{const c=kv(x);return c.length?c.reduce((a,k)=>a+col(k),0):1},som=L=>L.reduce((a,x)=>a+col(x),0);
 const traite=(src,L,lib)=>{if(!L.length)return;const cp=[];
  (function va(l,d){for(const x of l){const c=kv(x);if(!c.length)continue;if(d>=PMAX-1){coupe.add(x.id);cp.push(x)}else va(c,d+1)}})(L,0);
  while(som(L)>NC){let m=null;(function va(l){for(const x of l){const c=kv(x);if(!c.length)continue;if(c.every(k=>col(k)===1)){if(c.length>1&&(!m||c.length>=kv(m).length))m=x}else va(c)}})(L);
   if(!m||part.has(m.id))break;const c=kv(m),reste=som(L)-c.length;
   if(c.length>NC&&reste<=NC-5){part.set(m.id,c.slice(0,NC-reste));cp.push(m)}else{coupe.add(m.id);cp.push(m)}}
  const O=[];(function va(l){for(const x of l){if(cp.includes(x))O.push(x);va(kv(x))}})(L);for(const x of cp)if(!O.includes(x)){coupe.delete(x.id);part.delete(x.id)}
  const t=som(L),n=Math.ceil(t/NC),M=[[]];let a=0;for(const x of L){const w=col(x),g=M.at(-1);if(g.length&&(a+w>NC||(n>1&&a>=Math.ceil(t/n)&&M.length<n))){M.push([x]);a=w}else{g.push(x);a+=w}}
  M.forEach((l,i)=>G.push({src,L:l,i,n:M.length,lib,c:som(l)}));
  for(const x of O)traite(x,part.has(x.id)?kids(x.id).slice(part.get(x.id).length):kids(x.id))};
 const R=kids(null);traite(null,R.filter(x=>!x.libre));traite(null,R.filter(x=>x.libre),1);
 const P=[];for(const g of G){g.ids=[];(function va(l){for(const x of l){g.ids.push(x.id);va(kv(x))}})(g.L);const p=g.lib?P.find(p=>p.c+g.c<=NC)||P.at(-1):P.at(-1);if(p&&p.c+g.c<=NC&&!(g.src&&p.g.some(q=>q.ids.includes(g.src.id))))p.g.push(g),p.c+=g.c;else P.push({g:[g],c:g.c})}
 return{P,G,coupe,part,kv}}

// --- Nomenclature : appareils identiques regroupés, repères consécutifs abrégés
const plage=L=>{const R=[];for(const r of L){const m=/^(.*?)(\d+)$/.exec(r),q=R.at(-1);if(m&&q&&q.p===m[1]&&+m[2]===q.b+1){q.b++;q.f=r}else R.push({p:m?m[1]:null,b:m?+m[2]:0,d:r,f:r})}return R.map(q=>q.d===q.f?q.d:q.p!==null&&+/\d+$/.exec(q.d)[0]+1===q.b?q.d+', '+q.f:q.d+' à '+q.f).join(', ')};
function nomen(un){const cl=S().cl,M=new Map(),cr=x=>cl?carac(x).map(t=>t.replace(/\S+ m?A \?|\? A/,'').trim()).filter(Boolean):carac(x);
 for(const x of lecture()){const k=un?x.id:JSON.stringify([x.k,x.pol,x.cal,x.cou,x.sen,x.typ,x.pdc,x.icu,x.icn,x.ref,x.reg,x.ir,x.rem,x.prob,x.nb,x.bpe,x.nser,x.an].map(v=>v||''));if(!M.has(k))M.set(k,[]);M.get(k).push(x)}
 return[...M.values()].map(L=>{const x=L[0],R=L.map(q=>q.rep).filter(Boolean);return{x,ids:L.map(q=>q.id),q:L.length,rep:R.length?plage(R)+(R.length<L.length&&!cl?`, ${L.length-R.length} sans repère`:'')+(L.some(q=>q.rp)&&!cl?' *':''):cl?'':'sans repère',app:K[x.k][0],car:cr(x).join(', '),ref:(x.ref||(cl?'':'?'))+(x.nser?', n° '+x.nser:'')+(x.an?', '+x.an:''),obs:[...new Set(L.map(q=>q.des!==q.rep?q.des:'').filter(Boolean))].slice(0,un?1:4).join(', ')+(x.rem?(L.some(q=>q.des&&q.des!==q.rep)?'. ':'')+x.rem:'')}})}

// --- Cartouche, sur chaque folio
const ct=()=>lgd(S().ct),jour=()=>ct().dat||new Date().toLocaleDateString('fr-FR');
const logo=(x,y,w,h)=>{const c=ct();if(!c.logo)return'';const r=c.lw>0&&c.lh>0?c.lw/c.lh:2,W=Math.min(w,h*r),H=W/r;return`<image x="${(x+(w-W)/2).toFixed(1)}" y="${(y+(h-H)/2).toFixed(1)}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" href="${E(c.logo)}"/>`};
function cartouche(titre,f,n,pr){const s=S(),c=ct(),cl=s.cl,A=[G,196,520,820,1132,1272,X1],h=CH/3,q=s.nodes.filter(x=>!x.ok).length;let o=`<g data-l="CARTOUCHE"><rect x="${G}" y="${YC}" width="${X1-G}" height="${CH}" fill="#fff"/>`+A.slice(1,-1).map(x=>`<path d="M${x} ${YC}V${YC+CH}"/>`).join('')+`<g stroke-width="1"><path d="M${A[1]} ${YC+h}H${A[3]}M${A[1]} ${YC+2*h}H${A[3]}M${A[4]} ${YC+h}H${X1}M${A[4]} ${YC+2*h}H${A[5]}"/></g>`;
 const z=(k,x,y,w,hh,d)=>pr?d:`<g class="ct" data-ct="${k}"><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="#fff" fill-opacity="0" stroke="none"/>${d}</g>`;
 const cel=(k,i,j,t,v)=>{const x=A[i],y=YC+j*h,w=A[i+1]-x;return z(k,x,y,w,h,T(x+7,y+12,t,LG.p)+T(x+7,y+28,cut(v,Math.floor((w-10)/7.2)),LG.b))};
 o+=z('logo',A[0],YC,A[1]-A[0],CH,c.logo?logo(A[0]+8,YC+8,A[1]-A[0]-16,CH-16):pr?wrap(c.be||c.org,16,4).map((t,i)=>T(A[0]+10,YC+32+i*18,t,'font-size="15" font-weight="700"')).join(''):T(A[0]+88,YC+60,'Ajouter le logo','text-anchor="middle" style="fill:#0b6b43"'))
 +cel('be',1,0,"Bureau d'études",c.be)+cel('org',1,1,"Société ayant réalisé l'étude",c.org)+cel('aff',1,2,'Affaire',c.aff)+cel('cli',2,0,'Client',c.cli)+cel('site',2,1,'Site ou local',s.site)+cel('res',2,2,'Tension et régime de neutre',s.res)
 +z('nom',A[3],YC,A[4]-A[3],CH,T(A[3]+9,YC+13,'Armoire',LG.p)+wrap((s.ex?'EXEMPLE FICTIF · ':'')+(s.nom||'Armoire sans nom'),30,2).map((t,i)=>T(A[3]+9,YC+34+i*19,t,'font-size="17" font-weight="700"')).join('')+T(A[3]+9,YC+73,cut(titre,46),LG.b)
  +T(A[3]+9,YC+89,s.src==='schema'?cut("Repris d'un schéma existant"+(c.num?', plan '+c.num:''),50):s.src==='modele'?"Établi à partir d'un modèle":"Relevé d'après photos",'font-size="11"')+T(A[3]+9,YC+104,cl?'':[q&&q+' appareil(s) à vérifier (?)',s.nodes.some(x=>x.rp)&&'* repère proposé'].filter(Boolean).join('. '),'font-size="11" style="fill:#b93a00"'))
 +cel('par',4,0,'Établi par',c.par)+cel('ver',4,1,'Vérifié par',c.ver)+cel('dat',4,2,'Date',jour())+z('ind',A[5],YC,X1-A[5],h,T(A[5]+7,YC+12,'Indice',LG.p)+T(A[5]+7,YC+28,s.ind||'0',LG.b))
 +T(A[5]+7,YC+h+14,'Folio',LG.p)+T((A[5]+X1)/2,YC+h+50,f+'/'+n,'font-size="26" font-weight="700" text-anchor="middle"');
 return o+'</g>'}
const cadre=()=>{const w=(X1-G)/NC;return`<g data-l="CARTOUCHE"><rect x="${G}" y="${G}" width="${X1-G}" height="${PH-2*G}"/><g stroke-width="1"><path d="M${G} ${G+16}H${X1}"/>${Array.from({length:NC-1},(_,i)=>`<path d="M${(G+(i+1)*w).toFixed(1)} ${G}V${G+16}"/>`).join('')}</g>${Array.from({length:NC},(_,i)=>T((G+(i+.5)*w).toFixed(1),G+12,String(i+1),'text-anchor="middle" font-size="10"')).join('')}</g>`};

// --- Un folio de schéma
function schema(p,Q,o){const s=S(),cl=s.cl,{kv,coupe,part}=Q,pos={},{pr,sel}=o;let c0=0,pm=0,z='';
 const pl=(x,d)=>{pm=Math.max(pm,d);const c=kv(x);if(!c.length)pos[x.id]={x:LM+38+W*c0++,d};else{c.forEach(k=>pl(k,d+1));pos[x.id]={x:(pos[c[0].id].x+pos[c.at(-1).id].x)/2,d}}};
 for(const g of p.g){g.x=LM+38+W*c0;g.L.forEach(x=>pl(x,0))}
 const N=[];for(const g of p.g)for(const i of g.ids)N.push(get(i));const F=N.filter(x=>!kv(x).length),RW=lignes(Q.F,cl),TH=RW.reduce((a,q)=>a+q[1],0),ty=YT-TH,yb=ty-38,H=Math.min(104,(yb-Y0-6)/(pm+1)),fo=Q.vers;
 for(const g of p.g){const xs=g.L.map(x=>pos[x.id].x),x=xs[0],suite=g.n>1||(g.src&&part.has(g.src.id));
  if(g.lib){z+=wrap(cl?'Amont non relevé':'Raccordement non identifié',g.c>1?40:18,2).map((t,i)=>T(x-28,54+i*14,t,LG.b+(cl?'':' style="fill:#b93a00"'))).join('')+(cl||g.c<2?'':T(x-28,68,'Amont à repérer sur place'));continue}
  const l1=g.src?'Depuis '+(g.src.rep||K[g.src.k][0]):'Arrivée '+(s.res||'')+(s.icc&&g.c>1?', Icc '+s.icc+' kA':''),l2=g.src?`Folio ${Q.sur.get(g.src.id)}`:g.n>1?`Partie ${g.i+1}/${g.n}`:'';
  z+=T(x+10,54,cut(l1,g.c>1?34:16),LG.b)+(l2?T(x+10,68,l2+(g.src&&suite&&g.c>1?`, suite${g.n>1?` ${g.i+1}/${g.n}`:''}`:''),LG.v):'')+`<path d="M${x} 42V${Y0-(xs.length>1||g.src?10:0)}"/><path d="M${x-5} 42H${x+5}L${x} 51Z" fill="#111"/>`;
  if(xs.length>1||g.src)z+=`<path stroke-width="4" d="M${x-14} ${Y0-10}H${xs.at(-1)+14}"/>`+xs.map(q=>`<path d="M${q} ${Y0-10}V${Y0}"/>`).join('')}
 for(const x of N){const P=pos[x.id],c=kv(x),y=Y0+P.d*H+34,b=y+34,nx=Y0+(P.d+1)*H,bu=b+(H-68)/2,cp=coupe.has(x.id),sp=part.has(x.id);
  if(c.length){const xs=c.map(k=>pos[k.id].x);if(c.length>1||barr(x)||sp){z+=`<path d="M${P.x} ${b}V${bu}"/><path stroke-width="4" d="M${xs[0]-12} ${bu}H${xs.at(-1)+12}"/>`+xs.map(q=>`<path d="M${q} ${bu}V${nx}"/>`).join('');if(sp)z+=`<g data-l="RENVOIS"><path d="M${xs.at(-1)+12} ${bu}H${xs.at(-1)+64}" stroke-dasharray="7 4"/>`+T(xs.at(-1)+18,bu-6,'Folio '+fo.get(x.id),LG.b+' '+LG.v)+'</g>'}else z+=`<path d="M${P.x} ${b}V${nx}"/>`}
  else if(cp){z+=`<path d="M${P.x} ${b}V${yb}"/><g data-l="RENVOIS"><g class="rv" data-f="${fo.get(x.id)}"><path d="M${P.x-30} ${yb}H${P.x+30}V${yb+18}L${P.x} ${yb+30}L${P.x-30} ${yb+18}Z" fill="#e6f3ec" stroke="#0b6b43"/>`+T(P.x,yb+15,'Folio '+fo.get(x.id),'text-anchor="middle" font-weight="700" font-size="11"')+'</g></g>'}
  else if(!x.libre&&!SL.includes(x.k))z+=`<path d="M${P.x} ${b}V${yb}"/><g data-b="${x.k==='paraf'?'TERRE':'CHARGE_'+(x.ch||'AUTRE').toUpperCase()}" transform="translate(${P.x} ${yb})">${fin(x)}</g>`;
  const nm=(x.rep||(cl?'':'sans repère'))+(x.rp&&!cl?' *':'');
  z+=`<g class="n" data-i="${E(x.id)}" ${pr?'':`tabindex="0" role="button" aria-label="${E(K[x.k][0]+' '+nm+' '+(x.des||''))}"`}>${symb(x,P.x,y,!pr&&sel===x.id,W,kids(x.id).length)}</g>`}
 // Tableau sous les départs : chaque case se modifie au toucher
 z+=`<g data-l="TABLEAU"><g stroke="#888" stroke-width="1"><rect x="${G}" y="${ty}" width="${X1-G}" height="${TH}"/>`+Array.from({length:NC},(_,i)=>`<path d="M${(LM+W*i).toFixed(1)} ${ty}V${YT}"/>`).join('');let y=ty;for(const q of RW.slice(0,-1)){y+=q[1];z+=`<path d="M${G} ${y}H${X1}"/>`}z+='</g>';
 y=ty;for(const q of RW){z+=T(G+6,y+14,q[0],`font-size="${q[0].length>14?10:11}" style="fill:#555"`);y+=q[1]}
 for(const x of F){let y=ty;const X=pos[x.id].x-38,cp=coupe.has(x.id);for(const[,hh,f,b,ko,k]of RW){const v=cp&&k!=='rep'&&k!=='des'&&(k!=='cal'||prot(x)!==x)&&k!=='col'&&!(x[k]&&['cab','tyc','lg','pw','icb'].includes(k))?[]:cp&&k==='des'?[...wrap(x.des,18,2),'Voir folio '+fo.get(x.id)]:f(x).filter(Boolean),r=!cp&&!cl&&ko&&ko(x),qui=k==='rep'?tetec(x):k==='cal'?prot(x)||x:k==='sen'?difde(x)||prot(x)||x:x;
   z+=(pr?'<g>':`<g class="n cel" data-i="${E(qui.id)}" data-c="${k}"><rect x="${X.toFixed(1)}" y="${y}" width="${W.toFixed(1)}" height="${hh}" fill="${sel===qui.id?'#c9efd8':'#fff'}" fill-opacity="${sel===qui.id?.6:0}" stroke="none"/>`)+v.map((t,i)=>T((X+6).toFixed(1),y+14+i*14,cut(t,19),(b?LG.b+' ':'')+(r?LG.a:cp&&k==='des'&&i===v.length-1?LG.v:''))).join('')+'</g>';y+=hh}
  if(s.terre!=='absente'&&!cp&&(x.pe==='oui'||x.k==='paraf'))z+=`<path d="M${pos[x.id].x} ${YT}V${YT+14}" stroke="#1d8a3a"/>`}
 z+='</g>';
 // Terre et neutre
 const HX=s.nodes.filter(ha),BT=HX.filter(x=>x.k==='bt'),BN=HX.filter(x=>x.k==='bn'),BR=HX.filter(x=>x.k==='born'),BP=BR.filter(x=>/\d/.test(x.bpe||'')),ab=s.terre==='absente',ok=s.terre==='vue'||(cl&&!ab),xm=BN.length?690:X1-10,yt=YT+14,ra=s.ra?', Ra = '+s.ra+' Ω':'',et=(L,X,m)=>L.map(x=>(x.rep?x.rep+' : ':'')+(x.des||K[x.k][0])).join(', ');
 if(!ab)z+=`<path d="M${G+10} ${yt}H${xm}" stroke="#1d8a3a" stroke-width="3" ${ok?'':'stroke-dasharray="7 4"'}/><path d="M${G+20} ${yt}V${yt+12}M${G+8} ${yt+12}H${G+32}M${G+12} ${yt+17}H${G+28}M${G+16} ${yt+22}H${G+24}" stroke="#1d8a3a"/>`;
 const lien=(L,d)=>L.length&&!pr?`<g class="n" data-i="${E(L[0].id)}">${d}</g>`:d;
 z+=lien(BT,T(G+44,yt+22,cut((ab?'Barrette de terre absente':(BT.length?et(BT):BP.length?'Terre (PE) sur '+BP.map(x=>(x.rep||'le bornier')+', bornes '+x.bpe).join(' ; '):'Barrette de terre (PE)')+(ok?'':' : à vérifier'))+ra,BN.length?88:170),LG.b+(ok?'':' style="fill:#b93a00"')));
 if(BN.length)z+=`<path d="M710 ${yt}H${X1-10}" stroke="#1f6fd0" stroke-width="3"/>`+lien(BN,T(720,yt+22,cut(et(BN),88),LG.b+' style="fill:#174f96"'));
 if(BR.length)z+=lien(BR,`<rect x="${G+44}" y="${yt+28}" width="22" height="10" fill="#fff" stroke-width="1"/><path d="M${G+55} ${yt+28}v10" stroke-width="1"/>`+T(G+72,yt+37,cut(BR.map(x=>(x.rep?x.rep+' : ':'')+(x.des||'Bornier')+(x.nb?', '+carac(x).join(', '):'')).join(' ; '),BN.length?84:166)));
 return z}

// --- Folios de nomenclature
const NX=[[46,'N°'],[200,'Repère'],[48,'Qté'],[232,'Appareil'],[262,'Caractéristiques'],[262,'Marque et référence'],[310,'Désignation, observation']];
function nompages(o){const s=S(),R=[...nomen(),...(s.nomx||[]).map(q=>({rep:q.rep,q:q.q||'1',app:q.des,car:'',ref:q.ref,obs:q.obs,nx:q.id}))],P=[];let l=[],h=0;const HM=YC-90-34;
 R.forEach((r,i)=>{const c=[[String(i+1)],...[r.rep,String(r.q),r.app,r.car,r.ref,r.obs].map((t,j)=>wrap(t,Math.floor((NX[j+1][0]-10)/6.4),j===1?1:3))],hh=Math.max(1,...c.map(q=>q.length))*14+10;if(h+hh>HM){P.push(l);l=[];h=0}l.push({r,c,hh});h+=hh});if(l.length)P.push(l);
 return P.map((l,i)=>{let z=T(G+10,64,'Nomenclature du matériel','font-size="20" font-weight="700"')+(P.length>1?T(X1-90,64,`Partie ${i+1}/${P.length}`):'')+'<g data-l="TABLEAU">',y=80,X=[G];for(const q of NX)X.push(X.at(-1)+q[0]);const tot=30+l.reduce((a,q)=>a+q.hh,0);
  z+=`<rect x="${G}" y="80" width="${X1-G}" height="30" fill="#e6f3ec" stroke="none"/><g stroke="#888" stroke-width="1"><rect x="${G}" y="80" width="${X1-G}" height="${tot}"/>${X.slice(1,-1).map(x=>`<path d="M${x} 80V${80+tot}"/>`).join('')}`;y+=30;for(const q of l){z+=`<path d="M${G} ${y}H${X1}"/>`;y+=q.hh}z+='</g>'+NX.map((q,j)=>T(X[j]+6,100,q[1],LG.b)).join('');y=110;
  for(const q of l){const id=q.r.ids?.[0];z+=(o.pr||!id?'<g>':`<g class="n" data-i="${E(id)}" data-c="ref"><rect x="${G}" y="${y}" width="${X1-G}" height="${q.hh}" fill="${q.r.ids.includes(o.sel)?'#c9efd8':'#fff'}" fill-opacity="${q.r.ids.includes(o.sel)?.6:0}" stroke="none"/>`)+q.c.map((t,j)=>t.map((v,k)=>T(X[j]+6,y+17+k*14,v,j===1?LG.b:'')).join('')).join('')+'</g>';y+=q.hh}
  return{t:'Nomenclature'+(P.length>1?` ${i+1}/${P.length}`:''),c:'Nomenclature',ids:l.flatMap(q=>q.r.ids||[]),nom:1,z:z+'</g>'}})}

// --- Page de garde et liste des folios
function garde(L){const s=S(),c=ct(),n=L.length+1,H=s.hist||[],m=640;let z='';
 z+=c.logo?logo(60,64,300,150):'';const xe=c.logo?390:60;z+=T(xe,104,cut(c.be||c.org||'',46),'font-size="24" font-weight="700"')+(c.be&&c.org?T(xe,132,'Étude réalisée par '+cut(c.org,60),'font-size="15"'):'');
 z+=`<path d="M60 250H1340" stroke="#0b6b43" stroke-width="4"/>`+T(60,306,'SCHÉMA UNIFILAIRE','font-size="38" font-weight="700" style="fill:#0b6b43"')+wrap((s.ex?'EXEMPLE FICTIF · ':'')+(s.nom||'Armoire sans nom'),62,2).map((t,i)=>T(60,350+i*34,t,'font-size="28" font-weight="700"')).join('');
 const I=[['Client',c.cli],['Affaire',c.aff],['Site ou local',s.site],['Tension et régime de neutre',s.res],['Usage du local',{ter:'Tertiaire ou industriel',log:'Logement'}[s.us]],['Résistance de terre',s.ra&&s.ra+' Ω'],["Nombre d'appareils",String(s.nodes.length)],['Établi par',c.par],['Vérifié par',c.ver],['Date',jour()],['Indice',s.ind||'0'],...(c.num?[['Numéro de plan',c.num]]:[]),...(c.not?[['Autres mentions',c.not]]:[])];let y=430;
 z+='<g data-l="TABLEAU">';I.forEach(([a,b])=>{z+=T(60,y+18,a,'font-size="14" style="fill:#555"')+T(290,y+18,cut(b||'',44),'font-size="14" font-weight="700"')+`<path d="M60 ${y+27}H${m-20}" stroke="#bfc8c3" stroke-width="1"/>`;y+=27});
 z+=T(m+20,436,'Liste des folios','font-size="17" font-weight="700"');const R=[['Page de garde'],...L.map(p=>[p.t])],pc=H.length?10:14,nb=pc*2,V=R.length>nb?[...R.slice(0,nb-1),[`Folios ${nb} à ${n} : suite du dossier`,1]]:R;V.forEach(([t,x],i)=>{const X=m+20+Math.floor(i/pc)*345,Y=462+(i%pc)*25;z+=(x?'':T(X,Y,String(i+1),'font-size="14" font-weight="700" style="fill:#0b6b43"'))+T(X+34,Y,cut(t,V.length>pc?40:88),'font-size="14"')});
 if(H.length){z+=T(m+20,732,'Révisions','font-size="17" font-weight="700"');H.slice(0,3).forEach((q,i)=>z+=T(m+20,756+i*22,cut(`Indice ${q.i}, ${q.d} : ${(q.m||[]).join('. ')||'état existant'}`,98),'font-size="13"'))}
 return z+'</g>'}

function pages(o={}){const s=S(),Q=decoupe(),de=x=>x.rep?'Départs de '+x.rep:'Départs, '+K[x.k][0].toLowerCase()+(x.cal?' '+(x.cou||'')+x.cal+' A':'')+(x.rg?', rangée '+x.rg:''),g=o.sg||ct().gar==='non'?0:1;if(!s.nodes.length)return[];const num=p=>Q.P.indexOf(p)+1+g;
 Q.sur=new Map();Q.vers=new Map();for(const p of Q.P)for(const q of p.g)for(const i of q.ids)Q.sur.set(i,num(p));for(const i of new Set([...Q.coupe,...Q.part.keys()])){const L=Q.G.filter(q=>q.src?.id===i).map(q=>num(Q.P.find(p=>p.g.includes(q))));Q.vers.set(i,L.length>1?L[0]+(L.at(-1)===L[0]+1?', ':' à ')+L.at(-1):String(L[0]??''))}
 Q.F=[];for(const p of Q.P)for(const q of p.g)for(const i of q.ids){const x=get(i);if(!Q.kv(x).length&&!Q.coupe.has(i))Q.F.push(x)}
 const L=Q.P.map(p=>{const D_=[...new Set(p.g.filter(q=>q.src).map(q=>de(q.src)))],t=[p.g.some(q=>!q.src&&!q.lib)&&(Q.P.length>1?'Tête du tableau':'Schéma unifilaire'),D_.length&&D_.reduce((a,t)=>a+(t.startsWith('Départs de ')?', '+t.slice(11):' et '+t.toLowerCase())),p.g.some(q=>q.lib)&&(s.cl?'Amont non relevé':'Appareils à raccorder')].filter(Boolean).join(' et ');return{t,ids:p.g.flatMap(q=>q.ids),z:schema(p,Q,o)}});
 L.push(...nompages(o));if(g)L.unshift({t:'Page de garde',ids:[],gar:1,z:garde(L)});
 return L.map((p,i)=>({...p,w:PW,h:PH,c:p.c||(p.gar?'Garde':p.t),z:cadre()+p.z+cartouche(p.gar?`${L.length} folios`:p.t,i+1,L.length,o.pr)}))}
const enr=(w,h,z,vb)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb||`0 0 ${w} ${h}`}" font-family="Arial,Helvetica,sans-serif" font-size="12" fill="none" stroke="#111" stroke-width="1.8"><style>text{stroke:none;fill:#111}</style><rect width="${w}" height="${h}" fill="#fff" stroke="none"/>${z}</svg>`;
const svg=p=>enr(p.w,p.h,p.z);
// Tous les folios côte à côte, pour le DXF : chaque folio fait 420 x 297 mm
const compo=L=>{const n=Math.min(5,L.length),w=n*(PW+100)-100,h=Math.ceil(L.length/n)*(PH+100)-100;return{w,h,s:enr(w,h,L.map((p,i)=>`<g transform="translate(${(i%n)*(PW+100)} ${Math.floor(i/n)*(PH+100)})">${p.z}</g>`).join(''))}};
const bande=()=>enr(PW,PH,cartouche('Schéma unifilaire',1,1,0),`${G-2} ${YC-2} ${X1-G+4} ${CH+4}`);
return{pages,svg,compo,bande,nomen,enr}};

// PDF vectoriel : [{s,w,h}] -> Blob. Traits et textes restent nets et cherchables ; un texte hors police (arabe, par exemple) devient une image
window.PDFV=async(PG,fmt='A3',titre='')=>{
const e8=new TextEncoder(),B=[],off=[];let n=0;const w=b=>{const u=typeof b==='string'?e8.encode(b):b;B.push(u);n+=u.length},N=v=>String(+v.toFixed(2)),dim=f=>f==='A4'?[841.89,595.28]:[1190.55,841.89];
const WA={'€':128,'‚':130,'„':132,'…':133,'Œ':140,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'œ':156,'™':153},SYM={'Δ':68,'Ω':87,'≥':179,'≤':163,'≠':185,'→':174,'←':172,'≈':187,'√':214,'φ':106,'λ':108,'ρ':114},oc=c=>'\\'+c.toString(8).padStart(3,'0');
const code=c=>{const k=c.charCodeAt(0);return c==='−'?[0,45]:c==='\u202f'||c==='\u2009'?[0,32]:WA[c]?[0,WA[c]]:SYM[c]?[1,SYM[c]]:k<256&&k>31?[0,k]:null},rgb=c=>{const m=/rgba?\(([^)]+)\)/.exec(c);if(!m)return null;const q=m[1].split(/[ ,/]+/).map(Number);return q.length>3&&!q[3]?null:q.slice(0,3).map(v=>N(v/255)).join(' ')};
const mes=document.createElement('canvas').getContext('2d'),oct=u=>Uint8Array.from(atob(u.split(',')[1]),c=>c.charCodeAt(0)),objs=[],aj=o=>objs.push(o)+5;
const pg=[];for(const d of PG){const box=document.createElement('div');box.style.cssText='position:fixed;left:-99999px;top:0';box.innerHTML=d.s;document.body.append(box);const S=box.firstChild;S.setAttribute('width',d.w);S.setAttribute('height',d.h);
 const [A,a]=dim(d.fmt||fmt),[W,H]=d.w>=d.h?[A,a]:[a,A],mg=d.plein?0:20,k=Math.min((W-2*mg)/d.w,(H-2*mg)/d.h),dx=(W-d.w*k)/2,dy=(H-d.h*k)/2,I=S.getCTM()?.inverse()||S.createSVGMatrix(),o=[],im=[];
 const image=async(src,x,y,ww,hh)=>{const g=new Image();await new Promise((ok,no)=>{g.onload=ok;g.onerror=no;g.src=src});const c=document.createElement('canvas');c.width=g.naturalWidth;c.height=g.naturalHeight;const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,c.width,c.height);q.drawImage(g,0,0);pose(c,x,y,ww,hh)};
 const pose=(c,x,y,ww,hh)=>{const j=oct(c.toDataURL('image/jpeg',.92)),i=aj({im:j,w:c.width,h:c.height});im.push(i);o.push(`q ${N(ww)} 0 0 ${N(hh)} ${N(x)} ${N(y)} cm /I${i} Do Q`)};
 try{for(const e of S.querySelectorAll('path,rect,circle,ellipse,text,image')){const m=I.multiply(e.getCTM()),P=(x,y)=>[dx+(m.a*x+m.c*y+m.e)*k,H-dy-(m.b*x+m.d*y+m.f)*k],p=(x,y)=>P(x,y).map(N).join(' '),A=q=>+e.getAttribute(q)||0,t=e.tagName,st=getComputedStyle(e),z=Math.hypot(m.a,m.b)*k;
  if(t==='image'){const[x,y]=P(A('x'),A('y')+A('height'));await image(e.getAttribute('href'),x,y,A('width')*z,A('height')*z).catch(()=>{});continue}
  const fi=+st.fillOpacity?rgb(st.fill):null;
  if(t==='text'){const s=e.textContent,f=parseFloat(st.fontSize),g=+st.fontWeight>=600,mid=st.textAnchor==='middle';mes.font=`${g?'bold ':''}${f*4}px Arial,Helvetica,sans-serif`;const lw=mes.measureText(s).width/4,[x,y]=P(A('x')-(mid?lw/2:0),A('y')),C=[...s].map(code);
   if(C.includes(null)){const c=document.createElement('canvas');c.width=Math.ceil(lw*4)+8;c.height=Math.ceil(f*6);const q=c.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,c.width,c.height);q.font=mes.font;q.fillStyle=st.fill;q.textAlign='left';q.direction='ltr';q.fillText(s,0,f*4.4);pose(c,x,y-f*.4*z,c.width/4*z,c.height/4*z);continue}
   let r='',ff=-1;for(const[a,b]of C){if(a!==ff){r+=(ff<0?'':') Tj ')+`/${a?'F3':g?'F2':'F1'} ${N(f*z)} Tf (`;ff=a}r+=b<128&&b!==40&&b!==41&&b!==92?String.fromCharCode(b):oc(b)}if(r)o.push(`BT ${fi||'0 0 0'} rg 1 0 0 1 ${N(x)} ${N(y)} Tm ${r}) Tj ET`);continue}
  const tr=st.stroke==='none'?null:rgb(st.stroke);if(!fi&&!tr)continue;let c='',cr=0;
  const ell=(x,y,a,b)=>{const q=.5523;return`${p(x+a,y)} m ${p(x+a,y+b*q)} ${p(x+a*q,y+b)} ${p(x,y+b)} c ${p(x-a*q,y+b)} ${p(x-a,y+b*q)} ${p(x-a,y)} c ${p(x-a,y-b*q)} ${p(x-a*q,y-b)} ${p(x,y-b)} c ${p(x+a*q,y-b)} ${p(x+a,y-b*q)} ${p(x+a,y)} c h`};
  if(t==='rect'){const x=A('x'),y=A('y'),a=A('width'),b=A('height');c=`${p(x,y)} m ${p(x+a,y)} l ${p(x+a,y+b)} l ${p(x,y+b)} l h`}else if(t==='circle')c=ell(A('cx'),A('cy'),A('r'),A('r'));else if(t==='ellipse')c=ell(A('cx'),A('cy'),A('rx'),A('ry'));
  else for(const d0 of e.getAttribute('d').match(/M[^M]*/g)||[]){if(/[a-z]/.test(d0)){const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d',d0);const l=q.getTotalLength();for(let i=0;i<=40;i++){const v=q.getPointAtLength(l*i/40);c+=p(v.x,v.y)+(i?' l ':' m ')}continue}
   let x=0,y=0,i=0;for(const[,q,a]of d0.matchAll(/([MLHVZ])([^MLHVZ]*)/g)){const v=(a.match(/-?\d*\.?\d+/g)||[]).map(Number);if(q==='Z'){c+='h ';continue}if(q==='H')x=v[0];else if(q==='V')y=v[0];else[x,y]=v;c+=p(x,y)+(i++?' l ':' m ')}}
  const da=(st.strokeDasharray||'none').match(/[\d.]+/g);o.push((fi?fi+' rg ':'')+(tr?`${tr} RG ${N(parseFloat(st.strokeWidth)*z)} w [${da?da.map(v=>N(v*z)).join(' '):''}] 0 d `:'')+c+(fi&&tr?' B':fi?' f':' S'))}}finally{box.remove()}
 const c=aj({st:o.join('\n')});pg.push(aj({pg:1,W,H,c,ims:im}))}
const ob=(i,f)=>{off[i]=n;w(i+' 0 obj\n');f();w('\nendobj\n')},hex=s=>'<FEFF'+[...Array(s.length).keys()].map(i=>s.charCodeAt(i).toString(16).padStart(4,'0')).join('').toUpperCase()+'>';
w('%PDF-1.4\n');ob(1,()=>w('<</Type/Catalog/Pages 2 0 R>>'));ob(2,()=>w(`<</Type/Pages/Count ${pg.length}/Kids[${pg.map(i=>i+' 0 R').join(' ')}]>>`));ob(3,()=>w('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'));ob(4,()=>w('<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'));ob(5,()=>w('<</Type/Font/Subtype/Type1/BaseFont/Symbol>>'));
objs.forEach((q,j)=>ob(j+6,()=>{if(q.im){w(`<</Type/XObject/Subtype/Image/Width ${q.w}/Height ${q.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${q.im.length}>>stream\n`);w(q.im);w('\nendstream')}else if(q.st!==undefined){const u=e8.encode(q.st);w(`<</Length ${u.length}>>stream\n`);w(u);w('\nendstream')}else w(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${N(q.W)} ${N(q.H)}]/Resources<</Font<</F1 3 0 R/F2 4 0 R/F3 5 0 R>>${q.ims.length?`/XObject<<${q.ims.map(i=>`/I${i} ${i} 0 R`).join(' ')}>>`:''}>>/Contents ${q.c} 0 R>>`)}));
const inf=objs.length+6;ob(inf,()=>w(`<</Title ${hex(titre)}/Producer(ARCSAFE)>>`));const x=n;w(`xref\n0 ${off.length}\n0000000000 65535 f \n`+off.slice(1).map(q=>String(q).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${off.length}/Root 1 0 R/Info ${inf} 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(B,{type:'application/pdf'})};
