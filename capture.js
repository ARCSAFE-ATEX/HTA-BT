// Capture rapide (photo, mémo vocal ou texte, valeur) et classement assisté, pour controle-atex.html.
// L'application d'origine est inchangée à part quelques raccords, qui exposent window.CONTROLE : missions, points de contrôle, seuils et photos. L'anomalie et ses formulations viennent de phrasier.js. Les règles viennent de data/, lues à la demande.
// Tout reste sur l'appareil : la reconnaissance vocale du navigateur n'est utilisée que si elle travaille sur l'appareil.
(()=>{const C=window.CONTROLE;if(!C)return;
const E=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),V=()=>({texte:'',valeur:'',unite:'',lieu:'',repere:'',photo:null,son:null,anomalie:false,vus:[],phrase:null});
const DUREE_S=120,DIVERS=['V','A','kA','lux','mm²'];
const UNITES=[...new Set([...C.mesures.values()].map(m=>m.unite).filter(Boolean)),...DIVERS];
let vue='saisie',f=V(),mid='',urls={},msg='',occupe=false,magneto=null,cours=null,dictee=null,cl=null,sur='',rendu='';
const b=document.createElement('button'),d=document.createElement('dialog');
b.id='capb';b.type='button';d.id='capd';d.setAttribute('aria-labelledby','capt');document.body.append(b,d);
d.innerHTML='<header><h2 id="capt">Capture rapide</h2><button type="button" data-a="ferme" aria-label="Fermer">×</button></header><nav><button type="button" data-a="saisie">Capturer</button><button type="button" data-a="liste"></button></nav><div id="capc"></div>';
const corps=d.querySelector('#capc'),$=s=>corps.querySelector(s);
const caps=m=>Array.isArray(m?.captures)?m.captures.filter(c=>c&&typeof c.id==='string'):[],reste=m=>caps(m).filter(c=>!c.point);
const mission=()=>C.missions.find(m=>m.id===mid);
// Mission affichée derrière la fenêtre, sinon la dernière modifiée parmi celles en cours
const choisit=()=>{const r=/^#(?:mission|rapport)-(.+)$/.exec(location.hash)?.[1],L=C.missions;if(L.some(m=>m.id===r))mid=r;else if(!mission())mid=[...L].filter(m=>m.statut!=='Terminée'&&!m.exemple).sort((x,y)=>y.modifieLe.localeCompare(x.modifieLe))[0]?.id||''};
const nomM=m=>[m.client||'Client à renseigner',m.site,m.numero].filter(Boolean).join(', ');
const date=t=>{const x=new Date(t);return isNaN(x)?'':x.toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})};
const mesure=c=>c.valeur?`${c.valeur} ${c.unite||''}`.trim():'';

