const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../modules/saves/profiles.js');
require('../modules/saves/storage.js');
const m=globalThis.AcademyProfiles, saves=globalThis.AcademySaves;
const ID1='11111111-1111-4111-8111-111111111111',ID2='22222222-2222-4222-8222-222222222222',ID3='33333333-3333-4333-8333-333333333333',ID4='44444444-4444-4444-8444-444444444444';
const legacy={id:'legacy',name:'Initial fictif',avatar:'⚔️'},p1={id:ID1,name:'Fictif 1',avatar:'⭐'},p2={id:ID2,name:'Fictif 2',avatar:'🌿'};
const key=m.profileKey(ID1),indexRaw=JSON.stringify([legacy,p1]);
function memory(entries=[]){
  const map=new Map(entries);
  return {getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),map};
}
const code=name=>e=>e?.code===name;
function seeded(){return memory([[m.indexKey,indexRaw],[m.activeKey,ID1],[key,'primary'],[key+'-backup','backup']])}

test('index absent et legacy : mêmes clés, création conditionnelle',()=>{
  const s=memory(),i=m.readIndex(s);assert.deepEqual(i,{raw:null,profiles:[]});
  const next=m.writeIndex(s,i.raw,[legacy]);assert.equal(next,JSON.stringify([legacy]));assert.equal(s.getItem(m.indexKey),next);assert.equal(m.profileKey('legacy'),'academy-game04');assert.equal(key,'academy-game04-'+ID1);
});
test('index invalide/dupliqué : refus sans réécriture, y compris même UUID en casse différente',()=>{
  for(const raw of ['{',JSON.stringify({profiles:[legacy]}),JSON.stringify([legacy,legacy]),JSON.stringify([p1,{...p1,id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'}, {id:'AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA'}]),JSON.stringify([{id:'../bad'}])]){
    const s=memory([[m.indexKey,raw]]);assert.throws(()=>m.readIndex(s),code('INVALID_INDEX'));assert.throws(()=>m.writeIndex(s,raw,[legacy]),code('INVALID_INDEX'));assert.equal(s.getItem(m.indexKey),raw);
  }
  const s=seeded();assert.throws(()=>m.writeIndex(s,indexRaw,[legacy,p1,p1]),code('INVALID_INDEX'));assert.equal(s.getItem(m.indexKey),indexRaw);
});
test('index obsolète : les valeurs brutes différentes interdisent la réécriture',()=>{
  const s=seeded();const newer=JSON.stringify([legacy,p1,p2]);s.setItem(m.indexKey,newer);
  assert.throws(()=>m.writeIndex(s,indexRaw,[legacy,{...p1,name:'Ancien onglet'}]),code('STALE_INDEX'));assert.equal(s.getItem(m.indexKey),newer);
  const expected=m.readIndex(s).raw;s.setItem(m.indexKey,JSON.stringify([legacy,p1,p2],null,2));
  assert.throws(()=>m.assertIndexCurrent(s,expected),code('STALE_INDEX'));
});
test('allocation UUID : collisions index, clé primaire orpheline, secours orphelin et marqueur actif',()=>{
  const s=seeded();s.setItem(m.profileKey(ID2),'');s.setItem(m.profileKey(ID3)+'-backup','secours');s.setItem(m.activeKey,ID4);
  const next='55555555-5555-4555-8555-555555555555',candidates=[ID1,ID2,ID3,ID4,next];
  assert.equal(m.allocateId(s,indexRaw,()=>candidates.shift()),next);
  assert.equal(s.getItem(m.profileKey(ID2)),'');assert.equal(s.getItem(m.profileKey(ID3)+'-backup'),'secours');
  assert.throws(()=>m.allocateId(s,indexRaw,()=>ID1),code('COLLISION'));
  assert.throws(()=>m.allocateId(s,indexRaw,()=> 'legacy'),code('INVALID_ID'));
});
test('allocation refuse un index modifié pendant génération et vérifie à nouveau la réservation',()=>{
  const s=seeded();assert.throws(()=>m.allocateId(s,indexRaw,()=>{s.setItem(m.indexKey,JSON.stringify([legacy,p1,p2]));return ID3}),code('STALE_INDEX'));
  const current=m.readIndex(s).raw,id=m.allocateId(s,current,()=>ID3);s.setItem(m.profileKey(id)+'-backup','nouveau secours');
  assert.throws(()=>m.assertAvailable(s,id,current),code('COLLISION'));
});
test('jeton de profil périmé : détecte changement d’index, profil actif, primaire ou secours',()=>{
  const checks=[[m.indexKey,JSON.stringify([legacy,p1,p2]),'STALE_INDEX'],[m.activeKey,'legacy','STALE_ACTIVE'],[key,'autre primaire','STALE_SAVE'],[key+'-backup','autre secours','STALE_SAVE']];
  for(const [k,v,error] of checks){const s=seeded(),t=m.captureProfile(s,ID1,indexRaw);s.setItem(k,v);assert.throws(()=>m.assertProfileCurrent(s,t),code(error));assert.throws(()=>m.guardProfileStorage(s,t),code(error));assert.equal(s.getItem(k),v);}
});
test('adaptateur gardé : rotation du secours compatible avec le module de sauvegarde existant',()=>{
  const s=seeded(),before=JSON.stringify({money:20,level:0}),after=JSON.stringify({money:30,level:0});s.setItem(key,before);
  const guarded=m.guardProfileStorage(s,m.captureProfile(s,ID1,indexRaw));saves.writeSave(guarded,key,after);
  const token=guarded.snapshot();assert.equal(token.primaryRaw,after);assert.equal(token.backupRaw,before);assert.equal(s.getItem(key),after);assert.equal(s.getItem(key+'-backup'),before);
  assert.throws(()=>guarded.setItem(m.profileKey(ID2),'interdit'),code('INVALID_ID'));
});
test('adaptateur gardé : concurrent entre rotation et écriture primaire, pas de réécriture',()=>{
  const s=seeded(),guarded=m.guardProfileStorage(s,m.captureProfile(s,ID1,indexRaw));guarded.setItem(key+'-backup','ancienne principale');
  s.setItem(key,'sauvegarde autre onglet');assert.throws(()=>guarded.setItem(key,'ancienne partie'),code('STALE_SAVE'));assert.equal(s.getItem(key),'sauvegarde autre onglet');assert.equal(s.getItem(key+'-backup'),'ancienne principale');
  assert.throws(()=>guarded.snapshot(),code('STALE_SAVE'));
});
test('changement de profil actif : cible connue, index courant et marqueur actif attendu',()=>{
  const s=seeded();assert.throws(()=>m.switchActive(s,ID2,indexRaw,ID1),code('INVALID_ID'));
  s.setItem(m.activeKey,'legacy');assert.throws(()=>m.switchActive(s,ID1,indexRaw,ID1),code('STALE_ACTIVE'));
  assert.equal(m.switchActive(s,ID1,indexRaw,'legacy'),ID1);assert.equal(s.getItem(m.activeKey),ID1);
  s.setItem(m.indexKey,JSON.stringify([legacy,p1,p2]));assert.throws(()=>m.switchActive(s,'legacy',indexRaw,ID1),code('STALE_INDEX'));assert.equal(s.getItem(m.activeKey),ID1);
});
test('écrasement détecté après setItem : signaler, ne jamais réessayer automatiquement',()=>{
  const s=seeded(),newer=JSON.stringify([legacy,p1,p2]),oldSet=s.setItem;
  const interleaved={...s,setItem:(k,v)=>{oldSet(k,v);if(k===m.indexKey)oldSet(k,newer)}};
  assert.throws(()=>m.writeIndex(interleaved,indexRaw,[legacy]),code('WRITE_CONFLICT'));assert.equal(s.getItem(m.indexKey),newer);
});


test('historique legacy séparé : mutation contrôlée, conflit détecté et isolation des autres profils',()=>{
  const s=seeded(),school=m.legacySchoolKey;s.setItem(m.activeKey,'legacy');s.setItem(school,'historique initial');
  const t=m.captureProfile(s,'legacy',indexRaw);assert.equal(t.legacySchoolRaw,'historique initial');
  const g=m.guardProfileStorage(s,t);g.setItem(school,'historique modifié');const next=g.snapshot();assert.equal(next.legacySchoolRaw,'historique modifié');
  s.setItem(school,'historique autre onglet');assert.throws(()=>g.setItem(school,'ancien historique'),code('STALE_SAVE'));assert.equal(s.getItem(school),'historique autre onglet');
  assert.throws(()=>m.assertProfileCurrent(s,next),code('STALE_SAVE'));
  s.setItem(m.activeKey,ID1);const separate=m.captureProfile(s,ID1,indexRaw);assert.ok(!Object.hasOwn(separate,'legacySchoolRaw'));
  const other=m.guardProfileStorage(s,separate);assert.throws(()=>other.setItem(school,'interdit'),code('INVALID_ID'));
  s.setItem(school,'historique encore changé');assert.doesNotThrow(()=>m.assertProfileCurrent(s,separate));assert.equal(s.getItem(school),'historique encore changé');
});
