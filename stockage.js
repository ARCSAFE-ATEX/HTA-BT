// Enregistrement : navigateur (local), photos (IndexedDB) et compte en ligne (nuage). Aucun affichage ici.
// Clés du navigateur : unifilaire, cart, postes, favoris, rub, couches, plan, guide, ctx, cours, affaires, affatt, corbeille, secours, attente, camera, actif. Ne pas les renommer : elles portent le travail déjà enregistré.
window.STOCKAGE=(()=>{
// Le navigateur peut refuser l'accès (navigation privée, mémoire pleine) : dans ce cas on continue sans
const local={lire:k=>{try{return localStorage.getItem(k)}catch{return null}},ecrire:(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}},oter:k=>{try{localStorage.removeItem(k)}catch{}}};
// Ce qui n'est pas encore arrivé dans le compte en ligne : armoires rangées (arm), postes (pos), armoire ouverte (cur)
const attente={lire:()=>{try{return{arm:{},pos:[],cur:'',...JSON.parse(local.lire('attente')||'{}')}}catch{return{arm:{},pos:[],cur:''}}},ecrire:A=>{if(!Object.keys(A.arm).length&&!A.pos.length&&!A.cur){local.oter('attente');return true}return local.ecrire('attente',JSON.stringify(A))}};
// Photos
const bd=new Promise((ok,no)=>{try{const q=indexedDB.open('unifilaire',1);q.onupgradeneeded=()=>q.result.createObjectStore('photos',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=no}catch(e){no(e)}}).catch(()=>null);
const base=async(m,f)=>{const d=await bd;if(!d)return;return new Promise(ok=>{try{const t=d.transaction('photos',m),q=f(t.objectStore('photos'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>ok()}catch{ok()}})};
// iPhone : une photo gardée en Blob peut devenir illisible après un rechargement. On garde donc ses octets.
const octets=async p=>{const{b,...q}=p;try{return{...q,ab:await b.arrayBuffer(),ty:b.type}}catch{return{...p}}},rendre=p=>{if(!p?.ab)return p;const{ab,ty,...q}=p;return{...q,b:new Blob([ab],{type:ty||'image/jpeg'})}};
const garder=async p=>{const q=await octets(p);return base('readwrite',o=>o.put(q))},jeter=p=>base('readwrite',o=>o.delete(p.id));
// Compte en ligne : un document par armoire ({j}) ou par poste ({p}), par affaire ({a}) ou par élément en corbeille ({x}), et un document « favoris » ({f}). Écritures l'une après l'autre
const nuage=(db,id,{geo,estEx})=>{const base='data/users/'+id;let file=Promise.resolve();const q=f=>{const r=file.then(f);file=r.catch(()=>{});return r};
 return{list:async()=>(await db.collection(base).get()).docs.map(d=>d.data()).filter(d=>d?.j).sort((a,b)=>(b.maj||0)-(a.maj||0)).map(d=>geo(JSON.parse(d.j),d.geo)).filter(s=>!estEx(s)),save:s=>q(()=>db.doc(base+'/'+s.id).set({j:JSON.stringify(s),maj:Date.now()})),del:i=>q(()=>db.doc(base+'/'+i).delete()),postes:async()=>(await db.collection(base).get()).docs.map(d=>d.data()).filter(d=>d?.p).map(d=>JSON.parse(d.p)),posteS:P=>q(()=>db.doc(base+'/'+P.id).set({p:JSON.stringify(P),maj:Date.now()})),favs:async()=>{const d=(await db.collection(base).get()).docs.map(d=>d.data()).find(d=>d?.f);if(!d)return[];const l=JSON.parse(d.f);l.maj=d.maj;return l},
 // Tout en une lecture : armoires, postes, affaires et corbeille
 tout:async()=>{const D=(await db.collection(base).get()).docs.map(d=>d.data()),J=k=>D.filter(d=>d?.[k]).map(d=>JSON.parse(d[k]));return{pos:J('p'),aff:J('a'),corb:J('x')}},
 aff:a=>q(()=>db.doc(base+'/'+a.id).set({a:JSON.stringify(a),maj:Date.now()})),
 // La copie en corbeille est écrite avant l'effacement
 jette:e=>q(async()=>{await db.doc(base+'/x'+e.o.id).set({x:JSON.stringify(e),maj:Date.now()});await db.doc(base+'/'+e.o.id).delete()}),ote:i=>q(()=>db.doc(base+'/x'+i).delete()),
 fav:l=>q(()=>db.doc(base+'/favoris').set({f:JSON.stringify(l),maj:Date.now()}))}};
// Archive .zip d'un seul fichier, sans compression
const zip=async(nom,data)=>{const d=new Uint8Array(await new Blob([data]).arrayBuffer()),n=new TextEncoder().encode(nom);let c=-1;for(const b of d){c^=b;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xEDB88320:0)}c=(c^-1)>>>0;const h=(s,L)=>{const b=new DataView(new ArrayBuffer(L.reduce((a,[t])=>a+t,4)));b.setUint32(0,s,true);let i=4;for(const[t,v]of L){t===2?b.setUint16(i,v,true):b.setUint32(i,v,true);i+=t}return b},C=[[2,20],[2,2048],[2,0],[2,0],[2,33],[4,c],[4,d.length],[4,d.length],[2,n.length],[2,0]];
 const a=h(0x04034b50,C),z=h(0x02014b50,[[2,20],...C,[2,0],[2,0],[2,0],[4,0],[4,0]]),o=a.byteLength+n.length+d.length;return new Blob([a,n,d,z,n,h(0x06054b50,[[2,0],[2,0],[2,1],[2,1],[4,z.byteLength+n.length],[4,o],[2,0]])],{type:'application/zip'})};
return{local,attente,zip,base,rendre,garder,jeter,nuage}})();
