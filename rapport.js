// Rapport d'inspection : photos, schéma en folios, non-conformités et recommandations dans un seul PDF, avec le logo et le cartouche de l'armoire.
// Réglages gardés dans S.rap : n numéro, dv date de visite, obj objet, et étendue, conc conclusion, pc 1 = sans les points à confirmer, r recommandations et p priorités par code de non-conformité, x photos supprimées.
// Photos gardées sur l'appareil, en copie réduite : {id:'rp_<armoire>_<photo>', rp:<armoire>}. c : accès aux variables d'index.html (voir l'appel RAPPORT({...}))
window.RAPPORT=c=>{const{$,E,uid,K,get,num,base,garder,rendre,ouvrir,charge,bout,edit,demande}=c,S=()=>c.S(),R=()=>S().rap||{},pl=(n,m)=>`${n} ${m}${n>1?'s':''}`;
const pose=(k,v)=>{muet=1;try{edit(()=>{const o={...R()};if(v===undefined)delete o[k];else o[k]=v;S().rap=o},true)}finally{muet=0}},poseD=(k,i,v)=>pose(k,{...R()[k],[i]:v});let muet=0;
// --- Recommandations proposées. [constat reconnu, recommandation, priorité, page du guide Legrand NF C 15-100 (révision 23 août 2024), ou '' si aucune page ne l'appuie]
const G=[
[/au-delà de 50 V en schéma TT/,"Améliorer la prise de terre, ou installer un différentiel plus sensible, puis mesurer de nouveau.",1,'5'],
[/Barrette de terre absente/,"Installer une barrette de terre et y raccorder tous les conducteurs de protection.",1,'4'],
[/sans conducteur de protection/,"Raccorder le conducteur de protection du départ à la barrette de terre.",1,'4'],
[/Aucun différentiel 30 mA/,"Protéger les circuits de prises jusqu'à 32 A par un différentiel 30 mA.",1,''],
[/Logement : circuit sans différentiel/,"Placer le circuit sous un différentiel 30 mA.",1,'12'],
[/Prises sans différentiel/,"Protéger ces prises par un différentiel 30 mA.",1,''],
[/Schéma TT : départ sans différentiel/,"Placer le départ sous un différentiel adapté à la résistance de terre.",1,''],
[/^Câble :/,"Remplacer la protection par un calibre adapté au câble, ou augmenter la section, après calcul.",1,''],
[/Pouvoir de coupure/,"Remplacer l'appareil par un modèle de pouvoir de coupure suffisant, ou justifier la filiation par la table du constructeur.",1,''],
[/Moteur sans protection thermique/,"Ajouter un disjoncteur moteur ou un relais thermique, réglé sur le courant nominal du moteur.",1,''],
[/^Courant d'emploi/,"Réduire la charge du départ, ou reprendre la protection et le câble après calcul.",1,''],
[/^Répartiteur/,"Vérifier la tenue du répartiteur, puis le remplacer ou réduire la protection amont.",2,''],
[/^Calibre .* inférieur à la protection amont/,"Installer un appareil de calibre au moins égal à la protection amont, ou réduire cette protection.",2,'14-15'],
[/de calibre supérieur à ses/,"Vérifier la charge totale et revoir le calibre de l'appareil amont ou des départs.",2,''],
[/^Chute de tension/,"Augmenter la section du câble ou réduire sa longueur, après calcul.",2,''],
[/de type AC : type A ou F/,"Remplacer le différentiel par un type A ou F.",2,'12-13'],
[/sont de type AC : au moins un/,"Installer au moins un différentiel 30 mA de type A.",2,'12'],
[/8 au plus en logement/,"Répartir les circuits : 8 au plus par différentiel.",2,'14'],
[/sous un seul différentiel : les répartir/,"Répartir ces circuits sous au moins deux différentiels.",3,'12'],
[/Éclairage et prises sous le même/,"Séparer l'éclairage et les prises, avec un différentiel pour chacun.",3,''],
[/^Pas de sélectivité/,"Revoir les réglages ou les calibres pour obtenir un rapport de 1,6 au moins, puis contrôler la table de sélectivité du constructeur.",3,''],
[/sans désignation de circuit/,"Identifier chaque départ sur place, l'étiqueter et joindre le schéma à l'armoire.",3,'17'],
// Défauts vus sur photo ou saisis : reconnus par leurs mots
[/plastron|obturateur|partie active|directement accessible|conducteur nu/i,"Remettre les plastrons et les obturateurs pour rendre les parties sous tension inaccessibles.",1,''],
[/échauffement|brûl|noirci/i,"Rechercher la cause de l'échauffement, remplacer les pièces abîmées et resserrer les connexions.",1,''],
[/ruban|enruban|épissure|hors borne/i,"Reprendre la jonction sur des bornes adaptées, dans l'armoire ou dans une boîte fermée.",1,''],
[/sans protection propre/i,"Alimenter ce câble par une protection dédiée, adaptée à sa section.",1,''],
[/(plusieurs|deux|trois) conducteurs.*borne/i,"Raccorder un seul conducteur par borne, sauf borne prévue pour plusieurs, et ajouter des bornes si besoin.",2,''],
[/presse[- ]étoupe|entrée de câble|arrivée des câbles/i,"Installer des presse-étoupes ou une plaque passe-câbles, et fixer les câbles.",2,''],
[/cassé|fissur/i,"Remplacer l'appareil cassé.",1,''],
[/corrosion|rouill/i,"Remplacer les pièces corrodées et supprimer la cause de l'humidité.",2,''],
[/rep[éè]r|étiquet/i,"Repérer chaque appareil et chaque départ, et joindre le schéma à l'armoire.",3,'17'],
[/schéma absent/i,"Joindre le schéma unifilaire à l'armoire.",3,'17'],
[/bleu|vert-jaune|couleur/i,"Reprendre le repérage des conducteurs : bleu pour le neutre, vert-jaune pour la terre seulement.",2,''],
[/poussière|débris/i,"Nettoyer l'armoire hors tension et supprimer l'entrée de poussière.",3,'']];
const PRI={1:'Sans délai',2:'À programmer',3:'Amélioration'},PC={1:'#a51d1d',2:'#8a4b00',3:'#0b6b43'};
const auto=x=>{const g=G.find(q=>q[0].test(x.t));return g?{r:g[1],p:g[2],s:g[3]}:{r:'',p:'',s:''}};
const nc=()=>c.tousnc().filter(x=>x.e!=='non').map(x=>{const a=auto(x),r=R().r?.[x.c],p=R().p?.[x.c];return{...x,r:r??a.r,p:p??a.p,s:r===undefined||r===a.r?a.s:''}});
const src=()=>S().src==='schema'?"Relevé repris d'un schéma existant.":S().src==='modele'?"Schéma établi à partir d'un modèle, sans relevé de l'armoire.":"Inspection visuelle de l'armoire et relevé de ses appareils d'après les photos jointes.";
const etendue=()=>`${src()} Les mesures et les essais (isolement, continuité des terres, déclenchement des différentiels, échauffement) ne font pas partie de ce rapport${S().ra?', sauf la résistance de terre indiquée':''}.`;
const objet=()=>`État de l'armoire « ${S().nom||'sans nom'} », schéma unifilaire, non-conformités relevées et travaux recommandés.`;

// --- Photos de l'armoire ouverte
let PH=[],PHs='',U=[];const lib=p=>p.vue?`Façade, colonne ${p.vue}`:p.rg==null||p.lgd?'':p.rg===0?(p.col?"Vue d'ensemble":'Vue générale'):({90:'Gaine à câbles',91:'Borniers et terre',92:'Protection générale'})[p.rg]||'Rangée '+p.rg;
const ordre=p=>(p.col||0)*1000+(p.rg==null?900:p.rg===92?.5:p.rg),tri=(a,b)=>ordre(a)-ordre(b)||a.n-b.n;
const copie=async(im,w,h,o)=>{const b=await bout(im,0,0,w,h,1500);if(!b)throw 0;const k=Math.min(1,1500/Math.max(w,h)),t=document.createElement('canvas'),z=240/Math.max(w,h);t.width=Math.max(1,w*z);t.height=Math.max(1,h*z);t.getContext('2d').drawImage(im,0,0,t.width,t.height);const p={b,w:Math.round(w*k),h:Math.round(h*k),t:t.toDataURL('image/jpeg',.7),n:Date.now(),...o};await garder(p);return p};
// Recopie les photos qui ont servi à générer cette armoire. Appelé avant leur effacement et à l'ouverture du rapport
const reprend=async()=>{const s=S(),g=c.phgen();if(!s.nodes.length||s.ex||g?.s!==s.id)return;const L=c.photos().filter(p=>g.p.includes(p.id)&&!p.auto&&!(R().x||[]).includes(p.id));if(!L.length)return;const deja=new Set(((await base('readonly',o=>o.getAllKeys()))||[]));
 for(const p of L){const id=`rp_${s.id}_${p.id}`;if(!deja.has(id))try{await copie(await ouvrir(p),p.w,p.h,{id,rp:s.id,n:p.n,col:p.col||0,rg:p.rg??null})}catch{}}};
const photos=async()=>{const s=S();await reprend();let L=((await base('readonly',o=>o.getAll()))||[]).filter(p=>p.rp===s.id).map(rendre);
 if(!L.length)for(const k in s.vues||{})if(/^\d+$/.test(k)&&!(R().x||[]).includes('vue'+k))try{const v=rendre(await base('readonly',o=>o.get(`vue_${s.id}_${k}`)));if(v?.b){const i=await ouvrir(v);L.push(await copie(i,i.naturalWidth,i.naturalHeight,{id:`rp_${s.id}_vue${k}`,rp:s.id,col:+k,rg:0,vue:+k}))}}catch{}
 if(S().id!==s.id)return;PH=L.sort(tri);PHs=s.id};
const oublie=async id=>{for(const p of((await base('readonly',o=>o.getAll()))||[]).filter(p=>p.rp===id))await base('readwrite',o=>o.delete(p.id))};

// --- Mise en page : A4 portrait, 1000 x 1414 unités. Le texte est mesuré, jamais coupé
const W=1000,H=1414,M=70,BAS=H-86,V='#0b6b43',mc=document.createElement('canvas').getContext('2d'),larg=(t,f,g)=>{mc.font=`${g?'bold ':''}${f*4}px Arial,Helvetica,sans-serif`;return mc.measureText(t).width/4};
const lignes=(t,w,f,g)=>{const o=[];for(const par of String(t||'').split('\n')){let l='';for(let m of par.split(/[ \t]+(?![:;?!»])/)){while(larg(m,f,g)>w){let k=m.length-1;while(k>1&&larg(m.slice(0,k),f,g)>w)k--;if(l){o.push(l);l=''}o.push(m.slice(0,k));m=m.slice(k)}const q=l?l+' '+m:m;if(larg(q,f,g)>w){o.push(l);l=m}else l=q}o.push(l)}while(o.length&&!o.at(-1))o.pop();return o};
const T=(x,y,t,f,o={})=>!t?'':`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${f}"${o.g?' font-weight="700"':''}${o.m?' text-anchor="middle"':''} style="fill:${o.c||'#14201a'}">${E(t)}</text>`;
const im=(p,x,y,w,h)=>{const k=Math.min(w/p.w,h/p.h),a=p.w*k,b=p.h*k;return`<image x="${(x+(w-a)/2).toFixed(1)}" y="${(y+(h-b)/2).toFixed(1)}" width="${a.toFixed(1)}" height="${b.toFixed(1)}" href="${E(p.u)}"/>`};
const boite=(x,y,w,h,f,s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f||'none'}" stroke="${s||'none'}" stroke-width="1.2"/>`;
function pages(){const s=S(),ct=c.lgd(s.ct)||{},L=nc(),ok=L.filter(x=>x.e==='ok').sort((a,b)=>(a.p||4)-(b.p||4)),av=L.filter(x=>x.e!=='ok'),ph=PHs===s.id?PH.filter(p=>!p.off):[],dt=ct.dat||new Date().toLocaleDateString('fr-FR'),r=R(),flou=s.nodes.filter(x=>!x.ok).length,P=[];
 const lg=ct.logo?{u:ct.logo,w:+ct.lw>0?+ct.lw:2,h:+ct.lh>0?+ct.lh:1}:null,soc=ct.org||ct.be||'';let pg=null,y=0;
 const neuve=()=>{pg={w:W,h:H,z:'',fmt:'A4'};P.push(pg);pg.z+=(lg?im({...lg},M,30,150,44).replace(/x="[\d.]+"/,`x="${M}"`):T(M,60,soc,18,{g:1}));const t=`Rapport d'inspection${r.n?' '+r.n:''}`;pg.z+=T(W-M-larg(t,16),58,t,16,{c:'#4d5a53'})+`<path d="M${M} 86H${W-M}" stroke="${V}" stroke-width="2.5"/>`;y=126},place=h=>{if(!pg||y+h>BAS)neuve()};
 const titre=(t,h=90)=>{place(h+50);if(y>130)y+=22;pg.z+=T(M,y+20,t,28,{g:1,c:V});y+=44},texte=(t,f=18,o={})=>{for(const l of lignes(t,W-2*M,f,o.g)){place(f*1.45);pg.z+=T(M,y+f,l,f,o);y+=f*1.45}y+=8};
 const fiche=(I,x,w,z)=>{let k=y;for(const[a,b]of I.filter(q=>q[1])){const l=lignes(b,w-z,18,1);pg.z+=T(x,k+20,a,17,{c:'#4d5a53'})+l.map((t,i)=>T(x+z,k+20+i*24,t,18,{g:1})).join('')+`<path d="M${x} ${k+l.length*24+7}H${x+w}" stroke="#cfd8d3" stroke-width="1"/>`;k+=l.length*24+13}return k};
 // 1. Garde
 pg={w:W,h:H,z:'',fmt:'A4',garde:1};P.push(pg);if(lg){const k=Math.min(420/lg.w,130/lg.h);pg.z+=im(lg,M,64,lg.w*k,lg.h*k)}else pg.z+=T(M,120,soc,34,{g:1});
 y=226;pg.z+=`<path d="M${M} ${y}H${W-M}" stroke="${V}" stroke-width="5"/>`;y+=36;pg.z+=T(M,y+40,"RAPPORT D'INSPECTION",46,{g:1,c:V});y+=66;for(const l of lignes((s.ex?'EXEMPLE FICTIF : ':'')+(s.nom||'Armoire sans nom'),W-2*M,32,1).slice(0,3)){pg.z+=T(M,y+30,l,32,{g:1});y+=42}y+=16;
 y=fiche([['Rapport n°',r.n],['Client',ct.cli],['Affaire',ct.aff],['Site ou local',s.site],['Date de la visite',r.dv],['Date du rapport',dt],['Établi par',ct.par],['Vérifié par',ct.ver],['Société',soc],["Bureau d'études",ct.be&&ct.org?ct.be:'']],M,W-2*M,230)+24;
 const une=ph.find(p=>p.rg===0)||ph[0];if(une&&BAS-y>200)pg.z+=im(une,M,y,W-2*M,BAS-y);
 // 2. Synthèse
 pg=null;titre('Objet et étendue');texte(r.obj||objet());texte(r.et||etendue());titre('Synthèse',150);{const w=(W-2*M-40)/3;place(120);[[ok.length,`non-conformité${ok.length>1?'s':''} confirmée${ok.length>1?'s':''}`,ok.length?PC[1]:V],[av.length,`point${av.length>1?'s':''} à confirmer sur place`,av.length?PC[2]:V],[flou,`appareil${flou>1?'s':''} à vérifier`,flou?PC[2]:V]].forEach(([n,t,co],i)=>{const x=M+i*(w+20);pg.z+=boite(x,y,w,104,'#f1f5f2')+T(x+w/2,y+52,String(n),42,{g:1,m:1,c:co})+T(x+w/2,y+84,t,16,{m:1})});y+=126}
 if(ok.length){const n=k=>ok.filter(x=>+x.p===k).length,t=[1,2,3].filter(n).map(k=>`${PRI[k]} : ${n(k)}`).join('. ');if(t)texte('Priorité des travaux. '+t+'.')}
 if(flou)texte(`${pl(flou,'appareil')} sur ${s.nodes.length} ${flou>1?'ont':'a'} une valeur ou un raccordement non vérifié sur place. Une photo ne montre pas tout le câblage.`);
 titre("Caractéristiques de l'armoire",120);{const e=s.env||{},I=[['Tension et régime de neutre',s.res],['Usage du local',{ter:'Tertiaire ou industriel',log:'Logement'}[s.us]],["Nombre d'appareils",String(s.nodes.length)],['Barrette de terre',{vue:'Présente',absente:'Absente'}[s.terre]||'À vérifier'],['Résistance de terre',s.ra&&s.ra+' Ω'],['Icc au tableau',s.icc&&s.icc+' kA'],['Enveloppe',[e.m,e.s,e.ref].filter(Boolean).join(' ')],['Dimensions (H × L × P)',e.h&&e.l?[e.h,e.l,e.p].filter(Boolean).join(' × ')+' mm':''],['Indice de protection',e.ip],['Indice du schéma',s.ind||'0']];place(I.filter(q=>q[1]).length*40);y=fiche(I,M,W-2*M,290)+10}
 if(r.conc){titre('Conclusion');texte(r.conc)}
 // 3. Photos : deux par page, une seule quand elle est en hauteur
 const num_=new Map();if(ph.length){pg=null;titre('Photos',300);ph.forEach((p,i)=>{num_.set(p.id,i+1);const w=W-2*M,l=lignes(`Photo ${i+1}${p.lg??lib(p)?' : '+(p.lg??lib(p)):''}`,w,18,1);let h=Math.min(w*p.h/p.w,p.h>p.w?980:500),li=BAS-y-l.length*25-24;if(h>li&&li>340)h=li;place(h+l.length*25+24);pg.z+=im(p,M,y,w,h);y+=h+6;for(const t of l){pg.z+=T(M,y+18,t,18,{g:1});y+=25}y+=22})}
 // 4. Schéma, avec son cartouche et sa nomenclature
 const fol=c.FO.pages({pr:1,sg:1}).map(p=>({w:p.w,h:p.h,z:p.z,fmt:s.ct?.fmt||'A3',fol:1}));P.push(...fol);
 // 5. Non-conformités et recommandations
 pg=null;titre('Non-conformités et recommandations');if(!ok.length)texte(av.length?'Aucune non-conformité confirmée à ce jour. Voir les points à confirmer.':'Aucune non-conformité relevée.');
 let cite=0;const vu=x=>{const n=get(x.i);if(!n)return'';const p=ph.find(p=>p.rg>0&&p.rg<90&&p.rg===+n.rg&&(p.col||1)===(+n.col||1));return p?`Photo ${num_.get(p.id)}`:''};
 const carte=(x,i,rec)=>{const w=W-2*M,x0=M+64,wl=w-84,a=lignes(x.a+(vu(x)?` (${vu(x)})`:''),wl-(rec&&x.p?150:0),19,1),b=lignes(x.t,wl,18),d=rec?lignes(x.r||'À préciser.',wl,18):[],h=24+a.length*26+b.length*25+(rec?34+d.length*25+(x.s?24:0):0)+10;place(h+14);const co=rec?PC[x.p]||'#4d5a53':PC[2];
  pg.z+=boite(M,y,w,h,'#fff','#c5cfc9')+boite(M,y,7,h,co)+T(M+36,y+36,String(i+1),24,{g:1,m:1,c:co});let k=y+34;for(const t of a){pg.z+=T(x0,k,t,19,{g:1});k+=26}if(rec&&x.p){const t=PRI[x.p];pg.z+=T(W-M-16-larg(t,16,1),y+34,t,16,{g:1,c:co})}for(const t of b){pg.z+=T(x0,k,t,18);k+=25}
  if(rec){k+=6;pg.z+=T(x0,k,'Recommandation',15,{g:1,c:V});k+=25;for(const t of d){pg.z+=T(x0,k,t,18);k+=25}if(x.s){cite=1;pg.z+=T(x0,k,`Guide Legrand NF C 15-100, p. ${x.s}`,14,{c:'#4d5a53'})}}y+=h+14};
 ok.forEach((x,i)=>carte(x,i,1));if(ok.length){texte("Travaux à faire hors tension, après consignation, par du personnel habilité.",17,{g:1});if(cite)texte('Les pages citées sont celles du guide Legrand « NF C 15-100, révision 23 août 2024 », pas du texte de la norme.',15,{c:'#4d5a53'})}
 if(av.length&&!r.pc){titre('Points à confirmer sur place',150);texte("Ces points viennent du relevé ou des photos. Ils ne sont pas retenus comme non-conformités tant qu'ils ne sont pas confirmés.",17);av.forEach((x,i)=>carte(x,i,0))}
 // 6. Visa
 titre('Visa',190);{const w=(W-2*M-20)/2;[['Établi par',ct.par],['Vérifié par',ct.ver]].forEach(([a,b],i)=>{const x=M+i*(w+20);pg.z+=boite(x,y,w,160,'none','#c5cfc9')+T(x+16,y+30,a,16,{c:'#4d5a53'})+T(x+16,y+58,b||'',19,{g:1})+T(x+16,y+90,'Date et signature',15,{c:'#4d5a53'})});y+=170}
 P.forEach((p,i)=>{const t=`Page ${i+1} / ${P.length}`;if(p.fol)p.z+=`<g>${T(20,PHF(p),`Rapport d'inspection${r.n?' '+r.n:''}`,10,{c:'#4d5a53'})}${T(p.w-20-larg(t,10),PHF(p),t,10,{c:'#4d5a53'})}</g>`;else if(!p.garde)p.z+=`<path d="M${M} ${H-62}H${W-M}" stroke="#c5cfc9" stroke-width="1.2"/>`+T(M,H-36,[soc,s.nom].filter(Boolean).join(', ').slice(0,80),14,{c:'#4d5a53'})+T(W-M-larg(t,14),H-36,t,14,{c:'#4d5a53'})});
 return P.map(p=>({w:p.w,h:p.h,fmt:p.fmt,plein:1,s:c.FO.enr(p.w,p.h,p.z)}))}
const PHF=p=>p.h-7;

// --- Écran
const ouverts=()=>c.ici()&&S().nodes.length>0,dit=t=>{const e=$('rapm');if(e)e.textContent=t},zone=(k,l,v,p='',n=3)=>`<label class="l">${l}<textarea data-rk="${k}" rows="${n}" placeholder="${E(p)}">${E(v)}</textarea></label>`;
const lien=()=>{U.forEach(u=>URL.revokeObjectURL(u));U=[];for(const p of PH){p.u=URL.createObjectURL(p.b);U.push(p.u)}};
function tete(){const s=S(),L=nc(),k=L.filter(x=>x.e==='ok'),a=L.length-k.length,q=k.filter(x=>!x.r).length,ct=s.ct||{},m=[!ct.cli&&'client',!ct.par&&'établi par'].filter(Boolean);$('rapt').innerHTML=`${c.verdict(k.length?'ko':'ok',`${pl(k.length,'non-conformité')} confirmée${k.length>1?'s':''}`)} ${a?c.verdict('av',a+' à confirmer'):''}`;$('rapq').textContent=[m.length&&`Cartouche à compléter : ${m.join(', ')}.`,q&&`${pl(q,'recommandation')} à écrire.`].filter(Boolean).join(' ');$('rapp').hidden=!c.dl()}
const cartesP=()=>$('rapf').innerHTML=PH.map(p=>`<li data-p="${E(p.id)}"><img src="${p.t}" alt=""><label>Légende<input data-pl value="${E(p.lg??lib(p))}" maxlength="120" autocomplete="off"></label><div class="row"><button data-po aria-pressed="${!p.off}">${p.off?'Hors du rapport':'Dans le rapport ✓'}</button><button data-px class="rg">Supprimer</button></div></li>`).join('')||"<li>Aucune photo de cette armoire sur cet appareil. Ajoutez-les ici : elles ne servent qu'au rapport.</li>";
const cartesN=()=>{const L=nc();$('rapn').innerHTML=L.map(x=>`<li data-n="${E(x.c)}"><b>${E(x.a)}</b><span>${E(x.t)}</span><div class="row"><button data-no aria-pressed="${x.e==='ok'}">${x.e==='ok'?'Confirmée ✓':'Confirmer'}</button><button data-nx>Écarter</button></div>${x.e==='ok'?`<label>Recommandation<textarea data-nr rows="2" placeholder="Travaux à faire">${E(x.r)}</textarea></label><label>Priorité<select data-np><option value="">Sans priorité</option>${[1,2,3].map(k=>`<option value="${k}" ${+x.p===k?'selected':''}>${PRI[k]}</option>`).join('')}</select></label>`:''}</li>`).join('')||'<li>Aucune non-conformité relevée.</li>'};
function rendu(){const b=$('rapb');if(!b||muet||!ouverts())return;tete();cartesN();const r=R();$('rapz').innerHTML=`<div class="gr"><label>N° du rapport<input data-rk="n" value="${E(r.n||'')}" maxlength="40" autocomplete="off"></label><label>Date de la visite<input data-rk="dv" value="${E(r.dv||'')}" maxlength="40" autocomplete="off"></label><label>Points à confirmer<select data-rk="pc"><option value="">Joints au rapport</option><option value="1" ${r.pc?'selected':''}>Non joints</option></select></label><label>Valeurs illisibles du schéma<select data-rk="cl"><option value="">Affichées « ? »</option><option value="1" ${S().cl?'selected':''}>Masquées (version client)</option></select></label></div>${zone('obj','Objet',r.obj||objet(),'',2)}${zone('et','Étendue et limites',r.et||etendue(),'',4)}${zone('conc','Conclusion (facultatif)',r.conc||'','Votre avis sur l\'armoire',3)}`}
const ouvre=async()=>{$('rapv').replaceChildren();dit('');rendu();if(!S().nodes.length)return;const i=S().id;if(PHs!==i){PH=[];$('rapf').innerHTML='<li>Chargement des photos…</li>'}await photos().catch(()=>{});if(S().id===i&&c.ici())cartesP()};
const change=async f=>{await f();cartesP();$('rapv').replaceChildren()};
$('rapb').addEventListener('change',e=>{const t=e.target,k=t.dataset.rk,v=t.type==='file'?'':t.value.trim().slice(0,2000),li=t.closest('[data-p]'),n=t.closest('[data-n]')?.dataset.n;$('rapv').replaceChildren();
 if(k==='cl'){muet=1;try{edit(()=>S().cl=v?1:0,true)}finally{muet=0}}else if(k)pose(k,!v||k==='obj'&&v===objet()||k==='et'&&v===etendue()?undefined:v);
 else if(li){const p=PH.find(q=>q.id===li.dataset.p);p.lg=v.slice(0,120);garder(p)}else if(n!==undefined){poseD('nr'in t.dataset?'r':'p',n,v);tete()}});
$('rapa').onchange=async e=>{const F=[...e.target.files];e.target.value='';if(!F.length)return;const s=S().id;let ko=0;dit('Chargement des photos…');for(const f of F.slice(0,Math.max(0,40-PH.length)))try{const q=await charge(f);const p=await copie(q,q.width,q.height,{id:`rp_${s}_${uid()}`,rp:s,rg:null,lgd:1});q.width=q.height=0;if(S().id===s)PH.push(p)}catch{ko++}dit(ko?pl(ko,'photo')+' illisible(s). Essayez en JPEG.':'');change(()=>{})};
$('rapb').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const li=b.closest('[data-p]'),n=b.closest('[data-n]')?.dataset.n,D=b.dataset;
 if(li){const p=PH.find(q=>q.id===li.dataset.p);if('po'in D)return change(()=>{p.off=p.off?0:1;return garder(p)});if('px'in D&&await demande('Supprimer cette photo du rapport ?','Elle est effacée du rapport sur cet appareil. Le schéma ne change pas.'))return change(async()=>{PH=PH.filter(q=>q!==p);await base('readwrite',o=>o.delete(p.id));pose('x',[...(R().x||[]),p.id.slice(`rp_${S().id}_`.length)].slice(-80))});return}
 if(n!==undefined){$('rapv').replaceChildren();edit(()=>{const o={...S().nc},v='nx'in D?'non':'ok';if(v==='ok'&&o[n]==='ok')delete o[n];else o[n]=v;S().nc=o},true)}});
const pret=async()=>{if(PHs!==S().id)await photos().catch(()=>{});lien();return pages()};
$('rapw').onclick=async()=>{const b=$('rapw');b.disabled=true;try{const P=await pret();$('rapv').innerHTML=P.map((p,i)=>`<figure aria-label="Page ${i+1}">${p.s}</figure>`).join('');$('rapv').scrollIntoView({block:'start'});dit('')}catch{dit("L'aperçu n'a pas pu être créé.")}b.disabled=false};
$('rapp').onclick=async()=>{const b=$('rapp');b.disabled=true;dit('Création du PDF…');try{const P=await pret(),f=await PDFV(P,'A4',["Rapport d'inspection",S().nom].filter(Boolean).join(', '));try{await c.dl().save({filename:c.nomf()+'-rapport-inspection.pdf',data:f});dit(`Rapport créé, ${pl(P.length,'page')}.`)}catch(x){dit(/cancel|declin|denied/i.test(x?.code||'')?'':"Le fichier n'a pas pu être enregistré.")}}catch{dit("Le PDF n'a pas pu être créé.")}b.disabled=false};
return{ouvre,rendu,reprend,oublie,pages,auto,pret,MEP:{larg,lignes,T,im,boite}}};
