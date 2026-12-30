// Dimensionnement des protections de groupe et sélectivité entre disjoncteurs en série. Calcul pur, sans dessin.
window.SEL=(()=>{
const num=v=>parseFloat(String(v??'').replace(',','.'))||0,R=1.6;
const CAL=[10,16,20,25,32,40,50,63,80,100,125,160,200,250,400,630,800,1000,1250,1600];
const ks=n=>n<2?1:n<4?.9:n<6?.8:n<10?.7:.6;
// Courant d'emploi d'un groupe : l = [{I,tri,ch}], monophasés répartis sur trois phases si le groupe est triphasé
function ib(l,tri){let T=0;const C=new Map();for(const x of l){const c=['eclairage','prise'].includes(x.ch)?x.ch:'autre';C.has(c)||C.set(c,[]);C.get(c).push(x)}
 for(const[c,L]of C){const M=L.filter(x=>!x.tri).sort((a,b)=>b.I-a.I),P=tri?[[0,0],[0,0],[0,0]]:[[0,0]];for(const x of M){const p=P.reduce((a,b)=>b[0]<a[0]?b:a);p[0]+=x.I;p[1]++}const m=P.reduce((a,b)=>b[0]>a[0]?b:a),t=L.filter(x=>x.tri),n=m[1]+t.length,s=m[0]+t.reduce((a,x)=>a+x.I,0);T+=s*(c==='eclairage'?1:c==='prise'?.1+.9/Math.max(1,n):ks(n))}return T}
const cal=(I,av)=>CAL.find(c=>c>=I-1e-9&&c>=R*av-1e-9)||CAL.at(-1);
// Groupes d'une armoire type -> calibres. g : [[{I,tri,ch}]]
function armoire(g){const G=g.map(l=>{const I=ib(l,1),a=Math.max(...l.map(x=>x.I));return{ib:I,cal:cal(I,a)}}),I=G.reduce((s,q)=>s+q.ib,0)*ks(G.length),m=Math.max(...G.map(q=>q.cal)),ir=cal(I,m);return{G,ib:I,ir,max:m}}
const CR=[1.5,2,3,4,5,6,8,10];
// Tête en boîtier moulé électronique : court retard au-dessus du magnétique aval, temporisé
const tete=(ir,av)=>{const c=[100,160,250,400,630,800,1000,1250,1600].find(q=>q>=ir)||1600,k=CR.find(q=>q*ir>=R*10*av)||10;return{cal:c,ir,isd:k*ir,tsd:100}};
// x : {k,cal,ir,cou,isd,tsd,reg}. Seuils magnétiques : bas = ne déclenche pas en dessous, haut = déclenche sûrement au-dessus
const Ir=x=>num(x.ir)||num(x.cal);
const mag=x=>{const I=num(x.cal),s=num(x.isd);if(s)return[s*.9,s*1.1];if(['disj','disjd'].includes(x.k)){const c={B:[3,5],C:[5,10],D:[10,20],K:[10,14]}[String(x.cou||'').toUpperCase()[0]];return c&&I?[c[0]*I,c[1]*I]:null}if(x.k==='dmot'&&I)return[12*I,14*I];return null};
const sup=['mccb','acb'];
// Verdict entre amont a et aval b ; icc en ampères (0 si inconnu), tab = limite lue dans la table du constructeur, en ampères
function paire(a,b,icc,tab){const A=Ir(a),B=Ir(b),r=A&&B?A/B:0,o={A,B,r,sur:r?(r>=R-.001?'oui':'non'):'?',mode:'',is:0,cc:'?',note:''};if(['fus','sfus'].includes(a.k)||['fus','sfus'].includes(b.k)){o.sur='?';o.mode='courbes';o.note='Fusible : comparer les courbes du constructeur';if(tab)o.is=tab}
 else{const m=mag(a),n=mag(b),ta=num(a.tsd),tb=num(b.tsd);if(sup.includes(a.k)&&ta>=100&&ta-tb>=100){o.mode='chronométrique';if(m&&n&&m[0]<n[1]&&tb)o.note='Isd amont trop proche de l\'aval';o.is=num(a.icw)*1000||0;o.tot=!o.is;o.note=o.note||(o.is?'':"jusqu'à l'Ii et l'Icw de l'amont, à lire sur sa fiche")}else{o.mode='ampèremétrique';if(m)o.is=m[0];else o.note=sup.includes(a.k)?'Isd et tsd de l\'amont à relever':a.k==='dmot'?'Table constructeur':'Courbe de l\'amont à relever';if(m&&n&&m[1]/n[1]<R-.001)o.note='Magnétiques amont et aval trop proches'}
  if(tab){o.is=tab;o.tot=0;o.mode='table constructeur';o.note=''}}
 if(o.tot)o.cc='temps';else if(o.is)o.cc=icc?(o.is>=icc?'totale':'partielle'):'limite';if(o.sur==='non')o.cc='non';return o}
// Différentiels en série : rapport 3 et retard à l'amont
const diff=(a,b)=>{const r=num(a.sen)/num(b.sen),s=/\bS\b|retard|sélectif/i.test(a.typ||'')||num(a.tsd)>=60&&a.k==='rdiff';return{r,s,ok:r>=3&&s}};
return{num,R,CAL,ks,ib,cal,armoire,tete,Ir,mag,paire,diff}})();