/* ---------- Bouton et cadre ---------- */
const badge=()=>{const n=C.missions.reduce((a,m)=>a+reste(m).length,0);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7"/></svg>Capture${n?`<b aria-label="${n} à classer">${n}</b>`:''}`;d.querySelector('[data-a=liste]').textContent=`À classer (${reste(mission()).length})`};
const alertes=()=>(C.etat==='échec'?'<p class="erreur" role="alert">Le navigateur refuse l\'enregistrement. Sauvegardez les missions depuis l\'historique avant de fermer la page.</p>':'')+(msg?`<p class="${msg.t}" role="${msg.t==='erreur'?'alert':'status'}">${E(msg.m)}</p>`:'');
const dit=(m,t='ok')=>{msg=m?{m,t}:'';const z=$('#capm');if(z)z.innerHTML=alertes()};
const affiche=v=>{if(v!==vue)arrete();vue=v;sur=rendu='';d.querySelector('[data-a=saisie]').setAttribute('aria-pressed',v==='saisie');d.querySelector('[data-a=liste]').setAttribute('aria-pressed',v!=='saisie');badge();({saisie,liste,classer})[v]();d.scrollTop=0};

/* ---------- Saisie ---------- */
const champMission=()=>`<div><label for="capmi">Mission</label><select id="capmi" class="champ" data-c="mission"><option value="">Choisir une mission</option>${C.missions.map(m=>`<option value="${E(m.id)}"${m.id===mid?' selected':''}>${E(nomM(m))}${m.exemple?' (exemple)':''}${m.statut==='Terminée'?' (terminée)':''}</option>`).join('')}</select></div>`;
const lieux=m=>[...new Set([...(m&&C.contexte(m).structures||[]),...C.lieux])];
const selLieu=(m,v)=>`<select class="champ" id="caplieu" data-f="lieu"><option value="">Non précisé</option>${lieux(m).map(l=>`<option${l===v?' selected':''}>${E(l)}</option>`).join('')}</select>`;
function saisie(){
 if(!C.missions.length){corps.innerHTML='<p>Une capture appartient à une mission. Créez d\'abord la mission.</p><a class="bouton-principal" href="#nouvelle-mission" data-a="ferme">Nouvelle mission</a>';return}
 corps.innerHTML=`<div id="capm">${alertes()}</div>${champMission()}
<div><div class="l"><button type="button" class="bouton-principal grand" data-a="photo">Prendre une photo</button><button type="button" class="bouton grand" data-a="image">Choisir une image</button></div><div id="capp"></div><input type="file" accept="image/*" capture="environment" hidden data-i="photo"><input type="file" accept="image/*" hidden data-i="image"></div>
<div><label for="captx">Constat</label><textarea id="captx" class="champ" rows="3" data-f="texte" placeholder="Exemple : presse-étoupe absent sur le coffret">${E(f.texte)}</textarea><div class="l" id="capv" style="margin-top:8px"></div></div>
<div class="ano"><label><input type="checkbox" role="switch" data-c="anomalie"${f.anomalie?' checked':''}><span aria-hidden="true"></span><b>Anomalie</b></label></div>
<div class="g"><div><label for="capva">Valeur mesurée</label><div class="val"><input id="capva" class="champ" inputmode="decimal" autocomplete="off" data-f="valeur" value="${E(f.valeur)}"><select class="champ" aria-label="Unité" data-f="unite"><option value="">Unité</option>${UNITES.map(u=>`<option${u===f.unite?' selected':''}>${E(u)}</option>`).join('')}</select></div></div>
</div><details class="plus"><summary><span>Lieu et repère</span>${f.lieu||f.repere?`<span class="nb">${E([f.lieu,f.repere].filter(Boolean).join(', '))}</span>`:''}</summary><div class="plus-c"><div><label for="caplieu">Localisation</label>${selLieu(mission(),f.lieu)}</div><div><label for="caprep">Repère</label><input id="caprep" class="champ" autocomplete="off" data-f="repere" value="${E(f.repere)}" placeholder="Tableau, départ, équipement"></div></div></details><div id="capan"></div>
<div class="l"><button type="button" class="bouton-principal grand" data-a="garde">Enregistrer</button><button type="button" class="bouton grand" data-a="gardeclasse">Enregistrer et classer</button></div>`;
 apercu();voix();anomalie()}
// Panneau « Anomalie » : ce que montre la photo, phrases proposées, puis formulation modifiable avant enregistrement
let LP=null,LPc='';
const catsM=()=>PHRASIER.catsDe(C.points(mission()).map(p=>p.id));
const ctxCapture=c=>{const m=mission(),x=C.contexte(m),T=c.valeur&&c.unite?[...new Set(C.points(m).flatMap(p=>C.mesuresDe[p.id]||[]))].filter(t=>C.mesures.get(t).unite===c.unite):[],t=T[CLASSEMENT.proche(c.texte,T.map(t=>C.mesures.get(t).libelle))];
 return{texte:c.texte,vus:c.vus||[],valeur:mesure(c),...(t&&PHRASIER.deMesure({type:t,valeur:c.valeur,repere:c.repere,choix:{}},x))}};
async function anomalie(){const z=$('#capan');if(!z)return;if(!f.anomalie||!mission()){z.innerHTML=f.anomalie?'<p class="aide">Choisissez la mission pour voir les formulations.</p>':'';return}
 const k=catsM().join();if(LPc!==k){LP=null;z.innerHTML='<p role="status">Lecture du phrasier…</p>';try{const l=await PHRASIER.charge(k.split(','));LP=l;LPc=k}catch(x){console.warn(x)}}
 if($('#capan')!==z||!f.anomalie)return;
 if(!LP){z.innerHTML='<p class="erreur" role="alert">Le phrasier n\'a pas pu être lu. Écrivez le constat librement, ou réessayez.</p><button type="button" class="bouton" data-a="relirephr">Réessayer</button>';return}
 const V=[...new Set(LP.map(e=>e.visual).filter(Boolean))],p=f.phrase;
 z.innerHTML=`<fieldset class="carte bloc"><legend>Réserve proposée</legend>${f.photo?`<p class="aide">Que montre la photo ? L'image n'est pas analysée.</p><div class="puces">${V.map(v=>`<button type="button" class="puce" data-a="vu" data-v="${E(v)}" aria-pressed="${f.vus.includes(v)}">${E(v)}</button>`).join('')}</div>`:''}<div id="capsg"></div>${p?`<div><label for="capfo">Formulation, modifiable</label><textarea id="capfo" class="champ" rows="3" data-q="constat">${E(p.constat)}</textarea></div><div><label for="capfa">Action corrective ou exigence</label><textarea id="capfa" class="champ" rows="2" data-q="action">${E(p.action)}</textarea></div><div><label for="capfc">Criticité</label><select id="capfc" class="champ" data-q="criticite">${C.criticites.map(x=>`<option${x===p.criticite?' selected':''}>${x}</option>`).join('')}</select></div>`:''}</fieldset>`;suggere()}
const suggere=()=>{const z=$('#capsg');if(!z||!LP)return;const x=ctxCapture(f),P=f.phrase?[]:PHRASIER.proposer(x,LP);
 z.innerHTML=P.map(e=>`<button type="button" class="phr" data-a="phr" data-id="${E(e.id)}">${PHRASIER.badge(e.criticality)}<span>${E(PHRASIER.remplir(e.wording,x))}</span></button>`).join('')+`<button type="button" class="bouton" data-a="phr">${f.phrase?'Changer de phrase':'Tout le phrasier'}</button>`+(f.phrase||P.length?'':'<p class="aide">Décrivez le constat, ajoutez une mesure ou choisissez dans le phrasier.</p>')};
const phrase=async id=>{const c=f,x=await PHRASIER.ouvre({ctx:ctxCapture(f),cats:catsM(),ref:mission().referentiel,id});if(x&&c===f){f.phrase=x;anomalie()}};
const lien=(k,x)=>{if(urls[k])URL.revokeObjectURL(urls[k]);urls[k]=x?URL.createObjectURL(x):''};
const apercu=()=>{const z=$('#capp');if(z)z.innerHTML=f.photo?`<div class="l" style="margin-top:8px"><img src="${urls.photo}" alt="Photo de la capture"><button type="button" class="bouton" data-a="sansphoto">Retirer la photo</button></div>`:''};
const peutDire=()=>{const R=window.SpeechRecognition;return R&&typeof R.available==='function'&&'processLocally'in R.prototype?R:null};
const LOC={langs:['fr-FR'],processLocally:true};let local=peutDire()?'?':'';
function voix(){const z=$('#capv');if(!z)return;z.innerHTML=(window.MediaRecorder&&navigator.mediaDevices?.getUserMedia?`<button type="button" class="bouton${magneto?' enr':''}" data-a="memo">${magneto?'Arrêter le mémo':f.son?'Refaire le mémo vocal':'Mémo vocal'}</button>`:'')+(local?`<button type="button" class="bouton${dictee?' enr':''}" data-a="dicte">${dictee?'Arrêter la dictée':'Dicter'}</button>`:'<span class="aide">Pour dicter : micro du clavier de l\'appareil.</span>')+(f.son?`<audio controls src="${urls.son}" aria-label="Mémo vocal"></audio><button type="button" class="bouton" data-a="sansson">Retirer le mémo</button>`:'')}
function arrete(){try{if(magneto?.state==='recording')magneto.stop()}catch{}try{dictee?.stop()}catch{}}
async function memo(){if(magneto)return arrete();if(cours)return;let s;cours=true;
 try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch{cours=null;return dit('Le micro n\'est pas accessible. Autorisez-le dans le navigateur, ou écrivez le constat.','erreur')}
 cours=null;
 // La fenêtre a pu être fermée pendant la demande d'autorisation
 if(!d.open||vue!=='saisie'){s.getTracks().forEach(t=>t.stop());return}
 const P=[],cible=f;try{magneto=new MediaRecorder(s,{audioBitsPerSecond:32000})}catch{s.getTracks().forEach(t=>t.stop());return dit('Ce navigateur ne peut pas enregistrer de mémo vocal.','erreur')}
 const t=setTimeout(arrete,DUREE_S*1e3);magneto.ondataavailable=e=>e.data.size&&P.push(e.data);
 magneto.onstop=()=>{clearTimeout(t);s.getTracks().forEach(t=>t.stop());const ty=(magneto.mimeType||P[0]?.type||'audio/mp4').split(';')[0];magneto=null;if(P.length&&cible===f){f.son=new Blob(P,{type:ty});lien('son',f.son)}voix()};
 magneto.start();dit('');voix()}
async function dicte(){if(dictee)return arrete();const R=peutDire();
 // Vérifié à l'appui seulement : au chargement, certains navigateurs sans service vocal plantent sur cet appel
 if(local==='?'){local=await R.available(LOC).catch(()=>'');if(local!=='available'&&local!=='downloadable'){local='';dit('La dictée sur l\'appareil n\'est pas disponible ici. Utilisez le micro du clavier.','erreur');return voix()}}
 if(local==='downloadable'){dit('Téléchargement du français pour la dictée sur l\'appareil…');const ok=await R.install(LOC).catch(()=>false);local=ok?'available':'';dit(ok?'Dictée prête. Appuyez sur Dicter.':'La dictée n\'a pas pu être installée. Utilisez le micro du clavier.',ok?'ok':'erreur');return voix()}
 const r=new R();r.lang='fr-FR';r.processLocally=true;r.continuous=true;
 r.onresult=e=>{let t='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)t+=e.results[i][0].transcript;if(!t.trim())return;f.texte=(f.texte.trim()+' '+t.trim()).trim();const z=$('#captx');if(z)z.value=f.texte;suggere()};
 r.onerror=e=>e.error!=='no-speech'&&e.error!=='aborted'&&dit('La dictée s\'est arrêtée. Écrivez le constat ou utilisez un mémo vocal.','erreur');r.onend=()=>{dictee=null;voix()};
 try{r.start();dictee=r;dit('');voix()}catch{dit('La dictée n\'a pas démarré.','erreur')}}
const plein=()=>!!(f.photo||f.son||f.texte.trim()||f.valeur.trim()||f.phrase);
const enDonnees=x=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(x)});
async function garde(classe){if(occupe)return;if(magneto||dictee)return dit('Arrêtez d\'abord l\'enregistrement du son.','erreur');
 const m=mission();if(!m)return dit('Choisissez la mission.','erreur');if(!plein())return dit('Ajoutez une photo, un constat ou une valeur.','erreur');
 if(f.valeur.trim()&&C.nombre(f.valeur)===null){$('#capva').focus();return dit('Saisir un nombre, par exemple 0,8.','erreur')}
 if(f.unite&&!f.valeur.trim())f.unite='';
 occupe=true;corps.querySelectorAll('[data-a^=garde]').forEach(x=>x.disabled=true);const c={id:C.id(),le:new Date().toISOString(),texte:f.texte.trim(),valeur:f.valeur.trim(),unite:f.unite,lieu:f.lieu,repere:f.repere.trim(),...(f.anomalie&&{anomalie:true,vus:f.photo?f.vus:[],...(f.phrase&&{phrase:f.phrase})})};
 try{if(f.photo){const p=await C.compresse(f.photo);if(p==='format')throw Error('Cette image ne peut pas être lue. Utilisez une photo JPEG ou PNG.');if(p==='stockage')throw Error('La photo n\'a pas pu être enregistrée sur cet appareil.');c.photo=p}
  if(f.son){const i=C.id();try{await C.garde({[i]:await enDonnees(f.son)})}catch{throw Error('Le mémo vocal n\'a pas pu être enregistré sur cet appareil.')}c.son=i}
  navigator.storage?.persist?.().catch(()=>{});
  C.modifier(m.id,x=>({...x,captures:[...caps(x),c]}));
  // Lieu gardé : les captures suivantes se font souvent au même endroit
  const l=f.lieu;f=V();f.lieu=l;lien('photo');lien('son');msg={m:'Capture enregistrée.',t:'ok'};
  if(classe)ouvre(c);else affiche('saisie')}
 catch(x){if(c.photo)C.jette([c.photo.id]);console.warn(x);dit(x.message,'erreur');corps.querySelectorAll('[data-a^=garde]').forEach(x=>x.disabled=false)}
 finally{occupe=false}}

