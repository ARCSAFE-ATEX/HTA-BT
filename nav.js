// Retour d'un seul pas : bouton « ← Retour » de l'en-tête et glissement de Safari, avec la même règle.
// Chaque écran affiché est inscrit dans l'historique du navigateur : on ne sort donc pas de l'application tant qu'il reste un écran avant.
// c.ici : écran affiché [univers, rubrique]. c.va : afficher un écran. c.replie : ferme ce qui est ouvert par-dessus l'écran (vrai si quelque chose l'était). c.parent : écran du niveau au-dessus.
window.NAV=c=>{
let n=+history.state?.n||0,vu='',t=0;
const ecrit=(m,e)=>{try{history[m]({n,e},'')}catch{}},cle=e=>e.join('/');
try{history.scrollRestoration='manual'}catch{}
// Appelé à chaque changement d'écran. Les passages par un écran intermédiaire dans le même geste ne comptent pas
const note=()=>{c.bouton();clearTimeout(t);t=setTimeout(()=>{const e=c.ici(),k=cle(e);if(k===vu)return;const m=vu?'pushState':'replaceState';vu=k;if(m==='pushState')n++;ecrit(m,e)},0)};
addEventListener('popstate',v=>{const s=v.state;if(!Array.isArray(s?.e))return;clearTimeout(t);
 // Une fiche ou une fenêtre était ouverte : elle se ferme, l'écran reste
 if(c.replie()){ecrit('pushState',c.ici());return}
 n=+s.n||0;vu=cle(s.e);c.va(s.e)});
const retour=()=>{if(c.replie())return;if(n>0)return history.back();const e=c.parent(c.ici());vu=cle(e);ecrit('replaceState',e);c.va(e)};
return{note,retour}};
