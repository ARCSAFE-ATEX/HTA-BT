// Contrôles de saisie communs à tous les écrans : liste de choix et compteur « − 3 + ». Aucun calcul ici.
// Pour ajouter un choix, compléter CHOIX : les écrans qui l'utilisent suivent.
window.CTRL=(()=>{
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Mêmes mots dans le poste enregistré et dans la démonstration. Un choix : [valeur, nom, précision facultative]
const CHOIX={
 sch:[['boucle',"Coupure d'artère (boucle)"],['antenne','Antenne'],['double','Double dérivation']],
 cpt:[['BT','Basse tension'],['HTA','Haute tension']],
 bt:[['sep','Séparée, un TGBT chacun'],['par','En parallèle, TGBT commun'],['alt','Alternée, un seul à la fois'],['cou','Deux TGBT avec couplage']],
 typ:[['immergé','Immergé'],['sec','Sec']],
 ver:[['C4','C4 : disjoncteur BT, terre HTA et accès transformateur'],['A1','A1 : disjoncteur BT et terre HTA'],['C1','C1 : terre HTA et accès transformateur']]};
// Ces deux marches n'existent que pour deux transformateurs
const DEUX=['alt','cou'],marches=n=>CHOIX.bt.filter(q=>n===2||!DEUX.includes(q[0]));
// Champ avec une liste. at : attributs du select. L : [valeur, nom]. aide : ligne sous le champ, texte déjà protégé
const liste=(id,nom,L,v,at='',aide='')=>`<div class="chp"><label for="${id}">${nom}</label><select id="${id}" ${at}>${L.map(([a,b])=>`<option value="${E(a)}" ${String(a)===String(v??'')?'selected':''}>${E(b)}</option>`).join('')}</select>${aide?`<small>${aide}</small>`:''}</div>`;
// Compteur : la valeur se tape aussi au clavier. Le nom n'entoure pas les boutons, sinon le toucher ferait « − »
const cpt=(id,v,min,max,at='',nom='')=>`<span class="cpt"><button type="button" data-cpt="-1" aria-label="Moins" ${+v<=min?'disabled':''}>−</button><input ${id?`id="${id}"`:''} value="${E(v)}" inputmode="numeric" autocomplete="off" data-min="${min}" data-max="${max}" ${nom?`aria-label="${E(nom)}"`:''} ${at}><button type="button" data-cpt="1" aria-label="Plus" ${+v>=max?'disabled':''}>+</button></span>`;
const compteur=(id,nom,v,min,max,at='',aide='')=>`<div class="chp"><label for="${id}">${nom}</label>${cpt(id,v,min,max,at)}${aide?`<small>${aide}</small>`:''}</div>`;
const borne=(i,v)=>{const a=+i.dataset.min,b=+i.dataset.max;return Math.max(a,Math.min(b,Math.round(v)||a))};
const bouts=i=>{const[m,p]=i.parentNode.querySelectorAll('[data-cpt]'),v=+i.value;m.disabled=v<=+i.dataset.min;p.disabled=v>=+i.dataset.max};
// Remet un compteur à une valeur, depuis le code
const pose=(i,v)=>{i.value=borne(i,v);bouts(i)};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-cpt]');if(!b)return;const i=b.parentNode.querySelector('input'),v=borne(i,(parseFloat(i.value)||0)+ +b.dataset.cpt);if(String(v)===i.value)return;i.value=v;bouts(i);i.dispatchEvent(new Event('change',{bubbles:true}))});
// Saisie au clavier : ramenée dans les limites avant que l'écran ne la lise
document.addEventListener('change',e=>{const i=e.target;if(i.matches?.('.cpt input')){i.value=borne(i,parseFloat(i.value.replace(',','.')));bouts(i)}},true);
return{CHOIX,DEUX,marches,liste,cpt,compteur,pose}})();