/* ---------- Liste ---------- */
const nomPoint=(m,id)=>C.points(m).find(p=>p.id===id)?.libelle||id;
const media=c=>{const i=c.photo&&C.image(c.photo.id),s=c.son&&C.image(c.son);return{i:i?`<img src="${i}" alt="Photo de la capture">`:'',s:s?`<audio controls preload="none" src="${s}" aria-label="Mémo vocal"></audio>`:'',x:(c.photo&&!i)||(c.son&&!s)?'<p class="aide">Photo ou mémo absent de cet appareil</p>':''}};
const resume=c=>`${c.anomalie?`<p>${c.phrase?PHRASIER.badge(c.phrase.criticite):'<span class="st">Anomalie</span>'}</p>`:''}<b>${E(c.texte||c.phrase?.constat||(c.son?'Mémo vocal à écouter':c.photo?'Photo sans texte':'Mesure'))}</b>${c.valeur?`<p>${E(mesure(c))}</p>`:''}<p class="aide">${E([c.lieu,c.repere,date(c.le)].filter(Boolean).join(', '))}</p>`;
function liste(){const m=mission(),A=reste(m),K=caps(m).filter(c=>c.point);
 const li=c=>{const x=media(c);return`<li class="carte">${x.i}<div>${resume(c)}${x.s}${x.x}${c.point?`<p>${c.reserve?'Réserve':'Classée'} : ${E(nomPoint(m,c.point))}</p>`:''}<div class="l" style="margin-top:8px">${c.point?`<button type="button" class="bouton" data-a="voir" data-id="${E(c.point)}">Voir le point</button>`:`<button type="button" class="bouton-principal" data-a="classer" data-id="${E(c.id)}">Classer</button>`}<button type="button" class="bouton" data-a="oter" data-id="${E(c.id)}">${sur===c.id?'Confirmer la suppression':'Supprimer'}</button></div></div></li>`};
 // Rien n'est redessiné si rien n'a changé : un mémo en cours d'écoute n'est pas coupé
 const h=`<div id="capm">${alertes()}</div>${champMission()}${m?(A.length?`<ul>${A.map(li).join('')}</ul>`:'<p>Aucune capture à classer dans cette mission.</p>')+(K.length?`<h3>Classées</h3><ul>${K.map(li).join('')}</ul>`:''):'<p>Choisissez une mission.</p>'}`;if(h!==rendu)corps.innerHTML=rendu=h}

