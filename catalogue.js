// Gammes de protection. Valeurs relevées dans les fiches et catalogues fabricants, Icu à 380/415 V (CEI 60947-2).
// mp largeur en modules par pôle, re motif de reconnaissance dans une référence.
// Champs : m marque, s série, k type, cou courbes, cal calibres, pdc valeur unique ou niveaux, n note
window.CATA=(()=>{
const M=[1,2,3,4,6,10,13,16,20,25,32,40,50,63],P=[6,10,16,20,25,32,40,50,63];
const G=[
{m:'Schneider',s:'Acti9 iC60N',k:'disj',cou:'B C D',cal:[.5,...M],pdc:10,n:'Icn 6000 A (CEI 60898-1), Icu 10 kA'},
{m:'Schneider',s:'Acti9 iC60H',k:'disj',cou:'B C D',cal:[.5,...M],pdc:15,n:'Icu 15 kA'},
{m:'Schneider',s:'Acti9 iC60L',k:'disj',cou:'B C',cal:[.5,...M],n:'Icu variable selon le calibre : lire la face avant'},
{m:'Schneider',s:'Acti9 iID',k:'idiff',cal:[16,25,40,63,80,100,125],re:/iid|a9r\d/,n:'Types AC, A, A-SI, instantané ou sélectif (S). 2P : 2 modules, 4P : 4 modules'},
{m:'Schneider',s:'Easy9',k:'disj',cou:'B C',cal:[1,2,3,4,6,10,16,20,25,32,40,50,63],re:/easy9|ez9[fp]/,n:'Icn 3, 4,5, 6 ou 10 kA selon la version : lire le chiffre encadré en face avant (3000, 4500, 6000)'},
{m:'Schneider',s:'DT40',k:'disj',cal:null,n:'Phase + neutre. Caractéristiques non relevées : tout lire en face avant'},
{m:'Schneider',s:'Acti9 Vigi iC60',k:'disjd',cal:null,re:/vigiic60/,n:'Bloc différentiel accolé au disjoncteur iC60. Sensibilité et type à lire sur le bloc'},
{m:'Schneider',s:'ComPacT NSXm',k:'mccb',cal:[16,25,32,40,50,63,80,100,125,160],pdc:{E:16,B:25,F:36,N:50,H:70}},
{m:'Schneider',s:'ComPacT NSX100',k:'mccb',cal:[16,25,32,40,50,63,80,100],pdc:{B:25,F:36,N:50,H:70,S:100,L:150}},
{m:'Schneider',s:'ComPacT NSX160',k:'mccb',cal:[80,100,125,160],pdc:{B:25,F:36,N:50,H:70,S:100,L:150}},
{m:'Schneider',s:'ComPacT NSX250',k:'mccb',cal:[125,160,200,250],pdc:{B:25,F:36,N:50,H:70,S:100,L:150}},
{m:'Schneider',s:'ComPacT NSX400',k:'mccb',cal:[250,400],pdc:{F:36,N:50,H:70,S:100,L:150}},
{m:'Schneider',s:'ComPacT NSX630',k:'mccb',cal:[400,630],pdc:{F:36,N:50,H:70,S:100,L:150}},
{m:'Legrand',s:'DX³ 4500',k:'disj',cou:'C',cal:null,pdc:6,n:'Icn 4500 A, Icu 6 kA'},
{m:'Legrand',s:'DX³ 6000',k:'disj',cou:'B C D',cal:[.5,...M],pdc:10,n:'Icn 6000 A, Icu 10 kA. 0,5 A en courbe D seulement. 1 module par pôle'},
{m:'Legrand',s:'DX³ 10000',k:'disj',cou:'B C',cal:M.filter(v=>v!==4),pdc:16,suite:'DX³ 10000 80-125 A',n:'Icn 10000 A, Icu 16 kA. 1 module par pôle. De 80 à 125 A : gamme suivante'},
{m:'Legrand',s:'DX³ 10000 80-125 A',k:'disj',cou:'C D',cal:[80,100,125],pdc:16,mp:1.5,n:'2P, 3P, 4P. 1,5 module par pôle'},
{m:'Legrand',s:'DX³ 25 kA',k:'disj',cou:'B C D',cal:[10,16,20,25,32,40,50,63,80,100,125],pdc:25},
{m:'Legrand',s:'DX³ 36 kA',k:'disj',mp:1.5,cou:'C',cal:[10,16,20,25,32,40,50,63,80],pdc:36},
{m:'Legrand',s:'DX³ 50 kA',k:'disj',cou:'B C D',cal:[10,16,20,25,32,40,50,63],pdc:50},
{m:'Legrand',s:'DX³-ID',k:'idiff',cal:[16,25,40,63,80,100],re:/dx3id/,n:'Types AC, A, F, B, sélectif S. Inc 10 kA. 16 A en 10 mA seulement. 4P : 4 ou 5 modules'},
{m:'Legrand',s:'RX³ 4500',k:'disj',cou:'C',cal:[6,10,16,20,25,32,40,50,63],pdc:4.5,n:'4,5 kA à 400 V, 6 kA à 230 V'},
{m:'Legrand',s:'TX³ 4500',k:'disj',cou:'C',cal:null,pdc:4.5,n:'2 à 63 A'},
{m:'Legrand',s:'TX³ 6000',k:'disj',cou:'C',cal:null,pdc:6,n:'2 à 63 A'},
{m:'Legrand',s:'RX³-ID',k:'idiff',cal:[25,40,63,80],re:/rx3(id|inter|diff)/,n:'2P, type AC, 30, 100 ou 300 mA'},
{m:'Legrand',s:'DX³ 4500 différentiel',k:'disjd',cou:'C',cal:null,pdc:6,re:/dx34500(diff|1p\+n.*ma)/,n:'1P+N, 2 modules. Icn 4500 A, Icu 6 kA'},
{m:'Legrand',s:'DPX³ 160',k:'mccb',cal:[16,25,40,63,80,100,125,160],pdc:{'16 kA':16,'25 kA':25,'36 kA':36,'50 kA':50}},
{m:'Legrand',s:'DPX³ 250',k:'mccb',cal:[40,100,160,200,250],pdc:{'25 kA':25,'36 kA':36,'50 kA':50,'70 kA':70}},
{m:'Legrand',s:'DPX³ 630',k:'mccb',cal:[250,320,400,500,630],pdc:{'36 kA':36,'50 kA':50,'70 kA':70,'100 kA':100}},
{m:'Legrand',s:'DPX³ 1600',k:'mccb',cal:[630,800,1000,1250,1600],pdc:{'36 kA':36,'50 kA':50,'70 kA':70,'100 kA':100}},
{m:'ABB',s:'SH200',k:'disj',cou:'B C',cal:[.5,1,2,3,4,6,8,10,13,16,20,25,32,40,50,63],n:'Icn 6 kA (CEI 60898-1). Courbe B de 6 à 63 A, courbe C de 0,5 à 63 A ; 8 A en courbe C seulement. 1 module par pôle'},
{m:'ABB',s:'SH200L',k:'disj',cou:'B C',cal:[6,8,10,13,16,20,25,32,40,50,63],n:'Icn 4,5 kA (CEI 60898-1). 8 A en courbe C seulement. 1P+N jusqu\'à 40 A. 1 module par pôle'},
{m:'ABB',s:'SH200M',k:'disj',cou:'B C D',cal:P,n:'Icn 10 kA (CEI 60898-1)'},
{m:'ABB',s:'S200',k:'disj',cou:'B C D K Z',cal:[.5,...M],pdc:10,n:'Icn 6 kA, Icu 10 kA'},
{m:'ABB',s:'S200M',k:'disj',cou:'B C D K Z',cal:[.5,...M],pdc:15,n:'Icn 10 kA, Icu 15 kA'},
{m:'ABB',s:'F200',k:'idiff',cal:[16,25,40,63,80,100,125],re:/f20[024]/,n:'Types AC, A, A S, F, B. Inc 10 kA avec fusible gG 100 A. 2P : 2 modules, 4P : 4 modules'},
{m:'ABB',s:'DS201',k:'disjd',cou:'B C',cal:null,n:'1P+N, 1 à 40 A, 2 modules. Icn 6 kA'},
{m:'ABB',s:'DS201 L',k:'disjd',cou:'B C',cal:null,n:'1P+N, 6 à 32 A, 2 modules. Icn 4,5 kA'},
{m:'ABB',s:'Tmax T1',k:'mccb',cal:[16,20,25,32,40,50,63,80,100,125,160],pdc:{B:16,C:25,N:36}},
{m:'ABB',s:'Tmax T2',k:'mccb',cal:null,pdc:{N:36,S:50,H:70,L:85},n:'Jusqu\'à 160 A'},
{m:'ABB',s:'Tmax T3',k:'mccb',cal:[63,80,100,125,160,200,250],pdc:{N:36,S:50}},
{m:'ABB',s:'Tmax T4',k:'mccb',cal:null,pdc:{N:36,S:50,H:70,L:120,V:200},n:'20 à 320 A'},
{m:'ABB',s:'Tmax T5',k:'mccb',cal:[320,400,630],pdc:{N:36,S:50,H:70,L:120,V:200}},
{m:'ABB',s:'Tmax XT1',k:'mccb',cal:null,pdc:{B:18,C:25,N:36,S:50,H:70},n:'16 à 160 A'},
{m:'ABB',s:'Tmax XT2',k:'mccb',cal:null,pdc:{N:36,S:50,H:70,L:120,V:150},n:'Jusqu\'à 160 A'},
{m:'ABB',s:'Tmax XT3',k:'mccb',cal:[63,80,100,125,160,200,250],pdc:{N:36,S:50}},
{m:'ABB',s:'Tmax XT4',k:'mccb',cal:null,pdc:{N:36,S:50,H:70,L:120,V:150},n:'Jusqu\'à 250 A'},
{m:'Schneider',s:'TeSys GV2ME',k:'dmot',cal:null,n:'Disjoncteur moteur : relever la valeur de la molette'},
{m:'Schneider',s:'TeSys GV2P',k:'dmot',cal:null,n:'Disjoncteur moteur : relever la valeur de la molette'},
{m:'Schneider',s:'TeSys GV3ME',k:'dmot',cal:null,n:'1 à 80 A en 10 plages. Icu 100 kA jusqu\'à 25 A, 35 kA de 25 à 63 A, 15 kA de 56 à 80 A. Relever la molette'},
{m:'Schneider',s:'TeSys GV3P',k:'dmot',cal:null,n:'Disjoncteur moteur : relever la valeur de la molette'},
{m:'ABB',s:'MS116',k:'dmot',cal:null,n:'Disjoncteur moteur : relever la valeur de la molette'},
{m:'ABB',s:'MS132',k:'dmot',cal:null,n:'Disjoncteur moteur : relever la valeur de la molette'},
{m:'Legrand',s:'MPX³ 32S',k:'dmot',cal:null,n:'Classe 10. Icu 100 kA jusqu\'à 8 A, 50 kA en 6-10 A, 20 kA en 11-17 A. Relever la molette'},
{m:'Legrand',s:'MPX³',k:'dmot',cal:null,n:'Disjoncteur moteur : relever la valeur de la molette'},
{m:'Siemens',s:'3RV2',k:'dmot',cal:null,n:'Disjoncteur moteur : relever la valeur de la molette'},
{m:'Schneider',s:'TeSys LC1D',k:'cont',cal:null,n:'Courant AC-3 : lire la plaque'},
{m:'Schneider',s:'Acti9 iCT',k:'cont',cal:[16,20,25,40,63,100],n:'Courant AC-1 (AC-7a) : lire la face avant'},
{m:'ABB',s:'AF',k:'cont',cal:null,n:'Courant AC-3 : lire la plaque'},
{m:'ABB',s:'ESB',k:'cont',cal:[16,20,25,40,63,100],n:'Courant AC-1 : lire la face avant'},
{m:'Legrand',s:'CX³',k:'cont',cal:[16,25,40,63],n:'Contacteur modulaire, avec ou sans manette. Courant : lire la face avant'},
{m:'Legrand',s:'Répartiteur modulaire',k:'rph',cal:[100,125,160,250],re:/repartiteur|répartiteur|4004(06|08|11)|00487[79]/,n:'Tétrapolaire, 6 à 10 modules'},
{m:'Legrand',s:'Bornier de terre IP2X',k:'bt',cal:null,re:/bornierdeterre|0048(34|36)|40505[57]/,n:'Vert, connexions 6 à 25 mm²'},
{m:'Legrand',s:'CTX³',k:'cont',cal:null,n:'Courant : lire la plaque'},
{m:'Siemens',s:'3RT2',k:'cont',cal:null,n:'Courant AC-3 : lire la plaque'},
{m:'Schneider',s:'TeSys LRD',k:'therm',cal:null,n:'Relais thermique : relever la valeur de la molette'},
{m:'CHINT',s:'NXB-63',k:'disj',cou:'B C D',cal:null,n:'Marquage 6000 vu en face avant : à relire'},
{m:'Ingelec',s:'3701',k:'disj',cou:'C',cal:null,n:'Marquage 3000 vu en face avant : à relire'},
{m:'Ingelec',s:'3722',k:'idiff',cal:null}];
// Statut de chaque gamme, repris de catalogue_protections_bt.csv : st c confirmé, p partiellement confirmé, v à vérifier ; av points à vérifier, vis repère visuel, ma présence au Maroc, u fiche source
const ST={
"Schneider Easy9":{"id": "SCH-01", "st": "p", "av": "Liste exacte des calibres et décodage complet des références sur le site Maroc ; largeur sur fiche Afrique", "vis": "Marquage Easy9 en façade ; le pouvoir de coupure (3000/4500/6000) est imprimé en façade [observation générale, à confirmer sur photo]", "ma": "Gamme pays émergents ; pages Afrique et Algérie de se.com", "u": "https://www.se.com/dz/fr/product/EZ9F32350/miniature-circuit-breaker-mcb-easy9-3p-50a-c-curve-4500a-iec-en-608981"},
"Schneider Acti9 iC60N":{"id": "SCH-02", "st": "c", "av": "Versions iC60H (10 kA) et iC60L (15 kA) non relevées", "vis": "Indicateurs VisiSafe et Visi-trip en façade ; « iC60N » et courbe+calibre (ex. C16) imprimés [détail des couleurs non confirmé]", "ma": "Gamme Acti9 listée sur se.com Afrique", "u": "https://download.se.com/files?p_Doc_Ref=Acti9_F7_Cat_sep518&p_File_Name=acti9-catalogue-sent.pdf&p_enDocType=Catalog"},
"Schneider Acti9 Vigi iC60":{"id": "SCH-03", "st": "v", "av": "Sensibilités, types (AC/A/A-SI), largeur et références", "vis": "Bloc accolé au disjoncteur, avec bouton test [observation générale]", "ma": "Listé sur se.com Afrique", "u": "https://www.se.com/africa/fr/work/products/master-ranges/9-series"},
"Schneider Acti9 iID":{"id": "SCH-04", "st": "p", "av": "Largeur en modules ; présence des types A et F au Maroc", "vis": "Indicateur mécanique rouge en façade signalant un défaut terre ; bouton test", "ma": "Listé sur se.com Afrique", "u": "https://www.se.com/fr/fr/product/A9R11263/acti9-iid-interrupteur-diff%C3%A9rentiel-2p-63a-30ma-type-ac/"},
"Schneider DT40":{"id": "SCH-05", "st": "v", "av": "Toutes les caractéristiques", "ma": "Listé sur se.com Afrique", "u": "https://www.se.com/africa/fr/work/products/master-ranges/9-series"},
"Schneider Acti9 iCT":{"id": "SCH-06", "st": "c", "av": "Largeur 2P 40/63 A incohérente dans le catalogue (2 ou 4 pas de 9 mm)", "vis": "Version manuelle : sélecteur 4 positions auto / I / O / P en façade", "ma": "Listé sur se.com Afrique", "u": "https://ckm-content.se.com/ckmContent/sfc/servlet.shepherd/document/download/0691H00000DxLzhQAF"},
"Schneider TeSys GV2ME|Schneider TeSys GV2P":{"id": "SCH-07", "st": "c", "av": "Classe de déclenchement ; vérifier Icu sur le catalogue original", "vis": "GV2ME : boutons poussoirs vert (I) et rouge (O) ; GV2P : bouton rotatif ; molette de réglage graduée en A [couleurs : observation générale]", "ma": "non vérifié pour le Maroc", "u": "https://download.se.com/files?p_Doc_Ref=Motor_Circuit_Breakers&p_File_Ext=.PDF"},
"Schneider TeSys GV3ME":{"id": "SCH-08", "st": "p", "av": "Largeur et seuils magnétiques", "ma": "non vérifié", "u": "https://download.se.com/files?p_Doc_Ref=Motor_Circuit_Breakers&p_File_Ext=.PDF"},
"Schneider ComPacT NSX100|Schneider ComPacT NSX160|Schneider ComPacT NSX250|Schneider ComPacT NSX400|Schneider ComPacT NSX630":{"id": "SCH-09", "st": "p", "av": "Icu des versions B, H, S, L ; dimensions NSX160-630", "vis": "Lettre de performance (B/F/N/H/S/L) et calibre sur la plaque frontale ; déclencheur clipsé à droite [observation générale]", "ma": "non vérifié", "u": "https://download.se.com/files?p_Doc_Ref=LV429632_DATASHEET&p_File_Name=LV429632_DATASHEET_VN_en-GB.pdf&p_enDocType=Product+Data+Sheet"},
"Legrand DX³ 6000":{"id": "LEG-10", "doc": "fiche F01591FR/04, p. 1-2", "st": "c", "vis": "Façade grise ; « DX³ 6000 » et pouvoir de coupure imprimés [à confirmer sur photo]", "ma": "Gamme DX³ présente sur legrand.ma", "u": "https://assets.legrand.com/pim/NP-FT-GT/F01591FR-04.pdf"},
"Legrand DX³ 10000 80-125 A":{"st": "v", "av": "Fiche technique PDF non trouvée, valeurs lues dans le catalogue", "u": "https://assets.legrand.com/pim/DOCUMENT/CB2022_2023FR_lr-p188.pdf", "doc": "catalogue général Legrand 2022-2023, p. 184 (courbe C) et p. 186 (courbe D)"},
"Legrand DX³ 10000":{"id": "LEG-11", "doc": "fiche F01302FR/02, p. 1-2", "st": "c", "vis": "« DX³ 10000 » imprimé en façade [à confirmer sur photo]", "ma": "Confirmée (legrand.ma, réf. 409058)", "u": "https://www.legrand.ma/fr/catalogue/dx3-disj-dx3-10000a16ka-4p-b01-400v-courbe-b-1a-4-modules-409058"},
"Legrand DX³ 25 kA":{"id": "LEG-12", "st": "p", "av": "Fiche technique complète", "ma": "Confirmée (legrand.ma, réf. 409768)", "u": "https://www.legrand.ma/fr/catalogue/disjoncteur-dx3-25ka-arrivee-haute-depart-bas-vis-2p-230v-400v-16a-courbe-2-modules-409768"},
"Legrand DX³ 36 kA":{"id": "LEG-13", "st": "c", "vis": "Plus large qu'un modulaire standard (1,5 module par pôle)", "ma": "non vérifié", "u": "https://assets.legrand.com/pim/NP-FT-GT/F01218FR-02.pdf"},
"Legrand RX³ 4500":{"id": "LEG-14", "st": "c", "av": "Disponibilité de chaque calibre au Maroc", "vis": "Gris RAL 7035", "ma": "Confirmée (legrand.ma)", "u": "https://www.legrand.ma/fr/catalogue/mcb-rx3-2p-c16-4500a-419697"},
"Legrand TX³ 4500|Legrand TX³ 6000":{"id": "LEG-15", "st": "v", "av": "Gamme toujours commercialisée au Maroc ?", "ma": "non confirmée (catalogue export 2013)", "u": "https://www.legrand.com/sites/default/files/Documents_PDF_Legrand/Nos_solutions/EXB13001_TX3_FR.pdf"},
"Legrand RX³-ID":{"id": "LEG-16", "st": "c", "av": "Existence de versions 4P et type A au Maroc", "vis": "Gris RAL 7035 ; bouton test", "ma": "Confirmée (legrand.ma)", "u": "https://www.legrand.ma/fr/catalogue/rccb-rx3-2p-25a-30ma-ac-402024"},
"Legrand DX³-ID":{"id": "LEG-17", "st": "c", "vis": "Bouton test ; type imprimé en façade [à confirmer sur photo]", "ma": "Confirmée (legrand.ma)", "u": "https://www.legrand.ma/fr/catalogue/interrupteur-differentiel-dx3-id-arrivee-haute-depart-bas-vis-4p-400v-80a-typeac-30ma-4-modules-411663"},
"Legrand DX³ 4500 différentiel":{"id": "LEG-18", "st": "p", "av": "Liste des calibres et types AC/A", "ma": "Confirmée (legrand.ma)", "u": "https://www.legrand.ma/fr/catalogue/disjoncteur-differentiel-dx34500-arrivee-haute-depart-bas-vis-230v-32a-typef-30ma-courbe-2-modules-410756"},
"Legrand CX³":{"id": "LEG-19", "st": "c", "vis": "Versions avec ou sans manette en façade", "ma": "non vérifié", "u": "https://assets.legrand.com/general/legrand-fr/pc/cm220600_0559.pdf"},
"Legrand MPX³ 32S":{"id": "LEG-20", "st": "p", "av": "Plages au-delà de 17 A ; versions 32H et 63H ; largeur", "vis": "Commande à bascule", "ma": "non vérifié", "u": "https://www.legrand.fr/pro/catalogue/31130-mpx3-32s/disjoncteur-moteur-magnetothermique-mpx332s-reglage-thermique-11a-a-17a-pouvoir-de-coupure-20ka-en-415v"},
"Legrand DPX³ 160":{"id": "LEG-21", "st": "c", "av": "Couleur exacte par niveau d'Icu", "vis": "Identification colorée de l'Icu sur l'étiquette frontale", "ma": "Confirmée (legrand.ma)", "u": "https://www.legrand.ma/fr/catalogue/dpx3-160-disjoncteur-magnetothermique-4p-63a-pouvoir-coupure-16ka-400v-reglage-thermique-504a-to-63a-420013"},
"Legrand DPX³ 250":{"id": "LEG-22", "st": "p", "av": "Calibres, autres Icu, dimensions ; DPX³ 630/1600 non relevés", "ma": "Confirmée (legrand.ma)", "u": "https://www.legrand.ma/fr/catalogue/produits/dpx3-250-disjoncteur-magnetothermique-3p-100a-pouvoir-coupure-50ka-400v-reglage-thermique-80a-to-100a-420265"},
"Legrand Répartiteur modulaire":{"id": "LEG-23", "st": "c", "vis": "Barreaux étagés sous capot ; neutre généralement repéré en bleu [observation générale]", "ma": "Confirmée (legrand.ma)", "u": "https://www.legrand.ma/fr/catalogue/repartiteur-modulaire-barreaux-etages-tetrapolaire-160a-14-departs-10-modules-400411"},
"Legrand Bornier de terre IP2X":{"id": "LEG-24", "st": "c", "vis": "Couleur verte", "ma": "Confirmée (legrand.ma)", "u": "https://www.legrand.ma/fr/catalogue/bornier-repartition-isole-ip2x-terre-1-connexion-6mm2-25mm2-vert-longueur-113mm-004834"},
"ABB SH200":{"id": "ABB-25", "st": "c", "vis": "", "ma": "non vérifié", "u": "https://new.abb.com/products/2CDS211001R0064/miniature-circuit-breaker-sh200-1p-c-6-ampere", "doc": "catalogue ABB SH200, février 2016, p. 5 et 10-13"},
"ABB SH200L":{"st": "c", "ma": "non vérifié", "doc": "catalogue ABB SH200, février 2016, p. 5 à 9"},
"ABB S200":{"id": "ABB-26", "st": "c", "vis": "Désignation « S201 C16 » imprimée en façade [observation générale]", "ma": "non vérifié", "u": "https://library.e.abb.com/public/bf6d8d1dbac04671bd996ec6f710036d/A_ELSB_Cat_2020_II_01_MCBs_preview_26-10-2020.pdf"},
"ABB S200M":{"id": "ABB-27", "st": "c", "vis": "Lettre « M » après le nombre de pôles [observation générale]", "ma": "non vérifié", "u": "https://library.e.abb.com/public/bf6d8d1dbac04671bd996ec6f710036d/A_ELSB_Cat_2020_II_01_MCBs_preview_26-10-2020.pdf"},
"ABB F200":{"id": "ABB-28", "st": "c", "vis": "Désignation « F202 AC-25/0,03 » imprimée [observation générale]", "ma": "non vérifié", "u": "https://library.e.abb.com/public/f7868c9bd9714e17a1862698419084e1/A_ELSB_Cat_2021_02_Residual%20current%20devices.pdf"},
"ABB DS201|ABB DS201 L":{"id": "ABB-29", "st": "c", "av": "Exemples de références", "ma": "non vérifié", "u": "https://library.e.abb.com/public/f7868c9bd9714e17a1862698419084e1/A_ELSB_Cat_2021_02_Residual%20current%20devices.pdf"},
"ABB ESB":{"id": "ABB-30", "st": "c", "ma": "non vérifié", "u": "https://library.e.abb.com/public/3009f3d4b7c749838e730df4e3a98e50/2CDC103051C0201_en_L_Installation%20contactors%20catalog.pdf"},
"ABB MS116":{"id": "ABB-31", "st": "p", "av": "Plages détaillées, Icu par plage, références", "vis": "Poignée rotative ON/OFF", "ma": "non vérifié", "u": "https://library.e.abb.com/public/8c72ab678c04428e84b39527cb5db90d/2CDC131060M0202_revC_Manual%20motor%20starter%20Guide_03%202021.pdf"},
"ABB MS132":{"id": "ABB-32", "st": "p", "av": "Plages détaillées, références", "vis": "Poignée rotative ON/OFF/TRIP", "ma": "non vérifié", "u": "https://library.e.abb.com/public/8c72ab678c04428e84b39527cb5db90d/2CDC131060M0202_revC_Manual%20motor%20starter%20Guide_03%202021.pdf"},
"ABB Tmax XT1":{"id": "ABB-33", "st": "c", "av": "Catalogue en vigueur", "vis": "Lettre de performance après la taille (ex. XT1 B, XT2 S) sur la plaque [observation générale]", "ma": "non vérifié", "u": "https://library.e.abb.com/public/d78970914253462592264ea04b77acbc/Catalogo%20Tmax%20XT_2015.pdf"},
"ABB Tmax XT2":{"id": "ABB-34", "st": "c", "av": "Catalogue en vigueur", "vis": "Lettre de performance après la taille (ex. XT1 B, XT2 S) sur la plaque [observation générale]", "ma": "non vérifié", "u": "https://library.e.abb.com/public/d78970914253462592264ea04b77acbc/Catalogo%20Tmax%20XT_2015.pdf"},
"ABB Tmax XT3":{"id": "ABB-35", "st": "c", "av": "Catalogue en vigueur", "vis": "Lettre de performance après la taille (ex. XT1 B, XT2 S) sur la plaque [observation générale]", "ma": "non vérifié", "u": "https://library.e.abb.com/public/d78970914253462592264ea04b77acbc/Catalogo%20Tmax%20XT_2015.pdf"},
"ABB Tmax XT4":{"id": "ABB-36", "st": "c", "av": "Catalogue en vigueur", "vis": "Lettre de performance après la taille (ex. XT1 B, XT2 S) sur la plaque [observation générale]", "ma": "non vérifié", "u": "https://library.e.abb.com/public/d78970914253462592264ea04b77acbc/Catalogo%20Tmax%20XT_2015.pdf"},
};
for(const k in ST)for(const c of k.split('|')){const g=G.find(g=>g.m+' '+g.s===c);if(g)g.st=ST[k]}
const STAT={c:'confirmé',p:'partiellement confirmé',v:'à vérifier'};
const statut=g=>g?.st?STAT[g.st.st]:'hors du catalogue du projet, à vérifier';
// Références dont la composition est confirmée par des fiches produit. Une référence hors de ces règles n'est jamais devinée.
const LG=[1,2,3,4,6,,10,,16,20,25,32,40,50,63],LP={407662:'1P',407792:'2P',407851:'3P',407920:'4P'};
// GV2ME et GV2P : même code, même plage (Schneider, tableau de choix GV2)
const GV={'01':'0,1-0,16','02':'0,16-0,25','03':'0,25-0,4','04':'0,4-0,63','05':'0,63-1','06':'1-1,6','07':'1,6-2,5','08':'2,5-4',10:'4-6,3',14:'6-10',16:'9-14',20:'13-18',21:'17-23',22:'20-25',32:'24-32'};
// iID : deux premiers chiffres -> type et sensibilité (catalogue Acti9, offres A à D)
const ID={};for(const[c,t,m]of[['10','AC',10],['11 41 71 81 50 60 70','AC',30],['12','AC',100],['14 44 74 84 75','AC',300],['16','AC',500],['15','AC S',300],['17','AC S',500],['20','A',10],['01 21 51','A',30],['22','A',100],['04 24 54','A',300],['26','A',500],['05 25','A S',300],['30','A-SI',10],['31 61 91','A-SI',30],['34','A-SI',300],['35','A-SI S',300],['37','A-SI S',500]])for(const q of c.split(' '))ID[q]=[t,String(m)];
const DPX=[16,25,40,63,80,100,125,160],EZ={53:'3',32:'4,5',34:'4,5',56:'6',66:'6'};
const L_=(s,k,pol,cal,o={})=>({s:'Legrand '+s,k,pol,cal:String(cal),...o}),X={
419697:L_('RX³ 4500','disj','2P',16,{cou:'C',pdc:'4,5'}),419661:L_('RX³ 4500','disj','1P',6,{cou:'C',pdc:'4,5'}),403261:L_('TX³ 4500','disj','1P',16,{cou:'C'}),403576:L_('TX³ 6000','disj','1P',16,{cou:'C'}),
402024:L_('RX³-ID','idiff','2P',25,{sen:'30',typ:'AC'}),402025:L_('RX³-ID','idiff','2P',40,{sen:'30',typ:'AC'}),402029:L_('RX³-ID','idiff','2P',40,{sen:'100',typ:'AC'}),
411650:L_('DX³-ID','idiff','2P',63,{sen:'30',typ:'AC'}),411663:L_('DX³-ID','idiff','4P',80,{sen:'30',typ:'AC'}),411842:L_('DX³-ID','idiff','2P',40,{sen:'30',typ:'B'}),
410754:L_('DX³ 4500 différentiel','disjd','1P+N',20,{sen:'30',typ:'F',cou:'C'}),410756:L_('DX³ 4500 différentiel','disjd','1P+N',32,{sen:'30',typ:'F',cou:'C'}),410859:L_('DX³ 6000','disjd','1P+N',40,{sen:'30',typ:'F'}),
409058:L_('DX³ 10000','disj','4P',1,{cou:'B'}),409768:L_('DX³ 25 kA','disj','2P',16,{cou:'C',pdc:'25'}),420265:L_('DPX³ 250','mccb','3P',100,{pdc:'50'}),
412515:L_('CX³','cont','2P',40),412547:L_('CX³','cont','2P',63),412521:L_('CX³','cont','2P',16),
417307:{s:'Legrand MPX³ 32S',k:'dmot',pol:'3P',reg:'2,5-4',pdc:'100'},417310:{s:'Legrand MPX³ 32S',k:'dmot',pol:'3P',reg:'6-10',pdc:'50'},417312:{s:'Legrand MPX³ 32S',k:'dmot',pol:'3P',reg:'11-17',pdc:'20'},
400406:L_('Répartiteur modulaire','rph','4P',100),400408:L_('Répartiteur modulaire','rph','4P',125),400411:L_('Répartiteur modulaire','rph','4P',160),'004879':L_('Répartiteur modulaire','rph','4P',160),'004877':L_('Répartiteur modulaire','rph','4P',250),
A9C20732:{s:'Schneider Acti9 iCT',k:'cont',cal:'25'},A9C20863:{s:'Schneider Acti9 iCT',k:'cont',pol:'3P',cal:'63'},A9C20884:{s:'Schneider Acti9 iCT',k:'cont',pol:'4P',cal:'100'},LV429632:{s:'Schneider ComPacT NSX100F',k:'mccb',pol:'3P',cal:'63',pdc:'36'},EZ9P32610:{s:'Schneider Easy9',k:'disj',pol:'1P+N',cou:'C',cal:'10'}};
// DX³ 10000 de 80 à 125 A : première référence de chaque série de trois calibres (catalogue général Legrand 2022-2023, p. 184 et 186)
for(const[b,p,c]of[[409228,'2P','C'],[409280,'3P','C'],[409362,'4P','C'],[409458,'2P','D'],[409506,'3P','D'],[409540,'4P','D']])[80,100,125].forEach((v,i)=>X[b+i]=L_('DX³ 10000 80-125 A','disj',p,v,{cou:c}));
const IN=new Set(['0,5',...M.map(String)]);
function lit(ref){const r=String(ref||'').toUpperCase().replace(/³/g,'3').replace(/\/0\./g,'/0,').replace(/([BCDKZ]\s*\d)\.(\d)(?!\d)/g,'$1,$2').replace(/[\s.]/g,'');let m;
 if(m=r.match(/(A9C\d{5}|LV\d{6}|EZ9P\d{5})(?!\d)/))if(X[m[1]])return{...X[m[1]]};
 if(m=r.match(/A9F(73|74|75|76|87|06|93)([1-4])(\d\d)(?!\d)/)){const[c,s]={73:['B','iC60N'],74:['C','iC60N'],75:['D','iC60N'],76:['B','iC60N'],87:['C','iC60H'],'06':['B','iC60H'],93:['B','iC60L']}[m[1]];if(IN.has(String(+m[3])))return{s:'Schneider Acti9 '+s,k:'disj',cou:c,pol:m[2]+'P',cal:String(+m[3])}}
 if(m=r.match(/A9R(\d\d)([24])(\d\d)(?!\d)/)){const c=m[3]==='91'?100:+m[3];if(ID[m[1]]&&[16,25,40,63,80,100].includes(c))return{s:'Schneider Acti9 iID',k:'idiff',pol:m[2]+'P',cal:String(c),sen:ID[m[1]][1],typ:ID[m[1]][0]}}
 if(m=r.match(/EZ9F(53|32|34|56|66)([1-4])(\d\d)(?!\d)/))if(IN.has(String(+m[3])))return{s:'Schneider Easy9',k:'disj',cou:'C',pol:m[2]+'P',cal:String(+m[3]),icn:EZ[m[1]]};
 if(m=r.match(/GV2(ME|P)(\d\d)(?!\d)/)){const g=GV[m[2]],h=num(String(g||'').split('-')[1]);if(g)return{s:'Schneider TeSys GV2'+m[1],k:'dmot',pol:'3P',reg:g,pdc:h<=14?'100':m[1]==='P'?(h<=25?'50':'35'):h<=25?'15':'10'}}
 if(m=r.match(/(?<![A-Z0-9])C(10|16|25)([FN])([34])TM(\d{3})(?!\d)/))return{s:`Schneider ComPacT NSX${{10:100,16:160,25:250}[m[1]]}${m[2]}`,k:'mccb',pol:m[3]+'P',cal:String(+m[4]),pdc:{F:'36',N:'50'}[m[2]]};
 const mq=MQ.filter(q=>r.toLowerCase().includes(q)),six=mq.length&&!mq.includes('legrand')?[]:[...String(ref||'').replace(/³|(?<=[A-Za-z])3(?=[\s-])/g,' ').matchAll(/(?<!\d)(\d{6}|\d{3}[ .]\d{3}|\d[ .]\d{3}[ .]\d{2})(?!\d)/g)].map(q=>q[1].replace(/\D/g,''));
 for(const r of six){
 if(m=r.match(/(?<!\d)4200(\d\d)(?!\d)|(?<!\d)4201(2\d|3[0-7])(?!\d)/)){const n=m[1]!=null?+m[1]:100+ +m[2],b=[0,40,80,120].find(b=>n>=b&&n<b+20),q=n-b,c=DPX[q%10];if(b!=null&&c)return L_('DPX³ 160','mccb',q<10?'3P':'4P',c,{pdc:{0:'16',40:'25',80:'36',120:'50'}[b]})}
 if(X[r])return{...X[r]};
 if(m=r.match(/(?<!\d)(407[6-9]\d\d)(?!\d)/))for(const b in LP){const c=LG[m[1]-b];if(c)return{s:'Legrand DX³ 6000',k:'disj',cou:'C',pol:LP[b],cal:String(c)}}}
 const a=r.replace(/^.*ABB/,'');
 if(m=a.match(/(?<![A-Z0-9])(S|SH)20([1-4])(M|L|P)?-?([BCDKZ])(\d+(?:,\d)?)(?!\d)(NA)?/))return m[1]==='SH'&&!m[3]&&!'BC'.includes(m[4])?null:{s:`ABB ${m[1]}200${m[3]||''}`,k:'disj',cou:m[4],pol:m[2]+'P'+(m[6]?'+N':''),cal:m[5]};
 if(m=a.match(/(?<![A-Z0-9])F20([24])(AC|A|F|B)(S)?-(16|25|40|63|80|100|125)\/0,(01|03|1|3|5)(?!\d)/))return{s:'ABB F200',k:'idiff',pol:m[1]+'P',cal:m[4],sen:{'01':'10','03':'30',1:'100',3:'300',5:'500'}[m[5]],typ:m[2]+(m[3]?' S':'')};
 if(m=r.match(/(?<!\d)3701\/(\d\d?)(?!\d)/))return{s:'Ingelec 3701',k:'disj',pol:'1P',cal:m[1]};
 return null}
const num=v=>parseFloat(String(v??'').replace(',','.'))||0,MQ=['schneider','legrand','abb','siemens','chint','ingelec','hager'];
const plat=s=>String(s||'').toLowerCase().replace(/³/g,'3').replace(/[\s-]/g,'');
for(const g of G)g.c=plat(g.s).replace(/^(acti9|compact|tesys)/,'');
// Le calibre choisit la bonne partie d'une gamme en deux largeurs
const serie=(ref,cal)=>{const g=serie_(ref),c=num(cal),h=g?.suite&&G.find(q=>q.m===g.m&&q.s===g.suite);return h&&h.cal.includes(c)?h:g};
const serie_=ref=>{const b=String(ref||'').toLowerCase(),r=plat(ref);if(!r)return null;const q=MQ.filter(m=>r.includes(m)),d=lit(ref),t=d?plat(d.s):'';
 const ok=(g,r)=>g.re?g.re.test(r):g.s==='AF'?/\baf(\d\d|$)/.test(b):r.includes(g.c);
 return G.filter(g=>(!q.length||q.includes(g.m.toLowerCase()))&&(ok(g,r)||t.startsWith(plat(g.m+g.s)))).sort((a,b)=>(plat(b.m+b.s)===t)-(plat(a.m+a.s)===t)||b.c.length-a.c.length)[0]};
return{G,lit,serie,statut}})();
