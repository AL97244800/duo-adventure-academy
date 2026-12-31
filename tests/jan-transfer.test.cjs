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