/* ---------- Classement ---------- */
const N='data/norms/international/',P='data/procedures/controle-classement-';
const fichiers=m=>{const I=C.points(m).map(p=>p.id),fo=I.some(i=>i.startsWith('FO001')),at=I.some(i=>i.startsWith('ATEX'));
 return{regles:[P+'bt.json',...(fo?[P+'foudre.json']:[]),...(at?[P+'atex.json']:[])],textes:[...(m.referentiel==='MA'?['data/norms/morocco-nm/index.json']:[]),N+'installations.json',N+'materiels-mesures.json',...(fo?[N+'foudre.json']:[]),...(at?[N+'atex.json','data/regulations/france-europe.json']:[])]}};
async function ouvre(c){const m=mission();if(!m)return;const moi=cl={c,m,point:'',tous:false,regles:null,textes:null,panne:''};affiche('classer');
 try{const F=fichiers(m),[r,t]=await Promise.all([F.regles,F.textes].map(L=>Promise.all(L.map(DONNEES.lire))));if(cl!==moi)return;
  // Une règle sans mots ni points est signalée, jamais ignorée en silence
  if(r.flat().some(e=>!Array.isArray(e.keywords)||!Array.isArray(e.points)))throw Error('règle incomplète');
  cl.pp=c.phrase?(await PHRASIER.charge(catsM())).find(e=>e.id===c.phrase.phrase)?.points||[]:[];if(cl!==moi)return;cl.regles=r.flat();cl.textes=new Map(t.flat().map(e=>[e.reference_code,e]))}
 catch(x){console.warn(x);if(cl!==moi)return;cl.panne='La base réglementaire n\'a pas pu être lue : aucune proposition. Vérifiez la connexion et réessayez, ou choisissez le point vous-même.'}
 if(vue==='classer')classer()}
