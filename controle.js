// Contrôle continu d'un poste HTA/BT : relu à chaque ajout, retrait ou changement. Aucun dessin ici.
// g : 'ko' erroné, en rouge sur le schéma ; 'av' à vérifier. Une valeur inconnue n'est jamais une erreur. c : cellules concernées. v : 1 si c'est un verrouillage
// Aucun texte HTA (NF C 13-100, notice SM6) n'est dans les fichiers du projet : l'écran le rappelle en tête de liste.
window.CONTROLE=(PO,MAN)=>{const num=v=>parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'))||0;
function poste(P){const L=[],f=(g,c,t,v)=>L.push({g,c:[c].flat().filter(Boolean),t,v:v?1:0}),ct=t=>'t'+t.id,T=P.tr,tous=T.map(ct);
 for(const t of T){for(const q of PO.ecarts(t))if(q.ko)f('ko',ct(t),`Disjoncteur général BT ${t.rep}, ${q.n} : ${q.lu} relevé, ${q.pre} attendu`);
  const s=PO.std(t);if(s&&num(t.ucc)&&num(t.ucc)!==s[0])f('av',ct(t),`${t.rep} : Ucc ${t.ucc} % saisie, ${s[0]} % sur la fiche standard. Relire la plaque`);
  if(!t.ver)f('av',ct(t),`${t.rep} : verrouillage nécessaire entre la cellule, le disjoncteur général BT et l'accès au transformateur. Type non renseigné`,1);
  if(t.ver==='C1')f('av',ct(t),`${t.rep} : le type C1 ne couvre pas le retour par la basse tension. Un verrouillage du disjoncteur général BT est nécessaire`,1);
  if(t.ver==='A1')f('av',ct(t),`${t.rep} : le type A1 ne couvre pas l'accès au transformateur. Un verrouillage de cet accès est nécessaire`,1)}
 for(const v of MAN.plan(P)){const e=(P.vx||{})[v.id],k=+v.id.slice(1)-1,c=/^[OS]\d/.test(v.id)?ct(T[k]):/^X\d/.test(v.id)?'a'+k:v.id==='N'?['a0','a1']:v.id==='G'?'gen':v.id==='TT'?'mes':tous;if(e==='non')f('ko',c,`Verrouillage absent : ${v.nom}. ${v.but}`,1);else if(!e)f('av',c,`Verrouillage nécessaire : ${v.nom}. Présence à contrôler sur place`,1)}
 for(const q of MAN.autres(P))f('av',q.c,`${q.rep} : cette cellule peut ramener la tension. Verrouillage et consignation à définir`,1);
 const m=PO.rmax(P),r=num(P.rp);if(m&&r>m)f('ko',[],`Terre du poste : ${String(P.rp)} Ω mesurés, ${m} Ω au plus`);
 if(T.length>1&&MAN.conf(P).bt==='par')for(const[k,n]of[['cpl','couplages'],['u2','tensions secondaires'],['ucc','Ucc']])if(new Set(T.map(t=>String(t[k]||'').trim()).filter(Boolean)).size>1)f('av',tous,`Marche en parallèle avec des ${n} différents : ${T.map(t=>t.rep+' '+(t[k]||'?')).join(', ')}`);
 if(P.cpt!=='HTA'){const i=T.map(t=>PO.icc(t).i2);if(T.length>1)f('av',tous,`Comptage basse tension avec ${T.length} transformateurs : un comptage HTA peut être demandé, à voir avec le gestionnaire du réseau`);else if(i[0]>2000)f('av',tous,`Comptage basse tension avec ${Math.round(i[0])} A au secondaire : un comptage HTA peut être demandé, à voir avec le gestionnaire du réseau`)}
 return L.sort((a,b)=>(b.g==='ko')-(a.g==='ko'))}
// Poste en cours de description : ordre et fonction des cellules annoncées. c : rangs des cellules
function annonce(s,Q){const L=[],f=(g,c,t,v)=>L.push({g,c:[c].flat(),t,v:v?1:0}),I=r=>s.map((x,i)=>r.includes(x)?i:-1).filter(i=>i>=0),arr=I(['arr','bou','sec']),gen=I(['gen']),cpt=I(['cpt']),tr=I(['tr']);
 if(!s.includes('')){if(!arr.length)f('ko',s.map((_,i)=>i),"Aucune cellule d'arrivée : le poste n'est pas alimenté")}
 if(gen.length>1)f('ko',gen.slice(1),`Cellule ${gen.slice(1).map(i=>i+1).join(', ')} : deuxième protection générale. Une seule est attendue`);
 if(cpt.length>1)f('ko',cpt.slice(1),`Cellule ${cpt.slice(1).map(i=>i+1).join(', ')} : deuxième comptage. Un seul est attendu`);
 const g=gen[0]??cpt[0];if(g!==undefined&&arr.length){const n=gen.length?'la protection générale':'le comptage',x=tr.filter(t=>arr.some(a=>(t<g)===(a<g)));if(x.length&&!(arr.some(a=>a<g)&&arr.some(a=>a>g)))f('ko',x,`Cellule ${x.map(i=>i+1).join(', ')} : transformateur raccordé avant ${n}, du côté des arrivées`)}
 if(cpt.length&&!gen.length)f('av',cpt,'Comptage HTA sans cellule de protection générale : à vérifier');if(gen.length&&!cpt.length)f('av',gen,'Protection générale sans cellule de comptage : à vérifier');
 if(arr.length>2)f('av',arr.slice(2),`${arr.length} cellules d'arrivée : le schéma n'en retient que deux, les autres sont dessinées à part`);
 if(!tr.length&&!s.includes(''))f('av',[],'Aucune cellule de protection transformateur');
 for(const q of poste(Q))if(q.v)f(q.g,q.c.map(c=>(Q.ordre||[]).indexOf(c)).filter(i=>i>=0),q.t,1);
 return L.sort((a,b)=>(b.g==='ko')-(a.g==='ko'))}
return{poste,releve:annonce}};
