const $=id=>document.getElementById(id);
const DATA_DIR="data/";
const INDEX_FILE="index.json";   // fabriqué par genindex.py (Action de déploiement en ligne, serve.py en local) : chemins des PDF (cours/…), des JSON (data/…), des programmes, versions des cours
const pdfByName=new Map();       // nom de PDF (en minuscules) → chemins trouvés dans l’index
const pathWarns=new Set();       // PDF introuvables ou en double
const pdfVer=new Map();          // nom de PDF (en minuscules) → version du cours lue par genindex.py ("4.1", "" si non indiquée)
const baseName=p=>String(p).split("/").pop();
const NONE_TEXT="Toutes les réponses précédentes sont fausses";   // proposition ajoutée quand 0 bonne réponse est tirée
const NONE_WHY="Aucune des autres propositions n’est correcte.";
const NONE_WHY_FALSE="Faux : au moins une des propositions précédentes est correcte.";
const PROPS=5;          // nombre de propositions affichées par question (toutes s’il y en a moins)
const NONE_PROB=1/15;   // probabilité que « Toutes les réponses précédentes sont fausses » apparaisse (en mauvaise réponse) dans une question qui a au moins une bonne réponse
const PDFJS_VERSION="3.11.174";   // bibliothèque d’affichage des PDF (chargée seulement quand on ouvre un cours)
const PDFJS_CDN="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/"+PDFJS_VERSION+"/";
let themes=[],quiz=[],i=0;
let prog=[];                     // programme des UE (programme/*.json) : [{nom, cours:[{titre, type, fichiers, ok, manque}]}]
let favor=false;                 // tirage favorisant les plus tombées
const yearsOff=new Set();       // années d’annales décochées (par défaut toutes sont cochées)
let defOnly=false;             // « Définitions seulement » : seulement les réponses écrites marquées "definition": true
let modeFilter="all";           // type d’entraînement : "all", "revision" (réviser le cours) ou "annale" (vraies annales et questions générées dans leur style)
const nivOn=new Set();          // niveaux cochés ("facile", "modere", "difficile", plusieurs possibles) ; vide = tous les niveaux
const discOff=new Set();        // disciplines d’annales décochées (par défaut toutes sont cochées)
const discs=new Set();          // disciplines rencontrées dans les fichiers d’annales
let whole=null;                 // « Refaire un sujet » : le sujet d’annales (chapitre) fait en entier, dans l’ordre ; null pour un QCM tiré au hasard
const years=new Set();          // années d’annales rencontrées dans les données (ex. « 2023-2024 »)
const yr=a=>{const m=/\d{4}/.exec(a||"");return m?+m[0]:0};
const srcLabels=new Map();      // clé d’origine → libellé affiché
const sel=new Set();             // chapitres cochés (tous thèmes confondus)
const openT=new Set(),openS=new Set(),openF=new Set();   // thèmes, sections et cours dépliés (fermés par défaut)
let current=[];                  // chapitres du QCM en cours
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function shuffle(a){a=a.slice();for(let j=a.length-1;j>0;j--){const k=rnd(0,j);[a[j],a[k]]=[a[k],a[j]]}return a}

