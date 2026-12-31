const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const metro=require('../modules/saves/metro-fixture.js');
const id='11111111-1111-4111-8111-111111111111';
const historicalWorld=(level=0)=>({level,revision:7,hero:{x:25,y:388,vx:0,vy:0,hp:100,dead:0,safe:90,regen:0,face:1,cd:0,dash:0,slash:0,ac:0,jumps:0,shield:0,anim:0,ground:true,checkpoint:[25,388],onIndex:0},platforms:[{x:0,y:420,w:100,h:40,bx:0,by:420,dx:0,dy:0}],enemies:[],gems:[],loot:[],boss:null,shots:[]});
const make=({level=0,cleared=true,owned=['jump','dash','dive'],profileId=id,old=false}={})=>{
 let world=historicalWorld(level);
 if(old){Object.assign(world.hero,{col:'#58cfff',left:'a',right:'d',up:'w',down:'s',attack:'f',rush:'g',on:world.platforms[0]});delete world.hero.onIndex}
 const save={schema:2,difficulty:'expert',money:83,level,world,ore:{Fer:4},art:{ice:1},forged:['iron'],owned,weapon:'iron',climb:true,
  credited:[...metro.forestGemIds.map(j=>'0:'+j),...metro.forestLoot.filter(x=>x.persistent).map(x=>x.id),'1:7','1:chest:4'],
  rewards:[3,5,9,'forest:room:A:visited','forest:donjon:guardian','forest:gate:opened','branch:0:0:relic','quest:0:done','puzzle:forest:beacons',...(cleared?['cleared:0']:[])],
  history:{'fictif:1':{ok:true,tries:2,independent:true,masteryDue:1790000000000,masteryReviews:1}}};
 const profile={id:profileId,name:'Fictif Métro',avatar:'🌿'};
 return {fictive:true,profileId,transferJson:JSON.stringify({format:'duo-adventure-academy',version:1,profile,save},null,2)};
};
test('catalogue des 94 identités figé, comparé indépendamment au moteur historique',()=>{
 const context=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(require.resolve('../modules/worlds/levels.js'),'utf8'),context);
 const level=context.window.AcademyWorlds.levels[0];
 const rect=(a,b)=>a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
 const expected=[];
 level.p.forEach(([x,y,w,h],j)=>{if(j===0)return;
  if(w>=100&&j%2===1&&!level.walls.some(a=>rect([x+w-45,y-26,24,26],a))&&!level.spikes.some(([sx,sy,sw])=>rect([x+w-45,y-26,24,26],[sx,sy-20,sw,20])))expected.push('0:ore:'+j);
  if(w>=140&&!level.walls.some(a=>rect([x+30,y-25,30,25],a))){if(j%7===4)expected.push('0:chest:'+j);if(j%6===3)expected.push('0:heal:'+j)}
 });
 assert.deepEqual(metro.forestLoot.map(x=>x.id),expected);
 assert.equal(expected.length,38);
 assert.deepEqual(metro.forestGemIds,require('../modules/worlds/forest.js').adult.gems.map(x=>x.id));
 assert.equal(new Set([...metro.forestGemIds.map(j=>'0:'+j),...expected]).size,94);
 assert.ok(Object.isFrozen(metro.forestLoot[0]));
});
test('projection volontaire et rollback exacts, nouveau monde sans anciennes coordonnées',()=>{
 for(const profileId of ['legacy',id])for(const old of [true,false]){
  const input=make({profileId,old}),source=JSON.parse(input.transferJson);
  const projected=metro.projectFixture(input);
  assert.equal(projected.profileId,profileId);
  assert.equal(projected.anchor,'forest:A');
  assert.deepEqual(projected.save,{...source.save,world:null});
  assert.equal(metro.rollbackFixture(projected),input.transferJson);
  assert.equal(JSON.parse(metro.rollbackFixture(projected)).profile.id,profileId);
  assert.ok(Object.isFrozen(projected.save.history['fictif:1']));
 }
});
test('retours forêt-désert multiples et rechargement sans aucune mutation durable',()=>{
 const input=make(),initial=metro.projectFixture(input);
 let next=initial;
 for(let i=0;i<5;i++){
  next=metro.crossFixture(next,'forest-desert','forest:E');
  assert.equal(next.save.level,1);assert.equal(next.anchor,'desert:west-refuge');
  next=metro.reloadFixture(JSON.stringify(next));
  next=metro.crossFixture(next,'desert-forest','desert:west-refuge');
  assert.equal(next.save.level,0);assert.equal(next.anchor,'forest:E');
  assert.deepEqual(next.save,initial.save);
  assert.equal(metro.rollbackFixture(next),input.transferJson);
 }
 assert.equal(initial.anchor,'forest:A');
 assert.ok(next.save.owned.includes('dive'));
 const ledger=metro.forestLedger(next.save.credited);
 assert.ok(ledger.gems.every(x=>x.credited));
 assert.ok(ledger.loot.every(x=>x.credited===(x.persistent?true:null)));
});
test('historique désert existant : retour et reprise sans forcer une victoire supplémentaire',()=>{
 const input=make({level:1});
 const prior=metro.projectFixture(input);
 const returned=metro.crossFixture(prior,'desert-forest','desert:west-refuge');
 assert.equal(returned.anchor,'forest:E');
 assert.deepEqual(returned.save,{...prior.save,level:0});
 assert.deepEqual(metro.crossFixture(returned,'forest-desert','forest:E').save,prior.save);
});
test('verrous conservés, aucune promotion implicite par ancien drapeau ou mauvaise frontière',()=>{
 for(const input of [make({cleared:false}),make({owned:[]})]){
  const state=metro.projectFixture(input);
  assert.equal(metro.crossingPlan(state,'forest-desert','forest:E').ok,false);
  assert.throws(()=>metro.crossFixture(state,'forest-desert','forest:E'),/non terminée/);
  assert.equal(metro.rollbackFixture(state),input.transferJson);
 }
 const state=metro.projectFixture(make());
 for(const [edge,anchor] of [['forest-desert','forest:A'],['desert-forest','desert:west-refuge'],['__proto__','forest:E']])assert.equal(metro.crossingPlan(state,edge,anchor).ok,false);
 assert.throws(()=>metro.projectFixture(make({level:1,cleared:false})),/non confirmé/);
});
test('crédit historique strict, pas de rétribution inventée d’après loot.got ou ancien indice',()=>{
 const ledger=metro.forestLedger(['0:5','0:6','0:chest:4','0:ore:3','0:heal:3','9']);
 assert.deepEqual(ledger.gems.filter(x=>x.credited).map(x=>x.j),[5,6]);
 assert.deepEqual(ledger.loot.filter(x=>x.credited===true).map(x=>x.id),['0:ore:3','0:chest:4']);
 assert.equal(ledger.loot.find(x=>x.id==='0:heal:3').credited,null);
 assert.equal(ledger.loot.filter(x=>x.persistent).length,30);
});
test('refus fixture inconnue, incohérente, malformée ou modifiée, aucune I/O de sauvegarde',()=>{
 const input=make(),state=metro.projectFixture(input),source=JSON.parse(input.transferJson);
 assert.throws(()=>metro.projectFixture({...input,fictive:false}));
 assert.throws(()=>metro.projectFixture({...input,profileId:'legacy'}));
 for(const mutate of [s=>{s.profile.name='Exemple inconnu'},s=>{s.save.world.hero.onIndex=100},s=>{s.save.extraFutureKey='unknown'},s=>{s.save.money=-1},s=>{s.save.level=2}]){
  const copy=structuredClone(source);mutate(copy);assert.throws(()=>metro.projectFixture({...input,transferJson:JSON.stringify(copy)}));
 }
 for(const mutate of [p=>{p.save.money=999},p=>{p.save.credited=[]},p=>{p.save.history={}},p=>{p.anchor='x'},p=>{p.profileId='legacy'}]){
  const copy=structuredClone(state);mutate(copy);assert.throws(()=>metro.reloadFixture(JSON.stringify(copy)));
 }
 assert.equal(metro.rollbackFixture(state),input.transferJson);
});
test('exécutable en navigateur sans stockage : vrai validateur de transfert chargé avec le contrat',()=>{
 const context=vm.createContext({window:{},get localStorage(){throw Error('interdit')}});
 for(const name of ['storage.js','metro-fixture.js'])vm.runInContext(fs.readFileSync(require.resolve('../modules/saves/'+name),'utf8'),context);
 const browserApi=context.window.AcademyMetroFixture,fixture=make({old:true});
 const project=browserApi.projectFixture(fixture),next=browserApi.crossFixture(project,'forest-desert','forest:E');
 assert.equal(next.save.level,1);assert.equal(browserApi.rollbackFixture(next),fixture.transferJson);
});
