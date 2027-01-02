// Phrasier de réserves et interrupteur « Anomalie » de controle-atex.html. Chargé avant l'application, qui affiche Interrupteur et Suggestions sur chaque point ; capture.js s'en sert aussi.
// Formulations : data/procedures/phrasier-*.json, lues à la demande. Ce sont des modèles sans caractère officiel : l'inspecteur les relit et les modifie.
// Aucune image n'est analysée : les suggestions viennent du texte, de la mesure, du point de contrôle et de ce que l'inspecteur dit voir sur la photo.
window.PHRASIER=(()=>{
const C=()=>window.CONTROLE,E=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const CATS=['HTA','BT','Terre','ATEX','Foudre','Dossier','Protections','Prevention','Specifiques','RefFrBt','RefFrHta'],CHAMPS=['code','category','criticality','wording','action'],LISTES=['refs_to_check','keywords','points','measures'];
// Groupes du phrasier : par famille de textes (BT, HTA, ATEX, foudre…), déduite des références de la formulation
const GROUPES=[['BT','Installations BT','NF C 15-100, IEC 60364'],['HTA','Installations HTA','NF C 13-100, NF C 13-200, IEC 61936-1'],['ATEX','Atmosphères explosives','IEC 60079'],['Foudre','Protection contre la foudre','IEC 62305'],['Securite','Sécurité électrique et prévention','EN 50110-1'],['Dossier','Dossier et documents',''],['Autres','Autres constats','']];
const groupeDe=e=>{const R=e.refs_to_check;if(e.category==='RefFrHta')return'HTA';if(e.category==='RefFrBt')return'BT';if(R.some(x=>x.startsWith('61936')))return'HTA';if(e.category==='HTA')return'HTA';if(R.some(x=>x.startsWith('60079'))||e.category==='ATEX')return'ATEX';if(R.some(x=>/^(62305|61643|nfc17102|62561)/.test(x))||e.category==='Foudre')return'Foudre';if(R.some(x=>x.startsWith('60364'))||['BT','Terre','Protections'].includes(e.category))return'BT';if(e.category==='Dossier')return'Dossier';if(R.some(x=>/^(50110|1999-92)/.test(x))||e.category==='Prevention')return'Securite';return'Autres'};
const LOCAUX='data/procedures/phrasier-locaux.json';
const texteDe=e=>CLASSEMENT.net([e.code,e.title,e.wording,e.action,...e.keywords].join(' '));
const chemin=c=>'data/procedures/phrasier-'+c.toLowerCase()+'.json';
const charge=async cats=>{const L=(await Promise.all(cats.map(c=>DONNEES.lire(chemin(c))))).flat();if(L.some(e=>CHAMPS.some(k=>typeof e[k]!=='string')||LISTES.some(k=>!Array.isArray(e[k]))||!C().criticites.includes(e.criticality)))throw Error('formulation incomplète');return L};
// Catégories utiles à un point, ou à tous les points d'une mission
const catsDe=ids=>{const at=ids.some(i=>i.startsWith('ATEX')),fo=ids.some(i=>i.startsWith('FO001')),el=ids.some(i=>!/^(ATEX|FO001)/.test(i));return[...(el?['HTA','BT','Protections','Specifiques','RefFrBt','RefFrHta']:[]),'Dossier','Prevention',...(el||fo||at?['Terre']:[]),...(at?['ATEX']:[]),...(fo?['Foudre']:[])]};
// ctx : {texte, vus:[ce que montre la photo], point:identifiant, type:mesure, etat, valeur, seuil}
const proposer=(ctx,L,max=3)=>{const K=CLASSEMENT,t=K.net(ctx.texte),R=K.racines(ctx.texte);
 return L.map(e=>{let s=0;const mes=ctx.type&&e.measures.includes(ctx.type);
  // Une réserve de mesure n'est proposée que si la mesure est hors tolérance
  if(mes&&ctx.etat!=='hors tolérance')return{e,s:0};
  if(mes)s+=8;for(const k of e.keywords)if(K.contient(t,k))s+=k.includes(' ')?4:3;
  if(e.visual&&ctx.vus?.includes(e.visual))s+=5;s+=K.communs(R,K.racines(e.wording));
  if(ctx.point&&e.points.includes(ctx.point))s+=3;return{e,s}}).filter(x=>x.s>=3).sort((a,b)=>b.s-a.s).slice(0,max).map(x=>x.e)};
const remplir=(t,ctx)=>t.replace('{valeur}',ctx.valeur||'[valeur à compléter]').replace('{seuil}',ctx.seuil||'[seuil à compléter]');
const choix=(e,ctx)=>({constat:remplir(e.wording,ctx),action:e.action,criticite:e.criticality,type:C().types[e.criticality],refs:e.refs_to_check,phrase:e.id});
// Contexte d'une mesure relevée : seuil et état calculés par l'application
const deMesure=(r,c)=>{if(!r?.valeur?.trim())return{};const x=C().evalue(r,c);return{type:r.type,etat:x.etat,valeur:x.valeur,seuil:x.seuil?x.texteSeuil:''}};
const badge=c=>`<span class="crit crit-${c.toLowerCase()}">${E(c)}</span>`;

/* ---------- Contrôle d'un marquage ATEX face à la zone ---------- */
// Règles d'inclusion : IIC couvre IIB et IIA, IIIC couvre IIIB et IIIA, T6 couvre T5 à T1. Une donnée inconnue ne donne jamais « adapté »
const marquage=({zone,cat,gEx,gLu,tEx,tLu})=>{const z=C().zones.find(x=>x.zone===zone),F=[],I=[];
 if(!z||!cat)I.push('zone ou catégorie');else if(cat==='aucun')F.push('matériel sans marquage Ex');else if(!z.categorie.split(/, | ou /).includes(cat))F.push(`catégorie ${cat} non admise en ${zone.toLowerCase()} (admise : ${z.categorie})`);
 if(!gEx||!gLu)I.push('groupe');else if(gEx.slice(0,-1)!==gLu.slice(0,-1)||gLu.slice(-1)<gEx.slice(-1))F.push(`groupe ${gLu} insuffisant, ${gEx} exigé`);
 if(!z||z.risque.startsWith('Gaz')){if(!tEx||!tLu)I.push('classe de température');else if(+tLu[1]<+tEx[1])F.push(`classe ${tLu} insuffisante, ${tEx} exigée`)}
 else I.push('température de surface, à comparer à la notice');return{fautes:F,inconnus:I}};

/* ---------- Fenêtre ---------- */
let d,rend=null,S=null;
// Une seule fenêtre à la fois : la capture se ferme pendant le choix d'une phrase, puis revient au même endroit
let dessous=null;
const fin=v=>{const r=rend,q=dessous;rend=dessous=null;if(d.open)d.close();if(q){q.x.showModal();q.x.scrollTop=q.y}r?.(v)};
const cadre=()=>{if(d)return;d=document.createElement('dialog');d.id='phrd';d.setAttribute('aria-labelledby','phrt');d.innerHTML='<header><h2 id="phrt">Phrasier</h2><button type="button" data-p="ferme" aria-label="Fermer">×</button></header><div id="phrc"></div>';document.body.append(d);
 d.addEventListener('close',()=>fin(null));
 d.addEventListener('click',e=>{const t=e.target.closest('[data-p]');if(!t)return;const p=t.dataset.p;
  if(p==='ferme')fin(null);else if(p==='retour')liste();else if(p==='prend'){S.x=choix(S.L.find(e=>e.id===t.dataset.id),S.ctx);S.e=S.L.find(e=>e.id===t.dataset.id);edite()}else if(p==='relire')ouvreListe();
  else if(p==='ok'){const v=k=>d.querySelector('#'+k).value.trim();if(!v('phrw')){d.querySelector('#phrw').focus();return}const c=v('phrk');fin({...S.x,constat:v('phrw'),action:v('phra'),criticite:c,type:C().types[c]})}
  else if(p==='marque'){const e=S.L.find(e=>e.id===t.dataset.id);S.e=e;S.x={...choix(e,S.ctx),constat:e.wording+' Constaté : '+t.dataset.t+'.'};edite()}});
 d.addEventListener('input',e=>{const i=e.target.id;if(i==='phrq'||i==='phrg'||i==='phrt2')lignes();else if(i==='phrk')avis();else if(e.target.dataset.m)verifie()})};
const carte=e=>`<li><button type="button" class="phr" data-p="prend" data-id="${E(e.id)}"><span class="l">${badge(e.criticality)}<b>${E(e.code)}</b><span class="aide">${E(e.category)}</span></span><span>${E(remplir(e.wording,S.ctx))}</span></button></li>`;
const lignes=()=>{const q=CLASSEMENT.net(d.querySelector('#phrq').value).split(' ').filter(Boolean),g=d.querySelector('#phrg').value,lo=d.querySelector('#phrt2').value,loc=(S.locaux||[]).find(x=>x.code===lo),mots=loc?loc.mots.map(m=>CLASSEMENT.net(m)):[];
 const L=S.L.filter(e=>{const t=texteDe(e);return(!g||groupeDe(e)===g)&&(!loc||mots.some(m=>t.includes(m)))&&q.every(m=>t.includes(m))});
 const ma=S.ref==='MA';
 const H=GROUPES.map(([k,n,tx])=>{const l=L.filter(e=>groupeDe(e)===k);return l.length?`<section><h3>${E(n)} <span class="aide">${l.length}</span></h3>${tx?`<p class="aide">Textes de référence : ${E(tx)}${ma&&(k==='BT'||k==='HTA')?'. Référentiel Maroc : vérifier les textes marocains correspondants, non confirmés':''}</p>`:''}<ul>${l.map(carte).join('')}</ul></section>`:''}).join('');
 d.querySelector('#phrl').innerHTML=H||'<p>Aucune formulation trouvée. Fermez et écrivez le constat librement.</p>'};
const sel=(m,l,O)=>`<div><label for="phm-${m}">${l}</label><select id="phm-${m}" class="champ" data-m="${m}"><option value="">?</option>${O.map(o=>Array.isArray(o)?`<option value="${o[0]}">${o[1]}</option>`:`<option>${o}</option>`).join('')}</select></div>`;
const G=['IIA','IIB','IIC','IIIA','IIIB','IIIC'],T=['T1','T2','T3','T4','T5','T6'];
const verifie=()=>{const v=Object.fromEntries([...d.querySelectorAll('[data-m]')].map(x=>[x.dataset.m,x.value])),{fautes:F,inconnus:I}=marquage(v),z=d.querySelector('#phrm');
 const code=F.some(f=>f.startsWith('matériel'))?'ATX-001':F.some(f=>f.startsWith('caté'))?'ATX-002':'ATX-003',e=S.L.find(e=>e.code===code);
 z.innerHTML=F.length?`<p class="erreur">Non adapté : ${E(F.join(' ; '))}.</p>${e?`<button type="button" class="bouton" data-p="marque" data-id="${E(e.id)}" data-t="${E(F.join(' ; '))}">Rédiger la réserve ${E(code)}</button>`:''}`:I.length?`<p class="aide">Adéquation non démontrée. À renseigner : ${E(I.join(', '))}.</p>`:'<p class="ok">Catégorie, groupe et classe cohérents. Le certificat et les conditions spéciales restent à vérifier.</p>'};
function liste(){const P=proposer(S.ctx,S.L),at=S.cats.includes('ATEX');
 d.querySelector('#phrc').innerHTML=`${P.length?`<section><h3>Proposées pour ce constat</h3><ul>${P.map(carte).join('')}</ul></section>`:''}
${at?`<details class="carte"><summary>Vérifier un marquage ATEX</summary><div class="g">${sel('zone','Zone classée',C().zones.map(z=>z.zone))}${sel('cat','Catégorie relevée',[['aucun','Sans marquage Ex'],'1G','2G','3G','1D','2D','3D'])}${sel('gEx','Groupe exigé',G)}${sel('gLu','Groupe relevé',G)}${sel('tEx','Classe T exigée',T)}${sel('tLu','Classe T relevée',T)}</div><div id="phrm"></div></details>`:''}
<div class="g"><div><label for="phrq">Anomalie (mot ou code)</label><input id="phrq" class="champ" autocomplete="off" placeholder="Mot ou code"></div><div><label for="phrg">Référentiel</label><select id="phrg" class="champ"><option value="">Tous</option>${GROUPES.filter(([k])=>S.L.some(e=>groupeDe(e)===k)).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div><div><label for="phrt2">Type de local</label><select id="phrt2" class="champ"><option value="">Tous</option>${(S.locaux||[]).map(x=>`<option value="${E(x.code)}">${E(x.label)}</option>`).join('')}</select></div></div><div id="phrl"></div>`;lignes();if(at)verifie();d.scrollTop=0}
// Relecture avant reprise : tout est modifiable, et une criticité plus basse que celle du point est signalée
const avis=()=>{const k=d.querySelector('#phrk').value,O=C().criticites,z=d.querySelector('#phrn');z.innerHTML=S.min&&O.indexOf(k)<O.indexOf(S.min)?`Ce point est classé ${badge(S.min)} par défaut : justifiez une criticité plus basse.`:''};
function edite(){const x=S.x,e=S.e;d.querySelector('#phrc').innerHTML=`<p><b>${E(e.code)}</b> ${E(e.title)}</p><div><label for="phrw">Formulation, modifiable</label><textarea id="phrw" class="champ" rows="4">${E(x.constat)}</textarea></div><div><label for="phra">Action corrective ou exigence</label><textarea id="phra" class="champ" rows="3">${E(x.action)}</textarea></div><div><label for="phrk">Criticité</label><select id="phrk" class="champ">${C().criticites.map(c=>`<option${c===x.criticite?' selected':''}>${c}</option>`).join('')}</select><p class="aide" id="phrn"></p></div><p class="aide">Référence à vérifier : ${C().textes(e.refs_to_check,S.ref).map(r=>E(r.citation)).join(', ')}. Formulation type, sans caractère officiel.</p><div class="l"><button type="button" class="bouton-principal grand" data-p="ok">Utiliser cette phrase</button><button type="button" class="bouton grand" data-p="retour">Retour à la liste</button></div>`;avis();d.scrollTop=0}
async function ouvreListe(){const z=d.querySelector('#phrc'),moi=S;z.innerHTML='<p role="status">Lecture du phrasier…</p>';try{const L=await charge(S.cats);try{S.locaux=await DONNEES.lire(LOCAUX)}catch(x){console.warn(x);S.locaux=[]}if(S!==moi)return;S.L=L;const e=S.id&&L.find(e=>e.id===S.id);if(e){S.e=e;S.x=choix(e,S.ctx);edite()}else liste()}catch(x){console.warn(x);if(S===moi)z.innerHTML='<p class="erreur" role="alert">Le phrasier n\'a pas pu être lu. Vérifiez la connexion, ou écrivez le constat librement.</p><button type="button" class="bouton" data-p="relire">Réessayer</button>'}}
// o : {ctx, cats, ref, min:criticité du point, id:formulation à relire tout de suite}. Rend la formulation relue, ou null
const ouvre=o=>{cadre();rend?.(null);S={L:[],...o};const x=document.querySelector('dialog[open]:not(#phrd)');if(x){dessous={x,y:x.scrollTop};x.close()}d.showModal();ouvreListe();return new Promise(r=>rend=r)};

/* ---------- Sur chaque point de contrôle (composants affichés par l'application) ---------- */
const h=(t,p,...k)=>C().jsx(t,{...p,children:k.length>1?k:k[0]});
// actif : point non conforme. n : écarts déjà renseignés. hors : une mesure hors tolérance impose l'anomalie
const Interrupteur=({actif,n,hors,nom,change})=>{const[q,Q]=C().react.useState(false);
 return h('div',{className:'ano'},h('label',{key:'l'},h('input',{key:'i',type:'checkbox',role:'switch',checked:actif,'aria-label':'Anomalie : '+nom,onChange:()=>{if(!actif)change(true);else if(!hors&&!n)change(false);else Q(true)}}),h('span',{key:'t','aria-hidden':true}),h('b',{key:'b'},'Anomalie')),
  q&&actif?h('span',{key:'q',className:'l',role:'alert'},hors?'Mesure hors tolérance : corrigez d\'abord la mesure.':`Retirer ${n>1?`les ${n} écarts`:"l'écart"} et sa photo ?`,hors?null:h('button',{key:'o',type:'button',className:'bouton',onClick:()=>{Q(false);change(false)}},'Retirer'),h('button',{key:'n',type:'button',className:'bouton',onClick:()=>Q(false)},hors?'Compris':'Garder')):null)};
const Suggestions=({point,ecart,releves,contexte,choisir})=>{const R=C().react,[L,pose]=R.useState(null),cats=catsDe([point.id]);
 R.useEffect(()=>{let vif=true;charge(cats).then(l=>vif&&pose(l),x=>{console.warn(x);vif&&pose('panne')});return()=>{vif=false}},[point.id]);
 const r=releves.find(r=>r.id===ecart.releve)||releves.find(r=>C().evalue(r,contexte).etat==='hors tolérance'),ctx={texte:[ecart.constat,ecart.repere].join(' '),point:point.id,...deMesure(r,contexte)};
 const va=async id=>{const x=await ouvre({ctx,cats,ref:contexte.ref,min:point.criticite,id});if(x)choisir(x)};
 const P=Array.isArray(L)&&!ecart.phrase?proposer(ctx,L):[];
 return h('div',{className:'sug'},h('button',{key:'p',type:'button',className:'bouton',onClick:()=>va()},'Phrasier'),...P.map(e=>h('button',{key:e.id,type:'button',className:'phr',onClick:()=>va(e.id)},h('span',{key:'c',className:'crit crit-'+e.criticality.toLowerCase()},e.criticality),h('span',{key:'t'},remplir(e.wording,ctx)))),L==='panne'?h('p',{key:'x',role:'alert'},"Le phrasier n'a pas pu être lu. Écrivez le constat librement."):null)};
return{CATS,catsDe,charge,proposer,remplir,choix,deMesure,badge,marquage,ouvre,Interrupteur,Suggestions}})();