const pointsDe=m=>C.points(m).map(p=>({...p,mesures:(C.mesuresDe[p.id]||[]).map(t=>({id:t,unite:C.mesures.get(t).unite}))}));
// Référence citée selon le référentiel de la mission, avec l'état de sa fiche dans data/
const cite=refs=>C.textes(refs,cl.m.referentiel).map(({citation,reference})=>{const e=cl.textes?.get(citation)||cl.textes?.get(reference);return{citation,e,h:`${E(citation)} <span class="st${e?.status==='verified'?' v':''}">${e?DONNEES.ST[e.status]:'Hors base, non vérifié'}</span>`}});
const citeH=refs=>cite(refs).map(x=>x.h).join(', ');
function classer(){const{c}=cl,m=cl.m=mission()||cl.m,L=pointsDe(m),x=media(c);
 const S=cl.regles?CLASSEMENT.proposer({...c,texte:[c.texte,...(c.vus||[])].join(' '),points:cl.pp},L,cl.regles):[];cl.S=S;
 const sj=cl.regles&&!S.length?CLASSEMENT.sujets(c.texte,cl.regles):[];
 const carte=s=>{const p=s.point,q=[s.mots.length?'mots reconnus : '+s.mots.join(', '):'',s.phrase?'formulation du phrasier':'',s.texte?'texte proche du point':'',s.unite?'unité '+c.unite+' attendue':''].filter(Boolean).join(' ; ');
  return`<label class="choix"><input type="radio" name="capp" value="${E(p.id)}"${cl.point===p.id?' checked':''}><span><b>${E(p.libelle)}</b><span class="aide">${E(p.section)}</span><span class="aide">Réf. ${citeH(p.refs)}</span><span class="aide">${E(q[0].toUpperCase()+q.slice(1))}</span></span></label>`};
 corps.innerHTML=`<div id="capm">${alertes()}</div><div class="carte">${x.i}<div>${resume(c)}${x.s}${x.x}</div></div>
${cl.panne?`<p class="alerte" role="alert">${E(cl.panne)}</p><button type="button" class="bouton" data-a="relire">Réessayer</button>`:!cl.regles?'<p role="status">Lecture de la base réglementaire…</p>':`<fieldset><legend>Points proposés</legend>${S.length?`<div style="display:grid;gap:8px">${S.map(carte).join('')}</div>`:`<p>${c.texte||c.valeur?(sj.length?`Sujet reconnu, mais sans point correspondant dans cette mission : ${E(sj.join(', '))}.`:'Aucun point ne correspond nettement.'):'Sans texte ni valeur, aucune proposition n\'est possible.'} Choisissez-le dans la liste.</p>`}</fieldset><p class="aide">Propositions tirées de règles non vérifiées : elles aident à trouver le point, l'inspecteur décide.</p>`}
<div><label for="captous">Tous les points de la mission</label><select id="captous" class="champ" data-c="tous"><option value="">Choisir un point</option>${[...new Set(L.map(p=>p.section))].map(s=>`<optgroup label="${E(s)}">${L.filter(p=>p.section===s).map(p=>`<option value="${E(p.id)}"${cl.point===p.id?' selected':''}>${E(p.libelle)}</option>`).join('')}</optgroup>`).join('')}</select></div><div id="capz" style="display:grid;gap:16px"></div>`;
 if(cl.point)suite()}
// Second temps : mesure, résultat et réserve pour le point choisi
function pose(id){cl.point=id;const p=cl.p=pointsDe(cl.m).find(p=>p.id===id);corps.querySelectorAll('[name=capp]').forEach(r=>r.checked=r.value===id);$('#captous').value=id;if(!p){$('#capz').innerHTML='';return}
 const c=cl.c,T=c.valeur?p.mesures.filter(t=>!c.unite||t.unite===c.unite):[],o=CLASSEMENT.observation(c.texte,p.observations);
 cl.g={T,type:c.unite?T[CLASSEMENT.proche(c.texte,T.map(t=>C.mesures.get(t.id).libelle))]?.id||'':'',res:'',constat:'',touche:false,action:p.observations[o]?.action||'',refs:undefined,criticite:p.criticite,lieu:c.lieu,repere:c.repere};
 // Anomalie signalée à la capture : la réserve est préparée, l'inspecteur la relit
 if(c.anomalie)cl.g.res='NC';if(c.phrase)reprend(c.phrase);suite()}
const reprend=x=>Object.assign(cl.g,{constat:x.constat,action:x.action,criticite:x.criticite,refs:x.refs,phrase:x.phrase,touche:true});
const releve=()=>{const g=cl.g,st=C.contexte(cl.m).structures;return{type:g.type,valeur:cl.c.valeur,repere:C.mesures.get(g.type)?.parStructure&&st?.includes(g.lieu)?g.lieu:g.repere,choix:{}}};
function suite(){const{p,g,c,m}=cl,av=m.resultats[p.id]?.verdict,ctx=C.contexte(m);let h='',hors=false;
 if(c.valeur){if(!g.T.length)h=`<p class="aide">Ce point n'attend pas de mesure${c.unite?' en '+E(c.unite):''}. La valeur reste dans la capture, et dans le constat en cas de réserve.</p>`;
  else{h=`<div><label for="captype">Mesure à ajouter au point</label><select id="captype" class="champ" data-g="type"><option value="">Ne pas ajouter ${E(mesure(c))}</option>${g.T.map(t=>`<option value="${t.id}"${g.type===t.id?' selected':''}>${E(C.mesures.get(t.id).libelle)}${t.unite?` (${E(t.unite)})`:''}</option>`).join('')}</select>`;
   if(g.type){const e=C.evalue(releve(),ctx);hors=e.etat==='hors tolérance';h+=`<p class="${hors?'erreur':e.etat==='conforme'?'ok':'alerte'}" style="margin-top:8px">${E(e.valeur)}. ${E(e.seuil?`Seuil ${e.texteSeuil}. `:'')}${E(e.message)}</p>${e.seuil?`<p class="aide">Réf. ${citeH(e.seuil.refs)}</p>`:''}${C.mesures.get(g.type).selecteurs(ctx).length?'<p class="aide">Seuil calculé avec les réglages par défaut du point : à confirmer dans le point de contrôle.</p>':''}`}
   h+='</div>'}}
 if(hors)g.res='NC';
 // Constat proposé tant que l'inspecteur ne l'a pas modifié : son texte, puis la mesure hors tolérance
 if(!g.touche){const e=hors&&C.evalue(releve(),ctx);g.constat=[c.texte,hors?`${C.mesures.get(g.type).libelle} de ${e.valeur}, seuil ${e.texteSeuil} non respecté`:c.valeur&&!g.type?`(valeur relevée : ${mesure(c)})`:''].filter(Boolean).join(hors?'. ':' ')}
 cl.hors=hors;if(g.res==='C'&&av==='NC')g.res='';
 const R=[['','Ne pas changer le résultat',av?'Actuel : '+({C:'Conforme',NC:'Non conforme',NA:'N/A',AS:'Avis suspendu'}[av]):'Point pas encore contrôlé',hors],['C','Conforme',av==='NC'?'Ce point a déjà une réserve':'',hors||av==='NC'],['NC','Non conforme',hors?'Mesure hors tolérance':'Ajoute une réserve',false]];
 h+=`<fieldset><legend>Résultat du point</legend><div class="g">${R.map(([v,t,s,x])=>`<label class="choix"><input type="radio" name="capr" value="${v}"${g.res===v?' checked':''}${x?' disabled':''}><span>${t}${s?`<span class="aide">${E(s)}</span>`:''}</span></label>`).join('')}</div></fieldset>`;
 if(g.res==='NC')h+=`<div class="g"><div><label for="capob">Reprendre une observation fréquente</label><select id="capob" class="champ" data-c="obs"><option value="">Garder mon texte</option>${p.observations.map((o,i)=>`<option value="${i}"${g.obs===String(i)?' selected':''}>${E(o.constat)}</option>`).join('')}</select></div><div><label for="capcr">Criticité</label><select id="capcr" class="champ" data-g="criticite">${C.criticites.map(x=>`<option${x===g.criticite?' selected':''}>${E(x)}</option>`).join('')}</select></div></div>
<div class="l"><button type="button" class="bouton" data-a="phrpoint">Phrasier</button><span class="aide">Formulations types par catégorie</span></div>
<div><label for="capco">Constat</label><textarea id="capco" class="champ" rows="2" data-g="constat">${E(g.constat)}</textarea><p class="aide">Réf. ${citeH(g.refs||p.refs)}</p></div><div><label for="capac">Action corrective ou exigence</label><textarea id="capac" class="champ" rows="2" data-g="action">${E(g.action)}</textarea></div>
<div class="g"><div><label for="caplieu">Localisation</label>${selLieu(m,g.lieu).replace('data-f','data-g')}</div><div><label for="caprep">Repère</label><input id="caprep" class="champ" data-g="repere" value="${E(g.repere)}"></div></div>`;
 else if(c.photo)h+='<p class="aide">Le rapport n\'imprime que les photos des réserves. Cette photo restera dans la capture classée.</p>';
 h+='<div class="l"><button type="button" class="bouton-principal grand" data-a="valide">Classer la capture</button><button type="button" class="bouton grand" data-a="liste">Plus tard</button></div>';$('#capz').innerHTML=h}
