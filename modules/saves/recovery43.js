/* D43 — Inventaire local en lecture seule. Pas de migration ni de lecture automatique. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyRecovery43=api})(globalThis,()=>{'use strict';
const editions=Object.freeze([
  {
    "label": "Version stable d’origine",
    "prefix": "",
    "path": "../",
    "sha": "168bb58576f1047fc7a2c563f6a092ff7b2e8af9"
  },
  {
    "label": "Forêt — aperçu 01",
    "prefix": "academy-preview:foret-adulte-01:play:",
    "path": "../test-foret-adulte-01/",
    "sha": "1e1a01e44156c94af4cf2a3e877faf10b81c7cc2"
  },
  {
    "label": "Forêt — aperçu 02",
    "prefix": "academy-preview:foret-adulte-02:play:",
    "path": "../test-foret-adulte-02/",
    "sha": "21475124b05a4ba7e7a0a8916c8b96ed303321f4"
  },
  {
    "label": "Forêt — aperçu 03",
    "prefix": "academy-preview:foret-adulte-03:play:",
    "path": "../test-foret-adulte-03/",
    "sha": "b637a79a2a9ac7260c5505825bff43659e41fc14"
  },
  {
    "label": "Forêt — aperçu 04",
    "prefix": "academy-preview:foret-adulte-04:play:",
    "path": "../test-foret-adulte-04/",
    "sha": "0b2a544ede2daa76611a5b20ed5a197fff3ba0bc"
  },
  {
    "label": "Forêt — aperçu 05",
    "prefix": "academy-preview:foret-adulte-05:play:",
    "path": "../test-foret-adulte-05/",
    "sha": "b37f9c90c46f45fa25ab17ead52f172c0215c9e1"
  },
  {
    "label": "Forêt — aperçu 06",
    "prefix": "academy-preview:foret-adulte-06:play:",
    "path": "../test-foret-adulte-06/",
    "sha": "8160dfb87142e2754fa21b0839ea84e587dab507"
  },
  {
    "label": "Forêt — aperçu 07",
    "prefix": "academy-preview:foret-adulte-07:play:",
    "path": "../test-foret-adulte-07/",
    "sha": "a1872cd1a67f80bf3297cdf442f3e914ffe144fb"
  },
  {
    "label": "Forêt — aperçu 08",
    "prefix": "academy-preview:foret-adulte-08:play:",
    "path": "../test-foret-adulte-08/",
    "sha": "4288211f4777e78c339ce9d671c677ab2b027cde"
  },
  {
    "label": "Forêt — aperçu 09",
    "prefix": "academy-preview:foret-adulte-09:play:",
    "path": "../test-foret-adulte-09/",
    "sha": "b8a141d5d9c29478691d693c7a40ca4e179d9a2d"
  },
  {
    "label": "Forêt — aperçu 10",
    "prefix": "academy-preview:foret-adulte-10:play:",
    "path": "../test-foret-adulte-10/",
    "sha": "2c9bd1eca791815a8ef77c9534d67d18c2e1dbf6"
  },
  {
    "label": "Forêt — aperçu 11",
    "prefix": "academy-preview:foret-adulte-11:play:",
    "path": "../test-foret-adulte-11/",
    "sha": "0afe908da8110b22ec9046760e765ef35b239e4b"
  },
  {
    "label": "Forêt — aperçu 12",
    "prefix": "academy-preview:foret-adulte-12:play:",
    "path": "../test-foret-adulte-12/",
    "sha": "d8e8cfa053c5b758bcf3c079030698a5eb24a0cb"
  },
  {
    "label": "Forêt — aperçu 13",
    "prefix": "academy-preview:foret-adulte-13:play:",
    "path": "../test-foret-adulte-13/",
    "sha": "e4337966e593494398a8ea7b0d2185a3d98567e0"
  },
  {
    "label": "Forêt — aperçu 14",
    "prefix": "academy-preview:foret-adulte-14:play:",
    "path": "../test-foret-adulte-14/",
    "sha": "c81a3a0f7d963284a24ccb61e25366ebeed36b55"
  },
  {
    "label": "Metroidvania 01",
    "prefix": "academy-preview:metro31-s3-slice3:play:",
    "path": "../test-foret-metroidvania-01/",
    "sha": "1cec9f348d57132e90e0e954809f9574e6290f18"
  },
  {
    "label": "Conjugaison 15 janvier",
    "prefix": "academy-preview:conjugaison-15-jan-01:play:",
    "path": "../test-conjugaison-15-janvier-01/",
    "sha": "072ea62ac396005f60ed831f05dc20fefb4191ea"
  },
  {
    "label": "Défis de conjugaison 01",
    "prefix": "academy-preview:conjugaison-defis-01:play:",
    "path": "../test-conjugaison-defis-01/",
    "sha": "bf83b273ff932e2eef92902a4275676a005667c8"
  },
  {
    "label": "Académie de conjugaison 01",
    "prefix": "academy-preview:conjugaison-defis-academie-01:play:",
    "path": "../test-academie-conjugaison-01/",
    "sha": "59a87debffaf31b7f0b58f14f2ce0920a58cdc88"
  },
  {
    "label": "Académie de conjugaison 02",
    "prefix": "academy-preview:conjugaison-defis-academie-02:play:",
    "path": "../test-academie-conjugaison-02/",
    "sha": "780d85f7bd5a449d1aa58f86471ed27858f4b2de"
  },
  {
    "label": "Académie de conjugaison 03",
    "prefix": "academy-preview:conjugaison-defis-academie-03:play:",
    "path": "../test-academie-conjugaison-03/",
    "sha": "04ef2460051c2e1d53f429480384d24de4eefbd7"
  }
].map(Object.freeze));
const ID=/^(?:legacy|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
const MAX_RAW=2000000,MAX_PROFILES=200,MAX_KEYS=20000;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=(x,max=100)=>typeof x==='string'&&x.length<=max&&!/[\x00-\x1f\x7f]/.test(x)?x:null;
const number=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const json=raw=>{if(typeof raw!=='string'||raw.length>MAX_RAW)throw Error('Document local illisible');return JSON.parse(raw)};
const day=x=> typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
function props(v){if(!object(v))return null;const out=[];for(const [k,n] of Object.entries(v))if(text(k,80)&&number(n))out.push([k,n]);return out}
function readProgress(raw,saves){
 if(raw===null)return null;
 try{const v=json(raw);if(!object(v)||v.schema!==2||!number(v.money)||!Number.isInteger(v.level)||v.level<0||v.level>=10||!['forged','owned','credited'].every(k=>Array.isArray(v[k])&&v[k].length<=6000&&v[k].every(x=>text(x,256)))||!Array.isArray(v.rewards)||v.rewards.length>6000||!v.rewards.every(x=>typeof x==='string'?!!text(x,256):[3,5,9].includes(x))||!['ore','art'].every(k=>object(v[k])&&Object.entries(v[k]).every(([id,n])=>text(id,256)&&number(n)))||!object(v.history)||Object.keys(v.history).length>2000||!Object.values(v.history).every(h=>object(h)&&typeof h.ok==='boolean'&&Number.isSafeInteger(h.tries)&&h.tries>=0)||typeof v.climb!=='boolean'||!(v.weapon===null||text(v.weapon,256))||!(v.world===null||object(v.world)))return null;
  let compatibility='save-original';
  try{const transfer=saves.validateTransfer({format:'duo-adventure-academy',version:1,profile:{name:'Inventaire local'},save:v});if(transfer.save!==v)compatibility='verification-required'}catch(e){compatibility='verification-required'}
  // Additive pedagogical fields are never normalized here. A malformed envelope must not make a game look safely resumable.
  if(Object.hasOwn(v,'jan15State')&&(!object(v.jan15State)||!Array.isArray(v.jan15State.events)||!Array.isArray(v.jan15State.seen)))return null;
  if(Object.hasOwn(v,'study35State')&&(!object(v.study35State)||v.study35State.version!==1||!object(v.study35State.cards)))return null;
  if(Object.hasOwn(v,'context42State')&&(!object(v.context42State)||v.context42State.version!==1||!Array.isArray(v.context42State.seen)||!object(v.context42State.totals)))return null;
  if(Object.hasOwn(v,'diagnostic42State')&&(!object(v.diagnostic42State)||v.diagnostic42State.version!==1||!object(v.diagnostic42State.forms)))return null;
  return {v,compatibility}
 }catch(e){return null}
}
function describe(v,legacy){
 const h=object(v.history)?v.history:null;
 const merged=h&&object(legacy)?{...legacy,...h}:h;
 const hist=merged?Object.values(merged).filter(r=>object(r)&&typeof r.ok==='boolean'&&number(r.tries)):null;
 const events=Array.isArray(v.jan15State?.events)?v.jan15State.events:null;
 const dates=events?events.filter(e=>object(e)&&day(e.day)).map(e=>e.day):[];
 const recognized=events?events.filter(e=>object(e)&&['autonomous','assisted','error'].includes(e.outcome)):null;
 return {level:v.level+1,money:v.money,powers:Array.isArray(v.owned)?v.owned.filter(x=>text(x,80)):null,ore:props(v.ore),art:props(v.art),weapon:text(v.weapon,80),historyRows:hist?.length??null,
 pedagogicalDay:dates.length?dates.sort().at(-1):null,
 recorded:recognized?{autonomous:recognized.filter(e=>e.outcome==='autonomous').length,assisted:recognized.filter(e=>e.outcome==='assisted').length,error:recognized.filter(e=>e.outcome==='error').length}:null,
 studyCount:object(v.study35State?.cards)?Object.keys(v.study35State.cards).length:null,
 contextAvailable:object(v.context42State),diagnosticAvailable:object(v.diagnostic42State)};
}
function scan(storage,profiles,saves){
 if(!storage||typeof storage.getItem!=='function'||!profiles?.readIndex||!saves?.validateTransfer)throw Error('Inventaire non disponible');
 const entries=[],warnings=[];let keys=[];
 // Enumeration is bounded. Only exact known game-key values are subsequently read.
 if(typeof storage.key==='function'){
  const len=storage.length;if(!Number.isSafeInteger(len)||len<0||len>MAX_KEYS)warnings.push('Trop de clés locales ; recherche limitée aux profils indexés.');
  else for(let i=0;i<len;i++){const k=storage.key(i);if(typeof k==='string')keys.push(k)}
 }
 for(const edition of editions){
  let listed=[],indexRaw=null;
  const get=key=>storage.getItem(edition.prefix+key);
  const allowRead=key=>{if(key!=='academy-profiles-v1')throw Error('Clé index interdite');return get(key)};
  try{indexRaw=get('academy-profiles-v1');if(indexRaw!==null){const p=json(indexRaw);if(!Array.isArray(p)||p.length>MAX_PROFILES)throw Error('Index invalide');const idx=profiles.readIndex({getItem:allowRead});if(idx.raw!==indexRaw)throw Error('Index modifié');listed=idx.profiles.filter(p=>ID.test(p.id));}}
  catch(e){warnings.push(edition.label+' : liste des profils illisible ou modifiée, recherche des sauvegardes directes.');listed=[]}
  const byId=new Map(listed.map(p=>[p.id,{id:p.id,name:text(p.name,30)||'Profil sans nom',indexed:true}]));
  if(!byId.has('legacy'))byId.set('legacy',{id:'legacy',name:'Mon aventure',indexed:false});
  const base=edition.prefix+'academy-game04-';
  for(const key of keys){if(!key.startsWith(base))continue;const candidate=key.slice(base.length).replace(/-backup$/,'');if(candidate!=='legacy'&&ID.test(candidate)&&!byId.has(candidate)&&byId.size<MAX_PROFILES)byId.set(candidate,{id:candidate,name:'Profil non indexé',indexed:false})}
  for(const p of byId.values()){
   const key=profiles.profileKey(p.id);
   try{
    const primary=get(key),backup=get(key+'-backup');
    const a=readProgress(primary,saves),b=readProgress(backup,saves);
    if(!a&&!b){if(primary!==null||backup!==null)warnings.push(edition.label+' / '+p.name+' : sauvegarde incompatible ou illisible. Rien ne sera écrasé.');continue}
    const selected=a||b;let legacy=null;
    if(p.id==='legacy'){try{const raw=get('academy-school02');if(raw!==null){legacy=json(raw);if(!object(legacy))warnings.push(edition.label+' : ancien historique non lisible.')}}catch(e){warnings.push(edition.label+' : ancien historique non lisible.')}}
    // No data mutation, no recovery action, no transfer from scanner.
    entries.push({name:p.name,source:edition.label,path:a&&selected.compatibility==='save-original'&&(p.indexed||p.id==='legacy')?edition.path:null,indexed:p.indexed||p.id==='legacy',storage:a?'principale':'secours',backupAvailable:!!b,compatibility:selected.compatibility,...describe(selected.v,legacy)});
   }catch(e){warnings.push(edition.label+' / '+p.name+' : lecture impossible. Aucune modification.')}
  }
 }
 return {entries,warnings,editions:editions.length};
}
return Object.freeze({editions,scan});
});
