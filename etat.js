// État unique de l'étude ouverte. L'en-tête, le menu, les écrans vides et le témoin d'enregistrement lisent seulement cet état.
// activeContext : 'none' (rien d'ouvert), 'armoire' ou 'poste'. activeStudyId : identifiant de l'étude ouverte, '' si rien.
// isDraftDirty : vrai tant que la dernière modification n'est pas enregistrée. Aucun affichage ici.
window.ETAT=(()=>{
const CTX=['none','armoire','poste'],L=new Set();
let e=Object.freeze({activeContext:'none',activeStudyId:'',isDraftDirty:false});
const pose=n=>{const q={...e,...n};if(!CTX.includes(q.activeContext)||(q.activeContext==='none')!==!q.activeStudyId)throw Error('état incorrect : '+JSON.stringify(q));if(Object.keys(q).every(k=>q[k]===e[k]))return;const av=e;e=Object.freeze(q);for(const f of L)f(e,av)};
return{lire:()=>e,
 est:(c,i)=>e.activeContext===c&&(i===undefined||e.activeStudyId===i),
 // Une seule étude active à la fois : ouvrir l'une remplace l'autre
 ouvre:(c,i)=>pose({activeContext:c,activeStudyId:i}),
 ferme:()=>pose({activeContext:'none',activeStudyId:'',isDraftDirty:false}),
 brouillon:v=>pose({isDraftDirty:!!v}),
 suit:f=>{L.add(f);return()=>L.delete(f)}}})();
