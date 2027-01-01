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
    "label": "Jalon 0.6.3",
    "prefix": "academy-jalon06:",
    "path": "../test-jalon-06/",
    "sha": "b4adada9f9d13ecfbc83e4bcf8fcf1010131d0f8",
    "sourceVersion": "0.6.3"
  },
  {
    "label": "Progression 0.6.5",
    "prefix": "academy-progression065:",
    "path": "../test-progression/",
    "sha": "5ba2f90f0aedd6e1422d8c2bd0c53fa0ec66863c",
    "sourceVersion": "0.6.5"
  },
  {
    "label": "Progression 0.6.8",
    "prefix": "academy-progression068:",
    "path": "../test-progression-068/",
    "sha": "1d7a1f3f75ef5bffef171ba82966c92fc58fd84e",
    "sourceVersion": "0.6.8"
  },
  {
    "label": "Joy-Con 0.7a",
    "prefix": "academy-joycon069:",
    "path": "../test-joycon/",
    "sha": "438a526ce5e9f0c9936c74bdd3b1560f2af1f7f8",
    "sourceVersion": "0.7a"
  },
  {
    "label": "Metroidvania 0.7p",
    "prefix": "academy-metroidvania07:",
    "path": "../test-metroidvania-07/",
    "sha": "c1a04b38168abf4caf5272c42d2fef5b3e3866c8",
    "sourceVersion": "0.7p"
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
const levelNames=Object.freeze(['Forêt des ruines','Désert des temples','Cavernes de glace','Titan de glace','Jungle verticale','Gardien des lianes','Volcan des forges','Archipel céleste','Labyrinthe des ombres','Seigneur des ombres']);
const powerNames=Object.freeze({sword:'🗡️ Épée de feu',boots:'👢 Bottes du vent',dash:'⚡ Cristal de foudre',jump:'🪽 Plume magique',shield:'🛡️ Bouclier',magnet:'🧲 Aimant',lamp:'🏮 Lanterne',dive:'✦ Attaque plongeante',magic:'🔮 Orbe magique',healspell:'✚ Soin magique',climb:'🧗 Grimpe'});
const weaponNames=Object.freeze({iron:'Épée de fer',frost:'Lame du Titan',vine:'Marteau des lianes',shadow:'Faux des ombres',obsidian:'Lame volcanique',copper:'Sabre de cuivre',sky:'Lance céleste'});
const artNames=Object.freeze({ice:'Cœur du Titan',jungle:'Graine du Gardien',shadow:'Essence des ombres'});
const roomNames=Object.freeze({A:'Clairière',R:'Ruines centrales',C:'Falaise',H:'Canopée des anciens',G:'Grottes des racines',S:'Sanctuaire oublié',D:'Donjon'});
const roomBounds={A:[0,680],R:[680,2200],C:[2200,3840],H:[5940,6740],G:[7540,8340],S:[9140,9940],D:[3840,5140]};
const metroRooms={A:['Clairière',[0,360,600,550]],R:['Ruines centrales',[600,360,600,550]],C0:['Pied de la falaise',[1200,360,350,550]],G:['Galeries des racines',[0,910,1550,410]],H:['Canopée des messagers',[0,0,2300,360]],C1:['Crête de la falaise',[1550,360,750,360]],G2:['Aquifère',[1550,720,750,600]],S:['Sanctuaire',[2300,0,1400,1320]],'D0-crypt':['Crypte',[3700,0,500,1320]],'D0-service':['Galerie du refuge',[0,1320,4200,340]],D1:['Chambre du Gardien',[4200,0,430,1660]],E:['Sortie vers le désert',[4630,0,470,1660]]};
const requirements=['jump','dash','shield','sword','lamp','magnet','dive','magic','healspell'];
const own=(o,k)=>Object.hasOwn(o,k);
const named=(map,key,fallback)=>own(map,key)?map[key]:fallback;
const unique=a=>[...new Set(a)];
const avatar=x=>['⚔️','🛡️','🔮','🌿','🦊','⭐'].includes(x)?x:null;
function precisePlace(v,saves,edition){
 const w=v.world;if(edition.prefix===''||!w||!saves.validWorld?.(w,v.level)||v.level!==0)return null;
 const x=w.hero.x+13,y=w.hero.y+16,id=w.roomId;
 if(edition.prefix==='academy-preview:metro31-s3-slice3:play:'){
  if(w.graphRev!==33||w.revision!==33||typeof id!=='string'||!own(metroRooms,id))return null;
  const [name,[bx,by,bw,bh]]=metroRooms[id];return x>=bx&&x<bx+bw&&y>=by&&y<by+bh?name:null;
 }
 if(![1,2].includes(w.graphRev)||typeof id!=='string'||!own(roomBounds,id))return null;
 const [min,max]=roomBounds[id];return x>=min&&x<max?roomNames[id]:null;
}
// Métadonnées de sauvegarde : une édition doit avoir été ajoutée à la liste
// avec un écrivain D51 vérifié (SHA du HTML publié + namespace + identifiant).
// Aucune des 26 éditions historiques n'en dispose. Un champ ajouté à un
// ancien JSON, un résultat pédagogique ou une heure locale de lecture ne
// peuvent jamais devenir une date de sauvegarde reconnue.
function extractMetadata(v,edition,profileId,helpers={}){
 const none={lastSavedAt:null,playTimeMs:null,observedPlayMs:null,createdAt:null,lastSessionStartedAt:null,backupSavedAt:null,backupCopiedAt:null,saveKind:null};
 if(!v||v.schema!==2||!edition||edition.meta51Writer!=='daa-d51-v1'||typeof edition.meta51Edition!=='string'||!edition.meta51Edition||typeof edition.sha!=='string'||!/^[a-f0-9]{40}$/.test(edition.sha)||typeof edition.prefix!=='string'||edition.prefix.includes(':dev:')||typeof helpers.meta51?.validate!=='function')return none;
 const expectedPrefix=edition.meta51Edition==='root'?'':'academy-preview:'+edition.meta51Edition+':play:';if(edition.prefix!==expectedPrefix)return none;
 try{
  const verified=helpers.meta51.validate(v.saveMeta51,{profileId,sourceKind:'play',edition:edition.meta51Edition});
  if(!verified||verified.writer!=='daa-d51-v1'||verified.profileId!==profileId||verified.sourceKind!=='play'||verified.edition!==edition.meta51Edition)return none;
  // Deux garde-fous supplémentaires à l'affichage, sans inventer d'heure.
  const stamp=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString()===value?value:null;
  const observed=Number.isSafeInteger(verified.observedPlayMs)&&verified.observedPlayMs>=0?verified.observedPlayMs:null;
  return {lastSavedAt:stamp(verified.lastSavedAt),playTimeMs:verified.playTimeComplete===true?observed:null,observedPlayMs:observed,createdAt:stamp(verified.createdAt),lastSessionStartedAt:stamp(verified.lastSessionStartedAt),backupSavedAt:stamp(verified.backup?.savedAt),backupCopiedAt:stamp(verified.backup?.copiedAt),saveKind:['automatic','manual'].includes(verified.saveKind)?verified.saveKind:null};
 }catch(e){return none}
}
function describe(v,legacy,saves,edition,helpers,profileId){
 const h=object(v.history)?v.history:null;
 const merged=h&&object(legacy)?{...legacy,...h}:h;
 const hist=merged?Object.values(merged).filter(r=>object(r)&&typeof r.ok==='boolean'&&Number.isSafeInteger(r.tries)&&r.tries>=0):null;
 const events=Array.isArray(v.jan15State?.events)?v.jan15State.events:null;
 let dates=[];
 // An event day is not a timestamp of the save. Counts only accepted by the game engine.
 let recognized=null,program=null,reviews=null;
 try{
  if(helpers?.jan&&events){
   recognized=helpers.jan.clean(events);dates=recognized.map(e=>e.day);
   if(own(v.jan15State,'program'))program=helpers.jan.validateProgram(v.jan15State.program);
   if(program&&helpers.study&&object(v.study35State)&&edition.prefix.startsWith('academy-preview:conjugaison-defis-academie-')&&helpers.now!==undefined){
    const summary=helpers.study.summarize({state:v.study35State,events:recognized,history:h||{},program,now:helpers.now});
    if(summary.valid){const due=summary.rows.filter(r=>r.reviewDay!==null||r.reviewDue!==null).map(r=>({name:r.verb+' · '+r.tense,day:r.reviewDay,at:r.reviewDue,due:r.due}));reviews={due:summary.dueCount,scheduled:due.length,upcoming:due.sort((a,b)=>(a.at??Date.parse(a.day+'T00:00:00Z'))-(b.at??Date.parse(b.day+'T00:00:00Z'))).filter(r=>!r.due).slice(0,5)}}
   }
  }
 }catch(e){program=null;reviews=null}
 const reward=new Set(v.rewards),owned=new Set(v.owned),knownPowers=[...owned].filter(k=>k!=='climb'&&own(powerNames,k)).map(k=>powerNames[k]);
 if(v.climb)knownPowers.push(powerNames.climb);
 const metro=edition.prefix==='academy-preview:metro31-s3-slice3:play:';
 const progress=levelNames.map((name,i)=>({name,level:i+1,finished:reward.has('cleared:'+i),visited:reward.has('visited:'+i)||v.level===i,
  unlocked:edition.prefix!==''&&edition.sourceVersion!=='0.6.3'&&(i===0||(edition.prefix==='academy-preview:metro31-s3-slice3:play:'?i===1&&reward.has('cleared:0')&&owned.has('jump'):reward.has('cleared:'+(i-1))&&owned.has(requirements[i-1])))})).filter(l=>(!metro||l.level<=2)&&(l.finished||l.visited||l.unlocked));
 const bosses=[];if(reward.has('forest:donjon:guardian'))bosses.push('Gardien des racines');
 for(const [i,name] of [[3,'Titan de glace'],[5,'Gardien des lianes'],[9,'Seigneur des ombres']])if(!metro&&(reward.has(i)||reward.has('cleared:'+i)))bosses.push(name);
 const questNames={0:'Lys, herboriste',1:'Sahir, cartographe',2:'Neva, archiviste',4:'Mousse, botaniste',6:'Brann, forgeron',7:'Aëla, messagère',8:'Ombrel, veilleur'};
 const quests=Object.entries(questNames).filter(([id])=>reward.has('quest:'+id+':done')).map(([,name])=>name);
 const secretNames={'secret:forest':'Coffre des ailes','secret:skyforest':'Relique céleste','puzzle:forest':'Stèle des trois runes','puzzle:forest:water':'Écho des racines','puzzle:forest:beacons':'Balises des messagers','puzzle:forest:prism':'Prisme du souvenir','puzzle:bridge':'Pont activé','forest:gate:opened':'Porte du donjon ouverte','branch:0:0:relic':'Relique de la Canopée','branch:0:1:relic':'Relique des grottes','branch:0:2:relic':'Relique du Sanctuaire'};
 const secrets=Object.entries(secretNames).filter(([key])=>reward.has(key)).map(([,name])=>name);
 const moreRewards=unique(v.rewards.filter(x=>typeof x==='string'&&/^branch:[1-9]:[0-2]:relic$/.test(x))).map(k=>{const [,l,b]=k.split(':');return 'Relique — '+levelNames[+l]+' · branche '+(+b+1)});
 const historical=hist?{rows:hist.length,autonomous:hist.filter(r=>r.ok===true&&r.tries>0&&r.independent===true).length,unclassified:hist.filter(r=>r.ok===true&&r.tries>0&&r.independent!==true).length}:null;
 return {level:v.level+1,realm:levelNames[v.level],place:precisePlace(v,saves,edition),money:v.money,powers:knownPowers,
 unknownPowers:[...owned].filter(k=>!own(powerNames,k)||k==='climb'&&!v.climb).length,ore:props(v.ore),art:props(v.art)?.map(([id,n])=>[named(artNames,id,id),n]),weapon:v.weapon?named(weaponNames,v.weapon,'Équipement non identifié'):null,
 forged:unique(v.forged).filter(k=>own(weaponNames,k)).map(k=>weaponNames[k]),unknownForged:unique(v.forged).filter(k=>!own(weaponNames,k)).length,
 progress,bosses,quests,secrets:[...secrets,...moreRewards],historyRows:hist?.length??null,historical,
 pedagogicalDay:dates.length?dates.sort().at(-1):null,
 recorded:recognized?{autonomous:recognized.filter(e=>e.outcome==='autonomous').length,assisted:recognized.filter(e=>e.outcome==='assisted').length,error:recognized.filter(e=>e.outcome==='error').length}:null,
 studyCount:object(v.study35State?.cards)&&helpers.study?Object.keys(helpers.study.clean(v.study35State).cards).length:null,
 contextAvailable:object(v.context42State),diagnosticAvailable:object(v.diagnostic42State),program,reviews,
 // No historical edition persists total playtime or save timestamp. Do not derive either from tick, event dates or index order.
 ...extractMetadata(v,edition,profileId,helpers),format:v.schema};
}
function scan(storage,profiles,saves,helpers={}){
 if(!storage||typeof storage.getItem!=='function'||!profiles?.readIndex||!saves?.validateTransfer)throw Error('Inventaire non disponible');
 const entries=[],warnings=[];let keys=[];
 // Enumeration is bounded. Only exact known game-key values are subsequently read.
 if(typeof storage.key==='function'){
  const len=storage.length;if(!Number.isSafeInteger(len)||len<0||len>MAX_KEYS)warnings.push('Trop de clés locales ; recherche limitée aux profils indexés.');
  else for(let i=0;i<len;i++){const k=storage.key(i);if(typeof k==='string')keys.push(k)}
 }
 for(const edition of editions){
  let listed=[],indexRaw=null,activeRaw=null,indexOkay=true,activeDefault=false;
  const get=key=>storage.getItem(edition.prefix+key);
  const allowRead=key=>{if(key!=='academy-profiles-v1')throw Error('Clé index interdite');return get(key)};
  try{indexRaw=get('academy-profiles-v1');if(indexRaw!==null){const p=json(indexRaw);if(!Array.isArray(p)||p.length>MAX_PROFILES)throw Error('Index invalide');const idx=profiles.readIndex({getItem:allowRead});if(idx.raw!==indexRaw)throw Error('Index modifié');listed=idx.profiles.filter(p=>ID.test(p.id));}}
  catch(e){indexOkay=false;warnings.push(edition.label+' : liste des profils illisible ou modifiée, recherche des sauvegardes directes.');listed=[]}
  try{const raw=get('academy-active-v1');if(indexOkay&&raw===null)activeDefault=true;else if(indexOkay&&typeof raw==='string'&&ID.test(raw)&&listed.some(p=>p.id===raw))activeRaw=raw}catch(e){warnings.push(edition.label+' : profil actif indisponible.')}
  const byId=new Map(listed.map(p=>[p.id,{id:p.id,name:text(p.name,30)||'Profil sans nom',avatar:avatar(p.avatar),indexed:true}]));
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
    entries.push({name:p.name,avatar:p.avatar??null,active:activeDefault&&p.id==='legacy'&&!!a?true:activeRaw===null?null:activeRaw===p.id,activeDefault:activeDefault&&p.id==='legacy'&&!!a,source:edition.label,experimental:edition.prefix!=='',path:a&&indexOkay&&selected.compatibility==='save-original'&&!(edition.prefix==='academy-preview:metro31-s3-slice3:play:'&&selected.v.level>1)&&(p.indexed||p.id==='legacy')?edition.path:null,indexed:p.indexed||p.id==='legacy',storage:a?'principale':'secours',backupAvailable:!!b,compatibility:selected.compatibility,...describe(selected.v,legacy,saves,edition,helpers,p.id)});
   }catch(e){warnings.push(edition.label+' / '+p.name+' : lecture impossible. Aucune modification.')}
  }
 }
 return {entries,warnings,editions:editions.length};
}
return Object.freeze({editions,scan,extractMetadata});
});
