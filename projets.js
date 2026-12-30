// Projets : affaires, corbeille et fichier de secours. Aucun calcul ici.
// Une affaire ne contient que des liens (identifiants) : le format des armoires et des postes ne change pas.
// c : accès aux variables d'index.html (voir l'appel PROJETS({...}))
window.PROJETS=c=>{const{$,E,uid,LS}=c;
const lire=(k,v)=>{try{return JSON.parse(LS.lire(k))||v}catch{return v}};
let aff=lire('affaires',[]),cible='',sale=false;
const vivantes=()=>aff.filter(a=>!a.sup).sort((a,b)=>a.nom.localeCompare(b.nom,'fr')),de=(t,i)=>aff.find(a=>!a.sup&&a[t].includes(i));
// --- Affaires : la plus récente gagne, affaire par affaire
const mieux=L=>{const M=new Map(aff.map(a=>[a.id,a]));for(const a of L){const b=M.get(a.id);if(!b||(a.maj||0)>(b.maj||0))M.set(a.id,a)}aff=[...M.values()]};
const attente=()=>lire('affatt',[]);
const pousse=async()=>{const st=c.store();if(!st)return;for(const i of attente()){const a=aff.find(q=>q.id===i);if(a){const j=JSON.stringify(a);await st.aff(a);if(JSON.stringify(aff.find(q=>q.id===i))!==j)continue}const r=attente().filter(q=>q!==i);r.length?LS.ecrire('affatt',JSON.stringify(r)):LS.oter('affatt')}};
const garde=async(...L)=>{for(const a of L)a.maj=Date.now();const l=LS.ecrire('affaires',JSON.stringify(aff));LS.ecrire('affatt',JSON.stringify([...new Set([...attente(),...L.map(a=>a.id)])]));c.entete();c.etat('cours');try{if(!c.store())throw 0;await pousse();c.etat()}catch{c.etat(l?'local':'ko')}};
const nue=a=>({id:a.id||'a'+uid(),nom:a.nom||'Affaire',cli:a.cli||'',ref:a.ref||'',lieu:a.lieu||'',arm:a.arm||[],pos:a.pos||[]});
// Range un élément dans une affaire ('' = sans affaire)
const range=(t,i,ou)=>{const T=[];for(const a of aff)if(a[t]?.includes(i)&&a.id!==ou){a[t]=a[t].filter(q=>q!==i);T.push(a)}const b=aff.find(a=>a.id===ou&&!a.sup);if(b&&!b[t].includes(i)){b[t]=[...b[t],i];T.push(b)}return T.length?garde(...T):undefined};
// L'armoire créée depuis une affaire y est rangée à son premier enregistrement
const suit=i=>{if(cible&&!de('arm',i)){const a=cible,q=aff.find(z=>z.id===a);cible='';if(q&&c.S().id===i)c.S().ct={...c.S().ct,cli:c.S().ct?.cli||q.cli,aff:c.S().ct?.aff||q.nom};range('arm',i,a)}};
// --- Corbeille : rien n'est effacé sans un second geste
const local=()=>lire('corbeille',[]),poseL=L=>{if(L.length){if(!LS.ecrire('corbeille',JSON.stringify(L)))throw Error('plein')}else LS.oter('corbeille')};
const jette=async(t,o)=>{const e={t,o,le:Date.now()};if(c.store())await c.store().jette(e);else poseL([e,...local().filter(q=>q.o.id!==o.id)])};
const contenu=async()=>{const l=local();let n=[];if(c.store())n=(await c.store().tout()).corb;return[...l,...n.filter(q=>!l.some(z=>z.o.id===q.o.id))].sort((a,b)=>b.le-a.le)};
const oteL=i=>poseL(local().filter(q=>q.o.id!==i));
// Au retour du compte en ligne : ce qui attendait sur l'appareil est envoyé
const rejoint=async T=>{mieux(T.aff);if(aff.length)LS.ecrire('affaires',JSON.stringify(aff));await pousse();for(const e of local()){await c.store().jette(e);oteL(e.o.id)}c.entete()};
// --- Fichier de secours
const ordre=v=>Array.isArray(v)?v.map(ordre):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,ordre(v[k])])):v,pareil=(a,b)=>JSON.stringify(ordre(a))===JSON.stringify(ordre(b));
const cadeau=async()=>({app:'unifilaire-photo',version:1,le:new Date().toISOString(),armoires:await c.armoires(1),postes:await c.postes(),affaires:vivantes(),favoris:c.favs()});
const ID=/^[\w-]{1,40}$/,sain=(v,p=0)=>p<12&&(v===null||typeof v!=='object'||Object.entries(v).every(([k,x])=>k!=='__proto__'&&(k!=='id'||ID.test(x))&&sain(x,p+1)));
// Ajoute ce qui manque ; ne remplace jamais ce qui existe déjà
const reprend=async D=>{if(D?.app!=='unifilaire-photo'||!Array.isArray(D.armoires)||!Array.isArray(D.postes))throw Error('format');
 const R={arm:0,pos:0,meme:0,copie:0,refus:0},N={arm:{},pos:{}},A=await c.armoires(1),P=await c.postes(),neufs={arm:[],pos:[]};
 for(const[t,L,X]of[['arm',D.armoires,A],['pos',D.postes,P]])for(const s of L){const ok=s&&ID.test(s.id)&&sain(s)&&(t==='arm'?c.bonneArm(s):c.bonPoste(s));if(!ok){R.refus++;continue}const b=X.find(q=>q.id===s.id);if(b&&pareil(b,s)){R.meme++;continue}const o=JSON.parse(JSON.stringify(s));if(b){o.id=(t==='pos'?'p':'')+uid();o.nom=[o.nom||'Sans nom','(secours)'].join(' ');N[t][s.id]=o.id;R.copie++}R[t]++;neufs[t].push(o)}
 for(const s of neufs.arm)await c.poseArm(s);if(neufs.pos.length)await c.posePos(neufs.pos);
 const T=[];for(const a of Array.isArray(D.affaires)?D.affaires:[]){if(!a||!ID.test(a.id)||!sain(a)||!Array.isArray(a.arm)||!Array.isArray(a.pos))continue;let b=aff.find(q=>q.id===a.id);if(!b||b.sup){b={...nue({id:a.id,nom:String(a.nom||'').slice(0,120),cli:String(a.cli||'').slice(0,120),ref:String(a.ref||'').slice(0,60),lieu:String(a.lieu||'').slice(0,120)})};aff=[...aff.filter(q=>q.id!==a.id),b]}for(const t of['arm','pos'])for(const i of a[t].filter(i=>ID.test(i))){const j=N[t][i]||i;if(!de(t,j))b[t]=[...b[t],j]}T.push(b)}if(T.length)await garde(...T);
 await c.reprendFavs(Array.isArray(D.favoris)?D.favoris.filter(f=>f&&ID.test(f.id)&&sain(f)&&Array.isArray(f.nodes)):[]);return R};
