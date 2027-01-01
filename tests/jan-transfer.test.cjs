const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
require('../modules/saves/profiles.js');
require('../modules/saves/storage.js');
globalThis.window=globalThis;
require('../modules/lumea/school.js');
const jan32=require('../modules/lumea/adaptive/jan15.js').build(AcademySchool);
delete globalThis.window;
const transfer=require('../modules/saves/jan-transfer.js');
const {storageCode}=require('../tools/build-preview.cjs');
const profiles=globalThis.AcademyProfiles,saves=globalThis.AcademySaves;
const sourceId='11111111-1111-4111-8111-111111111111';
const candidate='22222222-2222-4222-8222-222222222222';
const p={id:sourceId,name:'Fictif',avatar:'🌿'},legacy={id:'legacy',name:'Mon aventure',avatar:'⚔️'};
const cardId='cueillir|indicatif présent|0',seenId='tenir|indicatif présent|1',otherId='voir|passé composé|2';
const event={cardId,day:'2027-01-02',outcome:'autonomous',mode:'practice',rule:null};
const goodSave=()=>({schema:2,difficulty:'expert',world:null,money:23,ore:{Fer:4},art:{},forged:['iron'],owned:['jump'],weapon:'iron',climb:false,credited:['0:5'],rewards:['puzzle:forest'],level:0,history:{[cardId]:{ok:true,tries:2,errors:1,independent:true,jan15Practice:true,jan15Autonomous:true,masteryDue:1799200000000}},jan15State:{events:[event],seen:[cardId,seenId]}});
function memory(entries=[]){const map=new Map(entries),reads=[],writes=[];return{map,reads,writes,getItem(k){reads.push(k);return map.get(k)??null},setItem(k,v){writes.push(k);map.set(k,String(v));},removeItem(k){writes.push(k);map.delete(k);}}}
const index=JSON.stringify([legacy,p]),key=profiles.profileKey(sourceId),destIndex=JSON.stringify([legacy]);
function fixture(id=sourceId,save=goodSave()){
 const sourceKey=profiles.profileKey(id);
 const source=memory([[profiles.indexKey,index],[profiles.activeKey,sourceId],[sourceKey,JSON.stringify(save)],[sourceKey+'-backup','backup original fictif'],[profiles.legacySchoolKey,JSON.stringify({[otherId]:{ok:true,tries:1},[cardId]:{ok:false,tries:1}})],['source-sentinel','intact']]);
 const target=memory([[profiles.indexKey,destIndex],[profiles.activeKey,'legacy'],[profiles.profileKey('legacy'),'target historique'],['target-sentinel','intact']]);
 const call=options=>transfer.copy({source:k=>source.getItem(k),target,sourceId:id,sourceIndexRaw:index,targetIndexRaw:destIndex,profiles,saves,jan32,randomUUID:()=>candidate,...options});
 return {source,target,call};
}
const snapshot=s=>[...s.map];
test('générateur : aucun accès au stockage à la création ; lecteur exact D33 jeu uniquement',()=>{
 const sourcePrefix='academy-preview:conjugaison-15-jan-01:play:';
 const data=memory([[sourcePrefix+profiles.indexKey,index],[sourcePrefix+key,'réponse'],['academy-game04','stable']]);
 const make=(namespace,devMode)=>vm.runInNewContext(storageCode(namespace)+'\n({storage:localStorage,source:typeof readD32Source===\'undefined\'?null:readD32Source})',{window:{localStorage:data},devMode});
 const normal=make('conjugaison-defis-01',false);assert.equal(data.reads.length,0);assert.equal(data.writes.length,0);
 assert.equal(make('conjugaison-defis-01',true).source,null);assert.equal(make('conjugaison-defis-02',false).source,null);assert.equal(make('conjugaison-15-jan-01',false).source,null);assert.equal(make('alpha',false).source,null);
 for(const bad of ['academy-game04-foo','academy-preview:conjugaison-15-jan-01:play:'+key,'academy-game04/../../x','academy-nal-fiction-v1','academy-active-v1\n','academy-game04-'+sourceId+'-whatever',null,{}])assert.throws(()=>normal.source(bad),/interdite/);
 assert.equal(data.reads.length,0);assert.equal(normal.source(profiles.indexKey),index);assert.equal(normal.source(key),'réponse');
 normal.storage.setItem(key,'nouveau');assert.equal(data.map.get(sourcePrefix+key),'réponse');assert.equal(data.map.get('academy-game04'),'stable');
 assert.deepEqual(data.writes,['academy-preview:conjugaison-defis-01:play:'+key]);assert.equal(normal.source.setItem,undefined);
});
test('liste lit uniquement index D32, copie un profil neuf avec progression, historique et journal identiques',()=>{
 const {source,target,call}=fixture(),before=snapshot(source),oldTarget=snapshot(target);
 const list=transfer.list(k=>source.getItem(k),profiles);assert.deepEqual(list,{indexRaw:index,profiles:[legacy,p]});assert.ok(source.reads.every(k=>k===profiles.indexKey));source.reads.length=0;
 const r=call();assert.equal(r.id,candidate);assert.equal(r.profile.name,'Copie du 15 janvier');assert.equal(r.profile.avatar,p.avatar);
 assert.deepEqual(JSON.parse(target.map.get(profiles.profileKey(candidate))),goodSave());
 assert.deepEqual(JSON.parse(r.indexRaw),[legacy,r.profile]);assert.equal(target.map.get(profiles.activeKey),'legacy');
 assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
 assert.ok(!source.reads.includes(profiles.legacySchoolKey)&&!source.reads.includes(profiles.profileKey('legacy')));
 assert.deepEqual(target.writes,[profiles.profileKey(candidate),profiles.indexKey]);
 for(const [k,v] of oldTarget)if(k!==profiles.indexKey)assert.equal(target.map.get(k),v);
});
test('copie legacy conserve son historique effectif, priorité au primaire conformément à la reprise D32',()=>{
 const {source,target,call}=fixture('legacy'),before=snapshot(source);
 call();const copy=JSON.parse(target.map.get(profiles.profileKey(candidate)));
 assert.deepEqual(copy.history[otherId],{ok:true,tries:1});
 assert.deepEqual(copy.history[cardId],goodSave().history[cardId]);assert.deepEqual(copy.jan15State,goodSave().jan15State);
 assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
});
test('corruption primaire ou journal : refus, aucun repli sur sauvegarde antérieure, aucun changement de cible',()=>{
 const badSaves=[{...goodSave(),schema:1},{...goodSave(),world:{hero:{}}},{...goodSave(),history:{bad:{ok:true,tries:-1}}},{...goodSave(),history:{bad:{ok:true,tries:1,texte:'interdit'}}},{...goodSave(),jan15State:{events:[{...event,day:'invalid'}],seen:[cardId]}},{...goodSave(),jan15State:{events:[event],seen:['voir|impératif présent|4']}},{...goodSave(),jan15State:{events:[event],seen:[cardId,cardId]}},{...goodSave(),owned:['jump','jump']}];
 for(const invalid of badSaves){const {source,target,call}=fixture(sourceId,invalid);source.map.set(key+'-backup',JSON.stringify(goodSave()));const old=snapshot(source),targetOld=snapshot(target);assert.throws(()=>call());assert.deepEqual(snapshot(target),targetOld);assert.deepEqual(snapshot(source),old);assert.deepEqual(source.writes,[]);}
 const {source,target,call}=fixture('legacy');source.map.set(profiles.legacySchoolKey,'{broken');const old=snapshot(target);assert.throws(()=>call(),/Historique/);assert.deepEqual(snapshot(target),old);
});
test('changement de source, de cible, collision clé ou active : refus avant toute écriture',()=>{
 for(const mutation of [f=>f.source.map.set(profiles.indexKey,JSON.stringify([p])),f=>f.target.map.set(profiles.indexKey,JSON.stringify([legacy,p])),f=>f.target.map.set(profiles.profileKey(candidate),'collision'),f=>f.target.map.set(profiles.profileKey(candidate)+'-backup','collision'),f=>f.target.map.set(profiles.activeKey,candidate)]){const f=fixture();mutation(f);const old=snapshot(f.target);assert.throws(()=>f.call());assert.deepEqual(snapshot(f.target),old);}
 const f=fixture();let reads=0;const custom=k=>{if(k===key&&++reads===2)f.source.map.set(key,JSON.stringify({...goodSave(),money:99}));return f.source.getItem(k)};const old=snapshot(f.target);assert.throws(()=>f.call({source:custom}),/sauvegarde a changé/i);assert.deepEqual(snapshot(f.target),old);
});
test('quota avant copie : aucune mutation ; conflit après copie : pas de suppression hasardeuse ni écriture source',()=>{
 const f=fixture();const old=snapshot(f.source),targetOld=snapshot(f.target);
 assert.throws(()=>f.call({target:{...f.target,setItem(){throw Error('quota')}}}),/quota/);assert.deepEqual(snapshot(f.target),targetOld);
 const t={...f.target,setItem(k,v){f.target.setItem(k,v);if(k!==profiles.indexKey)f.target.map.set(profiles.indexKey,JSON.stringify([legacy,p]));}};
 assert.throws(()=>f.call({target:t}),/Copie non confirmée/);
 assert.equal(f.target.map.get(profiles.indexKey),JSON.stringify([legacy,p]));
 assert.ok(f.target.map.has(profiles.profileKey(candidate)));assert.deepEqual(snapshot(f.source),old);assert.deepEqual(f.source.writes,[]);
});

