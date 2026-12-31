// Fichiers de référence du dossier data/ : chargés à la demande, contrôlés, puis montrés en lecture seule dans la Bibliothèque.
// Une valeur null est inconnue et s'affiche « ? ». Une entrée non vérifiée est toujours signalée. Aucun calcul ne lit ces fichiers.
window.DONNEES=(()=>{
const CH=['id','domain','title','issuing_body','reference_code','edition_or_year','effective_date','supersedes','status','scope','source_notes'];
const ST={verified:'Vérifié',draft:'Brouillon',pending_imanor_check:"À vérifier auprès de l'IMANOR"};
const lus=new Map();
const valide=(d,u)=>{if(!Array.isArray(d?.entries))throw Error('format : '+u);const ids=new Set();for(const e of d.entries){if(!e||CH.some(k=>!(k in e))||!Object.hasOwn(ST,e.status)||!Array.isArray(e.supersedes)||ids.has(e.id))throw Error('entrée incorrecte : '+(e?.id||u));ids.add(e.id)}return d.entries};
// Une lecture réussie est gardée ; un échec ne l'est pas, pour pouvoir réessayer
const lire=u=>{if(!lus.has(u)){const p=fetch(u).then(r=>{if(!r.ok)throw Error(r.status+' : '+u);return r.json()}).then(d=>valide(d,u));p.catch(()=>lus.delete(u));lus.set(u,p)}return lus.get(u)};
return{lire,ST}})();
// Aperçu dans la Bibliothèque : boutons [data-ref] de #bib, fenêtre #dnvd
window.APERCU=({$,E})=>{const{lire,ST}=DONNEES,q=v=>v==null||v===''?'?':E(v),S=e=>`<span class="rst${e.status==='verified'?' ok':''}">${ST[e.status]}</span>`;
const V={
nm:{t:'Normes marocaines (NM)',u:'data/norms/morocco-nm/index.json',h:L=>{const n=L.filter(e=>e.status!=='verified').length,rem=e=>L.find(x=>x.supersedes.includes(e.id));
 return`${n?`<p class="rav">${n} référence${n>1?'s':''} sur ${L.length} non vérifiée${n>1?'s':''} : ne pas citer dans un rapport avant contrôle auprès de l'IMANOR. « ? » : information inconnue.</p>`:''}<ul>${L.map(e=>`<li><b>${q(e.reference_code)}</b><span>Titre : ${q(e.title)}</span><span>Édition : ${q(e.edition_or_year)}</span>${rem(e)?`<span>Remplacée par ${q(rem(e).reference_code)}, édition ${q(rem(e).edition_or_year)}</span>`:''}${S(e)}</li>`).join('')}</ul>`}},
loto:{t:'Modèle de consignation',u:'data/procedures/loto-consignation.json',h:L=>L.map(e=>`<p><b>${q(e.title)}</b></p>${S(e)}${e.status!=='verified'?`<p class="rav">${q(e.scope)} ${q(e.source_notes)}</p>`:''}${(e.sections||[]).map(s=>`<h3>${q(s.title)}</h3><ol>${(s.items||[]).map(i=>`<li>${q(i.label)}</li>`).join('')}</ol>`).join('')}`).join('')}};
let cours='';
async function ouvre(k){const v=V[k];if(!v)return;cours=k;$('dnvt').textContent=v.t;$('dnvc').innerHTML='<p>Chargement…</p>';if(!$('dnvd').open)$('dnvd').showModal();
 let h;try{h=v.h(await lire(v.u))}catch(x){console.warn(x);h=`<p role="alert">Ce fichier n'a pas pu être lu. Vérifiez la connexion, puis réessayez.</p><button data-ref="${k}">Réessayer</button>`}
 if(cours===k)$('dnvc').innerHTML=h}
$('bib').addEventListener('click',e=>{const b=e.target.closest('[data-ref]');if(b)ouvre(b.dataset.ref)});
$('dnvc').onclick=e=>{const b=e.target.closest('[data-ref]');if(b)ouvre(b.dataset.ref)};$('dnvf').onclick=()=>$('dnvd').close()};