function applique(m,c,p,g,rel,traces){let r=m;if(rel)r=C.ajoute(r,p,L=>[...L,rel]);
 const av=r.resultats[p.id],lie=rel&&av?.ecarts.find(e=>e.releve===rel.id),nc=g.res==='NC'||!!lie;
 if(nc){const x={...(lie||C.ecart(p))};if(g.constat.trim())x.constat=g.constat.trim();if(g.action.trim())x.action=g.action.trim();if(g.refs)x.refs=g.refs;if(g.phrase)x.phrase=g.phrase;
  if(!lie||g.criticite!==p.criticite){x.criticite=g.criticite;x.type=C.types[g.criticite]}if(g.lieu)x.localisation=g.lieu;if(g.repere.trim())x.repere=g.repere.trim();if(c.photo)x.photo=c.photo;
  // Un écart encore vide est rempli plutôt que doublé, comme dans l'application
  const L=(av?.ecarts||[]),k=lie?L.indexOf(lie):L.findIndex(e=>!e.releve&&!e.constat&&!e.localisation&&!e.repere&&!e.photo);
  r={...r,resultats:{...r.resultats,[p.id]:{...av,verdict:'NC',ecarts:k<0?[...L,x]:L.map((e,i)=>i===k?{...x,id:e.id}:e)}}}}
 else if(g.res==='C')r={...r,resultats:{...r.resultats,[p.id]:{verdict:'C',ecarts:[]}}};
 // La photo d'une réserve passe à la réserve : un seul propriétaire, donc une seule suppression
 return{...r,captures:caps(r).map(e=>{if(e.id!==c.id)return e;const{photo,...q}=e;return{...q,...(!nc&&photo&&{photo}),point:p.id,classeLe:new Date().toISOString(),reserve:nc,...traces}})}}