const jan33=require('../modules/lumea/adaptive/jan15.js').buildPermanent(AcademySchool);
const program={verbs:['être'],tenses:['indicatif présent'],deadline:null,objective:'balanced'};
const d33CardId='être|indicatif présent|0',d33Event={cardId:d33CardId,day:'2027-01-02',outcome:'assisted',mode:'practice',rule:null};
const reward34={version:1,points:6,coins:2,day:'2027-01-02',misses:1,help:'none'};
const d33Row={ok:true,tries:2,errors:1,reward34,effort34Earned:6,coins34Earned:2,jan15Practice:true,masteryDue:1799200000000};
const d33Save=()=>({...goodSave(),history:{...goodSave().history,[d33CardId]:d33Row},jan15State:{events:[event,d33Event],seen:[cardId,d33CardId],program}});
test('D35 : deux lecteurs séparés, exacts, readonly, aucune lecture à création ou dans dev',()=>{
 const old='academy-preview:conjugaison-15-jan-01:play:',defis='academy-preview:conjugaison-defis-01:play:',dest='academy-preview:conjugaison-defis-academie-01:play:';
 const data=memory([[old+key,'D32'],[defis+key,'D33'],['academy-game04','stable']]);
 const make=(namespace,devMode)=>vm.runInNewContext(storageCode(namespace)+'\n({storage:localStorage,d32:typeof readD32Source===\'undefined\'?null:readD32Source,d33:typeof readD33Source===\'undefined\'?null:readD33Source})',{window:{localStorage:data},devMode});
 const normal=make('conjugaison-defis-academie-01',false);
 assert.equal(data.reads.length,0);assert.equal(data.writes.length,0);
 for(const ns of ['conjugaison-defis-01','conjugaison-defis-02','alpha','conjugaison-15-jan-01'])assert.equal(make(ns,false).d33,null);
 const dev=make('conjugaison-defis-academie-01',true);assert.equal(dev.d32,null);assert.equal(dev.d33,null);
 for(const source of [normal.d32,normal.d33])for(const bad of ['academy-nal-fiction-v1',defis+key,'academy-game04/../x','academy-active-v1\n','academy-game04-'+sourceId.toUpperCase().replace(/1/g,'A'),null,{}])assert.throws(()=>source(bad),/interdite/);
 assert.equal(data.reads.length,0);assert.equal(normal.d32(key),'D32');assert.equal(normal.d33(key),'D33');
 normal.storage.setItem(key,'D35');assert.equal(data.map.get(old+key),'D32');assert.equal(data.map.get(defis+key),'D33');assert.equal(data.map.get(dest+key),'D35');assert.equal(data.map.get('academy-game04'),'stable');
 assert.deepEqual(data.writes,[dest+key]);assert.equal(normal.d33.setItem,undefined);
});
test('D35 : copie D33 exacte, récompenses D34 et programme conservés, source readonly',()=>{
 const {source,target,call}=fixture(sourceId,d33Save()),before=snapshot(source),oldTarget=snapshot(target);
 const list=transfer.list(k=>source.getItem(k),profiles,33);assert.deepEqual(list,{indexRaw:index,profiles:[legacy,p]});assert.ok(source.reads.every(k=>k===profiles.indexKey));source.reads.length=0;
 const r=call({sourceVersion:33,jan33});assert.equal(r.profile.name,'Copie Défis 01');
 assert.deepEqual(JSON.parse(target.map.get(profiles.profileKey(candidate))),d33Save());
 assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
 assert.deepEqual(target.writes,[profiles.profileKey(candidate),profiles.indexKey]);assert.equal(target.map.get(profiles.activeKey),'legacy');
 for(const [k,v] of oldTarget)if(k!==profiles.indexKey)assert.equal(target.map.get(k),v);
});
test('D35 : D33 accepte journal complet 4096 événements et 1297 formes, ou copie D32 non ouverte avec programme absent',()=>{
 const cards=AcademySchool.cards.filter(c=>c.verb),big={...d33Save(),jan15State:{events:Array.from({length:4096},(_,i)=>({...d33Event,cardId:cards[i%cards.length].id})),seen:cards.map(c=>c.id),program}};
 const small=goodSave();
 for(const save of [big,small]){
  const {source,target,call}=fixture(sourceId,save),before=snapshot(source);call({sourceVersion:33,jan33});
  assert.deepEqual(JSON.parse(target.map.get(profiles.profileKey(candidate))),save);assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
 }
});
test('D35 : D33 invalide refusé avant écriture (récompenses incohérentes, journal, programme, version)',()=>{
 const bad=[
  {...d33Save(),history:{[d33CardId]:{...d33Row,reward34:{...reward34,coins:3}}}},
  {...d33Save(),history:{[d33CardId]:{...d33Row,reward34:{...reward34,day:'2027-02-31'}}}},
  {...d33Save(),history:{[d33CardId]:{...d33Row,reward34:{...reward34,extra:'texte'}}}},
  {...d33Save(),history:{[d33CardId]:{...d33Row,effort34Earned:10}}},
  {...d33Save(),history:{[d33CardId]:{...d33Row,coins34Earned:3}}},
  {...d33Save(),history:{[d33CardId]:{...d33Row,ok:false}}},
  {...d33Save(),jan15State:{...d33Save().jan15State,program:{...program,deadline:'2027-02-31'}}},
  {...d33Save(),jan15State:{...d33Save().jan15State,program:{...program,verbs:['pouvoir'],tenses:['impératif présent']}}},
  {...d33Save(),jan15State:{...d33Save().jan15State,events:[{...d33Event,rawAnswer:'interdit'}]}},
  {...d33Save(),jan15State:{...d33Save().jan15State,seen:[d33CardId,d33CardId]}},
  {...d33Save(),jan15State:{...d33Save().jan15State,events:Array(4097).fill(d33Event)}},
  {...d33Save(),jan15State:{...d33Save().jan15State,seen:['forme inconnue']}}
 ];
 for(const save of bad){const {source,target,call}=fixture(sourceId,save),before=snapshot(source),oldTarget=snapshot(target);assert.throws(()=>call({sourceVersion:33,jan33}));assert.deepEqual(snapshot(target),oldTarget);assert.deepEqual(snapshot(source),before)}
 const f=fixture(sourceId,d33Save()),before=snapshot(f.target);assert.throws(()=>f.call({sourceVersion:34,jan33}));assert.throws(()=>f.call({sourceVersion:33}));assert.throws(()=>f.call());assert.deepEqual(snapshot(f.target),before);assert.deepEqual(f.source.writes,[]);
});
test('D35 : legacy D33 avec récompenses et historique antérieur, priorité au primaire',()=>{
 const {source,target,call}=fixture('legacy',d33Save()),before=snapshot(source);
 call({sourceVersion:33,jan33});const copy=JSON.parse(target.map.get(profiles.profileKey(candidate)));
 assert.deepEqual(copy.history[otherId],{ok:true,tries:1});
 assert.deepEqual(copy.history[d33CardId],d33Row);assert.deepEqual(copy.jan15State,d33Save().jan15State);
 assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
});