// --- Écran
let vue='lis',tour=0,plus='',dA=[],dP=[];
const titre={arm:'Armoire',pos:'Poste'},pl=(n,m)=>`${n} ${m}${n>1?'s':''}`,date=d=>new Date(d).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});
// Une étude : nom, « Modifier », et le reste derrière « ⋯ ». Un seul panneau ouvert à la fois
const btp=(k,n)=>`<button data-f="plus" data-k="${E(k)}" class="pl" aria-expanded="${plus===k}" aria-label="Autres actions : ${E(n)}">⋯</button>`,ouv=k=>plus===k?'':'hidden';
const ligne=(t,s)=>{const ici=t==='arm'?s.id===c.S().id:s.id===c.P()?.id,n=s.nom||'Sans nom',k=t+s.id;return`<li data-t="${t}" data-i="${E(s.id)}"><i>${MENU.dessin(MENU.M.find(m=>m.id===(t==='arm'?'bt':'hta')).ic)}</i><button data-f="ouvre" class="nm"><b>${E(n)}</b><small>${titre[t]}${t==='arm'?', '+pl(s.nodes.length,'appareil'):', '+pl(s.tr.length,'transformateur')}${s.site?', '+E(s.site):''}${ici?', ouvert'+(t==='arm'?'e':''):''}</small></button><button data-f="ouvre" aria-label="Modifier ${E(n)}">Modifier</button>${btp(k,n)}<div class="ac" ${ouv(k)}><label>Ranger dans une affaire<select data-f="vers"><option value="">Sans affaire</option>${vivantes().map(a=>`<option value="${E(a.id)}" ${a[t].includes(s.id)?'selected':''}>${E(a.nom)}</option>`).join('')}</select></label>${t==='arm'&&s.nodes.length?'<button data-f="fav" class="fv">☆ Favori</button>':''}<button data-f="sup" class="rg">Supprimer</button></div></li>`};
const bloc=(a,A,P,seul)=>`<section class="af" ${a?`data-a="${E(a.id)}"`:''}><div class="h"><div><h3>${a?E(a.nom):seul?'Études':'Sans affaire'}</h3>${a?`<p>${E([a.cli,a.ref,a.lieu].filter(Boolean).join(', '))}</p>`:''}</div>${a?btp('a'+a.id,a.nom):''}</div>${a?`<div class="ac" ${ouv('a'+a.id)}><button data-f="narm">Ajouter une armoire</button><button data-f="npos">Ajouter un poste</button><button data-f="mod" class="g2">Modifier l’affaire</button></div>`:''}${A.length||P.length?`<ul>${A.map(s=>ligne('arm',s)).join('')}${P.map(s=>ligne('pos',s)).join('')}</ul>`:'<p>Aucun élément pour le moment.</p>'}</section>`;
// Recherche : tous les mots, sans tenir compte des accents ni des majuscules
const plat=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const dessine=()=>{const M=plat($('afq').value).split(/\s+/).filter(Boolean),ok=(...T)=>{const t=plat(T.filter(Boolean).join(' '));return M.every(m=>t.includes(m))},da=a=>a?[a.nom,a.cli,a.ref,a.lieu]:[],bon=(t,a)=>s=>ok(s.nom||'Sans nom',s.site,s.ct?.cli,s.ct?.aff,titre[t],...da(a));
 const T=vivantes().map(a=>[a,dA.filter(s=>a.arm.includes(s.id)).filter(bon('arm',a)),dP.filter(s=>a.pos.includes(s.id)).filter(bon('pos',a))]),V=T.filter(([a,A,P])=>A.length||P.length||ok(...da(a))),A0=dA.filter(s=>!de('arm',s.id)).filter(bon('arm')),P0=dP.filter(s=>!de('pos',s.id)).filter(bon('pos')),n=V.reduce((k,[,A,P])=>k+A.length+P.length,A0.length+P0.length);
 $('afr').hidden=!dA.length&&!dP.length&&!T.length;$('afqn').textContent=M.length?n?`${pl(n,'étude')} trouvée${n>1?'s':''}`:V.length?'':'Aucune étude trouvée. Essayez un autre mot.':'';
 $('affl').innerHTML=V.map(([a,A,P])=>bloc(a,A,P)).join('')+(A0.length||P0.length?bloc(null,A0,P0,!V.length):'')+(M.length||V.length||A0.length||P0.length?'':!c.relie()?'<p>Chargement de vos études…</p>':'<p>Rien d\'enregistré pour le moment. Touchez « Nouvelle étude » pour commencer.</p>')};
