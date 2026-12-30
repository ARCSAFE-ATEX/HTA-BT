// Modèles de départ : circuits complets et armoires types. Valeurs usuelles, à adapter à l'installation.
// Circuit : c = chaîne de l'amont vers l'aval, des = désignation proposée, ch = charge du dernier appareil
window.MOD=(()=>{
const C=[
{id:'ecl',nom:'Éclairage',des:'Éclairage',ch:'eclairage',c:[{k:'disj',pol:'1P+N',cou:'C',cal:'10',cab:'3G1,5'}]},
{id:'pc',nom:'Prises 16 A',des:'Prises',ch:'prise',c:[{k:'disj',pol:'1P+N',cou:'C',cal:'16',cab:'3G2,5'}]},
{id:'spe',nom:'Circuit spécialisé 20 A',des:'Circuit spécialisé',ch:'autre',c:[{k:'disj',pol:'1P+N',cou:'C',cal:'20',cab:'3G2,5'}]},
{id:'cui',nom:'Cuisson 32 A mono',des:'Cuisson',ch:'autre',c:[{k:'disj',pol:'1P+N',cou:'C',cal:'32',cab:'3G6'}]},
{id:'p16',nom:'Prise triphasée 16 A',des:'Prise 3P+N+T 16 A',ch:'prise',c:[{k:'disj',pol:'4P',cou:'C',cal:'16',cab:'5G2,5'}]},
{id:'p32',nom:'Prise triphasée 32 A',des:'Prise 3P+N+T 32 A',ch:'prise',c:[{k:'disj',pol:'4P',cou:'C',cal:'32',cab:'5G6'}]},
{id:'ext',nom:'Éclairage extérieur avec horloge',des:'Éclairage extérieur',ch:'eclairage',c:[{k:'disj',pol:'1P+N',cou:'C',cal:'10'},{k:'horl',cab:'3G1,5'}]},
{id:'ect',nom:'Éclairage avec télérupteur',des:'Éclairage',ch:'eclairage',c:[{k:'disj',pol:'1P+N',cou:'C',cal:'10'},{k:'tele',cal:'16',cab:'3G1,5'}]},
{id:'che',nom:'Chauffe-eau avec contacteur',des:'Chauffe-eau',ch:'autre',c:[{k:'disj',pol:'1P+N',cou:'C',cal:'20'},{k:'cont',pol:'2P',cal:'25',cab:'3G2,5'}]},
{id:'mot',nom:'Moteur : disjoncteur moteur + contacteur',des:'Moteur',ch:'moteur',c:[{k:'dmot',pol:'3P',cal:'10',reg:'6-10'},{k:'cont',pol:'3P',cab:'4G2,5'}]},
{id:'mot2',nom:'Moteur : disjoncteur D + contacteur + relais thermique',des:'Moteur',ch:'moteur',c:[{k:'disj',pol:'3P',cou:'D',cal:'16'},{k:'cont',pol:'3P'},{k:'therm',pol:'3P',cab:'4G2,5'}]},
{id:'motv',nom:'Moteur avec variateur',des:'Moteur',ch:'moteur',c:[{k:'disj',pol:'3P',cou:'C',cal:'16'},{k:'var',cab:'4G2,5'}]},
{id:'dif',nom:'Différentiel 30 mA pour prises (à garnir)',des:'Différentiel prises',ch:'',c:[{k:'idiff',pol:'4P',cal:'40',sen:'30',typ:'A'}]},
{id:'dif3',nom:'Différentiel 300 mA pour éclairage tertiaire ou moteurs (à garnir)',des:'Différentiel éclairage',ch:'',c:[{k:'idiff',pol:'4P',cal:'40',sen:'300',typ:'A'}]},
{id:'paf',nom:'Parafoudre avec sa protection',des:'Parafoudre',ch:'',c:[{k:'disj',pol:'4P',cou:'C',cal:'20'},{k:'paraf',pol:'4P'}]},
{id:'res',nom:'Réserve équipée',des:'Réserve',ch:'reserve',c:[{k:'disj',pol:'1P+N',cou:'C',cal:'16'}]}];
// Tête : disjoncteur général. Puis un différentiel par usage : 30 mA pour les prises, 300 mA pour l'éclairage et les moteurs hors logement
const G=cal=>({k:'disj',rep:'Q0',des:'Général',pol:'4P',cou:'C',cal});
// Armoire : cal = calibre de tête et des différentiels, l = circuits [id, nombre], le dernier absorbe le nombre choisi
const A=[
{id:'aecl',nom:'Coffret éclairage',cal:'40',l:[['ecl',6]]},
{id:'apc',nom:'Coffret prises de courant',cal:'40',l:[['pc',6]]},
{id:'aecp',nom:'Coffret éclairage et prises',cal:'40',l:[['ecl',4],['pc',4]]},
{id:'aind',nom:'Coffret prises atelier (mono et tri)',cal:'63',l:[['p32',1],['p16',2],['pc',3]]},
{id:'aext',nom:'Coffret extracteurs',cal:'40',l:[['mot',2]],cmd:1,des:'Extracteur'},
{id:'amot',nom:'Coffret protection moteurs',cal:'63',l:[['mot',3]],cmd:1},
{id:'apom',nom:'Coffret pompes avec relais thermique',cal:'40',l:[['mot2',2]],cmd:1,des:'Pompe'}];
const FAM={eclairage:['Éclairage','300'],moteur:['Moteurs','300'],prise:['Prises','30']},c=i=>C.find(x=>x.id===i);
// Nombre de circuits par type, le dernier type prend l'écart avec le nombre demandé
const compte=(a,nb)=>{const G=a.l.map(q=>[...q]);let r=nb;return G.map(([t,k],i)=>{const reste=G.length-1-i,q=i===G.length-1?r:Math.max(0,Math.min(k,r-reste));r-=q;return[t,q]}).filter(q=>q[1]>0)};
// Groupes [{des,sen,circuits:[id,numéro]}] : 8 circuits au plus par différentiel
const groupes=(a,nb,us)=>{const T=compte(a,nb),L=[],num={};const suite=t=>num[t]=(num[t]||0)+1;
 if(us==='log'){const tot=T.reduce((s,q)=>s+q[1],0),n=tot<2?1:Math.max(2,Math.ceil(tot/8)),g=Array.from({length:n},(_,i)=>({des:'Groupe '+(i+1),sen:'30',c:[]}));let z=0;for(const[t,k]of T)for(let i=0;i<k;i++)g[z++%n].c.push([t,suite(t)]);return g}
 const F=new Map();for(const[t,k]of T){const f=FAM[c(t).ch]?c(t).ch:'prise';F.has(f)||F.set(f,[]);for(let i=0;i<k;i++)F.get(f).push([t,suite(t)])}
 for(const[f,l]of F){const n=Math.ceil(l.length/8),p=Math.ceil(l.length/n);for(let i=0;i<n;i++)L.push({des:`${FAM[f][0]}${n>1?' '+(i+1):''}`,sen:FAM[f][1],c:l.slice(i*p,i*p+p)})}return L};
return{C,A,c,G,compte,groupes}})();
