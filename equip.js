// Fiche d'un équipement : saisie à la main, photo prise sur place ou image de la galerie, et choix des valeurs normalisées.
// LISTES : valeurs proposées quand on touche un champ. Chaque liste dit d'où elle vient ; une valeur hors liste reste toujours possible.
window.LISTES=(()=>{
const num=v=>parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'))||0,fr=v=>String(v).replace('.',','),tri=L=>[...new Set(L.map(fr))].sort((a,b)=>num(a)-num(b));
const NX='Catalogue Nexans Maroc, transformateurs NOVARE',CA='fiches Groupe Cahors',SM='Catalogue Schneider SM6 (AMTED398078EN, 10/2020)';
const plat=s=>String(s||'').toLowerCase().replace(/³/g,'3').replace(/[\s-]/g,'');
const GA=()=>[...CATA.G,...(window.MATERIEL?.G||[])],RE=()=>window.MATERIEL?.R||[];
// Un disjoncteur différentiel prend les calibres des disjoncteurs modulaires
const FAM=k=>k==='disjd'?['disj','disjd']:[k],gamme=x=>{if(!x.ref)return null;const g=CATA.serie(x.ref,x.cal);if(g)return g;const r=plat(x.ref);return GA().filter(g=>r.includes(plat(g.s))&&r.includes(plat(g.m))).sort((a,b)=>b.s.length-a.s.length)[0]||null};
const dit=g=>`Gamme ${g.m} ${g.s} (catalogue de l'application, ${CATA.statut(g)})`,tous='Toutes les gammes du catalogue de l\'application, toutes marques. Avec la marque et la gamme renseignées, la liste se réduit à cette gamme.';
const niv=g=>g.pdc==null?[]:typeof g.pdc==='object'?Object.values(g.pdc):[g.pdc];
const cals=K=>tri([...GA().filter(g=>K.includes(g.k)).flatMap(g=>g.cal||[]),...RE().filter(r=>K.includes(r.k)&&r.cal).map(r=>r.cal)]),pdcs=K=>tri([...GA().filter(g=>K.includes(g.k)).flatMap(niv),...RE().filter(r=>K.includes(r.k)&&r.pdc).map(r=>r.pdc)]);
const marques=K=>{const M=new Map();for(const g of GA())if(K.includes(g.k)){if(!M.has(g.m))M.set(g.m,[]);M.get(g.m).push(g.m+' '+g.s)}return[...M].map(([g,v])=>({g,v:[...new Set(v)]}))};
const SEC=['1,5','2,5','4','6','10','16','25','35','50','70','95','120','150','185','240','300'],HT=['disj','disjd','mccb','acb','autre'];
const cel=x=>CEL.G.find(g=>g.s===x.g);
const L={
// Basse tension : x est l'appareil
cal:x=>{const g=gamme(x),K=FAM(x.k);if(g?.cal&&K.includes(g.k))return{v:tri(g.cal),s:dit(g)};const v=cals(K);return v.length?{v,s:tous}:null},
cou:x=>{if(!['disj','disjd','autre'].includes(x.k))return null;const g=gamme(x);return g?.cou?{v:g.cou.split(' '),s:dit(g)}:{v:['B','C','D','K','Z'],s:'Courbes des gammes du catalogue. K et Z : ABB S200'}},
sen:x=>['disjd','idiff'].includes(x.k)?{v:['10','30','100','300','500'],s:'Catalogue Acti9, interrupteurs différentiels iID'}:null,
typ:x=>['disjd','idiff'].includes(x.k)?{v:['AC','A','F','B','A-SI','AC S','A S'],s:'Types des gammes du catalogue. S : sélectif. A-SI : Schneider'}:null,
pol:x=>['jdb','bt','bn','born','voy','btn'].includes(x.k)?null:{v:['1P','1P+N','2P','3P','3P+N','4P'],s:'Pôles des gammes du catalogue'},
pdc:x=>{const g=gamme(x);if(g&&niv(g).length)return{v:tri(niv(g)),s:dit(g)+'. Icu à 380/415 V'};const v=pdcs(FAM(x.k));return v.length?{v,s:tous}:null},
icu:x=>HT.includes(x.k)?L.pdc(x):null,
icn:x=>['disj','disjd'].includes(x.k)?{v:['3000','4500','6000','10000'],s:'Nombre encadré en face avant (gammes Easy9, DX³ et SH200 du catalogue)'}:null,
reg:x=>{if(!['dmot','therm'].includes(x.k))return null;const r=plat(x.ref),A=RE().filter(q=>q.k===x.k&&q.reg),B=r?A.filter(q=>r.includes(plat(q.s))||plat(q.s).includes(r)):[],v=[...new Set((B.length?B:A).map(q=>q.reg))].sort((a,b)=>num(a)-num(b)||num(a.split('-')[1])-num(b.split('-')[1]));return v.length?{v,s:B.length?'Plages de cette gamme dans le catalogue':tous}:null},
ref:x=>{const v=marques(FAM(x.k));return v.length?{v,s:'Gammes du catalogue. La référence exacte de l\'étiquette se saisit en dessous'}:null},
cab:x=>['jdb','bt','bn','voy','btn'].includes(x.k)?null:{v:[{g:'3 conducteurs',v:SEC.slice(0,6).map(s=>'3G'+s)},{g:'5 conducteurs',v:SEC.slice(0,8).map(s=>'5G'+s)},{g:'Section seule (mm²)',v:SEC}],s:'Sections du tableau Iz utilisé par l\'application'},
tyc:()=>({v:[...document.querySelectorAll('#tycs option')].map(o=>o.value),s:'Types de câble courants'}),
// Transformateur
kva:t=>t.typ==='sec'?{v:['50','100','160','250','400','630','800','1000','1250','1600','2000','2500','3150'],s:'Règlement (UE) 548/2014, tableau I.2, transformateurs secs',n:'150 kVA ne figure pas dans cette liste : la valeur normalisée est 160 kVA.'}
 :{v:['25','50','100','160','200','250','315','400','500','630','800','1000','1250','1600','2000','2500','3150'],s:NX+', p. 10, 12 et 18 (25 kVA à la demande). Règlement (UE) 548/2014, tableau I.1',n:'150 kVA ne figure dans aucune de ces listes : la valeur normalisée est 160 kVA.'},
ucc:()=>({v:['4','4,5','6'],s:NX+' : 4 % jusqu\'à 630 kVA en 24 kV, 4,5 % en 36 kV (p. 12), 6 % à partir de 800 kVA (p. 18)'}),
u1:()=>({v:['5500','15000','20000','22000','33000'],s:NX+' (5,5 à 33 kV) et '+CA+' (15 et 20 kV)'}),
U:()=>({v:['5,5','15','20','22','33'],s:NX+' (5,5 à 33 kV) et '+CA+' (15 et 20 kV)'}),
u2:()=>({v:['400','410'],s:'400 V : '+NX+', p. 13. 410 V : '+CA}),
cpl:()=>({v:['Dyn11','Yzn11'],s:NX+', p. 8 et 13'}),
f:()=>({v:['50'],s:'Réseau 50 Hz'}),
ro:t=>({v:t.typ==='sec'?['AN','AF']:['ONAN','KNAN'],s:t.typ==='sec'?'Air naturel ou forcé : à lire sur la plaque':'ONAN : '+NX+', p. 13. KNAN : autre diélectrique, à lire sur la plaque'}),
re:()=>({v:['±5 %','±2,5 %'],s:'±5 % : '+NX+', p. 13. ±2,5 % : '+CA}),
is:()=>({v:['24','36'],s:NX+', p. 8'}),
pr:t=>({v:t.typ==='sec'?['Sondes PTC','Sondes Pt100']:['DGPT2','DMCR','Relais Buchholz','Thermostat'],s:t.typ==='sec'?'Protections déjà prévues par l\'application':NX+', p. 23'}),
tm:()=>({v:['Nexans Maroc','Energy Transfo','Alliance Transfo','Afric Transfo','Schneider Electric','Groupe Cahors','Legrand'],s:'Constructeurs cités dans l\'application'}),
fus:t=>['QM','PM'].includes(t.prot||'QM')?{v:['6,3','10','16','20','25','31,5','40','43','50','63','80','100','125','160','200'],s:SM+', p. 82',n:t.ute?`Repère UTE pour ${t.kva} kVA sous 20 kV : ${t.ute} A. Le calibre dépend du fabricant du fusible.`:'Le calibre dépend de la puissance, de la tension et du fabricant du fusible.'}:null,
// Disjoncteur général BT
dg:t=>({v:cals(['mccb','acb']).filter(v=>num(v)>=100),s:'Disjoncteurs boîtier moulé et ouverts du catalogue',p:t.pre?.cal&&String(t.pre.cal)}),
dgp:t=>({v:pdcs(['mccb','acb']),s:'Disjoncteurs boîtier moulé et ouverts du catalogue',p:t.pre?.pd&&String(t.pre.pd)}),
dpol:()=>({v:['3P','4P'],s:'Disjoncteurs boîtier moulé et ouverts du catalogue'}),
dgm:()=>({v:marques(['mccb','acb']),s:'Gammes du catalogue. La référence exacte se saisit en dessous'}),
// Cellule HTA
cm:()=>({v:[...new Set(CEL.G.map(g=>g.m))],s:'Gammes de cellules de l\'application'}),
cg:c=>{const G=CEL.G.filter(g=>!c.m||g.m===c.m);return{v:(G.length?G:CEL.G).map(g=>g.s),s:'Gammes de cellules de l\'application, jusqu\'à 24 kV'}},
cty:c=>{const g=cel(c);return g?{v:Object.entries(g.t).map(([k,v])=>[k,k+' : '+v[1]]),s:`Catalogue ${g.m} ${g.s}`,l:1}:null},
cu:()=>({v:['7,2','12','17,5','24'],s:SM+', p. 40'}),
cin:()=>({v:['400','630','1250'],s:SM+', jeu de barres, p. 46'}),
cicw:()=>({v:['12,5','16','20','25'],s:SM+', p. 40, en kA pendant 1 s'})};
const donne=(n,x)=>{try{return L[n]?.(x||{})||null}catch{return null}};
return{donne,attr:(n,x)=>donne(n,x)?` data-pl="${n}"`:''}})();
window.EQUIP=X=>{const{$,E}=X;
document.head.insertAdjacentHTML('beforeend',`<style>
input[data-pl]{padding-inline-end:30px;background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(-45deg,transparent 50%,currentColor 50%);background-position:right 16px center,right 10px center;background-size:6px 6px;background-repeat:no-repeat;cursor:pointer}#cbt input[data-pl],table input[data-pl]{padding-inline-end:22px;background-position:right 11px center,right 5px center}
#pkd,#eqd{width:min(620px,calc(100vw - 20px));max-height:88dvh;overflow:auto;padding:0 16px 16px}#pkd .h,#eqd .h{position:sticky;top:0;background:var(--bg);display:flex;justify-content:space-between;align-items:center;gap:10px;padding-block:12px;z-index:1}#pkd h2,#eqd h2{font-size:22px;overflow-wrap:anywhere}#eqd h3{font-size:18px;margin:18px 0 8px}
#pkv{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}#pkv.l{grid-template-columns:1fr}#pkv.m{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}#pkv.l button,#pkv.m button{justify-content:flex-start;text-align:start}#pkv b{grid-column:1/-1;margin-top:8px}#pkv button{min-height:48px;flex-wrap:wrap;overflow-wrap:anywhere}#pkv [aria-pressed=true]{background:var(--vert);color:#fff;border-color:var(--vert)}#pkv small{flex-basis:100%;font-weight:500;font-size:12.5px}
#pka{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin-top:14px}#pks,#pkn{font-size:14px;color:var(--mut);margin:10px 0 0}#pkn:empty{display:none}
.eq3{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:4px 0 10px}.eq3>:first-child:nth-last-child(3){grid-column:1/-1}.eq3 .btn,.eq3 button{min-height:48px}@media(min-width:760px){.eq3{grid-template-columns:repeat(3,1fr);max-width:640px}.eq3>:first-child:nth-last-child(3){grid-column:auto}}#eqd .eq3{grid-template-columns:1fr 1fr}
#eqf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:end}#eqf .l{grid-column:1/-1}#eqp{display:flex;gap:8px;overflow-x:auto}#eqp figure{margin:0;position:relative;flex:none}#eqp img{height:110px;border-radius:8px;display:block}#eqp figure button{position:absolute;right:0;top:0;background:#15181a;color:#fff;width:44px;padding:0}#eqm{font-weight:600;margin:10px 0}#eqm:empty{display:none}#eqr table{width:100%;border-collapse:collapse}#eqr :is(th,td){text-align:start;border-top:1px solid var(--line);padding:7px 6px;overflow-wrap:anywhere}#eqr .q{color:var(--alerte);font-weight:700}.cr>.eq3{grid-column:1/-1}.eqs{margin:6px 0!important;color:var(--ink)}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<dialog id="eqd" aria-labelledby="eqt"><div class="h"><h2 id="eqt"></h2><button id="eqx">Terminer</button></div><div class="eq3"><span class="btn cap p">Prendre une photo<input id="eqc" type="file" accept="image/*" capture="environment" data-cam="n" aria-label="Prendre une photo de cet équipement"></span><span class="btn cap">Choisir dans la galerie<input id="eqg" type="file" accept="image/*" multiple aria-label="Choisir une photo dans la galerie"></span></div><div id="eqp"></div><p id="eqm" role="status"></p><div id="eqr"></div><h3>Saisir les caractéristiques</h3><form id="eqf"></form></dialog><dialog id="pkd" aria-labelledby="pkt"><div class="h"><h2 id="pkt"></h2><button id="pkx">Fermer</button></div><div id="pkv"></div><p id="pkn"></p><form id="pka"><label>Autre valeur<input id="pki" autocomplete="off"></label><button class="p">Valider</button></form><div class="row" style="margin-top:10px"><button id="pk0">Laisser vide (?)</button></div><p id="pks"></p></dialog>`);
// --- Choix d'une valeur
let ci=null;const libre=()=>{if(ci){ci.readOnly=false;ci=null}};
function choix(i){const l=LISTES.donne(i.dataset.pl,X.quoi(i));if(!l)return false;ci=i;i.readOnly=true;const v=i.value.trim(),n=String(v).replace('.',','),b=q=>{const[a,t]=Array.isArray(q)?q:[q,q];return`<button type="button" data-v="${E(a)}" aria-pressed="${a===n||a===v}">${E(t)}${l.p===a?'<small>préconisé</small>':''}</button>`};
 $('pkt').textContent=(i.closest('label')?.firstChild?.textContent||i.getAttribute('aria-label')||'Valeur').trim();$('pkv').className=l.l?'l':l.v.some(q=>typeof q==='object'?q.g&&q.v.some(z=>z.length>9):q.length>9)?'m':'';$('pkv').innerHTML=l.v.map(q=>q.g?`<b>${E(q.g)}</b>`+q.v.map(b).join(''):b(q)).join('');$('pkn').textContent=l.n||'';$('pks').textContent=l.s?'Source : '+l.s+'.':'';$('pki').value=v;$('pki').inputMode=i.inputMode||'';$('pkd').showModal();$('pkd').scrollTop=0;
 if(matchMedia('(pointer:fine)').matches){$('pki').focus();$('pki').select()}else $('pkx').focus({preventScroll:true});return true}
const pose=v=>{const i=ci;$('pkd').close();if(!i)return;i.readOnly=false;ci=null;if(i.value===v)return;i.value=v;i.dispatchEvent(new Event('change',{bubbles:true}))};
$('pkv').onclick=e=>{const b=e.target.closest('[data-v]');if(b)pose(b.dataset.v)};$('pka').onsubmit=e=>{e.preventDefault();pose($('pki').value.trim())};$('pk0').onclick=()=>pose('');$('pkx').onclick=()=>$('pkd').close();$('pkd').addEventListener('close',libre);
// Le clavier du téléphone ne s'ouvre pas : le champ passe en lecture seule le temps du toucher
addEventListener('pointerdown',e=>{const i=e.target.closest?.('input[data-pl]');if(!i||e.pointerType==='mouse'||i.readOnly)return;i.readOnly=true;setTimeout(()=>{if(ci!==i)i.readOnly=false},900)},true);
document.addEventListener('click',e=>{const i=e.target.closest?.('input[data-pl]');if(!i||i.disabled||$('pkd').open||!e.detail)return;if(i.hasAttribute('list'))i.removeAttribute('list');if(!choix(i))i.readOnly=false},true);
// --- Fiche
let sp=null,lu=null,occ=false;const dire=t=>{$('eqm').textContent=t},ph=()=>X.photos(sp.slot());
const montre=(c,v)=>c.sel?(c.sel.find(q=>q[0]===v)||['',v])[1]:v;
function dessine(){if(!sp)return;const o=sp.objet();$('eqt').textContent=sp.titre();$('eqp').innerHTML=ph().map(p=>`<figure><img src="${E(p.t)}" alt="Photo de l'équipement"><button data-x="${E(p.id)}" aria-label="Retirer la photo">×</button></figure>`).join('');
 $('eqf').innerHTML=sp.champs.map(c=>{const v=sp.lit(c.k)??'';return c.sel?`<label class="${c.c||''}">${c.l}<select data-q="${c.k}">${X.opt(sp.vide&&!c.sel.some(q=>q[0]==='')?[['','?'],...c.sel]:c.sel,v)}</select></label>`:`<label class="${c.c||''}">${c.l}<input data-q="${c.k}" value="${E(v)}" placeholder="${E(c.ph||'?')}" autocomplete="off" ${c.n?'inputmode="decimal"':''}${c.pl?LISTES.attr(c.pl,o):''}></label>`}).join('');
 for(const i of[$('eqc'),$('eqg')])i.disabled=occ;
 $('eqr').innerHTML=!lu?'':`<h3>Lu sur la photo</h3><table><tbody>${sp.champs.filter(c=>c.k in lu).map(c=>{const v=lu[c.k],a=sp.lit(c.k)||'';return`<tr><th scope="row">${c.l}</th><td>${v?E(montre(c,v)):'<span class="q">?</span>'}${v&&a&&a!==v?` <small>(fiche : ${E(montre(c,a))})</small>`:''}</td></tr>`}).join('')}</tbody></table><p><small>« ? » : illisible ou absent de la photo. La fiche garde alors sa valeur.</small></p><div class="row"><button class="p" id="equ" ${Object.values(lu).some(Boolean)?'':'disabled'}>Utiliser les valeurs lues</button><button id="eqi">Ignorer</button></div>`}
async function lire(){const s=sp,P=ph();if(!P.length||occ)return;if(!X.peut())return dire("Photo gardée avec l'équipement. La lecture automatique n'est pas disponible ici : saisissez les valeurs ci-dessous.");occ=true;lu=null;dessine();dire('Lecture de la photo…');
 try{const o=await X.lecture(P,s.nom,s.q);if(sp!==s)return;lu=s.plat(o);const n=Object.values(lu).filter(Boolean).length;dire(n?`${n} valeur${n>1?'s':''} lue${n>1?'s':''}. Contrôlez, puis reportez-les dans la fiche.`:'Rien de lisible. Rapprochez-vous et évitez le reflet, ou saisissez les valeurs.')}
 catch(x){if(sp===s)dire(X.raison(x,"La lecture s'est arrêtée. La photo est gardée."))}finally{occ=false;if(sp===s)dessine()}}
async function ajoute(e){const f=[...e.target.files];e.target.value='';if(!sp||!f.length||occ)return;const s=sp;dire('Chargement…');const ko=await X.ajoute(f,s.slotN());if(sp!==s)return;dessine();if(ko){dire("Une photo n'a pas pu être ouverte.");if(ko===f.length)return}await lire()}
$('eqc').onchange=$('eqg').onchange=ajoute;$('eqx').onclick=()=>$('eqd').close();$('eqd').addEventListener('close',e=>{if(e.target!==$('eqd'))return;const s=sp;sp=lu=null;if(occ)X.arrete();s?.fin?.()});
$('eqf').onsubmit=e=>e.preventDefault();$('eqf').addEventListener('change',e=>{const k=e.target.dataset.q;if(!k||!sp)return;const d=sp.ecrit({[k]:e.target.value.trim().slice(0,60)});dessine();dire(d||'')});
$('eqd').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!sp)return;if(b.dataset.x){const p=ph().find(q=>q.id===b.dataset.x);if(p&&!occ&&await X.demande('Retirer cette photo ?','Elle sera effacée de cet appareil.','Retirer')){X.retire(p);dessine()}}if(b.id==='eqi'){lu=null;dire('');dessine()}if(b.id==='equ'){const o={};for(const k in lu)if(lu[k])o[k]=lu[k];lu=null;const d=sp.ecrit(o);dessine();dire(d||'Valeurs reportées. Elles restent modifiables.')}});
// f : fichiers déjà choisis sur la carte de l'équipement, sinon la fiche s'ouvre pour la saisie
async function ouvre(s,f){sp=s;lu=null;dire('');dessine();$('eqd').showModal();$('eqd').scrollTop=0;$('eqx').focus({preventScroll:true});await X.pret();if(sp!==s)return;dessine();if(f?.length)await ajoute({target:{files:f,value:''}})}
const boutons=(d,n)=>`<div class="eq3"><button class="p" data-eq="${E(d)}">Saisir les caractéristiques</button><span class="btn cap">Prendre une photo<input type="file" accept="image/*" capture="environment" data-cam="n" data-eqf="${E(d)}" aria-label="Prendre une photo : ${E(n)}"></span><span class="btn cap">Galerie<input type="file" accept="image/*" multiple data-eqf="${E(d)}" aria-label="Choisir dans la galerie : ${E(n)}"></span></div>`;
return{ouvre,boutons,objet:()=>sp?.objet()}};