$('afq').oninput=dessine;$('afq').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
const dit=t=>$('affm').textContent=t;
async function ouvre(x){if(x){vue=x;plus=''}const n=++tour;for(const k of['lis','cor','sec'])$('af_'+k).hidden=k!==vue;$('affl').hidden=vue!=='lis';$('corl').hidden=vue!=='cor';if(vue!=='cor')$('corv').hidden=true;if(!sale)dit('');sale=false;
 if(vue==='lis'){dA=await c.armoires();dP=c.postesLoc();if(n!==tour)return;dessine();const l=await c.postes().catch(()=>null);if(l&&n===tour&&!$('affl').contains(document.activeElement)){dP=l;dessine()}}
 if(vue==='cor'){const u=$('corl');u.innerHTML='<li>Chargement…</li>';const l=await contenu().catch(()=>null);if(n!==tour)return;$('corv').hidden=!l?.length;u.innerHTML=!l?"<li>La corbeille n'a pas pu être lue. Réessayez avec une connexion.</li>":l.map(e=>`<li data-t="${e.t}" data-i="${E(e.o.id)}"><span><b>${E(e.o.nom||'Sans nom')}</b><small>${titre[e.t]}, supprimé${e.t==='arm'?'e':''} le ${E(date(e.le))}</small></span><button data-f="rend" class="p">Restaurer</button><button data-f="fin" class="rg">Effacer</button></li>`).join('')||'<li>La corbeille est vide.</li>';u._l=l||[]}
 if(vue==='sec'){const d=+LS.lire('secours');$('secd').textContent=d?`Dernier fichier créé sur cet appareil le ${date(d)}.`:'Aucun fichier créé sur cet appareil pour le moment.';$('sect').hidden=!c.dl()}}
