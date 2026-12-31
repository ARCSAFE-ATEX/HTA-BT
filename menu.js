// Navigation : rubriques du menu sur le côté (g : titre de groupe au-dessus), leurs écrans, et les parties d'un écran. Pour déplacer une rubrique, modifier seulement M.
// Une partie = [univers, rubrique, nom, 1 si elle s'ouvre par un bouton de l'écran et non par le menu]. Univers : arm (armoire BT), pos (poste HTA/BT), sit (site), bib (bibliothèque), aff (études), acc (accueil), neu (démarrer ou importer), exp (exports de l'étude active).
window.MENU=(()=>{
const i=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const M=[
{id:'acc',nom:'Accueil',ic:'M3 11l9-8 9 8M5 9.500V20h14V9.500M10 20v-6h4v6',e:[{nom:'Accueil',ic:'',p:[['acc','','Accueil']]}]},
{id:'neu',nom:'Démarrer / Importer',ic:'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7',e:[{nom:'Démarrer / Importer',ic:'',p:[['neu','','Démarrer / Importer']]}]},
{id:'bt',g:'Étude active',nom:'Basse tension',ic:'M5 3h14v18H5zM5 9h14M5 15h14M9 5v2M13 5v2M9 11v2M13 11v2M9 17v2',num:1,e:[
 {nom:'Relevé',ic:'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7',p:[['arm','pho','Photos'],['arm','env','Enveloppe et réserve']]},
 {nom:'Schéma',ic:'M12 2v6M5 8h14M5 8v5M12 8v5M19 8v5M3 17l4-4M10 17l4-4M17 17l4-4M5 18v4M12 18v4M19 18v4',p:[['arm','sch','Schéma'],['arm','nom','Nomenclature']]},
 {nom:'Calculs',ic:'M5 3h14v18H5zM8 6h8v3H8zM8 13h1M12 13h1M15 13h1M8 17h1M12 17h1M15 17h1',p:[['arm','cir','Circuits et câbles'],['arm','bil','Bilan de puissance']]},
 {nom:'Protections',ic:'M4 4v16h16M7 6c0 7 4 10 12 11M12 5c0 4 3 6 7 7',p:[['arm','sel','Sélectivité']]},
 {nom:'Conformité',ic:'M12 3l8 3v6c0 5-4 8-8 9c-4-1-8-4-8-9V6zM8 12l3 3 5-6',p:[['arm','ctl','Contrôles'],['arm','rap',"Rapport d'inspection"]]}]},
{id:'hta',nom:'Poste HTA/BT',ic:'M12 3.500a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 10.500a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 1v2.500M12 20.500V23',num:1,e:[
 {nom:'Relevé',ic:'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7',p:[['pos','rel','Photos du poste']]},
 {nom:'Schéma',ic:'M3 4h18M7 4v5M7 9l-3 5M7 15v6M17 4v5M17 9l-3 5M17 15v6',p:[['pos','hta','Schéma'],['pos','d3','',1]]},
 {nom:'Transfos',ic:'M12 3.500a5 5 0 1 0 0 10a5 5 0 1 0 0-10M12 10.500a5 5 0 1 0 0 10a5 5 0 1 0 0-10',p:[['pos','trf','Transformateurs'],['pos','dis','Disjoncteur général']]},
 {nom:'Terre',long:'Terre et neutre',ic:'M12 3v10M4 13h16M7 17h10M10 21h4',p:[['pos','ter','Plan de terre']]},
 {nom:'Verrous',long:'Verrouillages',ic:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v3',p:[['pos','ver','Verrouillages']]}]},
{id:'dos',nom:'Dossier & Export',ic:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',e:[{nom:'Dossier &amp; Export',ic:'',p:[['arm','prj','Cartouche'],['pos','car','',1],['arm','ind','Révisions'],['exp','not','Note de calcul'],['exp','exp','Exports']]}]},
{id:'prj',g:'Archive',nom:'Mes études',ic:'M3 6h7l2 3h9v11H3z',e:[{nom:'Mes études',ic:'',p:[['aff','lis','Études'],['aff','cor','Corbeille'],['aff','sec','Fichier de secours']]}]},
{id:'sim',g:'Outils',nom:'Simulateur',ic:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',e:[
 {nom:'Démonstration',ic:'M4 12h7M11 12l7-6M18 12h3M4 9v6M21 9v6M9 19h6',p:[['pos','sim','Démonstration']]},
 {nom:'Consignation',ic:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v3',p:[['pos','con','Consignation']]},
 {nom:'Films',long:'Films des clés',ic:'M3 5h18v14H3zM10 9l5 3-5 3z',p:[['pos','flm','Films des clés']]}]},
{id:'sit',nom:'Site complet',ic:'M9 3h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 8v4M5 16v-4h14v4',e:[{nom:'Site complet',ic:'',p:[['sit','','Site complet']]}]},
{id:'bib',g:'Référence',nom:'Bibliothèque / Normes',ic:'M4 4h5v16H4zM9 4h5v16H9zM14.500 5l4-1 3 15-4 1z',e:[{nom:'Bibliothèque',ic:'',p:[['bib','','Bibliothèque']]}]}];
// Module et écran qui contiennent une rubrique
const lieu=(r,x)=>{for(const m of M)for(const e of m.e)if(e.p.some(q=>q[0]===r&&(!q[1]||q[1]===x)))return{m,e};return{m:M[0],e:M[0].e[0]}};
// T : ligne sous le nom d'une rubrique, par exemple l'armoire ouverte. Les textes de T sont déjà protégés
const modules=(r,x,T={})=>{const a=lieu(r,x).m;return M.map(m=>`${m.g?`<p>${m.g}</p>`:''}<button data-m="${m.id}" aria-current="${m===a}">${i(m.ic)}<span>${m.nom}${T[m.id]?`<small>${T[m.id]}</small>`:''}</span></button>`).join('')};
// Classe f : parties d'un écran fermé, visibles sur PC seulement
const ecrans=(r,x)=>{const{m,e}=lieu(r,x);return m.e.map((q,k)=>{const on=q===e,V=q.p.filter(z=>!z[3]);return`<button data-r="${q.p[0][0]}" data-x="${q.p[0][1]}" data-e="${k}" aria-pressed="${on}">${i(q.ic)}<span>${m.num?`<i>${k+1}. </i>`:''}${q.long?`<span class="lo">${q.long}</span><span class="co">${q.nom}</span>`:q.nom}</span></button>`+(V.length>1?`<div class="par${on?'':' f'}" role="group" aria-label="${q.long||q.nom}">${V.map(([a,b,n])=>`<button data-r="${a}" data-x="${b}" aria-pressed="${(a===r&&b===x)||(b==='prj'&&x==='car')}">${n}</button>`).join('')}</div>`:'')}).join('')};
return{M,lieu,modules,ecrans,dessin:i}})();
