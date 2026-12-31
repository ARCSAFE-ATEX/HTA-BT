// Classement assisté d'une capture : compare ses mots et son unité aux règles de data/procedures/controle-classement-*.json et aux points de la mission. Aucun affichage, aucun accès au réseau.
// Le résultat est une proposition : rien n'est classé sans le choix de l'inspecteur.
window.CLASSEMENT=(()=>{
const net=t=>String(t??'').replace(/œ/g,'oe').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const VIDES=new Set('avec dans sans pour sous entre leur leurs elle elles cette tout tous toute toutes plus moins non pas les des une aux par sur est sont ete etre fait faire present presente presents presence absence absent absente conforme conformes conformite verifie verifiee verifier controle point points local locaux materiel materiels equipement equipements installation installations electrique electriques'.split(' '));
// Racine courte : « descentes » et « descente » se rejoignent
const racines=t=>new Set(net(t).split(' ').filter(m=>m.length>3&&!VIDES.has(m)).map(m=>m.replace(/(es|s|e)$/,'').slice(0,9)));
// Un mot-clé court (ip, ddr, pda) doit être un mot entier ; un long accepte une terminaison. Deux mots au plus peuvent séparer ceux d'une expression : « armoire est ouverte »
const contient=(texte,cle)=>new RegExp('(^| )'+net(cle).split(' ').map(m=>m.length>3?m+'[a-z]*':m).join('(?: [a-z0-9]+){0,2} ')+'( |$)').test(texte);
// Titres des règles dont un mot est reconnu dans le texte
const sujets=(texte,themes)=>{const t=net(texte);return themes.filter(h=>h.keywords.some(k=>contient(t,k))).map(h=>h.title)};
const communs=(A,B)=>[...A].filter(x=>B.has(x)).length;
// Observation la plus proche du texte, ou -1
const observation=(texte,L)=>{const R=racines(texte);let k=-1,m=0;L.forEach((o,i)=>{const n=communs(R,racines(o.constat));if(n>m){m=n;k=i}});return m>1?k:-1};
// Libellé qui ressemble nettement plus au texte que les autres, ou -1 en cas de doute
const proche=(texte,L)=>{if(L.length===1)return 0;const R=racines(texte),N=L.map(l=>communs(R,racines(l))),m=Math.max(0,...N);return m&&N.filter(n=>n===m).length===1?N.indexOf(m):-1};
// c : {texte, valeur, unite} ; points : points de la mission avec mesures:[{id,unite}] ; themes : entrées des fichiers de règles
const proposer=(c,points,themes,max=5)=>{const t=net(c.texte),R=racines(c.texte),S=new Map();
 const de=id=>{if(!S.has(id))S.set(id,{score:0,mots:new Set(),regles:new Set(),unite:false,texte:false});return S.get(id)};
 for(const h of themes){const K=h.keywords.filter(k=>contient(t,k));if(!K.length)continue;
  // Un mot-clé de plusieurs mots est plus précis ; le premier point d'une règle est le plus typique
  const n=K.reduce((a,k)=>a+(k.includes(' ')?4:3),0);h.points.forEach((id,i)=>{const s=de(id);s.score+=n+Math.max(0,1-i*.2);K.forEach(k=>s.mots.add(k));s.regles.add(h.id)})}
 return points.map(p=>{const s=de(p.id),lie=c.points?.includes(p.id),a=communs(R,racines(p.libelle+' '+p.section)),b=Math.max(0,...(p.observations||[]).map(o=>communs(R,racines(o.constat))));
  s.score+=a*2+b;s.texte=a+b>0;
  // Points de la formulation déjà choisie dans le phrasier
  if(lie)s.score+=6;s.phrase=!!lie;
  // L'unité départage des points ; seule, elle suffit aussi à proposer
  if(c.valeur&&c.unite&&p.mesures.some(m=>m.unite===c.unite)){s.score+=4;s.unite=true}
  return{point:p,score:s.score,mots:[...s.mots],regles:[...s.regles],unite:s.unite,texte:s.texte,phrase:s.phrase}}).filter(s=>s.score>=2).sort((a,b)=>b.score-a.score).slice(0,max)};
return{contient,racines,communs,proposer,observation,proche,sujets,net}})();