const relit=t=>{sale=!!t;if(t)dit(t);return ouvre()};
const fiche=a=>{const d=$('afd');$('afdt').textContent=a?"Modifier l'affaire":'Nouvelle affaire';for(const k of['nom','cli','ref','lieu'])$('af_'+k).value=a?.[k]||'';$('afs').hidden=!a;d.dataset.i=a?.id||'';d.showModal()};
$('afn').onclick=()=>fiche();$('aff_').onclick=()=>$('afd').close();
$('afo').onsubmit=e=>{e.preventDefault();const i=$('afd').dataset.i,v=k=>$('af_'+k).value.trim().slice(0,120);let a=aff.find(q=>q.id===i);if(!a){a=nue({});aff.push(a)}Object.assign(a,{nom:v('nom')||'Affaire',cli:v('cli'),ref:v('ref'),lieu:v('lieu')});$('afd').close();garde(a);relit()};
$('afs').onclick=async()=>{const a=aff.find(q=>q.id===$('afd').dataset.i),n=a.arm.length+a.pos.length;$('afd').close();if(!await c.demande(`Supprimer l'affaire « ${a.nom} » ?`,n?'Ses armoires et ses postes ne sont pas supprimés : ils passent dans « Sans affaire ».':'Cette affaire est vide.'))return;Object.assign(a,{sup:1,arm:[],pos:[]});garde(a);relit(`Affaire « ${a.nom} » supprimée.`)};
$('affl').onchange=e=>{const l=e.target.closest('[data-i]');if(e.target.dataset.f==='vers'&&l){range(l.dataset.t,l.dataset.i,e.target.value);relit()}};
$('affl').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const f=b.dataset.f,l=b.closest('[data-i]'),a=b.closest('[data-a]')?.dataset.a;if(f==='plus'){plus=plus===b.dataset.k?'':b.dataset.k;for(const q of $('affl').querySelectorAll('[data-k]')){const o=q.dataset.k===plus;q.setAttribute('aria-expanded',o);q.closest('li,.af').querySelector(q.closest('li')?'.ac':':scope>.ac').hidden=!o}return}if(f==='mod')return fiche(aff.find(q=>q.id===a));if(f==='narm'){if(await c.neuveArm())cible=a;return}if(f==='npos')return void range('pos',c.neufPos(aff.find(q=>q.id===a)),a);if(!l)return;
 const{t,i}=l.dataset,s=(t==='arm'?dA:dP).find(q=>q.id===i);if(!s)return;if(f==='ouvre'){cible='';return t==='arm'?c.ouvreArm(s):c.ouvrePos(s)}
 if(f==='fav'){b.disabled=true;const m=await c.favori(s);b.textContent='★ Favori';return dit(m)}
 if(f==='sup')supprime(t,s)};
