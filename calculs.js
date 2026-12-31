// Calculs de la partie basse tension : câbles, chute de tension, sélectivité, points à vérifier et non-conformités.
// Aucun affichage ici. S() rend l'armoire ouverte, iccPoste() l'Icc du poste relié (ou null).
window.CALCULS=({S,iccPoste})=>{
// Types d'appareils : libellé, préfixe de repère, coupure
const K={disj:['Disjoncteur','Q'],mccb:['Disjoncteur boîtier moulé','Q'],acb:['Disjoncteur ouvert','Q'],afdd:['Détecteur d\'arc (AFDD)','Q'],rdiff:['Relais différentiel à tore séparé','F'],invs:['Inverseur de sources','Q'],cond:['Batterie de condensateurs','C'],cpi:['Contrôleur permanent d\'isolement','F'],ctrl:['Relais de contrôle (phases, tension)','F'],disjd:['Disjoncteur différentiel','Q'],idiff:['Interrupteur différentiel','Q'],isect:['Interrupteur-sectionneur','Q'],inter:['Interrupteur','Q'],sect:['Sectionneur','Q'],sfus:['Sectionneur à fusibles','F'],fus:['Fusible','F'],dmot:['Disjoncteur moteur','Q'],cont:['Contacteur','KM'],therm:['Relais thermique','F'],tele:['Télérupteur','KA'],horl:['Horloge / minuterie / contact commandé','KT'],var:['Variateur / démarreur','U'],paraf:['Parafoudre','PF'],transfo:['Transformateur','T'],compt:['Compteur / mesure','P'],tc:['Transformateurs de courant','T'],jdb:['Jeu de barres','JB'],rph:['Répartiteur de phases','RP'],bn:['Répartiteur de neutre','N'],bt:['Répartiteur de terre (PE)','PE'],born:['Bornier de raccordement','X'],aux:['Auxiliaire modulaire (sonnerie, minuterie…)','A'],voy:['Voyant de présence tension','H'],relais:['Relais / module de commande','KA'],btn:['Bouton / commutateur','S'],auxc:['Contact auxiliaire / bobine (OF, SD, MX, MN)','A'],autre:['Autre appareil','A']};
const CH={'':'Non précisée',eclairage:'Éclairage',prise:'Prises',moteur:'Moteur',autre:'Autre',reserve:'Réserve'};
// Barres : rph, jdb. Hors circuit de puissance (relevés mais pas dessinés comme départs) : ha()
const barr=x=>x.k==='jdb'||x.k==='rph',HA=['bt','bn','relais','btn','auxc','cpi','ctrl'],ha=x=>HA.includes(x.k)||(x.k==='born'&&!x.p&&!S().nodes.some(q=>q.p===x.id)),SL=['compt','tc','voy','jdb','rph','rdiff'];
const SC=['jdb','paraf','autre','compt','transfo','born','aux','voy','tc','rph','bn','bt','relais','btn','auxc','horl','var','rdiff','invs','cond','cpi','ctrl'],PE={'':'À vérifier',oui:'Raccordé',non:'Absent'};
const get=i=>S().nodes.find(x=>x.id===i),kids=i=>S().nodes.filter(x=>(x.p??null)===i&&!ha(x)),desc=i=>kids(i).flatMap(k=>[k.id,...desc(k.id)]);
const num=v=>parseFloat(String(v??'').replace(',','.'))||0;
const cut=(s,m)=>{s=String(s||'');return s.length>m?s.slice(0,m-1)+'…':s};
const pb=x=>x.prob||{},carac=x=>[[x.pol,x.cal?(x.cou||'')+x.cal+' A':pb(x).cal?(pb(x).cou||'')+pb(x).cal+' A ?':SC.includes(x.k)?'':'? A'].filter(Boolean).join(' '),x.reg?'réglable '+x.reg:'',x.ir?'Ir '+x.ir+' A':'',x.isd?'Isd '+x.isd+' A':'',num(x.tsd)?'tsd '+x.tsd+' ms':'',x.k==='born'&&x.nb?x.nb+' bornes':'',x.k==='born'&&x.bpe?'dont '+(x.bpe.match(/\d+/g)||[]).length+' PE ('+x.bpe+')':'',x.sen?x.sen+' mA'+(x.typ?' '+x.typ:''):pb(x).sen?pb(x).sen+' mA ?':'',...(x.icu&&x.icn?['Icu '+x.icu+' kA','Icn '+x.icn+' A']:[x.pdc?x.pdc+' kA':''])].filter(Boolean),ou=x=>x.col?'C'+x.col+(x.rg?' R'+x.rg:''):'';
// --- Câble / calibre. Iz cuivre PVC, méthode B1, 30 °C, sans groupement (CEI 60364-5-52)
const IZ={1.5:[17.5,15.5],2.5:[24,21],4:[32,28],6:[41,36],10:[57,50],16:[76,68],25:[101,89],35:[125,110],50:[151,134],70:[192,171]},HB={1.5:16,2.5:20,4:25,6:32};
// Guide de l'installation électrique Schneider (electrical-installation.org), General method for cable sizing.
// Fig. G20, PVC, trois conducteurs chargés, 30 °C : [B1 cuivre, C cuivre, B1 aluminium, C aluminium]
const IZ3={1.5:[15.5,17.5],2.5:[21,24,16.5,18.5],4:[28,32,22,25],6:[36,41,28,32],10:[50,57,39,44],16:[68,76,53,59],25:[89,96,70,73],35:[110,119,86,90],50:[134,144,104,110],70:[171,184,133,140],95:[207,223,161,170],120:[239,259,186,197],150:[262,299,204,227],185:[296,341,230,259],240:[346,403,269,305],300:[394,464,306,351]};
// Fig. G12, température ambiante, colonne PVC (prudente pour un câble PR)
const KT={10:1.22,15:1.17,20:1.12,25:1.06,30:1,35:.94,40:.87,45:.79,50:.71,55:.61,60:.5};
// Fig. G16, groupement. Modes de pose : [libellé, colonne Iz (0 = B1, 1 = C), facteurs par nombre de circuits]
const NG=[1,2,3,4,5,6,7,8,9,12,16,20],KG1=[1,.8,.7,.65,.6,.57,.54,.52,.5,.45,.41,.38];
const POSES={b:['Conduit ou goulotte (B1)',0,KG1],c:['Au mur ou sur tablette pleine, une couche (C)',1,[1,.85,.79,.75,.73,.72,.72,.71,.7]],e:['Chemin de câbles perforé, une couche',1,[1,.88,.82,.77,.75,.73,.73,.72,.72]],l:['Échelle à câbles, une couche',1,[1,.87,.82,.8,.8,.79,.79,.78,.78]],m:['Câbles en nappe serrée ou en faisceau',1,KG1]};
const kpose=x=>{const p=POSES[x.mp]||POSES.b,n=Math.round(num(x.gr))||1,ta=num(S().ta)||30,T=Object.keys(KT).map(Number).find(t=>t>=ta);if(!T)return{hors:1};let i=NG.findIndex(v=>v>=n);if(i<0||i>=p[2].length)i=p[2].length-1;const kt=KT[T],kg=p[2][i];return{p,col:p[1],k:kt*kg,t:[kt!==1&&`${String(kt).replace('.',',')} pour ${String(ta).replace('.',',')} °C`,kg!==1&&`${String(kg).replace('.',',')} pour ${n} circuits groupés`].filter(Boolean).join(', ')}};
const sect=t=>{t=String(t||'').replace(/,/g,'.').replace(/mm(²|2)?/gi,' ');const m=t.match(/\d+\s*[gx×*]\s*(\d+(?:\.\d+)?)/i)||t.match(/^\s*(\d+(?:\.\d+)?)\s*(?:$|cu\b|al)/i);return m?+m[1]:0};
// Conducteurs d'un circuit : choisis (cdr), sinon déduits du câble et des pôles. '' si on ne peut pas trancher
const CDR=[['3P+N+T','Triphasé, 3P+N+T'],['3P+N','Triphasé, 3P+N sans terre'],['3P+T','Triphasé, 3P+T sans neutre'],['3P','Triphasé, 3P seul'],['P+N+T','Monophasé, P+N+T'],['P+N','Monophasé, P+N sans terre'],['2P+T','Entre phases, 2P+T'],['2P','Entre phases, 2P sans terre']];
const cdd=x=>{const m=/(\d+)\s*([gx×*])/i.exec(x.cab||''),p=String(x.pol||prot(x)?.pol||'').replace(/\s/g,'').toUpperCase(),t=/^(4P|3P\+N)$/.test(p)?4:p==='3P'?3:/^(1P|1P\+N|P\+N)$/.test(p)?1:p==='2P'?2:0;if(m){const n=+m[1],g=/g/i.test(m[2]);if(n===5)return t===1?'':'3P+N+T';if(n===4)return t===1?'':g||t===3?'3P+T':t===4?'3P+N':'';if(n===3)return t>2?'':g||t===1?'P+N+T':'';if(n===2)return t===1?'P+N':''}
 const q=t===4?'3P+N':t===3?'3P':t===1?'P+N':'';return q&&(x.pe==='oui'?q+'+T':q)},cdu=x=>x.cdr||cdd(x),cdt=c=>c?(c[0]==='3'?'Tri ':c[0]==='2'?'':'Mono ')+c:'';
// Le choix ne colle pas au câble noté ou aux pôles de la protection
const cdko=x=>{const c=x.cdr;if(!c)return false;const n=c.split('+').reduce((a,q)=>a+(parseInt(q)||1),0),m=/(\d+)\s*[gx×*]/i.exec(x.cab||''),p=String(prot(x)?.pol||'');return!!(m&&+m[1]!==n)||(c[0]==='3'&&/^(1P|P|2P)/i.test(p))};
const alu=x=>/\balu?\b/i.test(x.cab||'')||/\bAR2V\b/i.test(x.tyc||'');
const COUPE=['disj','disjd','dmot','mccb','acb','fus','sfus'],prot=x=>{for(let q=x;q;q=get(q.p))if(COUPE.includes(q.k))return q};
function cable(x){if(!x.cab&&!num(x.iz))return{t:'Section à relever'};const c=sect(x.cab),al=alu(x),d=prot(x);
 if(!d)return{t:'Aucune protection identifiée en amont',ko:x.libre?0:1};if(!num(d.cal))return{t:'Calibre de la protection à relever'};
 const tri=tric(x)?1:0,hab=S().refc==='hab';let z,src;
 if(num(x.iz)){z=num(x.iz);src='Iz saisi'}else if(!c)return{t:'Section non comprise. Exemple : 3G2,5'};else{const q=kpose(x),g=IZ3[c]?.[q.col+(al?2:0)];if(q.hors)return{t:'Température au-delà de 60 °C : saisissez Iz dans la fiche'};
 if(!g)return{t:'Section hors tableau : saisissez Iz dans la fiche'};
 z=al||tri?g:Math.max(IZ[c]?.[0]||0,g);src=`Iz ${tri?'triphasé':'monophasé'}${al?' aluminium':''}`;if(q.k!==1){z=Math.round(z*q.k*10)/10;src+=` × ${q.t}`}
 if(hab&&HB[c]&&!al&&!/fus/.test(d.k)&&!tri&&HB[c]<=z){z=HB[c];src='maximum NF C 15-100'}}
 const f=q=>/fus/.test(q.k)?num(q.cal)*(num(q.cal)<16?1.31:1.1):num(q.cal),n1=(d.cou||'')+d.cal+' A',F=v=>String(v).replace('.',',');
 if(f(d)<=z)return{t:`Correct : ${n1} pour ${F(z)} A (${src})`,ok:1,z};
 for(let q=get(d.p);q;q=get(q.p))if(COUPE.includes(q.k)&&num(q.cal)&&f(q)<=z)return{t:`${n1} dépasse ${F(z)} A (${src}). Le câble ne tient que par l'amont ${q.rep||''} à ${q.cal} A${q.reg?', réglable '+q.reg+' : attention si on augmente le réglage':''}`,ko:1,z};
 return{t:`${n1} dépasse ${F(z)} A (${src}) : câble non protégé contre les surcharges`,ko:1,z}}
// Chute de tension du tronçon : b(ρL/S·cosφ + λL·sinφ)·Ib, cuivre 0,023, aluminium 0,037 Ω·mm²/m, λ 0,08 mΩ/m
const tric=x=>{if(x.cdr)return x.cdr[0]==='3';const d=prot(x);return/^[34]/.test(x.pol||d?.pol||'')&&!/^1/.test(x.pol||'')},cosf=x=>{const c=num(x.cf);return c>0&&c<=1?c:x.ch==='moteur'?.8:1},ibc=x=>{const w=num(x.pw)*1000,c=cosf(x);return w?(tric(x)?w/(Math.sqrt(3)*400*c):w/((x.cdr?.[0]==='2'?400:230)*c)):0};
function chute(x){const L=num(x.lg),q=sect(x.cab);if(!L||!q)return null;const I=ibc(x)||num(prot(x)?.cal);if(!I)return null;const co=cosf(x),ro=alu(x)?.037:.023,v=100*(tric(x)?1:2)*(ro*L/q*co+8e-5*L*Math.sqrt(1-co*co))*I/(x.cdr?.[0]==='2'?400:230),m=x.ch==='eclairage'?3:5;return{v,m,ko:v>m,in:!num(x.pw)}}
// Icc en bout de câble. Guide de l'installation électrique Schneider, fig. G38 : résistivité à 20 °C pour l'Icc maximale (mΩ·mm²/m),
// réactance 0,08 mΩ/m, tension à vide 1,05 × 400 V. 
// Déphasage de l'amont selon l'Icc : IEC 60947-1, tableau 16 (coefficients n 1,42 1,47 1,53 1,7 2,0 2,1 2,2, soit cos φ 0,9 à 0,2).
const cosk=k=>k<=3?.9:k<=4.5?.8:k<=6?.7:k<=10?.5:k<=20?.3:k<=50?.25:.2;
const iccz=(R,X,U=420)=>U/Math.sqrt(3)/Math.hypot(R,X);
const iccb=x=>{const L=num(x.lg),q=sect(x.cab),I=iccA()/1000;if(!L||!q||!I)return null;const u=420/Math.sqrt(3),z=u/I,co=cosk(I),ru=z*co,xu=z*Math.sqrt(1-co*co),r=(alu(x)?29.41:18.51)*L/q,xl=.08*L;
 return tric(x)?iccz(ru+r,xu+xl):cdu(x)[0]==='2'?420/2/Math.hypot(ru+r,xu+xl):u/Math.hypot(ru+2*r,xu+2*xl)};
// Longueur maximale protégée par le magnétique, méthode conventionnelle (même guide, Calculation of minimum levels of short-circuit current) :
// tension 0,8 × U, résistivité 0,023 (cuivre) et 0,037 (aluminium), résistance majorée au-delà de 120 mm²
const SKIN={150:1.15,185:1.2,240:1.25,300:1.3},seuil=d=>{const s=num(d?.isd);return s?s*1.2:SEL.mag(d||{})?.[1]||0};
const lmax=x=>{const q=sect(x.cab),d=prot(x),Im=seuil(d);if(!q||!Im||!num(d.cal)||/fus/.test(d.k))return null;const c=cdu(x),m2=/\+\s*(\d+(?:[.,]\d+)?)\s*(?:mm|$)/i.exec(x.cab||''),q2=m2&&num(m2[1])<q&&num(m2[1])>=1?num(m2[1]):q,ro=(alu(x)?.037:.023)*(SKIN[q]||1);
 const sec=c==='3P'||c==='2P',l=sec?.8*400*q/(2*ro*Im):.8*230/(ro*(1/q+1/q2)*Im);return{l,Im,d,L:num(x.lg),ko:num(x.lg)>l}};
// Tête du circuit : on remonte tant que l'amont n'alimente que ce circuit
const DIST=['isect','inter','sect','idiff','invs','jdb','rph','compt','tc','voy'],tetec=x=>{let q=x;for(;;){const p=get(q.p);if(!p||DIST.includes(p.k)||kids(p.id).length>1)return q;q=p}};
const dep=()=>S().nodes.filter(x=>!kids(x.id).length&&!['paraf','cond','born','aux','autre','jdb','rph','rdiff','voy','compt','tc'].includes(x.k)&&!ha(x)&&!x.libre);
// Interrupteur différentiel en logement, règle de l'aval : 1 x chauffage et chauffe-eau + 0,5 x le reste (guide Legrand NF C 15-100, p. 15). Départ sans désignation : compté à 1
const aval=x=>{let t=0,m=0,k=0;(function va(i){for(const q of kids(i)){if(q.k==='paraf')continue;if(!COUPE.includes(q.k)){va(q.id);continue}k++;if(!num(q.cal)){m++;continue}const d=[q.des,...desc(q.id).map(i=>get(i).des)].join(' '),c=q.ch||desc(q.id).map(i=>get(i).ch).find(Boolean);t+=num(q.cal)*(/convecteur|chauff|radiateur|cumulus|ballon/i.test(d)||!(d.trim()||c)?1:.5)}})(x.id);return m||!k?{t:null,m:m||1}:{t}};
// --- Points à vérifier
const NET="Lu sur l'image, à confirmer",douteux=x=>!x.ok&&x.doute!==NET;
function analyse(){const r=[],nc=[],sup=new Map();if(S().nodes.length){const g=S().nodes.find(x=>!x.libre&&num(x.sen)),un=kids(null)[0]?.id;
 if(!S().terre)r.push(['','Mise à la terre','Repérer la barrette de terre et la prise de terre']);if(S().terre==='absente')nc.push(['','Mise à la terre','Barrette de terre absente']);
 if(/\bTT\b/i.test(S().res||'')&&num(S().ra)&&g){const u=num(S().ra)*num(g.sen)/1000,t=`Ra × IΔn = ${String(+u.toFixed(1)).replace('.',',')} V`;if(u>50)nc.push([g.id,'Mise à la terre',`${t}, au-delà de 50 V en schéma TT`]);else if(u>25)r.push([g.id,'Mise à la terre',`${t}, entre 25 et 50 V : le guide Legrand NF C 15-100 (p. 5) retient 25 V. Améliorer la terre ou choisir un différentiel plus sensible`])}}
 for(const x of S().nodes){const nom=cut(x.rep||x.des||K[x.k][0],48)+(ou(x)?', '+ou(x):''),a=(t)=>r.push([x.id,nom,t]),z=t=>nc.push([x.id,nom,t]);
 if(douteux(x))a(x.doute||'À confirmer sur place');
 if(!x.cal&&!SC.includes(x.k)&&!pb(x).cal&&!/calibre/i.test(x.ok?'':x.doute||''))a('Calibre manquant');
 let p=get(x.p),dif=['disjd','idiff'].includes(x.k)&&num(x.sen)&&num(x.sen)<=30;
 for(let q=p;q;q=get(q.p))if(num(q.sen)&&num(q.sen)<=30)dif=true;
 while(p&&(!num(p.cal)||barr(p)))p=get(p.p);
 if(barr(x)&&p&&num(x.cal)&&num(p.cal)>num(x.cal))z(`Répartiteur ${x.cal} A sous une protection de ${p.cal} A : tenue à vérifier`);
 if(x.ch==='moteur'&&!kids(x.id).length){let m=0;for(let q=x;q;q=get(q.p))if(['dmot','therm','var'].includes(q.k))m=1;if(!m)z('Moteur sans protection thermique visible (disjoncteur moteur ou relais thermique)')}
 if(p&&num(x.cal)>num(p.cal)&&!['cont','isect','inter','sect','idiff','tele','rph','jdb'].includes(x.k))(sup.get(p.id)||sup.set(p.id,[]).get(p.id)).push(x);
 if(['idiff','isect','inter'].includes(x.k)&&p&&COUPE.includes(p.k)&&num(x.cal)&&num(x.cal)<num(p.cal)){const v=x.k==='idiff'&&S().us==='log'?aval(x):null,b=`Calibre ${x.cal} A inférieur à la protection amont (${p.cal} A)`,f=w=>String(+w.toFixed(1)).replace('.',',');if(!v)z(b);else if(v.t===null)a(`${b}. Règle de l'aval à calculer : ${v.m} calibre${v.m>1?'s':''} de départ à relever`);else if(v.t>num(x.cal))z(`${b}, et règle de l'aval non respectée : ${f(v.t)} A calculés`)}
 if(x.ch==='prise'&&!kids(x.id).length&&num(x.cal)<=32&&!dif)z('Prises sans différentiel 30 mA visible en amont');
 if(x.pe==='non')z('Départ sans conducteur de protection');
 {const d=CATA.lit(x.ref),g=CATA.serie(x.ref,x.cal);if(d){if(d.sen&&x.sen&&num(d.sen)!==num(x.sen))a(`La référence indique ${d.sen} mA, le schéma ${x.sen} mA`);if(d.pol&&x.pol&&d.pol.replace('1P+N','2P')!==x.pol.replace(/\s/g,'').replace('3P+N','4P').replace('1P+N','2P'))a(`La référence indique ${d.pol}, le schéma ${x.pol}`);if(d.k&&d.k!==x.k&&!(d.k==='disj'&&x.k==='disjd'))a(`La référence est celle d'un appareil « ${K[d.k][0].toLowerCase()} », le schéma indique « ${K[x.k][0].toLowerCase()} »`)}if(d?.cal&&x.cal&&num(d.cal)!==num(x.cal))a(`La référence indique ${d.cou||''}${d.cal} A, le schéma ${x.cal} A`);else if(g?.cal&&x.cal&&!x.reg&&!g.cal.includes(num(x.cal)))a(`${x.cal} A ne figure pas dans les calibres ${g.m} ${g.s} du catalogue${g.st?.st==='c'?'':' (liste à vérifier)'} : relire la face avant`)}
 if(!kids(x.id).length&&!x.libre&&x.cab){const c=cable(x),u=chute(x);if(c.ko)z('Câble : '+c.t);const m=lmax(x);if(m?.ko)a(`Câble de ${x.lg} m, au-delà des ${Math.floor(m.l)} m couverts par le magnétique de ${(m.d.cou||'')+m.d.cal} A : un court-circuit en bout peut ne pas déclencher tout de suite`);if(u?.ko&&!u.in)z(`Chute de tension ${u.v.toFixed(1).replace('.',',')} % sur ce tronçon, au-delà de ${u.m} %`)}
 if(!kids(x.id).length&&num(x.pw)){const I=ibc(x),q=prot(x);if(num(q?.cal)&&I>num(q.cal))z(`Courant d'emploi ${Math.round(I)} A supérieur à la protection ${q.cal} A`)}
}for(const[i,l]of sup){const p=get(i);nc.push([i,cut(p.rep||p.des||K[p.k][0],48),`${l.length} départ${l.length>1?'s':''} de calibre supérieur à ses ${p.cal} A (${l.map(x=>(x.rep||(x.cou||'')+x.cal)).join(', ')}) : en surcharge, c'est lui qui déclenchera`])}
 regles(r,nc);
 if(S().nodes.length){const c=couples();for(const{a,l,o}of c.G)if(o.sur==='non')nc.push([a.id,cut(a.rep||a.des||K[a.k][0],48),`Pas de sélectivité en surcharge avec ${l.length>1?l.length+' départs '+(l[0].cou||'')+l[0].cal+' A':l[0].rep||l[0].des} : rapport ${o.r.toFixed(2).replace('.',',')} pour 1,6 demandé`]);if(num(S().icc))for(const x of S().nodes)if(COUPE.includes(x.k)&&num(x.pdc)&&num(x.pdc)<num(S().icc))nc.push([x.id,cut(x.rep||K[x.k][0],48),`Pouvoir de coupure ${x.pdc} kA inférieur à l'Icc du tableau (${S().icc} kA), hors filiation`])}
 if(S().nodes.length){const D=S().nodes.filter(x=>num(x.sen)),e=dep().filter(x=>!x.des);if(D.length&&!D.some(x=>num(x.sen)<=30)&&dep().some(x=>x.ch==='prise'||!x.ch))nc.push(['','Protection des personnes',"Aucun différentiel 30 mA relevé : vérifier les circuits de prises jusqu'à 32 A",'dif30']);if(e.length&&S().src!=='schema')nc.push(['','Repérage',`${e.length} départ${e.length>1?'s':''} sans désignation de circuit`,'desig'])}
 return{p:groupe(r),q:groupe(nc),e:nc.filter(q=>q[0]).map(q=>[q[0],cleg(q)])}}
// Division des circuits et protection différentielle, selon l'usage du local
function regles(r,nc){const T=dep().filter(x=>x.ch!=='reserve'),dd=x=>{for(let q=x;q;q=get(q.p))if(num(q.sen))return q},GD=new Map(),nom=x=>cut(x.rep||x.des||K[x.k][0],48),log=S().us==='log';if(S().src==='schema'&&!T.length)return;
 for(const x of T){const d=dd(x);if(d)GD.has(d.id)?GD.get(d.id).push(x):GD.set(d.id,[x]);if(log&&!(d&&num(d.sen)<=30))nc.push([x.id,nom(x),'Logement : circuit sans différentiel 30 mA en amont']);else if(!d&&/\bTT\b/i.test(S().res||'')&&!log)nc.push([x.id,nom(x),'Schéma TT : départ sans différentiel visible en amont'])}
 for(const[i,l]of GD){const d=get(i),e=l.filter(x=>x.ch==='eclairage'),p=l.filter(x=>x.ch==='prise');if(!log&&e.length&&p.length)nc.push([i,nom(d),"Éclairage et prises sous le même différentiel : un défaut sur une prise coupe l'éclairage. Prévoir un différentiel par usage (division des circuits)"]);if(num(d.sen)<=30&&l.length>8)(log?nc:r).push([i,nom(d),`${l.length} circuits sous un seul différentiel ${d.sen} mA : 8 au plus en logement${log?'':', conseillé ailleurs'}`]);if(!log&&e.length&&!p.length&&num(d.sen)>300)r.push([i,nom(d),`Éclairage sous ${d.sen} mA : 300 mA usuel`])}
 if(log)for(const[c,t]of[['eclairage',"d'éclairage"],['prise','de prises']]){const l=T.filter(x=>x.ch===c),D=new Set(l.map(x=>dd(x)?.id).filter(Boolean));if(l.length>1&&D.size===1)nc.push([[...D][0],nom(get([...D][0])),`Tous les circuits ${t} sous un seul différentiel : les répartir sous au moins deux`])}
 // Types de différentiels et nombre de circuits : guide Legrand NF C 15-100 (révision du 23 août 2024), pages 12, 13, 17 et 35
 const ty=d=>String(d?.typ||'').toUpperCase().replace(/TYPE|\s/g,''),V=(x,d)=>{if(!tric(x))return false;for(let q=x;q&&q!==d;q=get(q.p))if(q.k==='var')return true;return false};
 for(const x of T){const d=dd(x),t=ty(d);if(!t)continue;if(t==='AC'){if(/plaque|cuisson|cuisini[eè]re|(lave|s[eè]che)[- ]?linge|recharge|\bIRVE\b/i.test(x.des||''))nc.push([x.id,nom(x),'Circuit sous un différentiel de type AC : type A ou F demandé pour la cuisson, le lave-linge, le sèche-linge et la recharge de véhicule']);else if(x.ch==='moteur'&&!V(x,d))r.push([x.id,nom(x),'Moteur sous un différentiel de type AC : type A, F ou B conseillé'])}
  if(t!=='B'&&V(x,d))r.push([x.id,nom(x),`Variateur triphasé sous un différentiel de type ${t} : type B conseillé`])}
 if(log){const D=[...GD.keys()].map(get).filter(d=>num(d.sen)<=30),e=T.filter(x=>x.ch==='eclairage');
  if(D.length===1&&T.length>1)r.push([D[0].id,nom(D[0]),'Un seul différentiel 30 mA relevé : il en faut au moins deux par logement']);
  if(D.length&&D.every(d=>ty(d)==='AC'))nc.push(['','Protection différentielle','Tous les différentiels 30 mA sont de type AC : au moins un doit être de type A dans un logement']);
  if(e.length===1&&T.length>1)r.push([e[0].id,nom(e[0]),"Un seul circuit d'éclairage relevé : deux au moins par logement, sauf studio ou T1"])}
 if(!S().us&&T.length)r.push(['',"Usage du local","Préciser logement ou tertiaire : les règles différentielles changent"])}
const iccA=()=>num(S().icc)*1000||(iccPoste()?.v||0)*1000;
function couples(){const C=['disj','disjd','mccb','acb','dmot','fus','sfus'],G=new Map(),icc=iccA(),dif=new Map();for(const b of S().nodes){if(ha(b))continue;if(C.includes(b.k)){let a=get(b.p);while(a&&!C.includes(a.k))a=get(a.p);if(a){const o=SEL.paire(a,b,icc,num(b.ist)*1000),k=[a.id,b.k,b.cal,b.ir,b.cou,b.isd,b.tsd,b.ist].join('|');G.has(k)?G.get(k).l.push(b):G.set(k,{a,l:[b],o})}}
 if(num(b.sen)){let a=get(b.p);while(a&&!num(a.sen))a=get(a.p);if(a){const k=[a.id,b.sen,b.typ].join('|');dif.has(k)?dif.get(k).l.push(b):dif.set(k,{a,l:[b],o:SEL.diff(a,b)})}}}return{G:[...G.values()],D:[...dif.values()],icc}}
// Courant d'emploi estimé sous chaque protection de groupe
function bilan(){const T=new Set(dep().filter(x=>x.ch!=='reserve').map(x=>x.id)),out=[];const I=x=>{const q=prot(x);return ibc(x)||num(q?.ir)||num(q?.cal)},cl=x=>{const o=[];const w=i=>{for(const c of kids(i))T.has(c.id)?o.push(c):w(c.id)};w(x.id);return o};
 for(const x of S().nodes)if(['disj','disjd','mccb','acb'].includes(x.k)&&!ha(x)){const l=cl(x);if(l.length>1)out.push({x,l,ib:0})}
 const sous=new Map(out.map(o=>[o.x.id,o]));const f=o=>{if(o.ib)return o.ib;const G=[];const w=i=>{for(const c of kids(i))sous.has(c.id)?G.push(sous.get(c.id)):T.has(c.id)?0:w(c.id)};w(o.x.id);const vus=new Set(G.flatMap(g=>g.l.map(x=>x.id))),seuls=o.l.filter(x=>!vus.has(x.id)),tri=!/^[12]P/.test(o.x.pol||'');const s=SEL.ib(seuls.map(x=>({I:I(x),tri:/^[34]P/.test(tetec(x).pol||prot(x)?.pol||''),ch:x.ch})),tri);return o.ib=G.length?(G.reduce((a,g)=>a+f(g),0)+s)*SEL.ks(G.length+(seuls.length?1:0)):s};out.forEach(f);return out}
// Bilan de puissance : P et Q par usage, simultanéité par usage (saisie, sinon valeur usuelle)
function puissance(){const T=dep().filter(x=>x.ch!=='reserve'),W=T.filter(x=>num(x.pw)),N={eclairage:'Éclairage',prise:'Prises',autre:'Moteurs et autres'},ks=S().ks||{},U=[];let Pi=0,P=0,Q=0;
 for(const c in N){const l=W.filter(x=>(N[x.ch]&&x.ch!=='autre'?x.ch:'autre')===c);if(!l.length)continue;const n=l.length,auto=c==='eclairage'?1:c==='prise'?.1+.9/n:SEL.ks(n),k=num(ks[c])>0&&num(ks[c])<=1?num(ks[c]):auto;let p=0;
  for(const x of l){const w=num(x.pw),ku=num(x.ku)>0&&num(x.ku)<=1?num(x.ku):1,co=cosf(x);Pi+=w;p+=w*ku;P+=w*ku*k;Q+=w*ku*k*Math.sqrt(1-co*co)/co}U.push({c,nom:N[c],n,P:p,auto,k,saisi:ks[c]||''})}
 const R=kids(null).filter(x=>!x.libre&&x.k!=='paraf'),h=R.length===1?R[0]:null,A=Math.hypot(P,Q),tri=!/\b230\s*V\b(?!.*400)/i.test(S().res||'')&&(!h||!/^(1P|2P|P)/i.test(h.pol||''));
 let t=h;while(t&&!num(t.cal)&&kids(t.id).length===1)t=kids(t.id)[0];const cal=t?num(t.ir)||num(t.cal):0;
 return{n:W.length,manque:T.length-W.length,Pi,P,Q,S:A,cos:A?P/A:1,tri,I:tri?A*1000/(Math.sqrt(3)*400):A*1000/230,U,tete:cal?lab(t):'',cal}}
const lab=x=>cut([x.rep,x.des&&x.des===x.rep?'':x.des||K[x.k][0]].filter(Boolean).join(' '),30),reglage=x=>[(x.cou||'')+(x.cal||'?')+' A',x.ir&&'Ir '+x.ir+' A',x.isd&&'Isd '+x.isd+' A',num(x.tsd)&&x.tsd+' ms'].filter(Boolean).join(', ');
const points=()=>analyse().p;
// --- Note de calcul : grandeurs ajoutées pour le dossier. Les valeurs de référence (k, limites de ΔU) viennent de data/procedures/note-de-calcul.json et sont passées en argument
// Chute de tension d'un tronçon parcouru par I, même formule que chute()
const duI=(x,I)=>{const L=num(x.lg),q=sect(x.cab);if(!L||!q||!I)return null;const co=cosf(x);return 100*(tric(x)?1:2)*((alu(x)?.037:.023)*L/q*co+8e-5*L*Math.sqrt(1-co*co))*I/(x.cdr?.[0]==='2'?400:230)};
// Chute totale depuis l'origine : amont du tableau (S.dua, saisi), câbles intermédiaires, puis tronçon. am null = amont inconnu : le total reste inconnu.
// lim : {eclairage, autres} en %. Un amont inconnu n'est jamais compté à 0, mais une somme partielle déjà hors limite est un défaut certain
const ibs=()=>new Map(bilan().map(o=>[o.x.id,o.ib]));
function chutetot(x,lim,B=ibs()){const c=chute(x);if(!c)return null;const s=String(S().dua??'').trim(),am=s!==''&&Number.isFinite(+s.replace(',','.'))?num(s):null;let mid=0,mq=0;
 for(let q=get(x.p);q;q=get(q.p))if(q.cab){const v=duI(q,B.get(q.id)||B.get(prot(q)?.id)||num(prot(q)?.cal));if(v===null)mq=1;else mid+=v}
 const som=c.v+mid+(am||0),m=x.ch==='eclairage'?lim.eclairage:lim.autres,sur=am!==null&&!mq;return{tr:c.v,mid,am,som,v:sur?som:null,m,ko:som>m,in:c.in}}
// Tenue thermique au court-circuit : durée admissible t = k²S²/I², avec l'Icc maximale du tableau (cas le plus sévère, en tête de câble). k : {cu, al}
// Sous 0,1 s, le calcul ne suffit plus : l'énergie passante I²t du constructeur est à comparer à k²S²
function tenue(x,k){const q=sect(x.cab),I=iccA(),d=prot(x);if(!q||q>300||!I||!d)return null;const e=(alu(x)?k.al:k.cu)**2*q*q,t=e/(I*I),ts=num(d.tsd)/1000;
 return{e,t,ts:['mccb','acb'].includes(d.k)&&!ts,g:/fus/.test(d.k)?'av':ts&&t<ts?'ko':t<ts+.1||['mccb','acb'].includes(d.k)&&!ts?'av':'ok'}}
// Plus petite section normalisée qui respecte In ≤ Iz, la chute de tension et la longueur protégée. null si on ne peut pas conclure
const SECT=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300];
function conseil(x,lim,B=ibs()){if(!num(prot(x)?.cal))return null;const cab=String(x.cab||''),re=/(\d+\s*[gx×*]\s*)\d+(?:[.,]\d+)?.*$/i,al=alu(x);
 for(const s of SECT){const t=String(s).replace('.',','),y={...x,iz:'',cab:re.test(cab)?cab.replace(re,'$1'+t)+(al?' alu':''):t+(al?' alu':'')};if(!cable(y).ok)continue;const u=chutetot(y,lim,B);if(u?.ko||lmax(y)?.ko)continue;return{s,L:!!num(x.lg)}}return null}
const cleg=q=>{const x=get(q[0]);return(x?K[x.k][0]+'|'+ou(x):q[1])+'|'+q[2]};
function groupe(r){const G=new Map();for(const q of r){const k=cleg(q);G.has(k)?G.get(k).push(q):G.set(k,[q])}return[...G].map(([c,l])=>l.length<2?[l[0][0],l[0][1],l[0][2],l[0][3]||c]:[l[0][0],`${l.length} × ${K[get(l[0][0]).k][0]}${ou(get(l[0][0]))?', '+ou(get(l[0][0])):''}`,l[0][2],c])}
return{douteux,ibs,chutetot,tenue,conseil,alu,seuil,iccb,iccz,lmax,POSES,kpose,puissance,cosf,CDR,cdd,cdu,cdt,cdko,K,CH,barr,HA,ha,SL,SC,PE,get,kids,desc,num,cut,pb,carac,ou,IZ,HB,sect,COUPE,prot,cable,tric,ibc,chute,DIST,tetec,dep,aval,analyse,regles,iccA,couples,bilan,lab,reglage,points,groupe}};