const jan35=require('../modules/lumea/adaptive/jan15.js').buildAcademy(AcademySchool);
const study35=require('../modules/lumea/adaptive/study-memory.js').build(AcademySchool);
const ts=Date.parse('2027-01-02T10:00:00Z');
const study=study35.recall({state:study35.observe({cardIds:[d33CardId],now:ts,day:'2027-01-02'}),cardId:d33CardId,now:ts+10000,day:'2027-01-02',correct:true});
const d35Save=()=>({...d33Save(),jan15State:{...d33Save().jan15State,events:[...d33Save().jan15State.events,{...d33Event,mode:'memorize'},{...d33Event,day:'2027-01-03',mode:'recall-exam',outcome:'autonomous'}]},study35State:study});
test('D39 : ouverture uniquement Académie 02 jeu, trois lecteurs distincts, lecture limitée aux clés autorisées',()=>{
 const old='academy-preview:conjugaison-15-jan-01:play:',defis='academy-preview:conjugaison-defis-01:play:',academy='academy-preview:conjugaison-defis-academie-01:play:',dest='academy-preview:conjugaison-defis-academie-02:play:';
 const data=memory([[old+key,'D32'],[defis+key,'D33'],[academy+key,'D35'],['academy-game04','stable']]);
 const make=(namespace,devMode)=>vm.runInNewContext(storageCode(namespace)+'\n({storage:localStorage,d32:typeof readD32Source===\'undefined\'?null:readD32Source,d33:typeof readD33Source===\'undefined\'?null:readD33Source,d35:typeof readD35Source===\'undefined\'?null:readD35Source})',{window:{localStorage:data},devMode});
 const normal=make('conjugaison-defis-academie-02',false);
 for(const ns of ['conjugaison-defis-01','conjugaison-defis-academie-01','alpha','conjugaison-15-jan-01'])assert.equal(make(ns,false).d35,null);
 const dev=make('conjugaison-defis-academie-02',true);assert.equal(dev.d32,null);assert.equal(dev.d33,null);assert.equal(dev.d35,null);
 for(const source of [normal.d32,normal.d33,normal.d35])for(const bad of ['academy-nal-fiction-v1',academy+key,'academy-game04/../x','academy-active-v1\n','academy-game04-'+sourceId.replace(/1/g,'A'),null,{}])assert.throws(()=>source(bad),/interdite/);
 assert.equal(data.reads.length,0);assert.equal(data.writes.length,0);assert.equal(normal.d32(key),'D32');assert.equal(normal.d33(key),'D33');assert.equal(normal.d35(key),'D35');
 normal.storage.setItem(key,'D39');assert.equal(data.map.get(old+key),'D32');assert.equal(data.map.get(defis+key),'D33');assert.equal(data.map.get(academy+key),'D35');assert.equal(data.map.get(dest+key),'D39');assert.equal(data.map.get('academy-game04'),'stable');
 assert.deepEqual(data.writes,[dest+key]);assert.equal(normal.d35.setItem,undefined);
});
test('D39 : copie D35 complète et exacte, modes mémorisation/évaluation de rappel, récompenses D34 et état de mémorisation',()=>{
 const {source,target,call}=fixture(sourceId,d35Save()),before=snapshot(source),oldTarget=snapshot(target);
 const list=transfer.list(k=>source.getItem(k),profiles,35);assert.deepEqual(list,{indexRaw:index,profiles:[legacy,p]});assert.ok(source.reads.every(k=>k===profiles.indexKey));source.reads.length=0;
 const r=call({sourceVersion:35,jan35,study35});assert.equal(r.profile.name,'Copie Académie 01');
 assert.deepEqual(JSON.parse(target.map.get(profiles.profileKey(candidate))),d35Save());
 assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
 assert.deepEqual(target.writes,[profiles.profileKey(candidate),profiles.indexKey]);assert.equal(target.map.get(profiles.activeKey),'legacy');
 for(const [k,v] of oldTarget)if(k!==profiles.indexKey)assert.equal(target.map.get(k),v);
});
test('D39 : copies D32 et D33 non ouvertes dans D35 préservées, ordre des champs étude indifférent, historique héritage intact',()=>{
 const reordered={...d35Save(),study35State:{cards:{[d33CardId]:Object.fromEntries(Object.entries(study.cards[d33CardId]).reverse())},version:1}};
 for(const save of [goodSave(),d33Save(),d35Save(),reordered]){
  const {source,target,call}=fixture('legacy',save),before=snapshot(source);
  call({sourceVersion:35,jan35,study35});const copy=JSON.parse(target.map.get(profiles.profileKey(candidate)));
  assert.deepEqual(copy,{...save,history:{[otherId]:{ok:true,tries:1},...save.history}});
  assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
 }
});
test('D39 : refus atomique avant écriture pour toute perte d’étude, journal ou programme malformé',()=>{
 const bad=[
  {...d35Save(),study35State:null},
  {...d35Save(),study35State:{...study,raw:'interdit'}},
  {...d35Save(),study35State:{...study,cards:{...study.cards,unknown:study.cards[d33CardId]}}},
  {...d35Save(),study35State:{...study,cards:{[d33CardId]:{...study.cards[d33CardId],memoryCorrect:100}}}},
  {...d35Save(),study35State:{...study,cards:{[d33CardId]:{...study.cards[d33CardId],rawAnswer:'interdit'}}}},
  {...d35Save(),study35State:{...study,cards:{[d33CardId]:{...study.cards[d33CardId],observedDay:'2027-02-31'}}}},
  {...d35Save(),jan15State:{...d35Save().jan15State,seen:[cardId]}},
  {...d35Save(),jan15State:{...d35Save().jan15State,events:[{...d33Event,mode:'memorize',outcome:'autonomous'}]}},
  {...d35Save(),jan15State:{...d35Save().jan15State,events:[{...d33Event,mode:'recall-exam',outcome:'assisted'}]}},
  {...d35Save(),jan15State:{...d35Save().jan15State,program:{...program,deadline:'2027-02-31'}}},
  {...d35Save(),history:{[d33CardId]:{...d33Row,coins34Earned:3}}},
 ];const missing=d35Save();delete missing.study35State;bad.push(missing);
 for(const save of bad){const {source,target,call}=fixture(sourceId,save),before=snapshot(source),oldTarget=snapshot(target);assert.throws(()=>call({sourceVersion:35,jan35,study35}));assert.deepEqual(snapshot(target),oldTarget);assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[])}
 const f=fixture(sourceId,d35Save()),before=snapshot(f.target);assert.throws(()=>f.call({sourceVersion:35,jan35}));assert.throws(()=>f.call({sourceVersion:35,study35}));assert.deepEqual(snapshot(f.target),before);assert.deepEqual(f.source.writes,[]);
});