async function supprime(t,s){if(!await c.demande(`Supprimer « ${s.nom||'Sans nom'} » ?`,`${titre[t]} : elle passe dans la corbeille, d'où vous pourrez la restaurer.`.replace(/elle|la /g,m=>t==='arm'?m:m==='elle'?'il':'le ')))return false;try{await(t==='arm'?c.oteArm(s):c.otePos(s))}catch{relit("La suppression a échoué. Rien n'a été effacé.");return false}relit(`« ${s.nom||'Sans nom'} » est dans la corbeille.`);return true}
$('corl').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const{t,i}=b.closest('[data-i]').dataset,q=$('corl')._l.find(z=>z.o.id===i);if(!q)return;if(b.dataset.f==='rend'){b.disabled=true;try{await(t==='arm'?c.poseArm(q.o):c.posePos([q.o]));await c.store()?.ote(i);oteL(i);relit(`« ${q.o.nom||'Sans nom'} » est restauré${t==='arm'?'e':''}.`)}catch{relit("La restauration a échoué. L'élément reste dans la corbeille.")}return}
 if(await c.demande(`Effacer « ${q.o.nom||'Sans nom'} » pour toujours ?`,'Cette action ne peut pas être annulée.','Effacer'))efface([q])};
const efface=async L=>{try{for(const q of L){await c.store()?.ote(q.o.id);oteL(q.o.id);await c.effacePhotos(q.t,q.o)}relit('Effacé.')}catch{relit("L'effacement a échoué.")}};
$('corv').onclick=async()=>{const l=[...$('corl')._l];if(l.length&&await c.demande(`Vider la corbeille : ${pl(l.length,'élément')} ?`,'Cette action ne peut pas être annulée.','Vider'))efface(l)};
$('secb').onclick=async()=>{const b=$('secb');b.disabled=true;try{const D=await cadeau();await c.dl().save({filename:`Unifilaire-secours-${D.le.slice(0,10)}.json`,data:JSON.stringify(D)});LS.ecrire('secours',String(Date.now()));relit(`Fichier créé : ${pl(D.armoires.length,'armoire')}, ${pl(D.postes.length,'poste')}, ${pl(D.affaires.length,'affaire')}.`)}catch(e){dit(/declin|cancel|denied/.test(e?.code||'')?'':"Le fichier n'a pas pu être créé.")}b.disabled=false};
$('secf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;dit('Lecture du fichier…');try{const R=await reprend(JSON.parse(await f.text()));relit(`${pl(R.arm,'armoire')} et ${pl(R.pos,'poste')} ajoutés${R.copie?`, dont ${R.copie} en copie « (secours) » car une version différente existe déjà`:''}. ${R.meme} déjà à jour.${R.refus?` ${R.refus} illisible${R.refus>1?'s':''}, non repris.`:''}`)}catch(x){relit(x.message==='format'||x instanceof SyntaxError?"Ce fichier n'est pas un fichier de secours de l'application.":"La reprise s'est arrêtée. Ce qui existait n'a pas été modifié ; relancez-la pour finir.")}};
// Recopie les lignes communes du cartouche dans tous les autres éléments de la même affaire
const COM=['cli','aff','be','org','par','ver','logo','lw','lh'];
const freres=(t,i)=>{const a=de(t,i);return a?a.arm.length+a.pos.length-1:0};
const recopie=async(t,i,ct)=>{const a=de(t,i),C=Object.fromEntries(COM.filter(k=>ct?.[k]).map(k=>[k,ct[k]])),n=freres(t,i);if(!a||!n||!Object.keys(C).length||!await c.demande(`Recopier dans ${pl(n,'autre élément')} de « ${a.nom} » ?`,'Client, affaire, bureau d\'études, société, noms et logo y seront remplacés. Les lignes vides ici ne changent rien.','Recopier'))return 0;let k=0;
 for(const s of await c.armoires(1))if(a.arm.includes(s.id)&&!(t==='arm'&&s.id===i)){await c.ctArm(s,C);k++}const{logo,lw,lh,...D}=C;for(const P of await c.postes())if(a.pos.includes(P.id)&&!(t==='pos'&&P.id===i)){P.ct={...P.ct,...D};await c.posePos([P]);k++}return k};
return{freres,recopie,ouvre,nom:(t,i)=>de(t,i)?.nom||'',suit,rejoint,jette,supprime,reprend,cadeau,range,libre:()=>cible=''}};