function valide(){const{c,p,g,S}=cl;if(!p)return;const rel=g.type?{id:C.id(),...releve()}:null;
 if(g.res==='NC'&&!g.constat.trim()&&!rel){$('#capco').focus();return dit('Écrivez le constat de la réserve.','erreur'),d.scrollTo(0,0)}
 // Fiches de data/ à l'origine du classement, pour pouvoir remonter à la source
 const traces={regles:S.find(s=>s.point.id===p.id)?.regles||[],textes:cite(g.refs||p.refs).map(x=>x.e?.id).filter(Boolean)};
 C.modifier(cl.m.id,m=>caps(m).some(e=>e.id===c.id&&!e.point)?applique(m,c,p,g,rel,traces):m);
 msg={m:'Capture classée : '+p.libelle,t:'ok'};cl=null;affiche('liste')}

/* ---------- Gestes ---------- */
const ferme=()=>{arrete();d.close()};
b.onclick=()=>{choisit();msg='';d.showModal();affiche(vue==='classer'&&cl?.m.id===mid?'classer':vue==='liste'?'liste':'saisie')};
d.addEventListener('close',arrete);
d.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,c=()=>caps(mission()).find(c=>c.id===t.dataset.id);
 if(a==='ferme')ferme();else if(a==='saisie'||a==='liste'){msg='';cl=null;affiche(a)}else if(a==='photo'||a==='image')$(`[data-i=${a}]`).click();
 else if(a==='sansphoto'){f.photo=null;f.vus=[];lien('photo');apercu();anomalie()}else if(a==='sansson'){f.son=null;lien('son');voix()}else if(a==='memo')memo();else if(a==='dicte')dicte();
 else if(a==='garde')garde();else if(a==='gardeclasse')garde(true);else if(a==='classer'){msg='';c()&&ouvre(c())}else if(a==='relire')ouvre(cl.c);else if(a==='valide')valide();else if(a==='relirephr')anomalie();else if(a==='phr')phrase(t.dataset.id);else if(a==='vu'){const v=t.dataset.v;f.vus=f.vus.includes(v)?f.vus.filter(x=>x!==v):[...f.vus,v];t.setAttribute('aria-pressed',f.vus.includes(v));suggere()}
 else if(a==='phrpoint'){const k=cl,g=k.g,c=k.c,x=C.contexte(k.m);PHRASIER.ouvre({ctx:{texte:g.constat||c.texte,vus:c.vus||[],point:k.p.id,valeur:mesure(c),...(g.type&&PHRASIER.deMesure(releve(),x))},cats:PHRASIER.catsDe([k.p.id]),ref:k.m.referentiel,min:k.p.criticite}).then(x=>{if(x&&cl===k&&k.g===g){reprend(x);suite()}})}
 else if(a==='voir'){const i=t.dataset.id;C.modifier(mid,m=>({...m,etape:3}));location.hash='mission-'+mid;ferme();setTimeout(()=>PARCOURS.montre(i),150)}
 else if(a==='oter'){if(sur!==t.dataset.id){sur=t.dataset.id;liste();return corps.querySelector(`[data-a=oter][data-id="${CSS.escape(sur)}"]`)?.focus()}const x=c();if(!x)return;sur='';C.jette([x.photo?.id,x.son].filter(Boolean));C.modifier(mid,m=>({...m,captures:caps(m).filter(e=>e.id!==x.id)}));msg={m:x.reserve?'Capture supprimée. La réserve reste dans la mission.':'Capture supprimée.',t:'ok'}}});