async function getJSON(name,optional){   // optional : renvoie null si le fichier n’existe pas
  let r;
  try{r=await fetch(name,{cache:"no-store"})}catch(e){if(optional)return null;throw e}
  if(!r.ok&&optional)return null;
  if(!r.ok)throw new Error("fichier « "+name+" » introuvable ("+r.status+")");
  try{return await r.json()}catch(e){throw new Error("« "+name+" » n’est pas un JSON valide : "+e.message)}
}
// Une réponse : { "reponse": "…", "explication": "…" }
function ans(a){
  if(!a||typeof a!=="object"||Array.isArray(a))return null;
  if(typeof a.reponse!=="string"&&typeof a.reponse!=="number")return null;
  return{id:typeof a.id==="string"&&a.id.trim()?a.id.trim():"",reponse:String(a.reponse),explication:typeof a.explication==="string"?a.explication:"",annale:a.annale===true,syn:(Array.isArray(a.synonymes)?a.synonymes:[]).filter(x=>typeof x==="string"&&x.trim()).map(x=>x.trim())};   // syn : autres formes acceptées d’une réponse écrite (qroc, liste)   // id : lettre de la proposition, pour le suivi (jamais affichée)
}
function uniq(list){const seen=new Set();return list.filter(a=>!seen.has(a.reponse)&&seen.add(a.reponse))}
// Lien vers le cours : "cours": { "surligner": "texte à retrouver dans le PDF" } (depuis qcm v2.0 : le site cherche le passage dans tout le PDF) ; les anciens JSON ont aussi "page", essayée en premier
// "fichier" est un simple nom ("x.pdf") : son dossier (cours/, cours/cardio/…) est retrouvé grâce à index.json. Un chemin avec « / » est gardé tel quel.
function pdfPath(f){
  if(!f||f.includes("/"))return f;
  const l=pdfByName.get(f.toLowerCase())||[];
  if(l.length===1)return l[0];
  pathWarns.add(l.length?"PDF « "+f+" » en double : "+l.join(" et ")+" (renomme l’un des deux)":"PDF « "+f+" » introuvable dans cours/");
  return"";
}
// "fichier" (et "page") peuvent être donnés une fois pour tout le fichier ou pour un chapitre, dans leur "meta.cours".
function asCours(v){
  if(typeof v==="string")return{fichier:v};
  if(typeof v==="number")return{page:v};
  return v&&typeof v==="object"&&!Array.isArray(v)?v:{};
}
function coursOf(c,def){
  const x={...def,...asCours(c)};
  const fichier=pdfPath(typeof x.fichier==="string"?x.fichier.trim():"");
  const page=Math.max(0,Math.round(+x.page||0)),surligner=typeof x.surligner==="string"?x.surligner.trim():"";
  if(!fichier||!surligner&&!page)return null;
  return{fichier,page,surligner};   // page : 0 si non indiquée
}
// ----- Réponses écrites : "qroc" (un mot ou une expression) et "liste" (plusieurs réponses séparées par des virgules, dans n’importe quel ordre) -----
// Comparaison : majuscules, espaces, tirets, apostrophes et ponctuation finale ignorés ; juste aux accents près = acceptée avec un avertissement.
const WRITTEN=["qroc","liste"],written=t=>WRITTEN.includes(t);
const isOpen=t=>t==="ouverte";   // question ouverte (qcm v2.2) : réponse de tête (ou écrite, non corrigée), puis on coche soi-même les points clés qu’on avait
const wStrict=s=>String(s).normalize("NFC").toLowerCase().replace(/œ/g,"oe").replace(/æ/g,"ae").replace(/[.!?;:…]+\s*$/,"").replace(/[\s'’‘ʼ´`\-‐‑–—_]+/g,"");
const wLoose=s=>wStrict(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const wSplit=(t,liste)=>(liste?String(t).split(/[,;\n]/):[String(t)]).map(x=>x.trim()).filter(x=>wLoose(x));   // liste : virgules (ou points-virgules) entre les réponses
function wMatch(items,opts){   // chaque réponse attendue prend au plus une saisie : d’abord à l’identique, puis aux accents près ; une saisie répétée ne compte qu’une fois
  items=items.filter((t,k)=>items.findIndex(u=>wLoose(u)===wLoose(t))===k);
  const hit=opts.map(()=>-1),acc=opts.map(()=>false),used=new Set();
  [[wStrict,false],[wLoose,true]].forEach(([f,a])=>items.forEach((t,k)=>{
    if(used.has(k))return;const x=f(t),j=opts.findIndex((o,n)=>hit[n]<0&&o.forms.some(v=>f(v)===x));
    if(j>=0){hit[j]=k;acc[j]=a;used.add(k)}
  }));
  return{items,hit,acc,extra:items.filter((t,k)=>!used.has(k))};   // hit : saisie trouvée pour chaque réponse attendue (-1 : oubliée) · acc : trouvée aux accents près · extra : saisies en trop
}
// Origine de la question : "source": { "type": "annale" | "généré" | …, "references": [ { "sujet", "annee", "qcm" } ] }
function parseSource(s){
  if(s===undefined||s===null){srcLabels.set("cours","Cours");return{key:"cours",label:"Cours",refs:[]}}   // pas de "source" (JSON de cours depuis qcm v2.0) : question de cours
  const raw=s&&typeof s==="object"&&!Array.isArray(s)?s:(typeof s==="string"?{type:s}:{});
  const type=typeof raw.type==="string"?raw.type.trim():"";
  const n=type.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  let key=n,label=type?type.charAt(0).toUpperCase()+type.slice(1):"Non précisée";
  if(/^annales?$/.test(n)){key="annale";label="Annale"}
  else if(/^gener/.test(n)){key="genere";label="Généré"}
  else if(!n)key="inconnue";
  const refs=(Array.isArray(raw.references)?raw.references:[]).filter(r=>r&&typeof r==="object").map(r=>({
    sujet:typeof r.sujet==="string"?r.sujet.trim():"",
    annee:r.annee!==undefined&&r.annee!==null?String(r.annee).trim():"",
    qcm:r.qcm!==undefined&&r.qcm!==null?String(r.qcm).trim():"",
    session:r.session!==undefined&&r.session!==null?String(r.session).trim():"",
    discipline:typeof r.discipline==="string"?r.discipline.trim():"",
    numero:r.numero!==undefined&&r.numero!==null?String(r.numero).trim():""   // numéro dans le livret (fichiers d’annales)
  }));
  refs.forEach(r=>{if(r.annee)years.add(r.annee)});
  srcLabels.set(key,label);
  return{key,label,refs};
}
const yearList=()=>[...years].sort((a,b)=>yr(b)-yr(a)||b.localeCompare(a));   // du plus récent au plus ancien
const SRC_ORDER=["annale","genere","cours"];
// À quoi sert la question : "mode": "revision" (une notion d’un chapitre) ou "annale" (style des annales, plusieurs chapitres mêlés). Absent : "annale" pour une annale, "revision" sinon. Une annale est toujours en mode annale.
const MODES=[["all","Tout"],["revision","Réviser le cours"],["annale","Entraînement annales"]];
function parseMode(v,src,where,warns){
  const n=typeof v==="string"?v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase():"";
  const k=/^annales?$/.test(n)?"annale":n==="revision"?"revision":"";
  if(v!==undefined&&!k)warns.push(where+" : « mode » inconnu (« "+v+" », attendu revision ou annale), mode par défaut appliqué");
  if(src.key==="annale"){if(k==="revision")warns.push(where+" : une annale ne peut pas être en mode revision, mode annale appliqué");return"annale"}
  return k||"revision";
}
// Niveau de la question (depuis qcm v2.0) : "facile", "modere" ou "difficile" ; absent : "" (non précisé, ancien JSON)
// Affichés depuis qcm v2.1 comme les étages d'une pyramide : Base (fondations), Consolidation (mécanismes, distinctions), Expert (pièges, croisements) ; les valeurs du JSON ne changent pas
const NIVS=[["all","Tous niveaux"],["facile","Base"],["modere","Consolidation"],["difficile","Expert"]];
function parseNiv(v,where,warns){
  if(v===undefined||v===null)return"";
  const n=typeof v==="string"?v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase():"";
  if(["facile","modere","difficile"].includes(n))return n;
  warns.push(where+" : « niveau » inconnu (« "+v+" », attendu facile, modere ou difficile), ignoré");return"";
}
const nivName=v=>(NIVS.find(x=>x[0]===v)||["",""])[1];
const srcSort=(a,b)=>{const x=SRC_ORDER.indexOf(a),y=SRC_ORDER.indexOf(b);return(x<0?99:x)-(y<0?99:y)||(a==="inconnue")-(b==="inconnue")||a.localeCompare(b)};
function clean(list,where,warns,def,ann){   // ann : { sujet, annee, session } pour une question d’un fichier d’annales (origine annale, discipline, pas de renvoi au cours)
  if(!Array.isArray(list)){warns.push(where+" : « questions » doit être une liste [ … ]");return[]}
  const out=[];
  list.forEach((x,n)=>{
    const type=x&&x.type!==undefined?String(x.type).toLowerCase():"qcm";
    if(!["qcm","qcu","qrp",...WRITTEN,"ouverte"].includes(type)){warns.push(where+" : question n°"+(n+1)+" ignorée (type « "+type+" » pas encore pris en charge)");return}   // qcm : choix multiple · qcu : choix unique · qrp : nombre de réponses précisé (champ nb_bonnes) · qroc, liste : réponse écrite · ouverte : points clés auto-évalués
    const W=written(type)||isOpen(type);   // réponse écrite ou ouverte : seulement "bonnes" (réponses attendues, points clés), pas de "mauvaises"
    const ok=x&&typeof x.question==="string"&&Array.isArray(x.bonnes)&&(Array.isArray(x.mauvaises)||W&&x.mauvaises===undefined);
    const b=ok?x.bonnes.map(ans):[],m=ok&&!W?x.mauvaises.map(ans):[];   // réponse écrite : "mauvaises" ignoré
    if(!ok||b.includes(null)||m.includes(null)||b.length+m.length===0){warns.push(where+" : question n°"+(n+1)+" ignorée (attendu : question, bonnes et mauvaises, avec « reponse » dans chaque réponse)");return}
    if(type==="qcu"&&!b.length){warns.push(where+" : question n°"+(n+1)+" ignorée (choix unique sans bonne réponse)");return}
    if(type==="qroc"&&uniq(b).length!==1){warns.push(where+" : question n°"+(n+1)+" ignorée (QROC : une seule réponse attendue dans « bonnes », les autres formes acceptées vont dans « synonymes »)");return}
    if(type==="liste"&&uniq(b).length<2){warns.push(where+" : question n°"+(n+1)+" ignorée (liste : au moins 2 réponses attendues dans « bonnes »)");return}
    const nb=x.nb_bonnes;   // QRP : nombre de bonnes réponses affichées, de 2 à 4, au plus le nombre de bonnes du fichier
    if(type==="qrp"&&!(Number.isInteger(nb)&&nb>=2&&nb<PROPS&&nb<=uniq(b).length)){warns.push(where+" : question n°"+(n+1)+" ignorée (QRP : « nb_bonnes » doit être un entier de 2 à "+(PROPS-1)+", sans dépasser le nombre de bonnes réponses)");return}
    if(x.definition!==undefined&&!(written(type)&&typeof x.definition==="boolean"))warns.push(where+" : question n°"+(n+1)+" : « definition » ignoré (true ou false, seulement pour qroc et liste)");
    const disc=ann&&typeof x.discipline==="string"?x.discipline.trim():"";if(disc)discs.add(disc);
    const source=ann?parseSource({type:"annale",references:[{sujet:ann.sujet,annee:ann.annee,session:ann.session,discipline:disc,numero:x.numero}]}):parseSource(x.source);   // "source", "mode" et les tags "annale" peuvent manquer (qcm v2.0) ; encore lus dans les anciens JSON
    const telQuel=ann?x.ouverte!==true:source.key==="annale"&&[...b,...m].every(a=>a.annale);   // QCM d’annale repris tel quel : tous ses items restent affichés (pas une question ouverte, dont les mauvaises réponses sont "ajoutee")
    out.push({id:x.id!==undefined?String(x.id):null,type,...(type==="qrp"?{n:nb}:{}),question:x.question,bonnes:uniq(b),mauvaises:uniq(m),cours:ann?null:coursOf(x.cours,def),def:written(type)&&x.definition===true,source,telQuel,disc,niv:parseNiv(x.niveau,where+" : question n°"+(n+1),warns),mode:parseMode(x.mode,source,where+" : question n°"+(n+1),warns)});
  });
  return out;
}
// Format d’un fichier :
// { "meta": {theme, section, titre, description, cours}, "chapitres": [ { "meta": {titre, cours}, "questions": [ … ] } ] }
// Les fichiers qui ont le même "meta.theme" sont regroupés dans un même thème (une section par fichier).
function parseFile(raw,file,warns){
  if(!raw||typeof raw!=="object"||!Array.isArray(raw.chapitres))
    throw new Error("« "+file+" » : format non reconnu (attendu : { \"meta\": {…}, \"chapitres\": [ … ] }, ou { \"meta\": {…}, \"annales\": [ … ] } pour un fichier d’annales)");
  const meta=raw.meta&&typeof raw.meta==="object"?raw.meta:{};
  const str=v=>typeof v==="string"&&v.trim()?v.trim():"";
  const f={titre:str(meta.titre)||String(file).replace(/\.json$/i,""),theme:str(meta.theme),section:str(meta.section),description:str(meta.description),chapitres:[]};
  const fdef=asCours(meta.cours),qv=meta.version!==undefined&&meta.version!==null?String(meta.version).trim():"";   // qv : version du cours dont le QCM est tiré
  raw.chapitres.forEach((c,n)=>{
    const titre=str(c&&c.meta&&c.meta.titre)||"Chapitre "+(n+1);
    const cc=asCours(c&&c.meta&&c.meta.cours);
    const questions=clean(c&&c.questions,file+" › "+titre,warns,{...fdef,...cc});
    questions.forEach(q=>{q.chapitre=titre});
    const fichier=[cc.fichier,fdef.fichier].find(x=>typeof x==="string"&&x.trim());   // PDF du chapitre (sinon celui du fichier)
    if(questions.length)f.chapitres.push({titre,questions,fichier:fichier?pdfPath(fichier.trim()):"",version:qv});
  });
  return f;
}
// Fichier d’annales (<thème>-annales.json, depuis qcm v2.0) : { "meta": {theme, sujet, titre, description}, "annales": [ { "annee", "session"?, "questions": [ … ] } ] }
// Rattaché à son thème par meta.theme, dans une section « Annales » placée en dernier ; un chapitre par sujet (année, session), questions dans l’ordre du livret.
// Questions "corrigee": false : jamais proposées, listées à part (« à corriger ») sur la ligne du sujet. Pas de renvoi au cours.
function parseAnnales(raw,file,warns){
  const meta=raw.meta&&typeof raw.meta==="object"?raw.meta:{};
  const str=v=>typeof v==="string"&&v.trim()?v.trim():"";
  const f={titre:str(meta.titre)||String(file).replace(/\.json$/i,""),theme:str(meta.theme),section:"Annales",description:str(meta.description),ann:true,chapitres:[]};
  if(!f.theme)warns.push("« "+file+" » : « meta.theme » absent, ces annales ne sont rattachées à aucun thème");
  const same=new Map();   // énoncé → ses copies (une par année où la question est tombée) : sert à « favoriser les plus tombées »
  raw.annales.forEach((s,n)=>{
    if(!s||typeof s!=="object")return;
    const annee=s.annee!==undefined&&s.annee!==null?String(s.annee).trim():"",session=s.session!==undefined&&s.session!==null?String(s.session).trim():"";
    const titre=(annee||"Sujet "+(n+1))+(session?" · session "+session:"");
    const all=(Array.isArray(s.questions)?s.questions:[]).filter(x=>x&&typeof x==="object");
    const todo=all.filter(x=>x.corrigee===false).map(x=>[str(x.discipline),x.numero!==undefined&&x.numero!==null?"n° "+x.numero:""].filter(Boolean).join(" ")||"sans numéro");
    const questions=clean(all.filter(x=>x.corrigee!==false),file+" › "+titre,warns,{},{sujet:str(meta.sujet),annee,session});
    questions.forEach(q=>{q.chapitre=titre;const k=wLoose(q.question);same.set(k,[...(same.get(k)||[]),q])});
    if(questions.length||todo.length)f.chapitres.push({titre,questions,fichier:"",version:"",ann:f.titre,todo});
  });
  same.forEach(l=>l.forEach(q=>{q.times=l.length}));
  return f;
}
// Thème > section > cours (un fichier JSON chacun, affiché par son "titre") > chapitres
// Les fichiers qui ont le même "theme" sont regroupés dans un thème ; ceux qui ont aussi la même "section" sont regroupés dans une section.
function groupFiles(files){
  const out=[],byTheme=new Map();
  files.forEach(f=>{
    let t=f.theme?byTheme.get(f.theme.toLowerCase()):null;
    if(!t){t={nom:f.theme||f.titre,description:f.theme?"":f.description,grouped:!!f.theme,sections:[],chapitres:[],_sec:new Map()};out.push(t);if(f.theme)byTheme.set(f.theme.toLowerCase(),t)}
    const key=f.ann?"\u0001annales":f.section?f.section.toLowerCase():"\u0000"+t.sections.length;   // sans "section", chaque fichier a sa propre section ; les fichiers d’annales ont la leur
    let sec=t._sec.get(key);
    if(!sec){sec={nom:f.section||f.titre,explicit:!!f.section,ann:!!f.ann,files:[],chapitres:[]};t._sec.set(key,sec);t.sections.push(sec)}
    if(f.chapitres.length)sec.files.push({titre:f.titre,description:f.description,chapitres:f.chapitres});
  });
  out.forEach(t=>{
    delete t._sec;
    t.sections=t.sections.filter(s=>s.files.length).sort((a,b)=>a.ann-b.ann);   // annales en dernier
    t.sections.forEach(sec=>{
      sec.show=t.sections.length>1||sec.explicit;   // titre de section affiché s’il y en a plusieurs (ou si "section" est renseignée)
      sec.showFiles=sec.files.length>1;             // sous-groupes par titre de cours quand une section réunit plusieurs fichiers
      sec.description=sec.files.length===1&&t.grouped?sec.files[0].description:"";
      sec.chapitres=sec.files.flatMap(x=>x.chapitres);
      sec.files.forEach(fl=>fl.chapitres.forEach(c=>c.questions.forEach(q=>{
        q.theme=t.nom;q.path=[t.nom,...(sec.show?[sec.nom]:[]),...(sec.showFiles?[fl.titre]:[]),c.titre].join(" › ");
      })));
    });
    t.chapitres=t.sections.flatMap(s=>s.chapitres);
  });
  return out.filter(t=>t.chapitres.length);
}
async function init(){
  const warns=[],files=[];
  try{
    const idx=await getJSON(INDEX_FILE,true);   // tous les JSON de data/ (sous-dossiers compris) sont chargés, par ordre alphabétique de chemin
    if(!idx)throw new Error("index.json introuvable");
    if(!Array.isArray(idx.cours)||!Array.isArray(idx.data))throw new Error("« index.json » mal formé");
    idx.cours.forEach(p=>{const k=baseName(p).toLowerCase();pdfByName.set(k,[...(pdfByName.get(k)||[]),p])});
    if(idx.versions&&typeof idx.versions==="object")Object.entries(idx.versions).forEach(([p,v])=>pdfVer.set(baseName(p).toLowerCase(),v==null?"":String(v)));
    for(const f of Array.isArray(idx.programme)?idx.programme:[]){   // programmes d’UE (facultatifs)
      try{const p=parseProg(await getJSON(f),baseName(f),warns);if(p&&p.cours.length)prog.push(p)}catch(err){warns.push(err.message)}
    }
    for(const f of Array.isArray(idx.notions)?idx.notions:[]){   // notions à connaître (facultatives)
      try{const n=parseNotions(await getJSON(f),baseName(f),warns);if(n)notions.push(n)}catch(err){warns.push(err.message)}
    }
    const nid=new Map();notions.forEach(f=>notIds(f).forEach(id=>nid.set(id,(nid.get(id)||0)+1)));
    const nd=[...nid].filter(([,k])=>k>1).map(([id])=>id);if(nd.length)warns.push(nd.length+" id de notions en double (ex. « "+nd[0]+" ») : leurs cases se mélangent");
    for(const f of idx.data.filter(f=>typeof f==="string").sort((a,b)=>a.localeCompare(b))){
      try{const raw=await getJSON(f);files.push(Object.assign(raw&&Array.isArray(raw.annales)?parseAnnales(raw,baseName(f),warns):parseFile(raw,baseName(f),warns),{file:baseName(f)}))}catch(err){warns.push(err.message)}   // { meta, annales } : fichier d’annales ; sinon JSON de cours
    }
    const ids=new Map();   // id de question → fichiers : un id en double mélangerait le suivi de deux questions
    files.forEach(f=>f.chapitres.forEach(c=>c.questions.forEach(q=>{if(q.id)ids.set(q.id,[...(ids.get(q.id)||[]),f.file])})));
    const dup=new Map();ids.forEach((l,id)=>{if(l.length<2)return;const k=[...new Set(l)].join(", ");dup.set(k,[...(dup.get(k)||[]),id])});   // regroupés par fichiers concernés
    dup.forEach((l,k)=>warns.push((l.length>1?l.length+" id de questions en double":"id « "+l[0]+" » en double")+" ("+k+(l.length>1?" ; ex. « "+l[0]+" »":"")+") : leur suivi se mélange, demande un nouvel id pour l’une des questions"));
    warns.push(...pathWarns);
    await loadStats(warns);await loadNotOk(warns);
  }catch(e){
    $("load").style.color="var(--ko)";
    $("load").textContent="Impossible de charger les données : "+e.message+". En local, lance python3 serve.py (pas python3 -m http.server, ni le fichier ouvert directement), puis ouvre http://localhost:8000.";
    return;
  }
  themes=groupFiles(files);progState();
  $("load").textContent=warns.length?"⚠ "+warns.join(" — "):"";
  $("load").style.color="var(--ko)";
  $("settings").open=$("annset").open=window.matchMedia?window.matchMedia("(min-width:861px)").matches:true;   // réglages repliés sur téléphone
  showSetup();
}

// ----- Programme : cours prévus au planning de chaque UE et leur état sur le site -----
// Format : { "ue": "UE13", "matiere": "…", "cours": [ { "titre": "…", "type": "cours" | "TD", "fichiers": ["x.pdf"], … } ] } (voir instructions-programme-v….md)
function parseProg(raw,file,warns){
  if(!raw||typeof raw!=="object"||!Array.isArray(raw.cours)){warns.push("« "+file+" » : programme non reconnu (attendu : { \"ue\", \"matiere\", \"cours\": [ … ] })");return null}
  const str=v=>typeof v==="string"&&v.trim()?v.trim():"";
  const cours=raw.cours.filter(c=>c&&str(c.titre)).map(c=>({titre:str(c.titre),type:str(c.type),fichiers:(Array.isArray(c.fichiers)?c.fichiers:[]).map(str).filter(Boolean).map(baseName)}));
  return{nom:[str(raw.ue),str(raw.matiere)].filter(Boolean).join(" · ")||file.replace(/\.json$/i,""),cours};
}
const vnum=v=>{const m=/(\d+(?:\.\d+)*)/.exec(v||"");return m?m[1].split(".").map(Number):null};   // "prompt v4.1" → [4, 1]
const veq=(a,b)=>{const n=Math.max(a.length,b.length);for(let k=0;k<n;k++)if((a[k]||0)!==(b[k]||0))return false;return true};   // 4.1 = 4.1.0
const tv=v=>{const n=vnum(v);return n?"v"+n.join("."):"v?"};
function progState(){   // pour chaque PDF d’un cours prévu : présent ? version du cours, versions des QCM. À jour = au moins un PDF indiqué, et chacun a un QCM chargé
  const qv=new Map();   // nom de PDF → versions des QCM qui le citent
  allChaps().forEach(c=>{const k=baseName(c.fichier||"").toLowerCase();if(k){if(!qv.has(k))qv.set(k,new Set());qv.get(k).add(c.version)}});
  prog.forEach(u=>u.cours.forEach(c=>{
    c.det=c.fichiers.map(f=>{const k=f.toLowerCase();return{f,pdf:(pdfByName.get(k)||[]).length===1,vc:pdfVer.get(k)||"",qcm:qv.has(k)?[...qv.get(k)]:null}});
    c.manque=c.det.filter(d=>!d.qcm).map(d=>d.f);c.ok=c.fichiers.length>0&&!c.manque.length;
  }));
}
function vcell(txt,title,cls){const td=document.createElement("td");td.className="v"+(cls?" "+cls:"");td.textContent=txt;if(title)td.title=title;return td}
function renderProg(){   // tableau : matière (UE) | cours | v. cours | v. QCM | état ; une sous-ligne par PDF quand un cours en a plusieurs
  const t=document.createElement("table");t.className="progtab";
  t.innerHTML='<thead><tr><th scope="col">Matière</th><th scope="col">Cours</th><th scope="col">v. cours</th><th scope="col">v. QCM</th><th scope="col">État</th></tr></thead>';
  const pname=f=>f.replace(/\.pdf$/i,"");
  prog.forEach(u=>{
    const tb=document.createElement("tbody"),span=c=>Math.max(1,c.det.length);
    u.cours.forEach((c,n)=>{
      for(let j=0;j<span(c);j++){
        const tr=document.createElement("tr"),d=c.det[j],multi=c.det.length>1;
        if(n===0&&j===0){const th=document.createElement("th");th.scope="rowgroup";th.rowSpan=u.cours.reduce((s,x)=>s+span(x),0);th.textContent=u.nom;
          const s=document.createElement("small");s.textContent=u.cours.filter(x=>x.ok).length+" / "+u.cours.length+" à jour";th.append(s);tr.append(th)}
        const td=document.createElement("td");
        if(j===0){td.textContent=c.titre;if(c.fichiers.length)td.title=c.fichiers.join(", ");
          if(c.type&&c.type.toLowerCase()!=="cours"){const b=document.createElement("span");b.className="badge mini";b.textContent=c.type;td.append(b)}}
        else td.className="more";
        if(multi){const p=document.createElement("small");p.className="pf";p.textContent=(j?"↳ ":"")+pname(d.f);td.append(p)}
        tr.append(td);
        // version du cours (PDF) : « — » s’il n’est pas dans cours/, « v? » si la version n’est pas indiquée
        tr.append(!d?vcell("—","Pas encore sur le site"):!d.pdf?vcell("—","PDF « "+d.f+" » absent de cours/ (ou en double)"):vcell(tv(d.vc),d.vc?"":"Version du cours non indiquée dans le PDF"));
        // version des QCM : alerte si elle diffère de celle du cours, comme diag.py
        if(!d||!d.qcm)tr.append(vcell("—",d?"Aucun QCM pour « "+d.f+" »":""));
        else{
          const cv=vnum(d.vc),bad=d.qcm.filter(v=>vnum(v)&&cv&&!veq(vnum(v),cv)),major=bad.some(v=>vnum(v)[0]!==cv[0]);
          const txt=d.qcm.map(tv).join(", ");
          tr.append(bad.length?vcell("⚠ "+txt,"QCM tiré d’une autre version du cours ("+tv(d.vc)+")"+(major?" : version majeure, renvois à revérifier":""),"warn")
            :vcell(txt,d.qcm.some(v=>!vnum(v))?"Version du QCM non indiquée (meta.version)":"",d.qcm.some(v=>!vnum(v))?"unk":""));
        }
        if(j===0){
          const st=document.createElement("td");st.className="st";st.rowSpan=span(c);
          const m=document.createElement("span");m.className=c.ok?"ok":"ko";m.textContent=c.ok?"✓":"✗";
          const why=c.ok?"À jour : "+c.fichiers.join(", "):c.fichiers.length?"Pas à jour : pas de QCM sur le site pour "+c.manque.join(", "):"Pas à jour : pas encore sur le site";
          m.setAttribute("aria-label",why);m.title=why;st.append(m);tr.append(st);
        }
        tb.append(tr);
      }
    });
    t.append(tb);
  });
  $("progbody").innerHTML="";$("progbody").append(t);
}
function openProg(){renderProg();$("prog").classList.remove("hidden");$("progbg").classList.remove("hidden");$("progclose").focus()}
function closeProg(){if($("prog").classList.contains("hidden"))return;$("prog").classList.add("hidden");$("progbg").classList.add("hidden");if(!$("progbtn").classList.contains("hidden"))$("progbtn").focus()}
function showProgBtn(on){   // le bouton n’apparaît que sur l’accueil, et seulement s’il y a un programme
  const all=prog.flatMap(u=>u.cours);
  $("progbtn").classList.toggle("hidden",!on||!all.length);
  $("progbtn").textContent="📋 Programme des cours · "+all.filter(c=>c.ok).length+" / "+all.length+" à jour";
}

// ----- Suivi des réponses façon Anki (en local : serve.py lit et complète mes-stats.json ; en ligne, rien n’est enregistré) -----
// mes-stats.json : { "questions": { "id de question": { niveau, prochaine, vue, ratee, derniere, props: { "a": { vue, oubliee, piege } } } } }
// niveau : indice dans LEVELS. J0 = jamais vue. Bonne réponse : niveau suivant (J0 → J3, comme J1) ; erreur : niveau précédent, J1 au plus bas. La question revient après DAYS[niveau] jours.
// Question révisée en avance (date de retour pas encore atteinte) : une erreur compte, une réussite ne change ni le niveau ni la date.
const STATS_URL="mes-stats";
const LEVELS=["J0","J1","J3","J7","J15","J30"],DAYS=[0,1,3,7,15,30],TOP=LEVELS.length-1;
const LV_NAMES=["jamais vue","à revoir après 1 jour","après 3 jours","après 7 jours","après 15 jours","après 30 jours"];
const RANK=[1,0,2,3,4,5];   // priorité stricte du tirage par niveau : J1 (ratées) d’abord, puis J0 (jamais vues), puis J3, J7… dues ; un niveau ne passe qu’une fois le précédent épuisé
let stats=null;             // null : pas de suivi (site en ligne ou fichier illisible)
const openSt=new Set();     // thèmes, sections et cours dépliés dans le volet de suivi (tout est replié au départ)
const dayStr=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>dayStr(new Date());
const frDate=s=>{const[y,m,d]=String(s).split("-").map(Number);return d&&m?d+" "+["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][m-1]:s};   // "2026-12-08" → « 8 décembre »
const inDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return dayStr(d)};
const stOf=q=>stats&&q.id?stats.questions[q.id]||null:null;
const lvl=q=>{const s=stOf(q);return s?Math.min(TOP,Math.max(0,Math.round(+s.niveau)||0)):0};
const isDue=q=>{const s=stOf(q);return!s||!s.prochaine||String(s.prochaine)<=today()};   // à faire aujourd’hui (jamais vue, ou date de retour atteinte)
const isReview=q=>lvl(q)>0&&isDue(q);                                                   // déjà vue et à revoir aujourd’hui
async function loadStats(warns){
  let r;try{r=await fetch(STATS_URL,{cache:"no-store"})}catch(e){return}
  if(!r.ok){if(r.status!==404)try{warns.push("Suivi des réponses désactivé : "+((await r.json()).erreur||"erreur "+r.status))}catch(e){};return}   // 404 : site en ligne, pas de suivi
  try{const d=await r.json();stats={questions:d&&typeof d.questions==="object"&&d.questions?d.questions:{}}}catch(e){}
}
function saveStats(id,entry){   // envoie le suivi d’une question à serve.py, qui l’écrit dans mes-stats.json
  const w=$("statwarn");
  fetch(STATS_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({[id]:entry})})
    .then(async r=>{if(!r.ok)throw new Error((await r.json().catch(()=>({}))).erreur||"erreur "+r.status);w.classList.add("hidden")})
    .catch(e=>{w.textContent="⚠ Réponse non enregistrée dans mes-stats.json ("+e.message+"). serve.py est-il toujours lancé ?";w.classList.remove("hidden")});
}
function record(q){   // question du quiz qui vient d’être validée : niveau, date de retour, oublis et pièges de chaque proposition
  const id=q.src.id;if(!stats||!id)return;
  const s=stats.questions[id]||{niveau:0,vue:0,ratee:0,props:{}},n=lvl(q.src),early=!isDue(q.src);
  if(!(early&&q.perfect)){s.niveau=q.perfect?Math.min(TOP,Math.max(2,n+1)):Math.max(1,n-1);s.prochaine=inDays(DAYS[s.niveau])}   // réussite en avance : rien ne bouge
  s.vue=(+s.vue||0)+1;s.ratee=(+s.ratee||0)+(q.perfect?0:1);s.derniere=today();
  if(!s.props||typeof s.props!=="object")s.props={};
  q.opts.forEach((o,k)=>{
    const p=s.props[o.key]||{vue:0,oubliee:0,piege:0};p.vue++;
    if(o.ok&&!q.sel[k])p.oubliee++;   // bonne réponse non cochée
    if(!o.ok&&q.sel[k])p.piege++;     // mauvaise réponse cochée
    s.props[o.key]=p;
  });
  stats.questions[id]=s;q.lv=[n,s.niveau,early&&q.perfect?s.prochaine:""];saveStats(id,s);
}
function know(){   // « Je la connais » : la question monte d’un niveau (J0 → J3, comme une réussite), même révisée en avance ; avant réponse : question suivante ; après réponse : depuis le niveau obtenu, on reste sur la question
  const q=quiz[i],id=q.src.id;if(!stats||!id||q.known||q.pushed)return;
  const s=stats.questions[id]||{niveau:0,vue:0,ratee:0,props:{}},n=lvl(q.src);if(n>=TOP)return;
  s.niveau=Math.max(2,n+1);s.prochaine=inDays(DAYS[s.niveau]);s.derniere=today();   // vue, ratee et props ne bougent pas : pas de réponse donnée
  stats.questions[id]=s;saveStats(id,s);
  if(q.answered){q.pushed=[n,s.niveau];show();return}   // après réponse : vue, ratee et props gardent la réponse donnée ; score inchangé
  q.known=[n,s.niveau];next();
}
function srsPick(qs,nq){   // tirage strict : questions à faire aujourd’hui par niveau (J1, puis J0, puis J3, J7… dues), puis seulement s’il en manque les plus proches de leur date ; ordre final mélangé
  const mix=favor?wshuffle:shuffle,rank=q=>RANK[lvl(q)];
  const due=mix(qs.filter(isDue)).sort((a,b)=>rank(a)-rank(b));
  const later=mix(qs.filter(q=>!isDue(q))).sort((a,b)=>String(stOf(a).prochaine).localeCompare(String(stOf(b).prochaine)));
  return shuffle([...due,...later].slice(0,nq));
}
function lvCounts(chs){   // nombre de questions par niveau (filtres actifs compris), à revoir aujourd’hui, total
  const qs=chs.flatMap(qlist),n=LEVELS.map(()=>0);
  qs.forEach(q=>n[lvl(q)]++);
  return{n,total:qs.length,review:qs.filter(isReview).length,avg:qs.length?Math.floor(n.reduce((s,x,k)=>s+x*k,0)/qs.length):-1};   // avg : niveau moyen (arrondi en dessous), couleur de la ligne
}
function lvBar(c){   // barre empilée : une couleur par niveau
  const b=document.createElement("div");b.className="lvbar";b.setAttribute("aria-hidden","true");
  c.n.forEach((x,k)=>{if(!x)return;const s=document.createElement("span");s.className="l"+k;s.style.width=(x/c.total*100)+"%";s.title=LEVELS[k]+" : "+x;b.append(s)});
  return b;
}
function renderStats(){   // volet : thème › section › cours › chapitre, avec le nombre de questions par niveau
  const t=document.createElement("table");t.className="progtab stattab";
  t.innerHTML='<thead><tr><th scope="col">Thème, section, chapitre</th><th scope="col" title="Questions (filtres actifs compris)">Total</th><th scope="col" title="Déjà vues, à revoir aujourd’hui">À revoir</th>'+LEVELS.map((l,k)=>'<th scope="col" class="lv" title="'+LV_NAMES[k]+'"><i class="dot l'+k+'"></i>'+l+'</th>').join("")+'</tr></thead>';
  const tb=document.createElement("tbody");
  const line=(title,chs,depth,toggle)=>{
    const c=lvCounts(chs),tr=document.createElement("tr");tr.className="d"+depth;
    const th=document.createElement("th");th.scope="row";if(c.avg>=0){th.className="lvrow l"+c.avg;th.title="Niveau moyen : "+LEVELS[c.avg]}
    if(toggle){const b=document.createElement("button");b.className="stog";b.setAttribute("aria-expanded",String(toggle.open));b.textContent=(toggle.open?"▾ ":"▸ ")+title;b.onclick=toggle.fn;th.append(b)}
    else th.append(document.createTextNode(title));
    if(c.total)th.append(lvBar(c));tr.append(th);
    const td=(x,cls)=>{const d=document.createElement("td");d.className="v"+(cls?" "+cls:"");d.textContent=x;tr.append(d)};
    td(c.total);td(c.review||"·",c.review?"due":"");c.n.forEach((x,k)=>td(x||"·","lv"+(x?"":" zero")));
    tb.append(tr);
  };
  line("Tout",allChaps(),0);
  themes.forEach(th=>{
    const open=openSt.has(th);
    line(th.nom,th.chapitres,0,{open,fn:()=>{open?openSt.delete(th):openSt.add(th);renderStats()}});
    if(!open)return;
    const tog=(x,title,chs,depth)=>{const o=openSt.has(x);line(title,chs,depth,{open:o,fn:()=>{o?openSt.delete(x):openSt.add(x);renderStats()}});return o};   // ligne repliable
    th.sections.forEach(sec=>{
      const d=sec.show?2:1;if(sec.show&&!tog(sec,sec.nom,sec.chapitres,1))return;
      sec.files.forEach(f=>{const e=sec.showFiles?d+1:d;if(sec.showFiles&&!tog(f,f.titre,f.chapitres,d))return;f.chapitres.forEach(c=>line(c.titre,[c],e))});
    });
  });
  t.append(tb);$("statbody").innerHTML="";$("statbody").append(t);
  $("stattip").textContent="Couleur d’une ligne : niveau moyen de ses questions. Une bonne réponse fait monter la question d’un niveau, une erreur la fait redescendre (révisée en avance, seule une erreur compte). Le QCM prend d’abord les questions à revoir aujourd’hui (J1, puis les jamais vues J0, puis J3, J7… à revoir), dans cet ordre strict : un niveau ne passe qu’une fois le précédent épuisé."+(filtersOn()?" Les filtres actifs sont pris en compte.":"");
}
function openStats(){renderStats();$("stat").classList.remove("hidden");$("statbg").classList.remove("hidden");$("statclose").focus()}
function closeStats(){if($("stat").classList.contains("hidden"))return;$("stat").classList.add("hidden");$("statbg").classList.add("hidden");if(!$("statbtn").classList.contains("hidden"))$("statbtn").focus()}
function showStatBtn(on){   // bouton sur l’accueil seulement, et seulement si le suivi est actif (serve.py)
  $("statbtn").classList.toggle("hidden",!on||!stats);
  if(stats){const c=lvCounts(allChaps());$("statbtn").textContent="📊 Suivi des révisions · "+c.review+" à revoir · "+c.n[0]+" nouvelle"+(c.n[0]>1?"s":"")}
}

// ----- Notions à connaître (notions/*.json, tirées des résumés) : une case « comprise » par notion -----
// Format : { "meta": { theme, section, titre, cours, resume, version }, "chapitres": [ { "titre", "notions": [ { "id", "notion", "contenu", "associe": ["…"] } ] } ] }
// En local, serve.py lit et complète mes-notions.json : { "notions": { "id de notion": { "ok": true, "date": "2026-12-11" } } }. En ligne : lecture seule.
const NOT_URL="mes-notions";
let notions=[];                 // [{theme, section, titre, chapitres:[{titre, notions:[{id, notion, contenu, associe}]}]}]
let notOk=null;                 // null : pas d’enregistrement (site en ligne ou fichier illisible) ; sinon { id: { ok, date } }
const openN=new Set();          // thèmes et cours dépliés dans le volet des notions (tout est replié au départ)
let notCnt=[];                  // compteurs affichés : [{el, ids}], remis à jour à chaque case cochée
function parseNotions(raw,file,warns){
  const str=v=>typeof v==="string"&&v.trim()?v.trim():"",m=raw&&raw.meta||{};
  if(!raw||!Array.isArray(raw.chapitres)){warns.push("« "+file+" » : notions non reconnues (attendu : { \"meta\", \"chapitres\": [ … ] })");return null}
  let sansId=0;
  const chapitres=raw.chapitres.map(c=>({titre:str(c&&c.titre),notions:(c&&Array.isArray(c.notions)?c.notions:[]).filter(n=>{if(n&&str(n.id)&&str(n.notion))return true;sansId++;return false})
    .map(n=>({id:str(n.id),notion:str(n.notion),contenu:str(n.contenu),associe:(Array.isArray(n.associe)?n.associe:[]).map(str).filter(Boolean)}))})).filter(c=>c.notions.length);
  if(sansId)warns.push("« "+file+" » : "+sansId+" notion(s) sans id ou sans titre, ignorée(s)");
  return chapitres.length?{theme:str(m.theme)||"Autres",section:str(m.section),titre:str(m.titre)||file.replace(/\.json$/i,""),chapitres}:null;
}
async function loadNotOk(warns){   // comme loadStats : 404 = site en ligne, lecture seule
  let r;try{r=await fetch(NOT_URL,{cache:"no-store"})}catch(e){return}
  if(!r.ok){if(r.status!==404)try{warns.push("Notions comprises non enregistrées : "+((await r.json()).erreur||"erreur "+r.status))}catch(e){};return}
  try{const d=await r.json();notOk=d&&typeof d.notions==="object"&&d.notions?d.notions:{}}catch(e){}
}
function saveNot(id,entry){
  const w=$("notwarn");
  fetch(NOT_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({[id]:entry})})
    .then(async r=>{if(!r.ok)throw new Error((await r.json().catch(()=>({}))).erreur||"erreur "+r.status);w.classList.add("hidden")})
    .catch(e=>{w.textContent="⚠ Case non enregistrée dans mes-notions.json ("+e.message+"). serve.py est-il toujours lancé ?";w.classList.remove("hidden")});
}
const isOk=id=>!!(notOk&&notOk[id]&&notOk[id].ok===true);
const notIds=x=>(x.chapitres||[x]).flatMap(c=>c.notions?c.notions.map(n=>n.id):[]);
const NPCT=[[25,0],[50,1],[75,2],[100,4]];   // % compris → couleur : jusqu’à 25 % rouge, 50 % orange, 75 % jaune, au-delà vert (couleurs --l0, --l1, --l2, --l4 du suivi)
function cntSpan(ids){   // compteur « k / n » + barre « % compris » (barre seulement en local, quand on peut cocher)
  const w=document.createElement("span");w.className="nprog";
  const s=document.createElement("span");s.className="ncnt";w.append(s);
  let f=null;if(notOk){const b=document.createElement("span");b.className="nbar";b.setAttribute("aria-hidden","true");f=document.createElement("i");b.append(f);w.prepend(b)}
  notCnt.push({el:s,bar:f,ids});return w;
}
function updNotCnt(){
  notCnt.forEach(({el,bar,ids})=>{
    const k=ids.filter(isOk).length,pc=ids.length?Math.round(k/ids.length*100):0;
    el.textContent=notOk?k+" / "+ids.length:ids.length+" notion"+(ids.length>1?"s":"");el.classList.toggle("full",!!notOk&&k===ids.length);   // en ligne : nombre de notions seulement
    if(bar){bar.style.width=pc+"%";bar.className="l"+NPCT.find(([m])=>pc<=m)[1];bar.parentNode.title=pc+" % compris"}
  });
  showNotBtn(!$("notbtn").classList.contains("hidden"));
}
function notGroup(parent,key,label,ids,depth,sub){   // groupe repliable : en-tête + contenu, ouvert ou fermé sans redessiner le volet (animation en CSS)
  const g=document.createElement("div");g.className="ngrp d"+depth+(openN.has(key)?" open":"");
  const b=document.createElement("button");b.className="stog ntog";b.setAttribute("aria-expanded",String(openN.has(key)));
  const t=document.createElement("span");t.className="nlab";t.append(label);if(sub){const s=document.createElement("small");s.textContent=sub;t.append(s)}
  b.append(t,cntSpan(ids));
  const body=document.createElement("div");body.className="nbody";const inner=document.createElement("div");body.append(inner);
  b.onclick=()=>{const o=!openN.has(key);o?openN.add(key):openN.delete(key);g.classList.toggle("open",o);b.setAttribute("aria-expanded",String(o))};
  g.append(b,body);parent.append(g);return inner;
}
function renderNotions(){   // thème › cours (section) › chapitre › notions, chacun pliable ; une case par notion ; dessiné une fois à l’ouverture du volet
  const box=$("notbody"),themesN=[...new Set(notions.map(f=>f.theme))];notCnt=[];box.innerHTML="";
  themesN.forEach(t=>{
    const fs=notions.filter(f=>f.theme===t),tin=notGroup(box,"t:"+t,t,fs.flatMap(notIds),0);
    fs.forEach(f=>{
      const fin=notGroup(tin,"f:"+t+"/"+f.titre,f.titre,notIds(f),1,f.section);
      f.chapitres.forEach(c=>{
        const cin=notGroup(fin,"c:"+t+"/"+f.titre+"/"+c.titre,c.titre||"Sans titre",notIds(c),2);   // chapitre pliable, avec ses notions
        c.notions.forEach(n=>{
          const l=document.createElement("label");l.className="nrow";
          const cb=document.createElement("input");cb.type="checkbox";cb.checked=isOk(n.id);cb.disabled=!notOk;
          cb.setAttribute("aria-label","Comprise : "+n.notion);
          cb.onchange=()=>{const e={ok:cb.checked,date:today()};notOk[n.id]=e;saveNot(n.id,e);l.classList.toggle("ok",cb.checked);updNotCnt()};
          const d=document.createElement("div"),b=document.createElement("b");b.textContent=n.notion;d.append(b);
          if(n.contenu){const p=document.createElement("div");p.textContent=n.contenu;d.append(p)}
          if(n.associe.length){const u=document.createElement("ul");n.associe.forEach(a=>{const li=document.createElement("li");li.textContent=a;u.append(li)});d.append(u)}
          l.classList.toggle("ok",cb.checked);l.append(cb,d);cin.append(l);
        });
      });
    });
  });
  updNotCnt();
  $("nottip").textContent=notOk?"Coche une notion quand tu la sais : elle est enregistrée dans mes-notions.json. Barres : part des notions comprises (rouge jusqu’à 25 %, orange jusqu’à 50 %, jaune jusqu’à 75 %, vert au-delà).":"Lecture seule : pour cocher les notions comprises, lance le site en local (python3 serve.py).";
}
function openNot(){renderNotions();$("notv").classList.remove("hidden");$("notbg").classList.remove("hidden");$("notclose").focus()}
function closeNot(){if($("notv").classList.contains("hidden"))return;$("notv").classList.add("hidden");$("notbg").classList.add("hidden");if(!$("notbtn").classList.contains("hidden"))$("notbtn").focus()}
function showNotBtn(on){   // bouton sur l’accueil seulement, et seulement s’il y a des notions
  const ids=notions.flatMap(notIds);
  $("notbtn").classList.toggle("hidden",!on||!ids.length);
  $("notbtn").textContent="🧠 Notions à connaître · "+(notOk?ids.filter(isOk).length+" / "+ids.length+" comprises":ids.length);
}

// ----- Accueil : arbre thèmes › sections › chapitres + panneau « Ton QCM » -----
function passBy(q,skip){   // une question passe si elle respecte tous les filtres (sauf celui qu’on ignore, pour compter les choix d’un menu)
  if(skip!=="mode"&&modeFilter!=="all"&&q.mode!==modeFilter)return false;
  if(skip!=="niv"&&nivOn.size&&!nivOn.has(q.niv))return false;   // des niveaux choisis écarte les questions sans niveau (anciens JSON)
  if(skip!=="def"&&defOnly&&!q.def)return false;
  if(skip!=="disc"&&!discOk(q))return false;
  if(skip!=="year"&&yearsOff.size>0&&q.source.refs.length&&!q.source.refs.some(r=>r.annee&&!yearsOff.has(r.annee)))return false;   // les années ne concernent que les annales (questions avec références) : il leur faut au moins une référence dans une année cochée ; les autres questions (générées…) ne sont pas touchées
  return true;
}
const pass=q=>passBy(q,"");
const discOk=q=>!q.disc||!discOff.has(q.disc);     // les disciplines ne concernent que les questions des fichiers d’annales
const nref=q=>q.times||q.source.refs.length;        // nombre de fois où la question est tombée (fichier d’annales : nombre de sujets où elle figure)
const filtersOn=()=>defOnly||modeFilter!=="all"||nivOn.size>0||discOff.size>0||yearsOff.size>0;
const qlist=c=>c.questions.filter(pass);          // questions d’un chapitre qui respectent le filtre d’origine
const qcount=cs=>cs.reduce((n,c)=>n+qlist(c).length,0);
const allChaps=()=>themes.flatMap(t=>t.chapitres);
const selected=()=>allChaps().filter(c=>sel.has(c));
function setAll(chs,on){chs.forEach(c=>on?sel.add(c):sel.delete(c))}
function toggleSet(set,x){set.has(x)?set.delete(x):set.add(x);renderTree()}
const courseOf=chs=>{const f=[...new Set(chs.filter(c=>!c.ann).map(c=>c.fichier))];return f.length===1&&f[0]?f[0]:""};   // le PDF d’un groupe, s’il n’y en a qu’un et que tous ses chapitres (hors annales) y sont rattachés
const todoTxt=chs=>{const l=chs.flatMap(c=>c.todo||[]);return l.length?l.length+" à corriger":""};   // questions d’annales "corrigee": false
const DOWN="m6 9 6 6 6-6",UP="m18 15-6-6-6 6";
function row(o){   // une ligne : flèche (ouvrir/fermer), case à cocher, titre, nombre de QCM, bouton Lancer
  const d=document.createElement("div");d.className="item lvl"+o.lvl+(o.checked||o.partial?" on":"");
  if(o.onChev){
    const v=document.createElement("button");v.className="chev";v.setAttribute("aria-expanded",String(o.open));
    v.setAttribute("aria-label",(o.open?"Fermer ":"Ouvrir ")+o.title);
    v.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(o.open?UP:DOWN)+'"/></svg>';
    v.onclick=o.onChev;d.append(v);
  }else{const s=document.createElement("span");s.className="sp";d.append(s)}
  const c=document.createElement("input");c.type="checkbox";c.checked=!!o.checked;c.indeterminate=!!o.partial;c.setAttribute("aria-label",o.title);c.onchange=o.onToggle;
  const m=document.createElement("div");m.className="main";m.onclick=o.onMain;
  const t=document.createElement("strong");t.textContent=o.title;m.append(t);
  if(o.sub){const x=document.createElement("small");x.textContent=o.sub;m.append(x)}
  const n=document.createElement("span");n.className="cnt";n.textContent=o.count+" QCM";
  const p=document.createElement("button");p.className="play";p.textContent="▶ Lancer";p.disabled=o.count===0;p.onclick=o.onPlay;
  let k=null;
  if(o.sujet){k=document.createElement("button");k.className="play crs";k.textContent="📝 Sujet";k.title="Refaire le sujet en entier, dans l’ordre du livret";k.setAttribute("aria-label","Refaire le sujet : "+o.title);k.disabled=!o.sujetN;k.onclick=o.sujet}   // à la place de « Cours » (les annales n’en ont pas)
  else if(o.course){k=document.createElement("button");k.className="play crs";k.textContent="📖 Cours";k.title="Consulter le cours";k.setAttribute("aria-label","Ouvrir le cours : "+o.title);k.onclick=()=>openCourseMenu(o.course)}
  d.append(c,m,n,...(k?[k]:[]),p);return d;
}
function renderTree(){
  const L=$("treelist");L.innerHTML="";
  const ck=(chs)=>{const k=chs.filter(c=>sel.has(c)).length;return{k,all:chs.length>0&&k===chs.length,partial:k>0&&k<chs.length}};
  themes.forEach(t=>{
    const a=ck(t.chapitres),opened=openT.has(t);
    L.append(row({lvl:0,open:opened,onChev:()=>toggleSet(openT,t),checked:a.all,partial:a.partial,title:t.nom,course:courseOf(t.chapitres),
      sub:[t.description,t.sections.length>1?t.sections.length+" sections":"",t.chapitres.length+" chapitre(s)",todoTxt(t.chapitres),a.partial?a.k+" coché(s)":""].filter(Boolean).join(" · "),
      count:qcount(t.chapitres),onToggle:e=>{setAll(t.chapitres,e.target.checked);renderTree()},
      onMain:()=>toggleSet(openT,t),onPlay:()=>launch(t.chapitres)}));
    if(!opened)return;
    t.sections.forEach(sec=>{
      const sOpen=!sec.show||openS.has(sec);   // sans en-tête de section, son contenu est directement visible
      if(sec.show){
        const b=ck(sec.chapitres);
        L.append(row({lvl:1,open:sOpen,onChev:()=>toggleSet(openS,sec),checked:b.all,partial:b.partial,title:sec.nom,course:courseOf(sec.chapitres),
          sub:[sec.description,sec.showFiles?sec.files.length+" cours":"",sec.chapitres.length+(sec.ann?" sujet(s)":" chapitre(s)"),todoTxt(sec.chapitres),b.k>0?b.k+" coché(s)":""].filter(Boolean).join(" · "),count:qcount(sec.chapitres),
          onToggle:e=>{setAll(sec.chapitres,e.target.checked);renderTree()},onMain:()=>toggleSet(openS,sec),onPlay:()=>launch(sec.chapitres)}));
      }
      if(!sOpen)return;
      const l=sec.show?2:1;
      sec.files.forEach(fl=>{
        let cl=l;
        if(sec.showFiles){   // plusieurs cours dans la même section : un sous-groupe par titre
          const c=ck(fl.chapitres),fOpen=openF.has(fl);
          L.append(row({lvl:l,open:fOpen,onChev:()=>toggleSet(openF,fl),checked:c.all,partial:c.partial,title:fl.titre,course:courseOf(fl.chapitres),
            sub:[fl.description,fl.chapitres.length+(sec.ann?" sujet(s)":" chapitre(s)"),todoTxt(fl.chapitres),c.k>0?c.k+" coché(s)":""].filter(Boolean).join(" · "),count:qcount(fl.chapitres),
            onToggle:e=>{setAll(fl.chapitres,e.target.checked);renderTree()},onMain:()=>toggleSet(openF,fl),onPlay:()=>launch(fl.chapitres)}));
          if(!fOpen)return;
          cl=l+1;
        }
        fl.chapitres.forEach(c=>L.append(row({lvl:cl,checked:sel.has(c),title:c.titre,count:qlist(c).length,
          ...(c.ann?{sujet:()=>launchSujet(c),sujetN:sujetQs(c).length,sub:c.todo.length?"À corriger, pas encore proposée"+(c.todo.length>1?"s":"")+" : "+c.todo.join(", "):""}:{}),
          onToggle:e=>{setAll([c],e.target.checked);renderTree()},onMain:()=>{setAll([c],!sel.has(c));renderTree()},onPlay:()=>launch([c])})));
      });
    });
  });
  renderPanel();
}
function chipGroups(){   // résumé de la sélection : un thème, une section ou un cours entier = une étiquette, sinon chapitre par chapitre
  const out=[];
  themes.forEach(t=>{
    const inc=t.chapitres.filter(c=>sel.has(c));
    if(!inc.length)return;
    if(inc.length===t.chapitres.length){out.push({label:t.nom,chs:inc});return}
    t.sections.forEach(s=>{
      const k=s.chapitres.filter(c=>sel.has(c));
      if(!k.length)return;
      if(s.show&&k.length===s.chapitres.length){out.push({label:t.nom+" › "+s.nom,chs:k});return}
      s.files.forEach(f=>{
        const kf=f.chapitres.filter(c=>sel.has(c));
        if(!kf.length)return;
        const base=[t.nom,...(s.show?[s.nom]:[]),...(s.showFiles?[f.titre]:[])];
        if(s.showFiles&&kf.length===f.chapitres.length)out.push({label:base.join(" › "),chs:kf});
        else kf.forEach(c=>out.push({label:[...base,c.titre].join(" › "),chs:[c]}));
      });
    });
  });
  return out;
}
function renderPanel(){
  const cs=selected(),n=qcount(cs);
  renderSrc(cs);
  $("selinfo").textContent=n?cs.length+" chapitre(s) · "+n+" QCM disponible(s)"+(filtersOn()?" · filtres actifs":""):cs.length?"Aucun QCM ne correspond à ces filtres.":"Rien de sélectionné : coche des thèmes, des sections ou des chapitres, ou utilise « ▶ Lancer » sur une ligne.";
  $("chips").innerHTML="";
  chipGroups().forEach(g=>{
    const c=document.createElement("span");c.className="chip";c.append(document.createTextNode(g.label));
    const b=document.createElement("button");b.textContent="×";b.setAttribute("aria-label","Retirer "+g.label);
    b.onclick=()=>{setAll(g.chs,false);renderTree()};c.append(b);$("chips").append(c);
  });
  updateStart();
}
function renderSrc(cs){   // filtres : chaque choix affiche le nombre de QCM obtenu sur la sélection (ou sur tout si rien n’est coché), en tenant compte des autres filtres
  const all=allChaps().flatMap(c=>c.questions),hasRefs=all.some(q=>q.source.refs.length);
  $("annset").classList.toggle("hidden",!hasRefs&&!yearsOff.size);      // filtres d’annales : seulement si les données ont des références
  const base=(cs.length?cs:allChaps()).flatMap(c=>c.questions);
  const pm=base.filter(q=>passBy(q,"mode")),mb=$("moderow");
  mb.classList.toggle("hidden",new Set(all.map(q=>q.mode)).size<2&&modeFilter==="all");   // inutile si toutes les questions ont le même mode
  btnGroup(mb,MODES,v=>modeFilter===v,v=>v==="all"?pm.length:pm.filter(q=>q.mode===v).length,v=>{modeFilter=v;renderTree()});   // un bouton par type d’entraînement, avec le nombre de QCM obtenu
  const pn=base.filter(q=>passBy(q,"niv"));
  $("nivrow").classList.toggle("hidden",!all.some(q=>q.niv)&&!nivOn.size);   // seulement si des questions ont un niveau
  btnGroup($("nivrow"),NIVS,v=>v==="all"?!nivOn.size:nivOn.has(v),v=>v==="all"?pn.length:pn.filter(q=>q.niv===v).length,v=>{if(v==="all")nivOn.clear();else{nivOn.has(v)?nivOn.delete(v):nivOn.add(v);if(nivOn.size===3)nivOn.clear()}renderTree()});   // niveaux : plusieurs à la fois (base + consolidation…) ; « Tous niveaux » les décoche ; les 3 cochés = tous
  $("defrow").classList.toggle("hidden",!all.some(q=>q.def)&&!defOnly);   // seulement si des questions sont marquées "definition"
  $("defonly").checked=defOnly;$("defcnt").textContent=" · "+base.filter(q=>q.def&&passBy(q,"def")).length+" QCM";
  const py=base.filter(q=>passBy(q,"year")),box=$("yrlist"),fo=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.yr:undefined;
  box.innerHTML="";   // une case par année, avec le nombre de QCM concernés
  yearList().forEach(y=>{
    const n=py.filter(q=>q.source.refs.some(r=>r.annee===y)).length;
    const l=document.createElement("label");l.className="chk yr";
    const c=document.createElement("input");c.type="checkbox";c.checked=!yearsOff.has(y);c.dataset.yr=y;
    c.onchange=()=>{c.checked?yearsOff.delete(y):yearsOff.add(y);renderTree()};
    l.append(c,document.createTextNode(y+" · "+n));box.append(l);
    if(fo===y)c.focus();   // le clavier garde sa place après le rafraîchissement
  });
  const pd=base.filter(q=>passBy(q,"disc")),db=$("dslist"),fd=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.ds:undefined;
  $("dsbox").classList.toggle("hidden",!discs.size);
  db.innerHTML="";   // une case par discipline d’annales, avec le nombre de QCM concernés
  [...discs].sort((a,b)=>a.localeCompare(b,"fr")).forEach(d=>{
    const n=pd.filter(q=>q.disc===d).length,l=document.createElement("label");l.className="chk yr";
    const c=document.createElement("input");c.type="checkbox";c.checked=!discOff.has(d);c.dataset.ds=d;
    c.onchange=()=>{c.checked?discOff.delete(d):discOff.add(d);renderTree()};
    l.append(c,document.createTextNode(d+" · "+n));db.append(l);if(fd===d)c.focus();
  });
}
function btnGroup(box,list,on,cnt,pick){   // rangée de boutons (type d’entraînement : un seul ; niveau : plusieurs), chacun avec son nombre de QCM ; on(v) : bouton enfoncé ; le clavier garde sa place
  const a=document.activeElement,fk=a&&a.parentNode===box?a.dataset.v:undefined;
  box.innerHTML="";
  list.forEach(([v,t])=>{
    const b=document.createElement("button");b.dataset.v=v;b.setAttribute("aria-pressed",String(on(v)));
    const s=document.createElement("small");s.textContent=cnt(v)+" QCM";b.append(document.createTextNode(t),s);
    b.onclick=()=>pick(v);box.append(b);if(fk===v)b.focus();
  });
}
function updateStart(){
  const n=qcount(selected()),k=Math.min(Math.max(1,+$("nq").value||5),n);
  $("start").textContent=n?"Lancer le QCM · "+k+" question"+(k>1?"s":""):"Lancer le QCM";
  $("start").disabled=!n;
}
function showSetup(){
  $("setup").classList.remove("hidden");$("quiz").classList.add("hidden");$("end").classList.add("hidden");$("sub").classList.remove("hidden");
  $("curtheme").textContent="";$("curdesc").textContent="";$("err").textContent="";showProgBtn(true);showStatBtn(true);showNotBtn(true);renderTree();
}
function quizLabel(cs){   // ex. « Thème : Appareil respiratoire (Histologie) » ou « Thèmes : A · B »
  const parts=[];
  themes.forEach(t=>{
    const inc=t.chapitres.filter(c=>cs.includes(c));
    if(!inc.length)return;
    if(inc.length===t.chapitres.length){parts.push(t.nom);return}
    const names=[];
    t.sections.forEach(sec=>{
      const k=sec.chapitres.filter(c=>cs.includes(c));
      if(!k.length)return;
      if(sec.show&&k.length===sec.chapitres.length){names.push(sec.nom);return}
      sec.files.forEach(f=>{
        const kf=f.chapitres.filter(c=>cs.includes(c));
        if(!kf.length)return;
        if(sec.showFiles&&kf.length===f.chapitres.length)names.push(f.titre);else names.push(...kf.map(c=>(c.ann?"annales ":"")+c.titre));
      });
    });
    parts.push(t.nom+" ("+names.join(", ")+")");
  });
  return(parts.length>1?"Thèmes : ":"Thème : ")+parts.join(" · ");
}
function launch(cs){
  if(!qcount(cs)){$("err").textContent="Aucune question dans cette sélection.";return}
  whole=null;current=cs;start();
}
const sujetQs=c=>c.questions.filter(discOk);   // « Refaire un sujet » : toutes les questions corrigées, dans l’ordre du livret ; seul le filtre des disciplines s’applique
function launchSujet(c){
  if(!sujetQs(c).length){$("err").textContent="Aucune question corrigée dans ce sujet"+(discOff.size?" pour les disciplines cochées":"")+".";return}
  whole=c;current=[c];start();
}

function build(q,ordre){   // ordre : sujet refait en entier, les items d’un QCM d’annale repris tel quel gardent l’ordre du livret (ordre de leurs lettres)
  const G=q.bonnes.length,M=q.mauvaises.length,qrp=q.type==="qrp";
  const multi=q.type==="qcm";               // qcu et qrp : nombre de bonnes réponses fixé, jamais « Toutes les réponses précédentes sont fausses »
  const total=Math.min(PROPS,(qrp?q.n:multi?G:1)+M);   // nombre de propositions affichées
  const lo=Math.max(0,total-M);             // il faut assez de mauvaises pour compléter
  const hi=Math.min(G,total);
  const k=qrp?q.n:!multi?1:lo<=hi?rnd(lo,hi):hi;   // nombre de bonnes réponses : nb_bonnes tirées au hasard (qrp), une (qcu), nombre tiré au hasard (qcm)
  const m=Math.min(M,total-k);              // le reste : mauvaises réponses
  const mk=v=>a=>({t:a.reponse,why:a.explication,ok:v,annale:a.annale,key:a.id||"t:"+a.reponse,forms:[a.reponse,...(a.syn||[])]});   // key : clé de suivi (lettre, sinon le texte) · forms : formes acceptées d’une réponse écrite
  if(isOpen(q.type))return{src:q,type:q.type,n:G,question:q.question,path:q.path,cours:q.cours,source:q.source,opts:q.bonnes.map(mk(true)),typed:"",revealed:false,answered:false,skipped:false,sel:[],perfect:false};   // ouverte : tous les points clés, dans l’ordre du fichier
  if(written(q.type))return{src:q,type:q.type,n:G,question:q.question,path:q.path,cours:q.cours,source:q.source,opts:q.bonnes.map(mk(true)),typed:"",answered:false,skipped:false,sel:[],perfect:false};   // réponse écrite : toutes les réponses attendues
  const good=shuffle(q.bonnes).slice(0,k).map(mk(true));
  let opts;
  if(multi&&G===0){
    // Aucune bonne réponse dans le fichier (QCM d’annale dont tous les items sont faux) : « Toutes les réponses précédentes sont fausses » s’ajoute en dernier (4 items + elle ; au-delà de 4 items, l’un d’eux, tiré au hasard, n’est pas affiché)
    opts=[...shuffle(q.mauvaises).slice(0,PROPS-1).map(mk(false)),{t:NONE_TEXT,why:NONE_WHY,ok:true,key:"toutes-fausses"}];
  }else if(multi&&k===0&&m>=2){
    // Aucune bonne réponse tirée : la dernière proposition devient « Toutes les réponses précédentes sont fausses » (qui est alors la bonne réponse)
    const bad=shuffle(q.mauvaises).slice(0,m-1).map(mk(false));
    opts=[...bad,{t:NONE_TEXT,why:NONE_WHY,ok:true,key:"toutes-fausses"}];
  }else{
    const bad=shuffle(q.mauvaises).slice(0,m).map(mk(false));
    opts=shuffle([...good,...bad]);
    if(multi&&!q.telQuel&&k>=1&&m>=1&&Math.random()<NONE_PROB){
      // Au moins une bonne réponse : « Toutes les réponses précédentes sont fausses » est un piège, placé en dernier à la place d’une mauvaise réponse
      const drop=bad[rnd(0,bad.length-1)];
      opts=opts.filter(x=>x!==drop);
      opts.push({t:NONE_TEXT,why:NONE_WHY_FALSE,ok:false,key:"toutes-fausses"});
    }
  }
  if(ordre&&q.telQuel){const r=o=>o.key==="toutes-fausses"?"~":o.key;opts.sort((a,b)=>r(a).length-r(b).length||r(a).localeCompare(r(b)))}   // « a », « b »… puis « toutes fausses » en dernier
  return{src:q,type:q.type,n:k,question:q.question,path:q.path,cours:q.cours,source:q.source,opts,answered:false,skipped:false,sel:[],perfect:false};
}
function wshuffle(a){   // tirage au hasard favorisant les questions les plus souvent tombées (poids = 1 + 2 × nombre de références)
  return a.map(q=>({q,k:Math.pow(Math.random(),1/(1+2*nref(q)))})).sort((x,y)=>y.k-x.k).map(x=>x.q);
}
function filterLabel(){
  const p=[];
  if(defOnly)p.push("définitions");
  if(modeFilter!=="all")p.push(MODES.find(m=>m[0]===modeFilter)[1]);
  if(nivOn.size)p.push((nivOn.size>1?"niveaux ":"niveau ")+NIVS.filter(x=>nivOn.has(x[0])).map(x=>x[1].toLowerCase()).join(" + "));
  if(discOff.size)p.push(discLabel());
  if(yearsOff.size){const on=yearList().filter(y=>!yearsOff.has(y));p.push("annales "+(on.length===0?"(aucune année cochée)":on.length>3?on.length+" années":on.join(", ")))}
  if(favor)p.push("favorise les plus tombées");
  if(stats)p.push("répétition espacée");
  return p.length?" · "+p.join(" · "):"";
}
const discLabel=()=>{const on=[...discs].filter(d=>!discOff.has(d)).sort((a,b)=>a.localeCompare(b,"fr"));return"disciplines : "+(on.length?on.join(", "):"aucune")};
function start(){
  if(whole){   // sujet refait en entier : toutes ses questions, dans l’ordre, sans tirage ni limite de nombre
    quiz=sujetQs(whole).map(q=>build(q,true));
  }else{
    const qs=current.flatMap(qlist);
    const nq=Math.max(1,Math.min(+$("nq").value||5,qs.length));
    quiz=(stats?srsPick(qs,nq):(favor?wshuffle(qs):shuffle(qs)).slice(0,nq)).map(q=>build(q));   // suivi actif : répétition espacée
  }
  i=0;$("err").textContent="";closeCourse();closeProg();closeStats();closeNot();showProgBtn(false);showStatBtn(false);showNotBtn(false);$("statwarn").classList.add("hidden");
  $("curtheme").textContent=whole?"Sujet d’annales : "+whole.ann+" · "+whole.titre+(discOff.size?" · "+discLabel():""):quizLabel(current)+filterLabel();$("curdesc").textContent="";$("sub").classList.add("hidden");
  $("setup").classList.add("hidden");$("end").classList.add("hidden");$("quiz").classList.remove("hidden");
  show();
}
function renderNav(){
  $("nav").innerHTML="";
  quiz.forEach((q,n)=>{
    const b=document.createElement("button");
    b.className="sq"+(q.answered?(q.perfect?" ok":" ko"):q.known?" known":"")+(q.skipped&&!q.answered&&!q.known?" skip":"")+(n===i?" cur":"");
    b.textContent=n+1;b.title="Question "+(n+1)+(q.answered?(q.perfect?" : juste":" : fausse"):q.known?" : marquée connue":q.skipped?" : passée":"");b.onclick=()=>go(n);$("nav").append(b);
  });
}
function go(n){i=n;show()}
function show(){
  const q=quiz[i];
  $("count").textContent="Question "+(i+1)+" / "+quiz.length;
  $("q").textContent=q.question;$("qtags").textContent=q.path;renderSource(q.source);$("fb").textContent="";$("opts").innerHTML="";
  if(q.type==="qrp"){const t=document.createElement("span");t.className="badge qrp";t.textContent="QRP";t.title=q.n+" réponses attendues";$("qsrc").prepend(t);$("qsrc").classList.remove("hidden")}
  if(q.src.niv){const t=document.createElement("span");t.className="badge niv "+q.src.niv;t.textContent=nivName(q.src.niv);t.title="Niveau de la question";$("qsrc").append(t);$("qsrc").classList.remove("hidden")}
  if(stats&&q.src.id){const t=document.createElement("span"),l=q.lv?q.lv[0]:q.known?q.known[0]:lvl(q.src);t.className="badge lvb l"+l;t.textContent=LEVELS[l];t.title="Niveau de suivi : "+LV_NAMES[l];$("qsrc").append(t);$("qsrc").classList.remove("hidden")}
  $("qhint").textContent=isOpen(q.type)?(q.answered?"Points clés de la réponse.":q.revealed?"Coche les points clés que tu avais, puis valide.":"Réponds de tête ou écris ta réponse (elle n’est pas corrigée), puis affiche les points clés."):q.type==="qroc"?"Écris ta réponse.":q.type==="liste"?"Écris les "+q.n+" réponses, séparées par des virgules, dans n’importe quel ordre.":"Coche toutes les bonnes réponses.";
  $("seecourse").classList.toggle("hidden",!q.cours);   // annales : jamais de renvoi au cours
  if(q.cours&&!$("course").classList.contains("hidden"))openCourse(q.cours);   // volet déjà ouvert : il suit la question
  if(isOpen(q.type))showOpen(q);
  else if(written(q.type))showWritten(q);
  else q.opts.forEach((o,n)=>{
    const l=document.createElement("label");l.className="opt";
    const c=document.createElement("input");c.type="checkbox";
    const d=document.createElement("div");
    const s=document.createElement("span");s.textContent=o.t;d.append(s);
    if(q.answered){
      c.checked=q.sel[n];c.disabled=true;l.classList.add("locked");
      if(c.checked&&o.ok)l.classList.add("good");
      else if(c.checked&&!o.ok)l.classList.add("bad");
      else if(!c.checked&&o.ok)l.classList.add("missed");
      if(o.why){const w=document.createElement("div");w.className="why";w.textContent=(o.ok?"✓ Bonne réponse : ":"✗ Mauvaise réponse : ")+o.why;d.append(w)}
    }
    else if(q.known){c.disabled=true;l.classList.add("locked")}   // marquée connue : plus de réponse possible
    if(q.type==="qrp"&&!q.answered&&!q.known)c.onchange=()=>qrpLimit(q.n);
    l.append(c,d);$("opts").append(l);
  });
  if(q.type==="qrp"&&!q.answered&&!q.known)qrpLimit(q.n);
  if(q.answered){
    const nb=q.opts.filter(o=>o.ok).length,f=q.sel.filter(Boolean).length;
    $("fb").style.color=q.perfect?"var(--ok)":"var(--ko)";
    $("fb").textContent=isOpen(q.type)?(q.perfect?"✓ Tous les points clés.":"✗ "+f+" / "+nb+" point"+(nb>1?"s":"")+" clé"+(nb>1?"s":"")+"."):(q.perfect?"✓ Correct !":"✗ Incorrect.")+(written(q.type)?(q.type==="liste"?" "+f+" / "+nb+" trouvée"+(f>1?"s":"")+(q.extra.length?", "+q.extra.length+" en trop":"")+".":"")+(q.acc.some(Boolean)?" ⚠ Attention aux accents.":""):" "+(nb===0?"Il n’y avait aucune bonne réponse.":nb+" bonne(s) réponse(s) attendue(s)."));
    if(q.lv){const d=document.createElement("div");d.className="lvnote";const[a,b,keep]=q.lv;d.textContent=keep?"Révisée en avance : niveau "+LEVELS[a]+" inchangé, retour prévu le "+frDate(keep)+".":"Niveau "+LEVELS[a]+" → "+LEVELS[b]+" : la question revient dans "+DAYS[b]+" jour"+(DAYS[b]>1?"s":"")+".";$("fb").append(d)}
  }
  if(q.pushed){const[a,b]=q.pushed,d=document.createElement("div");d.className="lvnote";d.textContent="⏫ Poussée au niveau suivant : "+LEVELS[a]+" → "+LEVELS[b]+", la question revient dans "+DAYS[b]+" jours.";$("fb").append(d)}
  if(q.known){const[a,b]=q.known;$("fb").style.color="var(--muted)";$("fb").textContent="⏫ Marquée connue : niveau "+LEVELS[a]+" → "+LEVELS[b]+", la question revient dans "+DAYS[b]+" jours."}
  $("valid").classList.toggle("hidden",q.answered||!!q.known);$("valid").textContent=isOpen(q.type)&&!q.revealed?"Voir la réponse":"Valider";
  const kb=$("known"),top=lvl(q.src)>=TOP;kb.classList.toggle("hidden",!stats||!q.src.id||!!q.known||!!q.pushed);kb.disabled=top;   // aussi après réponse, une seule fois
  kb.title=top?"Déjà au niveau maximal (J30)":(q.answered?"Je la connais bien : pousser au niveau suivant (":"Je la connais bien : monter d’un niveau sans répondre (")+LEVELS[lvl(q.src)]+" → "+LEVELS[Math.max(2,lvl(q.src)+1)]+")"+(q.answered?"":", puis question suivante");
  $("next").textContent=q.answered||q.known?"Suivante →":"Passer →";
  $("prev").disabled=i===0;
  renderNav();
}
function showWritten(q){   // qroc / liste : champ de saisie ; après validation, chaque réponse attendue (trouvée ou oubliée) puis les saisies en trop
  const inp=document.createElement("input");inp.type="text";inp.id="win";inp.className="win";inp.value=q.typed;
  inp.autocomplete="off";inp.spellcheck=false;inp.setAttribute("autocapitalize","off");inp.setAttribute("autocorrect","off");inp.setAttribute("enterkeyhint","done");
  inp.setAttribute("aria-label",$("qhint").textContent);inp.placeholder=q.type==="liste"?"réponse 1, réponse 2, …":"Ta réponse";
  $("opts").append(inp);
  if(q.known&&!q.answered){inp.disabled=true;return}
  if(!q.answered){inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();validate()}};if(!isNarrow())inp.focus();return}   // Entrée valide
  inp.disabled=true;inp.classList.add(q.perfect?"good":"bad");
  const line=(cls,txt,why,warn)=>{
    const l=document.createElement("div");l.className="opt locked "+cls;const d=document.createElement("div");
    const s=document.createElement("span");s.textContent=txt;d.append(s);
    if(why){const w=document.createElement("div");w.className="why";w.textContent=why;d.append(w)}
    if(warn){const w=document.createElement("div");w.className="wwarn";w.textContent=warn;d.append(w)}
    l.append(d);$("opts").append(l);
  };
  q.opts.forEach((o,n)=>{const h=q.hit[n];
    line(h>=0?"good":"missed",o.t,(h>=0?"✓ Trouvée":q.type==="qroc"?"✗ Réponse attendue":"✗ Oubliée")+(o.why?" : "+o.why:""),q.acc[n]?"⚠ Acceptée, mais attention aux accents : tu as écrit « "+q.items[h]+" », on écrit « "+o.t+" ».":"")});
  q.extra.forEach(t=>line("bad","« "+t+" »","✗ "+(q.type==="qroc"?"Ta réponse ne correspond pas à la réponse attendue.":"Ne fait pas partie des réponses attendues.")));
}
function showOpen(q){   // ouverte : zone de texte libre (non corrigée) ; puis les points clés à cocher soi-même ; après validation, chaque point avec son explication
  const ta=document.createElement("textarea");ta.id="wopen";ta.className="win wopen";ta.value=q.typed||"";ta.rows=3;
  ta.placeholder="Ta réponse (facultatif)";ta.setAttribute("aria-label","Ta réponse, facultative et non corrigée");ta.disabled=q.revealed||!!q.known;ta.oninput=()=>q.typed=ta.value;
  if(!q.revealed&&!q.known||q.typed)$("opts").append(ta);   // après la révélation : gardée seulement si tu as écrit quelque chose, pour comparer
  if(!q.revealed)return;
  q.opts.forEach((o,n)=>{
    const l=document.createElement("label");l.className="opt";
    const c=document.createElement("input");c.type="checkbox";
    const d=document.createElement("div");const s=document.createElement("span");s.textContent=o.t;d.append(s);
    if(q.answered){c.checked=q.sel[n];c.disabled=true;l.classList.add("locked",q.sel[n]?"good":"missed");
      const w=document.createElement("div");w.className="why";w.textContent=(q.sel[n]?"✓ Je l’avais":"✗ Oublié")+(o.why?" : "+o.why:"");d.append(w)}
    l.append(c,d);$("opts").append(l);
  });
}
function qrpLimit(n){   // QRP : une fois n cases cochées, les autres sont grisées (décocher les libère)
  const cs=[...$("opts").querySelectorAll("input")],full=cs.filter(c=>c.checked).length>=n;
  cs.forEach(c=>{c.disabled=full&&!c.checked;c.closest("label").classList.toggle("full",c.disabled)});
}
function renderSource(s){   // pastille d’origine + références d’annales
  const b=$("qsrc");b.innerHTML="";
  if(!s||s.key==="inconnue"||s.key==="cours"){b.classList.add("hidden");return}   // question de cours : pas de pastille d’origine
  b.classList.remove("hidden");
  const t=document.createElement("span");t.className="badge "+s.key;t.textContent=(s.key==="annale"?"📚 ":s.key==="genere"?"✨ ":"")+s.label;b.append(t);
  if(s.refs.length){
    const r=document.createElement("span");r.className="refs";
    r.textContent=s.refs.map(x=>[x.sujet,x.annee,x.session?"session "+x.session:"",x.qcm?"QCM "+x.qcm:"",x.numero?(x.discipline?x.discipline+" ":"")+"n° "+x.numero:""].filter(Boolean).join(" ")).join(" · ");b.append(r);
  }
}
function validate(){
  const q=quiz[i];if(q.answered||q.known)return;
  if(isOpen(q.type)&&!q.revealed){q.typed=$("wopen").value;q.revealed=true;show();return}   // 1er clic : affiche les points clés à cocher
  if(isOpen(q.type)){   // juste si tous les points clés sont cochés ; un point non coché compte comme « oublié » dans le suivi
    q.sel=[...$("opts").querySelectorAll("input")].map(c=>c.checked);q.perfect=q.sel.every(Boolean);
  }else if(written(q.type)){   // réponse écrite : juste si toutes les réponses attendues sont trouvées, sans saisie en trop
    q.typed=$("win").value;Object.assign(q,wMatch(wSplit(q.typed,q.type==="liste"),q.opts));
    q.sel=q.hit.map(h=>h>=0);q.perfect=q.sel.every(Boolean)&&!q.extra.length;   // sel : sert au suivi (réponse oubliée = « oubliée »)
  }else{
    q.sel=[...$("opts").querySelectorAll("input")].map(c=>c.checked);
    q.perfect=q.opts.every((o,n)=>o.ok===q.sel[n]);
  }
  q.answered=true;record(q);show();
}
function nextTarget(){
  for(let d=1;d<quiz.length;d++){const j=(i+d)%quiz.length;if(!quiz[j].answered&&!quiz[j].known)return j}
  return -1;
}
function next(){
  const q=quiz[i];
  if(!q.answered)q.skipped=true;
  const t=nextTarget();
  if(t>=0)go(t);
  else if(q.answered||q.known)finish();
  else{renderNav();$("fb").style.color="var(--muted)";$("fb").textContent="C’est la dernière question sans réponse : réponds-y, ou clique sur « Terminer »."}
}
function finish(){
  const ok=quiz.filter(q=>q.perfect).length,kn=quiz.filter(q=>q.known).length,un=quiz.filter(q=>!q.answered&&!q.known).length,tot=quiz.length-kn;   // marquées connues : hors score
  closeCourse();$("quiz").classList.add("hidden");$("end").classList.remove("hidden");
  $("score").textContent=tot?"Score : "+ok+" / "+tot+" ("+Math.round(ok/tot*100)+" %)":"Toutes les questions ont été marquées connues.";
  $("unans").textContent=[un?un+" question(s) sans réponse.":"",kn?kn+" question(s) marquée(s) connue(s), hors score.":""].filter(Boolean).join(" ");
  const g=new Map();   // résultats par origine (annale / généré…)
  quiz.filter(q=>!q.known).forEach(q=>{const x=g.get(q.source.key)||{n:0,ok:0,un:0};x.n++;if(q.perfect)x.ok++;if(!q.answered)x.un++;g.set(q.source.key,x)});
  const bs=$("bysrc");bs.innerHTML="";
  if(g.size>1){
    const h=document.createElement("strong");h.textContent="Par origine";bs.append(h);
    [...g.keys()].sort(srcSort).forEach(k=>{const x=g.get(k),d=document.createElement("div");
      d.textContent=(srcLabels.get(k)||k)+" : "+x.ok+" / "+x.n+" juste(s)"+(x.n-x.un?" ("+Math.round(x.ok/(x.n-x.un)*100)+" % des questions répondues)":"")+(x.un?" · "+x.un+" sans réponse":"");bs.append(d)});
  }
  const lv=quiz.map(q=>q.pushed?[q.lv?q.lv[0]:q.pushed[0],q.pushed[1]]:q.lv||q.known).filter(Boolean),up=lv.filter(x=>x[1]>x[0]).length,down=lv.filter(x=>x[1]<x[0]).length;   // marquées connues comprises
  if(lv.length){const d=document.createElement("div");d.textContent="Suivi : "+up+" question(s) montée(s) d’un niveau, "+down+" redescendue(s)"+(lv.length-up-down?", "+(lv.length-up-down)+" inchangée(s)":"")+".";bs.append(d)}
  const ko=quiz.map((q,n)=>q.answered&&!q.perfect?"n°"+(n+1)+" "+q.question:null).filter(Boolean);
  $("miss").textContent=ko.length?"À revoir : "+ko.join(" · "):(un?"":"Sans faute, bravo !");
}

