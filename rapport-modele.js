// Mise en page des rapports de controle-atex.html selon les modèles de rapport fournis : sommaire, chapitres numérotés en chiffres romains,
// liste récapitulative des observations (HT et BT séparées), caractéristiques des installations, mesurages, annexes.
// Le même plan de blocs sert à l'écran (Modele) et au PDF (pdf) : les deux sortent donc dans le même ordre.
// Aucune donnée n'est inventée : une information absente s'affiche « Non renseigné ». Modèles d'origine : structure seulement, en nos mots.
window.RAPPORT_MODELE=(()=>{
const R=()=>window.CONTROLE.react,h=(...a)=>R().createElement(...a);
const MARQUE='\u0001'; // marque un titre dont la numérotation est déjà dans le texte
const NR='Non renseigné';
const TE={batiments:['Bâtiment','Affectation'],locaux:['Local ou famille de locaux','Risque ou influence externe','IP minimal','IK minimal'],secu:['Installation','Description','Effectif maximal'],appareils:['Fonction','Marque et modèle','N° de série','Échéance d’étalonnage','Certificat']};
const etab=(n,k)=>n.plus.etab?.[k]||[];
const trouve=(n,re)=>{const c=n.plus.cadre.find(c=>re.test(c.titre));if(c)(n.__vus||(n.__vus=new Set())).add(c);return c};
const crit=(n,c)=>n.plus.modele.id==='foudre'?({Critique:'C1 Critique',Majeure:'C2 Majeure',Mineure:'C3 Mineure'}[c]||c):c;
const ligneReserve=(n,r)=>[r.numero,r.reference||NR,[r.lieu&&`Lieu : ${r.lieu}`,r.constat,r.action&&`${n.libelleAction} : ${r.action}`].filter(Boolean).join('\n'),crit(n,r.criticite),r.statut];
const TETE_OBS=['N°','Référence réglementaire','Constat et préconisation','Criticité','Statut'],COLS_OBS={0:{cellWidth:10},1:{cellWidth:34},3:{cellWidth:19},4:{cellWidth:17}};
const tab=(tete,corps,o={})=>({t:'table',tete,corps,...o});
const T=(t,x)=>({t,x});

// ---- Morceaux réutilisés par les plans ----
const identite=n=>{const M=trouve(n,/^Renseignements généraux \(arrêté/);
 const L=[...n.identite,...(n.plus.identitePlus||[]),...(M?M.corps:[])];
 const vu=new Set();return L.filter(([k])=>!vu.has(k)&&vu.add(k))};
const documents=n=>{const b=[],D=trouve(n,/^Documents examinés/),V=trouve(n,/^Documents à fournir/);
 b.push(T('h3',D?D.titre:'Liste des documents nécessaires à la vérification'));
 if(D)b.push(tab(D.tete,D.corps));else b.push(T('p','Aucun document renseigné dans l’application.'));
 if(V)b.push(T('h3',V.titre),tab(V.tete,V.corps));return b};
const limites=n=>[T('h3','Limites d’intervention'),T('ul',n.limites.length?n.limites:['Aucune limite indiquée'])];
const normes=n=>[T('h3','Normes et textes applicables'),n.normes.length?tab(['Référence','Objet'],n.normes.map(e=>[e.reference,e.titre]),{cols:{0:{cellWidth:55,fontStyle:'bold'}}}):T('p','Aucune norme sélectionnée')];
const observations=(n,separe)=>{const b=[];const d=n.plus.domaines||{},R=n.reserves;
 b.push(T('p',`Avis : ${n.avis??'contrôle inachevé'}. ${n.phraseBilan}`));
 if(n.conclusion)b.push(T('p',n.conclusion));
 const bloc=(titre,L)=>{b.push(T('h2',titre));b.push(L.length?tab(TETE_OBS,L.map(r=>ligneReserve(n,r)),{cols:COLS_OBS}):T('p','Aucune observation relevée sur ce domaine.'))};
 if(separe){bloc('Observations relatives aux installations du domaine HT',R.filter(r=>d[r.numero]==='HT'));bloc('Observations relatives aux installations du domaine BT',R.filter(r=>d[r.numero]!=='HT'))}
 else b.push(R.length?tab(TETE_OBS,R.map(r=>ligneReserve(n,r)),{cols:COLS_OBS}):T('p','Aucune non-conformité relevée sur les points contrôlés.'));
 if(R.some(r=>r.photo))b.push(T('photos'));
 for(const s of n.plus.suivi)b.push(T('h3',s.titre),tab(s.tete,s.corps));
 return b};
const installation=(n,C)=>{const b=[],I=n.installation;
 // Fiche source BT : un tableau clé/valeur par source
 etab(n,'sources').forEach((src,k)=>{b.push(T('h3','Source BT '+(k+1)+' : '+(src[0]!==NR?src[0]:'sans nom')));b.push(tab([],n.plus.etabTetes.sources.map((l,i)=>[l,src[i]]),{cols:{0:{cellWidth:70,fontStyle:'bold'}}}))});
 if(!I){b.push(T('p','Description technique non renseignée dans l’application : alimentation, régime de neutre, protection générale, tableaux et départs à décrire.'));return b}
 b.push(tab([],I.generalites,{cols:{0:{cellWidth:60,fontStyle:'bold'}}}));
 if(I.transformateurs.length)b.push(T('h3','Transformateurs'),tab(C.r9,I.transformateurs,{cols:{0:{cellWidth:18}}}));
 for(const t of I.tableaux){b.push(T('h3',t.nom));if(t.details)b.push(T('note',t.details));
  b.push(t.departs.length?tab(C.i9,t.departs.map(d=>[...d.cellules,[d.adequation||'Non évalué',d.precision].filter(Boolean).join('\n')]),{cols:{1:{cellWidth:28},2:{cellWidth:13},3:{cellWidth:16},4:{cellWidth:17},5:{cellWidth:15},6:{cellWidth:14}}}):T('p','Aucun départ décrit'))}
 if(I.tableaux.length)b.push(T('note','Adéquation : règle simplifiée, calibre de la protection comparé à la section pour un câble en cuivre isolé au PVC. Elle ne remplace pas la note de calcul : le mode de pose, l’isolant, l’aluminium, le groupement, la température, les conducteurs en parallèle et l’usage de fusibles modifient le résultat.'));
 return b};
const securite=n=>{const I=n.installation,b=[],E=etab(n,'secu');
 b.push(E.length?tab(TE.secu,E):T('p','Éclairage de sécurité et autres installations de sécurité : non renseignés dans l’application, à décrire par l’inspecteur.'));
 if(I)b.push(T('h3','EPI et matériels de sécurité'),tab([],I.epi,{cols:{1:{cellWidth:40}}}));return b};
const classement=n=>{const b=[T('p',`Contexte et état de l’installation : ${n.contextes.join(', ')||NR}.`),...(etab(n,'locaux').length?[tab(TE.locaux,etab(n,'locaux'))]:[T('p','Classement des locaux : non renseigné dans l’application.')])];
 if(n.atex){b.push(T('h3','Emplacements à risque d’explosion'),tab([],n.atex.lignes,{cols:{0:{cellWidth:55,fontStyle:'bold'}}}),n.atex.zones.length?tab(['Zone','Risque','Présence de l’atmosphère','Catégorie admise','EPL admis'],n.atex.zones.map(e=>[e.zone,e.risque,e.presence,e.categorie,e.epl])):T('p','Aucune zone sélectionnée.'))}
 return b};
const foudreVolet=(n,C)=>{const F=n.foudre,b=[];if(!F)return b;
 b.push(tab([],F.generalites,{cols:{0:{cellWidth:60,fontStyle:'bold'}}}),T('h3','Documents examinés'),tab(C.e9,F.documents,{cols:{0:{cellWidth:80},1:{cellWidth:35}}}),T('h3','Synthèse par structure'));
 b.push(F.structures.length?tab(C.E7,F.structures.flatMap(e=>[e.cellules,...(e.details.length?[[{content:e.details.join('\n'),colSpan:7}]]:[])]),{cols:{1:{cellWidth:18},2:{cellWidth:32},3:{cellWidth:32},4:{cellWidth:20},5:{cellWidth:23},6:{cellWidth:18}},spanRows:true}):T('p','Aucune structure décrite'));
 if(F.note)b.push(T('note',F.note));return b};
const instruments=(n,C)=>{const F=n.foudre,A=etab(n,'appareils'),b=[];
 if(A.length)b.push(tab(TE.appareils,A));
 if(F?.instruments?.length)b.push(T('h3','Instruments de l’inspection foudre'),tab(C.t9,F.instruments));
 return b.length?b:[T('p','Marque, type, numéro de série et échéance d’étalonnage des appareils de mesure : non renseignés dans l’application, à indiquer par l’inspecteur.')]};
const mesurages=(n,C)=>{const b=[];
 b.push(T('h3','Points contrôlés'),tab(['Point de contrôle','Référence','Valeur relevée','Seuil','Résultat','Réserve'],n.sections.flatMap(s=>[[{sect:s.nom}],...s.lignes.flatMap(l=>[[l.libelle,l.reference,l.mesures[0]?.valeur??'',l.mesures[0]?.seuil??'',l.resultat,l.reserves.map(e=>`n° ${e}`).join(', ')],...l.mesures.slice(1).map(m=>[[m.libelle,m.repere].filter(Boolean).join(', '),'',m.valeur,m.seuil,'',''])])]),{cols:{1:{cellWidth:33},2:{cellWidth:24},3:{cellWidth:25},4:{cellWidth:23},5:{cellWidth:16}},sections:6}));
 if(n.foudre?.suspendus.length)b.push(T('h3','Avis suspendus'),tab(C.n9,n.foudre.suspendus,{cols:{0:{cellWidth:16},2:{cellWidth:62}}}));
 if(n.mesures.length)b.push(T('h3','Relevés de mesures'),tab(['Point de contrôle','Valeur relevée','Seuil réglementaire ou critère','Statut'],n.mesures.map(e=>[`${[e.libelle,e.repere].filter(Boolean).join(', ')}\n${e.point}`,e.valeur,[e.seuil,e.origine,e.condition].filter(Boolean).join('\n'),e.statut]),{cols:{0:{cellWidth:58},1:{cellWidth:28},3:{cellWidth:25}}}),T('note','* Valeur hors tolérance. « Limite normative » : fixée par la norme citée. « Valeur recommandée » : guide de maintenance normatif. « Critère d’usage » : pratique professionnelle, sans valeur réglementaire. « Valeur spécifiée » : fixée par le projet, l’étude ou le fabricant.'));
 else b.push(T('p','Aucune mesure relevée dans l’application.'));
 return b};
const methode=n=>{const M=trouve(n,/^Méthode et références/),b=[T('p','Les seuils et critères d’appréciation sont indiqués avec chaque mesure : leur origine est précisée (limite normative, valeur recommandée, critère d’usage ou valeur spécifiée). Une valeur inconnue reste « ? » et n’est jamais comptée conforme.')];
 if(M)b.push(tab(M.tete,M.corps));return b};

// ---- Plans ----
const ert=(n,C)=>{const ma=n.plus.modele.ma,perio=n.plus.modele.perio,B=[];
 const ch=(t,b)=>{B.push(T('h1',t),...b)};
 ch('I. Renseignements généraux de l’établissement',[T('h2','1. Renseignements généraux concernant la vérification'),tab(['Information','Valeur'],identite(n),{cols:{0:{cellWidth:60,fontStyle:'bold'}}}),T('h2','2. Renseignements complémentaires relatifs à la vérification'),...documents(n),...limites(n),...normes(n),...(perio?[T('h3','Changements importants depuis la précédente vérification'),T('p',`Contexte et modifications signalés : ${n.contextes.join(', ')||NR}.`)]:[]),...(ma?(()=>{const X=trouve(n,/^Cadre réglementaire marocain/);return X?[T('h3',X.titre),tab(X.tete,X.corps)]:[]})():[])]);
 ch('II. Liste récapitulative des observations',observations(n,true));
 ch('III. Caractéristiques principales des installations',[T('h2','1. Structure de l’établissement'),...(()=>{const P=trouve(n,/^Profil de l/);return[...(P?[T('h3',P.titre),tab(P.tete,P.corps)]:[]),...(etab(n,'batiments').length?[tab(TE.batiments,etab(n,'batiments'))]:[T('p','Nombre de bâtiments et affectation : non renseignés dans l’application.')])]})(),T('h2','2. Structure des installations'),...installation(n,C),T('h2','3. Installations électriques de sécurité'),...securite(n),T('h2','4. Classement des locaux à risques'),...classement(n)]);
 if(ma)ch('IV. Examen des textes et des normes marocaines',[T('p','Chaque texte examiné doit recevoir un résultat : conforme, sans objet ou non conforme. Les textes ci-dessous viennent des normes sélectionnées pour la mission ; le résultat n’est jamais présumé.'),tab(['Texte','Objet','Résultat'],n.normes.length?n.normes.map(e=>[e.reference,e.titre,NR]):[['Aucun texte sélectionné','','']])]);
 ch(`${ma?'V':'IV'}. Mesurages, essais et résultats`,[T('h2','1. Méthodologie des mesurages et critères d’appréciation des résultats'),...methode(n),T('h2','2. Liste des appareils de mesures et d’essais utilisés'),...instruments(n,C),T('h2','3. Résultats'),...mesurages(n,C)]);
 if(n.foudre)ch(`${ma?'VI':'V'}. Protection contre la foudre`,foudreVolet(n,C));
 return B};
const foudre=(n,C)=>{const B=[],F=n.foudre;
 const ch=(t,b)=>{B.push(T('h1',t),...b)};
 ch('1. Synthèse de l’inspection et des observations',[T('h2','1.1 Avis général sur l’état de conservation et de conformité'),T('p',`Avis : ${n.avis??'contrôle inachevé'}. ${n.phraseBilan}`),...(n.conclusion?[T('p',n.conclusion)]:[]),T('h2','1.2 Tableau récapitulatif des non-conformités et observations'),T('note','Échelle de criticité : C1 critique (action immédiate), C2 majeure (action programmée à court terme), C3 mineure ou amélioration (à reprendre en maintenance préventive).'),...observations(n,false).slice(n.conclusion?2:1)]);
 ch('2. Cadre de la mission',[T('h2','2.1 Objet'),T('p',n.objet),T('h2','2.3 Référentiels normatifs et techniques applicables'),T('p',n.referentiel),...normes(n).slice(1),T('h2','2.4 Limites d’intervention'),T('ul',n.limites.length?n.limites:['Aucune limite indiquée']),T('h2','2.5 Documents examinés'),F?tab(C.e9,F.documents,{cols:{0:{cellWidth:80},1:{cellWidth:35}}}):T('p','Aucun document renseigné.'),T('h2','2.6 Représentants du site et personnes rencontrées'),tab(['Rôle','Nom'],[['Accompagnement',(n.identite.find(([k])=>k==='Accompagnement')||[])[1]||NR],['Intervenant',(n.identite.find(([k])=>k==='Intervenant')||[])[1]||NR]]),T('h2','2.7 Instrumentation de mesure et d’essai'),...instruments(n,C),T('h2','2.8 Définitions et codification'),T('p','C : conforme. NC : non conforme, avec observation numérotée. AS : avis suspendu, appréciation différée faute de données d’entrée (par exemple sans étude technique foudre pour le dimensionnement).')]);
 ch('3. Caractéristiques du site et périmètre d’inspection',[T('h2','3.1 Identification et conditions'),tab(['Information','Valeur'],identite(n),{cols:{0:{cellWidth:60,fontStyle:'bold'}}}),...(F?[T('h2','3.2 Périmètre et contenu de l’inspection'),tab([],F.generalites,{cols:{0:{cellWidth:60,fontStyle:'bold'}}})]:[])]);
 ch('4. Détail des installations et résultats d’inspection',[...(F?[T('h2','4.1 Synthèse par structure inspectée'),F.structures.length?tab(C.E7,F.structures.flatMap(e=>[e.cellules,...(e.details.length?[[{content:e.details.join('\n'),colSpan:7}]]:[])]),{cols:{1:{cellWidth:18},2:{cellWidth:32},3:{cellWidth:32},4:{cellWidth:20},5:{cellWidth:23},6:{cellWidth:18}},spanRows:true}):T('p','Aucune structure décrite'),...(F.note?[T('note',F.note)]:[])]:[]),T('h2','4.2 Fiche d’inspection détaillée'),...mesurages(n,C)]);
 return B};
const court=(n,C)=>{const B=[],ch=(t,b)=>{B.push(T('h1',t),...b)};
 ch('1. Objet',[T('p',n.objet),T('p',`Référentiel : ${n.referentiel}.`)]);
 ch('2. Synthèse des non-conformités constatées',observations(n,false));
 ch('3. Limites d’intervention',[T('ul',n.limites.length?n.limites:['Aucune limite indiquée'])]);
 ch('4. Textes de référence',normes(n).slice(1));
 ch('5. Description',[...documents(n),...installation(n,C),...classement(n)]);
 ch('6. Mesures et essais',[...methode(n),...instruments(n,C),...mesurages(n,C)]);
 return B};
// Rapport de vérification en exploitation d'un ERP (risque d'incendie) : structure du modèle fourni, textes reformulés.
// Référentiel français : il n'est pas présenté comme une exigence marocaine.
const DOCS_ERP=['Notice de sécurité','Plans et renseignements de détail sur les installations techniques','Prescriptions du permis de construire ou de l’autorisation de travaux','Historique des principales modifications','Prescriptions notifiées après les visites de la commission de sécurité','Documents d’entretien et de maintenance','Rapports de vérification après travaux','Rapports de vérification en exploitation précédents'];
const OBJETS_ERP=['Existence des moyens nécessaires à l’entretien et à la maintenance','Entretien et maintenance des installations','Fonctionnement des installations de sécurité (y compris les relevés d’essais de l’exploitant)','Adéquation de l’installation avec les conditions d’exploitation','État apparent des installations extérieures de protection contre la foudre'];
const erp=(n,C)=>{const B=[],ch=(t,b)=>{B.push(T('h1',t),...b)};
 ch('Objet et limites de la vérification',[
  T('p','Cette vérification en exploitation informe l’exploitant sur l’état des installations électriques au regard du seul risque d’incendie et de panique. Elle ne remplace pas les vérifications prévues par d’autres textes : protection des travailleurs contre le risque électrique, machines, appareils de levage, détection et extinction d’incendie, désenfumage, alarmes, paratonnerres et parafoudres, installations soumises à d’autres réglementations.'),
  T('h3','Ce qui est vérifié'),T('ul',['l’existence des moyens d’entretien et de maintenance des installations','l’état d’entretien et de maintenance des installations et des appareils d’éclairage','l’existence des relevés d’essais de l’exploitant pour l’éclairage normal et de sécurité','le bon état apparent de la protection contre la foudre, s’il y en a une']),
  T('h3','Ce qui est exclu'),T('ul',['la conformité des installations neuves ou modifiées, traitée par la vérification après travaux','les observations de conception déjà signalées par un rapport antérieur : elles relèvent d’une levée de réserves par l’exploitant ou d’une demande de la commission de sécurité','les matériels d’utilisation autres que l’éclairage','les matériels présentés ou démontrés en vue de la vente']),
  T('p','Pour un établissement recevant du public, la vérification est limitée aux locaux accessibles au public et aux locaux non accessibles pour lesquels le règlement de sécurité impose des dispositions particulières. Selon les contraintes d’exploitation, elle peut se limiter à l’état apparent.'),
  T('h3','Entretien et maintenance'),T('p','Les propriétaires et exploitants organisent l’entretien des installations et corrigent sans attendre la prochaine vérification les défauts qui apparaissent entre deux contrôles.'),
  T('h3','Interventions d’entreprises extérieures'),T('p','Toute intervention de maintenance, de réglage ou de nettoyage sur ou près des installations électriques exige des dispositions de sécurité définies avec les entreprises concernées, surtout près de pièces nues sous tension.'),
  T('note','Structure reprise du modèle de rapport ERP fourni, textes reformulés. Référentiel français : il ne s’applique pas tel quel au Maroc.')]);
 ch('I. Renseignements généraux de l’établissement',[T('h2','1. Renseignements principaux'),tab(['Information','Valeur'],[...identite(n),['Classement de l’établissement',`Type : ${n.plus.erp?.type||NR} ; catégorie : ${n.plus.erp?.categorie||NR}`],['Périodicité de la vérification',n.plus.erp?.periodicite||NR]],{cols:{0:{cellWidth:60,fontStyle:'bold'}}}),
  T('h2','2. Renseignements complémentaires relatifs à la vérification'),
  T('h3','Objectif de la vérification'),T('ul',['s’assurer de l’existence des moyens d’entretien et de maintenance','s’assurer de l’état d’entretien des installations','s’assurer du bon fonctionnement des installations de sécurité','s’assurer de l’adéquation des installations avec les conditions d’exploitation']),
  T('h3','Références réglementaires'),T('p','Code de la construction et de l’habitation, règlement de sécurité contre l’incendie dans les ERP : dispositions électriques et d’éclairage. Les dispositions non électriques sont exclues.'),
  ...normes(n),
  T('h3','Documents nécessaires à la vérification'),tab(['Document','Statut'],DOCS_ERP.map(d=>[d,NR])),...documents(n),
  T('h3','Portée de la vérification'),T('p','Précisez dans les limites d’intervention ce qui n’a pas été vérifié et pourquoi.'),...limites(n)]);
 B.push(T('h2','3. Description sommaire de l’établissement et des installations vérifiées'),...(()=>{const P=trouve(n,/^Profil de l/);return[...(P?[T('h3',P.titre),tab(P.tete,P.corps)]:[]),...(etab(n,'batiments').length?[tab(TE.batiments,etab(n,'batiments'))]:[T('p','Bâtiments et locaux vérifiés : non renseignés dans l’application.')])]})(),T('h3','Structure des installations électriques'),...installation(n,C),T('h3','Éclairage de sécurité'),...securite(n),T('h3','Classement des locaux'),...classement(n),
  T('h2','4. Modifications ou extensions portées à notre connaissance'),T('p',`Contexte et modifications signalés : ${n.contextes.join(', ')||NR}.`));
 ch('II. Résultats des vérifications',[T('h2','1. Avis du vérificateur'),T('p','Chaque objet reçoit un avis : satisfaisant, non satisfaisant ou non vérifié. Aucun avis n’est présumé : tant qu’il n’est pas saisi dans l’application, il reste « Non renseigné ».'),tab(['Objet de la vérification','Avis','Observation'],(n.plus.erp?.avis||OBJETS_ERP.map(o=>[o,NR,''])).map(a=>[...a]),{cols:{1:{cellWidth:28}}}),T('h2','2. Liste récapitulative des observations'),...observations(n,false)]);
 return B};
const PLANS={ert,erp,foudre,court};
const blocs=(n,C)=>{n.__vus=new Set();const id=n.plus.modele.id,P=PLANS[id]||ert,B=P(n,C);
 // Aucun tableau déjà préparé par l'application ne doit disparaître : ceux que le plan n'a pas placés vont dans le chapitre « cadre »
 const reste=n.plus.cadre.filter(c=>!n.__vus.has(c)&&!/^Plan du rapport/.test(c.titre));
 if(reste.length){const H=B.map((b,k)=>b.t==='h1'?k:-1).filter(k=>k>=0),k=H[id==='ert'?1:2]??B.length;B.splice(k,0,T('h2','Compléments de la mission'),...reste.flatMap(c=>[T('h3',c.titre),tab(c.tete,c.corps)]))}
 const S=B.filter(b=>b.t==='h1').map(b=>b.x);
 return[T('h1','Sommaire'),{t:'sommaire',x:S},...B]};

// ---- Écran ----
const cellule=(x,A)=>{if(x&&typeof x==='object'&&x.content!==undefined)x=x.content;const L=String(x??'').split('\n');
 return L.length>1?L.map((l,i)=>h('span',{key:i,className:'block'},l)):A.badge(x)};
const Modele=({n,api:A})=>{const C=A.C,B=blocs(n,C);let i=0,ch=0;
 const rendu=B.map((b,k)=>{
  if(b.t==='h1'){const id='ch-'+ch++;return h('div',{key:k,id},h(A.H1,null,(b.x==='Sommaire'?MARQUE:MARQUE)+b.x))}
  if(b.t==='sommaire')return h('ol',{key:k,className:'list-none pl-0'},b.x.map((t,j)=>h('li',{key:j,className:'py-1'},h('a',{href:'#ch-'+(j+1),className:'text-bleu underline underline-offset-4'},t))));
  if(b.t==='h2')return h('h3',{key:k,className:'mt-5 mb-2'},b.x);
  if(b.t==='h3')return h('h4',{key:k,className:'mt-4 mb-2 font-semibold'},b.x);
  if(b.t==='p')return h('p',{key:k,className:'mt-2 whitespace-pre-line'},b.x);
  if(b.t==='note')return h('p',{key:k,className:'mt-2 text-sm text-gris'},b.x);
  if(b.t==='ul')return h('ul',{key:k,className:'list-disc pl-5'},b.x.map((x,j)=>h('li',{key:j},x)));
  if(b.t==='photos')return h('div',{key:k},A.photos());
  if(b.t==='table')return h(A.Table,{key:k,tete:b.tete,large:b.tete.length>0&&!b.sections&&b.tete.length===4&&false},b.corps.map((r,j)=>{
   if(r.length===1&&r[0]?.sect!==undefined)return h('tr',{key:j,className:'bg-bleu-pale'},h('td',{colSpan:b.sections||b.tete.length||2,className:'font-semibold'},r[0].sect));
   return h('tr',{key:j},r.map((c,m)=>{const cs=c&&typeof c==='object'&&c.colSpan;return h('td',{key:m,colSpan:cs||undefined,className:cs?'text-gris':(m===0&&!b.tete.length?'font-semibold w-2/5':'')},cellule(c,A))}))}));
  return null});
 return h('div',null,rendu)};

// ---- PDF ----
// a : aides de p9 (u, d, f, p, m, c, h, photos, y, sy, doc) et en-têtes
const pdf=(n,a)=>{const C=a.C,B=blocs(n,C),P=[],Sm=[];let page=()=>a.doc.getNumberOfPages();
 for(const b of B){
  if(b.t==='h1'){if(b.x==='Sommaire'){a.u(MARQUE+'Sommaire');continue}a.u(MARQUE+b.x);P.push([b.x,page()])}
  else if(b.t==='sommaire'){for(const t of b.x){a.c(6);a.f(t);Sm.push({t,page:page(),y:a.y()-8})}}
  else if(b.t==='h2'||b.t==='h3'){a.c(b.t==='h2'?44:34);a.d(b.x)}
  else if(b.t==='p')a.f(b.x);
  else if(b.t==='note')a.h(b.x);
  else if(b.t==='ul')a.p(b.x);
  else if(b.t==='photos')a.photos();
  else if(b.t==='table'){const body=b.corps.map(r=>r.length===1&&r[0]?.sect!==undefined?[{content:r[0].sect,colSpan:b.sections||b.tete.length||2,styles:{fillColor:[220,245,231],fontStyle:'bold'}}]:r.map(c=>c&&typeof c==='object'&&c.colSpan?{content:c.content,colSpan:c.colSpan,styles:{textColor:[58,70,64],fontSize:8}}:c));
   a.c(24);a.m({...(b.tete.length?{head:[b.tete]}:{}),body,columnStyles:b.cols||{}})}}
 // Numéros de page du sommaire, une fois les chapitres placés
 const dest=Object.fromEntries(P);for(const s of Sm){a.doc.setPage(s.page);a.ink();a.doc.text(String(dest[s.t]??''),194,s.y,{align:'right'})}
 a.doc.setPage(page())};
return{blocs,Modele,pdf,MARQUE}})();