const saisi=e=>{const t=e.target,D=t.dataset;
 if(D.f){f[D.f]=t.value;if(D.f!=='lieu'&&D.f!=='repere')suggere()}
 else if(D.q)f.phrase[D.q]=t.value;
 else if(D.g){cl.g[D.g]=t.value;if(D.g==='constat')cl.g.touche=true;if(D.g==='type'){if(cl.hors)cl.g.res='';suite()}}
 else if(e.type!=='change')return;
 else if(D.i){const x=t.files?.[0];t.value='';if(x){f.photo=x;lien('photo',x);apercu();anomalie()}}
 else if(D.c==='anomalie'){f.anomalie=t.checked;if(!t.checked)f.phrase=null;anomalie()}
 else if(D.c==='mission'){mid=t.value;msg='';affiche(vue)}
 else if(D.c==='tous')pose(t.value);else if(t.name==='capp')pose(t.value);
 else if(t.name==='capr'){cl.g.res=t.value;suite();$(`[name=capr][value="${t.value}"]`).focus()}
 else if(D.c==='obs'){const o=cl.p.observations[t.value],g=cl.g;g.obs=t.value;g.touche=!!o;g.phrase=undefined;if(o){g.constat=o.constat;g.action=o.action;g.refs=o.refs}else g.refs=undefined;suite();$('#capob').focus()}};
const net=e=>e.target.tagName==='SELECT'||['radio','file','checkbox'].includes(e.target.type);
d.addEventListener('input',e=>{if(!net(e))saisi(e)});d.addEventListener('change',e=>{if(net(e))saisi(e)});
addEventListener('beforeunload',e=>{if(plein()||magneto)e.preventDefault()});
// L'application vient de changer, ou les photos sont lues : le bouton et la liste suivent, une saisie en cours n'est pas touchée
let att=0;const suit=()=>{clearTimeout(att);att=setTimeout(()=>{badge();if(d.open&&vue==='liste')liste()},0)};
C.surEtat=suit;C.photosSuit(suit);badge();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(x=>console.warn(x))})();