// ----- Volet « Cours » : le passage est cherché dans tout le PDF, qui s’ouvre à sa page, passage surligné (introuvable : début du PDF) -----
// Recherche d’un texte dans les éléments de texte d’une page PDF (accents, majuscules, espaces et césures ignorés).
// Renvoie les morceaux à surligner : [{i: numéro de l’élément, k0, k1: positions des caractères}]
function normChars(s){
  return[...s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’‘ʼ´`]/g,"'").replace(/[‐‑–—−]/g,"-")].filter(c=>!/\s/.test(c)&&c!=="\u00ad");
}
function matchSpans(items,term){
  const t=normChars(term);if(!t.length)return[];
  const text=[],src=[];
  items.forEach((it,idx)=>{
    if(typeof it.str!=="string")return;
    const s=it.str,hyph=it.hasEOL&&s.length>1&&/[-\u00ad]$/.test(s);   // mot coupé en fin de ligne : on ignore le tiret
    for(let k=0;k<s.length;k++){
      if(hyph&&k===s.length-1)break;
      normChars(s[k]).forEach(c=>{text.push(c);src.push({i:idx,k})});
    }
  });
  const hay=text.join(""),needle=t.join(""),found=[];
  let from=0;
  while(true){
    const p=hay.indexOf(needle,from);if(p<0)break;
    const byItem=new Map();
    for(let j=p;j<p+needle.length;j++){
      const {i:ii,k}=src[j],cur=byItem.get(ii);
      byItem.set(ii,cur?{k0:Math.min(cur.k0,k),k1:Math.max(cur.k1,k)}:{k0:k,k1:k});
    }
    byItem.forEach((v,ii)=>found.push({i:ii,k0:v.k0,k1:v.k1}));
    from=p+needle.length;
  }
  return found;
}
let pdfLibP=null;
const pdfDocs=new Map();
let cv={file:"",page:1,target:1,term:"",hint:0,found:false,token:0,zoom:1};   // zoom : 1 = largeur du volet · hint : page d’un ancien JSON, essayée en premier · found : passage trouvé à la page target
const termPage=new Map();    // PDF + passage → page où il se trouve (0 : introuvable), pour ne chercher qu’une fois
const pageTexts=new Map();   // PDF + page → éléments de texte de la page (lus une seule fois)
async function pageText(doc,p){const k=cv.file+"#"+p;if(!pageTexts.has(k))pageTexts.set(k,(await(await doc.getPage(p)).getTextContent()).items);return pageTexts.get(k)}
async function findPage(doc,term,hint){   // la page indiquée d’abord (anciens JSON), puis toutes les autres dans l’ordre ; même normalisation que le surlignage
  const order=[...(hint>=1&&hint<=doc.numPages?[hint]:[])];for(let p=1;p<=doc.numPages;p++)if(p!==hint)order.push(p);
  for(const p of order)if(matchSpans(await pageText(doc,p),term).length)return p;
  return 0;
}
let big=false;                                            // volet agrandi (plein écran sur ordinateur)
function loadPdfJs(){
  if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
  if(!pdfLibP)pdfLibP=new Promise((res,rej)=>{
    const s=document.createElement("script");s.src=PDFJS_CDN+"pdf.min.js";
    s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_CDN+"pdf.worker.min.js";res(window.pdfjsLib)};
    s.onerror=()=>{pdfLibP=null;rej(new Error("la bibliothèque d’affichage des PDF n’a pas pu être chargée"))};
    document.head.append(s);
  });
  return pdfLibP;
}
function openCourse(c){
  $("course").classList.remove("hidden");$("quiz").classList.add("course-open");
  cv.file=c.fichier;cv.term=c.surligner||"";cv.hint=c.page||0;cv.target=c.page||1;cv.found=false;
  $("cname").textContent=c.fichier.split("/").pop();
  showPage(cv.term?null:cv.target);   // null : chercher d’abord le passage
}
let cmenu=false;   // cours ouvert depuis l’accueil (en plein écran par-dessus la page) et non pendant un QCM
function placeCourse(inQuiz){const c=$("course"),t=document.querySelector(inQuiz?".qlayout":"main");if(c.parentNode!==t)t.append(c)}
function openCourseMenu(f){cv.zoom=1;placeCourse(false);cmenu=true;$("course").classList.add("menu");setBig(true,true);openCourse({fichier:f,page:1})}
function closeCourse(){cv.token++;setBig(false,true);cmenu=false;$("course").classList.remove("menu");$("course").classList.add("hidden");$("quiz").classList.remove("course-open");placeCourse(true)}
const isNarrow=()=>window.matchMedia&&window.matchMedia("(max-width:860px)").matches;
function setBig(on,quiet){   // agrandir / réduire le volet (le zoom revient à « ajusté à la largeur »)
  big=on;$("course").classList.toggle("big",on);$("cbig").textContent=on?"Réduire":"Agrandir";
  if(quiet)return;cv.zoom=1;showPage(cv.page);
}
function zoomBy(d){cv.zoom=Math.min(4,Math.max(0.5,Math.round((cv.zoom+d)*100)/100));showPage(cv.page,true)}
async function showPage(n,keep){
  const token=++cv.token,box=$("pdfpage");
  $("cnote").textContent="Chargement du cours…";
  try{
    const lib=await loadPdfJs();
    let doc=pdfDocs.get(cv.file);
    if(!doc){doc=await lib.getDocument(encodeURI(cv.file)).promise;pdfDocs.set(cv.file,doc)}
    if(token!==cv.token)return;
    if(n===null){   // ouverture sur un passage : sa page, sinon la page indiquée par un ancien JSON, sinon le début, sans message d’erreur
      const k=cv.file+"\n"+cv.term;
      if(!termPage.has(k)){$("cnote").textContent="Recherche du passage dans le cours…";const p=await findPage(doc,cv.term,cv.hint);termPage.set(k,p);if(token!==cv.token)return}
      cv.found=termPage.get(k)>0;n=cv.target=cv.found?termPage.get(k):cv.hint||1;
    }
    n=Math.min(Math.max(1,n),doc.numPages);cv.page=n;
    $("cnum").value=n;$("cnum").max=doc.numPages;$("ctotal").textContent=doc.numPages;$("cfit").textContent=Math.round(cv.zoom*100)+" %";
    $("cprev").disabled=n<=1;$("cnext").disabled=n>=doc.numPages;
    const page=await doc.getPage(n);
    const width=Math.max(280,$("pdfbody").clientWidth-24),base=page.getViewport({scale:1});
    const vp=page.getViewport({scale:Math.min(6,Math.min(3,width/base.width)*cv.zoom)}),ratio=window.devicePixelRatio||1;
    const canvas=document.createElement("canvas");
    canvas.width=Math.floor(vp.width*ratio);canvas.height=Math.floor(vp.height*ratio);
    canvas.style.width=vp.width+"px";canvas.style.height=vp.height+"px";
    await page.render({canvasContext:canvas.getContext("2d"),viewport:vp,transform:ratio!==1?[ratio,0,0,ratio,0,0]:null}).promise;
    if(token!==cv.token)return;
    box.innerHTML="";box.append(canvas);$("cnote").textContent="";if(!keep)$("pdfbody").scrollTop=0;
    if(cv.term&&cv.found&&n===cv.target){
      const items=await pageText(doc,n),rects=[];
      matchSpans(items,cv.term).forEach(sp=>{
        const it=items[sp.i],len=it.str.length||1,tr=it.transform,h=it.height||Math.hypot(tr[2],tr[3]);
        const x0=tr[4]+it.width*(sp.k0/len),x1=tr[4]+it.width*((sp.k1+1)/len);
        const a=vp.convertToViewportPoint(x0,tr[5]-h*0.2),b=vp.convertToViewportPoint(x1,tr[5]+h*0.85);
        rects.push({l:Math.min(a[0],b[0]),t:Math.min(a[1],b[1]),w:Math.abs(b[0]-a[0]),h:Math.abs(b[1]-a[1])});
      });
      rects.forEach(r=>{const d=document.createElement("div");d.className="hl";
        d.style.cssText="left:"+(r.l-2)+"px;top:"+(r.t-1)+"px;width:"+(r.w+4)+"px;height:"+(r.h+2)+"px";box.append(d)});
      if(rects.length&&!keep)box.querySelector(".hl").scrollIntoView({block:"center",inline:"center"});
    }
  }catch(e){
    if(token!==cv.token)return;
    $("pdfpage").innerHTML="";$("cnote").textContent="";
    const msg=document.createElement("span");msg.textContent="Impossible d’afficher le cours ici ("+e.message+"). ";
    const a=document.createElement("a");a.href=encodeURI(cv.file)+"#page="+(cv.target||1);a.target="_blank";a.rel="noopener";a.textContent="Ouvrir le PDF dans un nouvel onglet";
    $("cnote").append(msg,a);
  }
}

$("start").onclick=()=>launch(selected());$("valid").onclick=validate;$("next").onclick=next;$("known").onclick=know;
$("prev").onclick=()=>go(i-1);$("finish").onclick=finish;
$("review").onclick=()=>{$("end").classList.add("hidden");$("quiz").classList.remove("hidden");show()};
$("again").onclick=start;
$("back").onclick=showSetup;
$("selall").onclick=()=>{setAll(allChaps(),true);renderTree()};
$("selnone").onclick=()=>{sel.clear();renderTree()};
$("expall").onclick=()=>{themes.forEach(t=>{openT.add(t);t.sections.forEach(s=>{openS.add(s);s.files.forEach(f=>openF.add(f))})});renderTree()};
$("colall").onclick=()=>{openT.clear();openS.clear();openF.clear();renderTree()};
document.querySelectorAll(".step").forEach(b=>b.onclick=()=>{
  const inp=$(b.dataset.for);inp.value=Math.max(+inp.min||0,(+inp.value||0)+(+b.dataset.d));inp.dispatchEvent(new Event("input"));
});
$("nq").oninput=updateStart;
$("yrall").onclick=()=>{yearsOff.clear();renderTree()};
$("yrnone").onclick=()=>{years.forEach(y=>yearsOff.add(y));renderTree()};
$("dsall").onclick=()=>{discOff.clear();renderTree()};
$("dsnone").onclick=()=>{discs.forEach(d=>discOff.add(d));renderTree()};
$("favor").onchange=e=>{favor=e.target.checked};
$("defonly").onchange=e=>{defOnly=e.target.checked;renderTree()};
$("seecourse").onclick=()=>{const q=quiz[i];if(q&&q.cours)openCourse(q.cours)};
$("cclose").onclick=closeCourse;
$("cbig").onclick=()=>setBig(!big);
$("cminus").onclick=()=>zoomBy(-0.25);$("cplus").onclick=()=>zoomBy(0.25);
$("cfit").onclick=()=>{cv.zoom=1;showPage(cv.page,true)};
$("cnum").onchange=()=>showPage(Math.round(+$("cnum").value)||cv.page);
$("pdfpage").onclick=()=>{if(!big&&!isNarrow())setBig(true)};   // un clic sur la page agrandit le volet
document.addEventListener("keydown",e=>{   // clavier : ← → pages, + − zoom, Échap réduit
  if($("course").classList.contains("hidden"))return;
  const t=e.target,tag=t&&t.tagName;if(tag==="INPUT"||tag==="TEXTAREA"||(t&&t.isContentEditable))return;
  if(e.key==="Escape"){if(cmenu)closeCourse();else if(big)setBig(false)}
  else if(e.key==="ArrowLeft"){e.preventDefault();showPage(cv.page-1)}
  else if(e.key==="ArrowRight"){e.preventDefault();showPage(cv.page+1)}
  else if(e.key==="+"||e.key==="="){zoomBy(0.25)}
  else if(e.key==="-"){zoomBy(-0.25)}
});
$("progbtn").onclick=openProg;$("progclose").onclick=closeProg;$("progbg").onclick=closeProg;
$("statbtn").onclick=openStats;$("statclose").onclick=closeStats;$("statbg").onclick=closeStats;
$("notbtn").onclick=openNot;$("notclose").onclick=closeNot;$("notbg").onclick=closeNot;
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeProg();closeStats();closeNot()}});
$("cprev").onclick=()=>showPage(cv.page-1);
$("cnext").onclick=()=>showPage(cv.page+1);
init();