test('D42 : lecteur Académie 02 uniquement en Académie 03 normale, aucune lecture avant appel explicite',()=>{
 const old='academy-preview:conjugaison-defis-academie-02:play:',dest='academy-preview:conjugaison-defis-academie-03:play:';
 const data=memory([[old+key,'D39'],[old.replace('play:','dev:')+key,'DEV'],['academy-game04','stable']]);
 const make=(namespace,devMode)=>vm.runInNewContext(storageCode(namespace)+'\n({storage:localStorage,d39:typeof readD39Source===\'undefined\'?null:readD39Source})',{window:{localStorage:data},devMode});
 const normal=make('conjugaison-defis-academie-03',false);
 for(const ns of ['conjugaison-defis-01','conjugaison-defis-academie-01','conjugaison-defis-academie-02','alpha','conjugaison-15-jan-01'])assert.equal(make(ns,false).d39,null);
 assert.equal(make('conjugaison-defis-academie-03',true).d39,null);
 for(const bad of ['academy-nal-fiction-v1',old+key,'academy-game04/../x','academy-active-v1\n','academy-game04-'+sourceId.replace(/1/g,'A'),null,{}])assert.throws(()=>normal.d39(bad),/interdite/);
 assert.equal(data.reads.length,0);assert.equal(data.writes.length,0);assert.equal(normal.d39(key),'D39');assert.equal(normal.d39.setItem,undefined);
 normal.storage.setItem(key,'D42');assert.equal(data.map.get(old+key),'D39');assert.equal(data.map.get(dest+key),'D42');assert.deepEqual(data.writes,[dest+key]);
});
test('D42 : copie D39 exhaustive, y compris programme, rappels, récompenses, historique et état étude',()=>{
 const {source,target,call}=fixture(sourceId,d35Save()),before=snapshot(source),oldTarget=snapshot(target);
 const list=transfer.list(k=>source.getItem(k),profiles,39);assert.deepEqual(list,{indexRaw:index,profiles:[legacy,p]});assert.ok(source.reads.every(k=>k===profiles.indexKey));source.reads.length=0;
 const r=call({sourceVersion:39,jan35,study35});assert.equal(r.profile.name,'Copie Académie 02');
 assert.deepEqual(JSON.parse(target.map.get(profiles.profileKey(candidate))),d35Save());assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
 assert.deepEqual(target.writes,[profiles.profileKey(candidate),profiles.indexKey]);assert.equal(target.map.get(profiles.activeKey),'legacy');
 for(const [k,v] of oldTarget)if(k!==profiles.indexKey)assert.equal(target.map.get(k),v);
});
test('D42 : refuse état D39 incomplet ou champs inconnus (y compris états réservés D42), ne modifie aucun espace',()=>{
 for(const save of [{...d35Save(),study35State:null},{...d35Save(),diagnostic42State:{}},{...d35Save(),contextAssessment42State:{}},{...d35Save(),jan15State:{...d35Save().jan15State,program:{...program,deadline:'2027-02-31'}}}]){
  const {source,target,call}=fixture(sourceId,save),before=snapshot(source),oldTarget=snapshot(target);
  assert.throws(()=>call({sourceVersion:39,jan35,study35}));assert.deepEqual(snapshot(target),oldTarget);assert.deepEqual(snapshot(source),before);assert.deepEqual(source.writes,[]);
 }
});
