// Base de données : types d'appareils (norme, reconnaissance visuelle) et enveloppes (dimensions extérieures en mm, relevées dans les fiches fabricants)
window.BASE=(()=>{
const TY={
disj:['CEI 60898-1 ou 60947-2','modulaire sur rail, manette, marquage courbe + calibre (C16) et pouvoir de coupure (6000)'],
mccb:['CEI 60947-2','boîtier moulé : bloc de 16 à 1600 A environ, grosse manette ou commande rotative, gammes NSX, DPX³, Tmax, 3VA'],
acb:['CEI 60947-2','disjoncteur ouvert de tête, 630 à 6300 A, boutons ON/OFF, armement par ressort, gammes Masterpact, DMX³, Emax, 3WA'],
disjd:['CEI 61009-1 ou 60947-2','disjoncteur avec bouton test et marquage mA, ou bloc différentiel (Vigi) accolé, ou disjoncteur de branchement'],
idiff:['CEI 61008-1','bouton test, marquage mA et type AC, A, F ou B, pas de courbe de déclenchement'],
afdd:['CEI 62606','détecteur d\'arc, marquage AFDD, voyant et bouton test'],
rdiff:['CEI 60947-2 annexe M','relais Vigirex, RCM ou similaire relié à un tore séparé autour des conducteurs'],
dmot:['CEI 60947-4-1','molette de réglage en ampères, bouton rotatif ou poussoirs marche/arrêt, gammes GV2, MS132, MPX³, 3RV'],
fus:['CEI 60269','cartouche gG (usage général) ou aM (moteur), cylindrique ou à couteaux'],
sfus:['CEI 60947-3','porte-fusibles modulaire basculant ou interrupteur-fusibles'],
isect:['CEI 60947-3','interrupteur sans marquage de courbe ni pouvoir de coupure, symbole de sectionnement, gammes INS, Vistop, OT'],
inter:['CEI 60947-3 ou 60669-1','interrupteur simple sans aptitude au sectionnement indiquée'],
sect:['CEI 60947-3','manœuvre hors charge, coupure visible'],
invs:['CEI 60947-6-1','inverseur manuel ou automatique entre réseau et groupe, positions I, 0, II'],
paraf:['CEI 61643-11','cartouches débrochables avec voyant vert/rouge, marquage T1, T2 ou T3, Up, In, Imax'],
cont:['CEI 60947-4-1 ou 61095','bornes 1L1 3L2 5L3 et bobine A1 A2, ou modulaire avec manette auto'],
therm:['CEI 60947-4-1','accroché sous un contacteur, molette de réglage, boutons RESET et STOP, contacts 95-96 et 97-98'],
var:['CEI 61800-5-1 ou 60947-4-2','variateur de vitesse ou démarreur progressif, afficheur, radiateur'],
tele:['CEI 60669-2-2','modulaire, bobine A1 A2, commandé par poussoirs'],
horl:['CEI 60730-2-7','cadran ou afficheur horaire, ou minuterie d\'escalier'],
transfo:['CEI 61558','transformateur ou alimentation 230/24 V'],
cond:['CEI 60831-1','batterie de condensateurs, kvar'],
compt:['CEI 62053 ou 61557-12','compteur kWh ou centrale de mesure'],
tc:['CEI 61869-2','anneau ou bloc sur les conducteurs, rapport …/5 A'],
cpi:['CEI 61557-8','contrôleur permanent d\'isolement, schéma IT'],
ctrl:['CEI 60255-1','relais de contrôle de phases, de tension ou de courant'],
jdb:['CEI 61439','barres de cuivre ou peigne vertical'],
rph:['CEI 60947-7-1','bloc tétrapolaire sous capot transparent, L1 L2 L3 N'],
bn:['CEI 60947-7-1','bleu'],bt:['CEI 60947-7-2','vert ou vert-jaune'],born:['CEI 60947-7-1','bornes sur rail'],
aux:['','sonnerie, prise modulaire, autre module'],voy:['CEI 60947-5-1','voyants de présence tension'],
relais:['CEI 61810-1','relais embrochable, automate, module d\'interface'],btn:['CEI 60947-5-1','bouton, commutateur, arrêt d\'urgence'],auxc:['CEI 60947-5-1','module étroit accolé : OF, SD, MX, MN'],autre:['','']};
// m marque, s gamme, pose, mod modules par rangée, ip sans porte, t : [rangées ou modules verticaux, H, L, P]
const T=[
{m:'Legrand',s:'XL³ 160 et XL³ HP 160',pose:'saillie',mod:24,t:[[2,450,575,147],[3,600,575,147],[4,750,575,147],[5,900,575,147],[6,1050,575,147]]},
{m:'Legrand',s:'XL³ HP 160 encastré',pose:'encastré',mod:24,t:[[5,995,670,0],[6,1145,670,0]]},
{m:'Legrand',s:'Coffret modulaire encastré 12 modules',pose:'encastré',mod:12,t:[[1,305,330,90],[3,555,330,90]]},
{m:'Schneider',s:'Pragma 13 modules',pose:'saillie',mod:13,t:[[1,300,336,123],[2,450,336,123]]},
{m:'Schneider',s:'Pragma 24 modules',pose:'saillie',mod:24,t:[[1,300,550,148]]},
{m:'Schneider',s:'Pragma 24 modules encastré',pose:'encastré',mod:24,t:[[2,510,610,125],[4,810,610,125]]},
{m:'Schneider',s:'PrismaSeT S',pose:'saillie',mod:24,t:[[4,806,570,0]]},
{m:'Schneider',s:'PrismaSeT XS encastré',pose:'encastré',mod:24,t:[[4,810,610,151]]},
{m:'Schneider',s:'PrismaSeT G (IP30)',pose:'saillie',mod:24,v:1,t:[[0,630,595,205],[30,1730,595,205]]},
{m:'Schneider',s:'PrismaSeT G (IP55)',pose:'saillie',mod:24,v:1,t:[[23,1250,575,260],[27,1500,575,260]]},
{m:'Schneider',s:'PrismaSeT P',pose:'sol',mod:24,v:1,t:[[36,2000,300,400],[36,2000,400,400],[36,2000,650,400],[36,2000,800,400],[36,2000,650,600],[36,2000,800,600]]},
{m:'Schneider',s:'Spacial CRN',pose:'saillie',mod:0,t:[[0,300,250,150],[0,300,250,200],[0,300,300,150],[0,300,300,200],[0,400,300,150],[0,400,300,200],[0,400,400,200],[0,500,400,200],[0,600,400,200],[0,600,400,250],[0,600,600,250],[0,600,600,300],[0,700,500,250],[0,800,600,300]]},
{m:'Hager',s:'vega D saillie',pose:'saillie',mod:24,t:[[2,450,550,193],[3,600,550,193],[4,750,550,193],[5,900,550,193],[6,1050,550,193],[7,1200,550,193]]},
{m:'Hager',s:'vega D encastré',pose:'encastré',mod:24,t:[[2,537,600,150],[3,687,600,182],[4,837,600,182],[5,987,600,150],[7,1287,600,182]]},
{m:'ABB',s:'Mistral41F 12 modules',pose:'encastré',mod:12,t:[[2,435,320,108],[3,600,320,108],[4,735,320,108]]},
{m:'ABB',s:'Mistral41F 18 modules',pose:'encastré',mod:18,t:[[1,250,430,108],[2,435,430,108],[3,600,430,128]]},
{m:'ABB',s:'Mistral65',pose:'saillie',mod:0,t:[[1,250,232,155],[2,435,320,155],[2,435,430,155],[3,600,430,155],[4,735,320,155]]}];
// Autres gammes, pour la reconnaissance du nom seulement
const NOMS='Legrand XL³ 125, 160, 250, 400, 800, 4000, 6300, Drivia, Ekinoxe, Plexo ; Schneider Resi9, Pragma, Kaedra, Mini Kaedra, PrismaSeT XS, S, G, P, Prisma Plus, Okken, Blokset, Spacial CRN, S3D, SF, SM ; Hager golf, gamma, vega, vega D, volta, univers, quadro ; ABB Mistral, System pro E comfort, energy, power, ArTu ; Siemens Simbox, Alpha, Sivacon S8 ; Eaton KLV, xEnergy ; Rittal AE, AX, TS 8, VX25 ; Ingelec ; CHINT ; Himel';
const L=T.flatMap(g=>g.t.map(([r,h,l,p])=>({m:g.m,s:g.s,pose:g.pose,mod:g.mod,v:g.v,r,h,l,p})));
// Modèles dont hauteur et largeur sont proches de l'estimation (écart en proportion)
const proches=(h,l,tol=.1,pose='')=>L.filter(x=>!pose||x.pose===pose).map(x=>({...x,e:Math.max(Math.abs(x.h-h)/x.h,Math.abs(x.l-l)/x.l)})).filter(x=>x.e<=tol).sort((a,b)=>a.e-b.e).slice(0,4);
return{TY,T,NOMS,proches}})();
