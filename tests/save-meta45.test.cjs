const {test}=require('node:test');const assert=require('node:assert/strict');const {load}=require('./legacy43-fixture.cjs');
const deps=load(),continuity=deps.continuity,validate=AcademyLegacy43.build(deps).validate,buildId='8365118cfe1533f3479a3d126252bb36269031b8';
const meta=require('../modules/saves/save-meta45.js').build({continuity,validate,levels:deps.levels,forest:deps.forest,buildId});
const id='22222222-2222-4222-8222-222222222222',key=continuity.key(id),cardId='tenir|infinitif passé|0';
const fixture={schema:2,difficulty:'expert',world:null,money:23,ore:{Fer:4},art:{},forged:['iron'],owned:['jump'],weapon:'iron',climb:false,credited:['0:5'],rewards:['cleared:0'],level:0,
 history:{[cardId]:{ok:true,tries:2,errors:1,independent:false,reward34:{version:1,points:6,coins:2,day:'2027-01-01',misses:1,help:'none'},effort34Earned:6,coins34Earned:2}},
 jan15State:{events:[{cardId,day:'2027-01-01',outcome:'error',mode:'practice',rule:'a-revoir'},{cardId,day:'2027-01-01',outcome:'assisted',mode:'practice',rule:null}],seen:[cardId],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}},
 study35State:deps.study35.clean(null),context42State:deps.context42.clean(null),diagnostic42State:deps.diagnostic42.observe(null,cardId,'auxiliaire','2027-01-01')};
const payload=JSON.stringify(fixture),preferences=JSON.stringify({graphics:'light',touch:{opacity:30}}),later=JSON.stringify({...fixture,money:29});
const raw1=continuity.prepare({id,sourceKind:'legacy-play',sourceEdition:continuity.SOURCE,sourceKey:'academy-game04',payload,preferences,validate});
const raw2=JSON.stringify({...continuity.decode(raw1,id,validate),schema:2,revision:2,format:'d42-compatible'});
function state(raw=raw2){const map=new Map([[key,raw],['historic:source',payload],[continuity.backupKey(id,1),raw1]]);return{map,tx(failure){return fn=>{const work=new Map(map),t={get:k=>work.get(k)??null,add(k,v){if(work.has(k))throw Error('collision');if(failure==='archive')throw Error('quota');work.set(k,v)},put(k,v){if(failure==='put')throw Error('quota');work.set(k,v)}};const result=fn(t);if(failure==='commit')throw Error('abort');map.clear();for(const [k,v] of work)map.set(k,v);return result}}};}
function setup(){const s=state(),r=meta.migrate({id,expectedRaw:raw2,tx:s.tx()});return {...s,raw:r.raw};}
const on={playing:true,visible:true,focused:true,suspended:false},off={...on,playing:false};
function clocked(theId=id){let t=0;const tracker=meta.tracker(theId,{now:()=>t});return {tracker,sample(ms,status=on){t=ms;return tracker.sample(status)}}}
test('D45 legacy v1/v2 restent lisibles ; date, durée et lieu inconnus explicites ; migration exacte et archive',()=>{
 for(const old of [raw1,raw2]){const d=meta.display(old,id);assert.equal(d.metadataAvailable,false);assert.equal(d.lastSavedAt,null);assert.equal(d.totalPlayMs,null);assert.equal(d.observedPlayMs,null);assert.equal(d.location,null);assert.deepEqual(d.progress,{coins:23,owned:['jump'],unlocked:[0,1],ore:{Fer:4},art:{}});}
 const s=setup(),r=meta.decode(s.raw,id);assert.equal(r.schema,3);assert.equal(r.id,id);assert.equal(r.payload,payload);assert.equal(r.preferences,preferences);assert.equal(s.map.get(continuity.backupKey(id,2)),raw2);assert.equal(s.map.get(continuity.backupKey(id,1)),raw1);assert.equal(s.map.get('historic:source'),payload);assert.equal(r.saveMeta45.lastSavedAt,null);assert.equal(r.saveMeta45.saveKind,null);assert.equal(r.saveMeta45.observedPlayMs,0);assert.equal(r.saveMeta45.playTimeComplete,false);assert.equal(meta.display(s.raw,id).totalPlayMs,null);assert.throws(()=>continuity.decode(s.raw,id,validate),/Version/);assert.equal(meta.migrate({id,expectedRaw:s.raw,tx:s.tx()}).status,'already-current');
});
test('D45 archive/écriture/commit interrompus : original strictement intact ; aucune date de migration',()=>{
 for(const fail of ['archive','put','commit']){const s=state(),before=[...s.map];assert.throws(()=>meta.migrate({id,expectedRaw:raw2,tx:s.tx(fail)}));assert.deepEqual([...s.map],before);}
 const s=state();s.map.set(continuity.backupKey(id,2),'archive existante');const before=[...s.map];assert.throws(()=>meta.migrate({id,expectedRaw:raw2,tx:s.tx()}));assert.deepEqual([...s.map],before);
});
test('D45 refuse un résumé altéré, un profil test, une date inventée, une durée totale historique, un format inconnu',()=>{
 const s=setup();for(const change of [r=>r.kind='laboratoire',r=>r.source='test',r=>r.schema=99,r=>r.saveMeta45.progress.coins=999,r=>r.saveMeta45.progress.unlocked.push(9),r=>r.saveMeta45.location={id:'forest:A',label:'Clairière'},r=>r.saveMeta45.lastSavedAt='2027-01-01T10:00:00.000Z',r=>r.saveMeta45.playTimeComplete=true,r=>r.saveMeta45.observedPlayMs=-1,r=>r.saveMeta45.unknown=true]){const v=JSON.parse(s.raw);change(v);assert.throws(()=>meta.decode(JSON.stringify(v),id));}
});
test('D45 compteur monotone : uniquement frames visibles/focus actives ; menus, masquage, arrêt, veille et recul exclus',()=>{
 const c=clocked();assert.equal(c.sample(0),0);assert.equal(c.sample(100.9),100);assert.equal(c.sample(300),300);assert.equal(c.sample(400,off),300);assert.equal(c.sample(800,off),300);assert.equal(c.sample(1000),300);assert.equal(c.sample(1200),500);
 assert.equal(c.sample(1300,{...on,visible:false}),500);assert.equal(c.sample(1600),500);assert.equal(c.sample(1700,{...on,focused:false}),500);assert.equal(c.sample(2000),500);assert.equal(c.sample(2400,{...on,suspended:true}),500);assert.equal(c.sample(2500),500);
 assert.equal(c.sample(6000),500);assert.equal(c.sample(5900),500);assert.equal(c.sample(6000),600);assert.equal(c.sample(-1),600);assert.equal(c.sample(6200),600);assert.equal(c.sample(6250),650);
});
test('D45 sauvegarde réussie seule : heure locale canonique, progression exacte, compteur conservé et recul horloge sans bloquer',async()=>{
 const s=setup(),c=clocked();c.sample(0);c.sample(200);const date=Date.parse('2027-01-01T13:00:00Z');
 let r=await meta.save({id,expectedRaw:s.raw,payload:later,kind:'manual',wallNow:()=>date,playTracker:c.tracker,tx:s.tx()});
 let d=meta.decode(r.raw,id);assert.equal(d.saveMeta45.lastSavedAt,'2027-01-01T13:00:00.000Z');assert.equal(d.saveMeta45.saveKind,'manual');assert.equal(d.saveMeta45.build,buildId);assert.equal(d.saveMeta45.observedPlayMs,200);assert.equal(d.saveMeta45.progress.coins,29);assert.equal(d.preferences,preferences);assert.equal(d.payload,later);assert.equal(c.tracker.pending(),0);assert.equal(meta.display(r.raw,id).totalPlayMs,null);
 c.sample(300);r=await meta.save({id,expectedRaw:r.raw,payload:later,kind:'automatic',wallNow:()=>date-5000,playTracker:c.tracker,tx:s.tx()});d=meta.decode(r.raw,id);assert.equal(d.saveMeta45.lastSavedAt,null);assert.equal(d.saveMeta45.clockFloorMs,date);assert.equal(d.saveMeta45.observedPlayMs,300);
 r=await meta.save({id,expectedRaw:r.raw,payload:later,kind:'automatic',wallNow:()=>date+1000,playTracker:c.tracker,tx:s.tx()});assert.equal(meta.decode(r.raw,id).saveMeta45.lastSavedAt,'2027-01-01T13:00:01.000Z');assert.equal(s.map.get(continuity.backupKey(id,2)),raw2);
});
test('D45 quota/abort, conflit et mauvais profil : date intacte, temps non consommé ; réessai sans double compte',async()=>{
 const s=setup(),c=clocked();c.sample(0);c.sample(250);const args={id,expectedRaw:s.raw,payload:later,kind:'manual',wallNow:()=>Date.parse('2027-01-01T13:00:00Z'),playTracker:c.tracker};const before=[...s.map];
 for(const failure of ['put','commit']){await assert.rejects(meta.save({...args,tx:s.tx(failure)}));assert.deepEqual([...s.map],before);assert.equal(c.tracker.pending(),250);}
 await assert.rejects(meta.save({...args,expectedRaw:'stale',tx:s.tx()}),/Conflit/);assert.equal(c.tracker.pending(),250);await assert.rejects(meta.save({...args,playTracker:clocked('33333333-3333-4333-8333-333333333333').tracker,tx:s.tx()}));assert.deepEqual([...s.map],before);
 const r=await meta.save({...args,tx:s.tx()});assert.equal(meta.decode(r.raw,id).saveMeta45.observedPlayMs,250);assert.equal(c.tracker.pending(),0);
});
test('D45 écritures asynchrones sérialisées ; temps observé durant transaction gardé pour prochaine sauvegarde',async()=>{
 const s=setup(),c=clocked();c.sample(0);c.sample(200);let release;const delayed=fn=>new Promise((resolve,reject)=>{release=()=>{try{resolve(s.tx()(fn))}catch(e){reject(e)}}});
 const args={id,expectedRaw:s.raw,payload:later,kind:'automatic',wallNow:()=>Date.parse('2027-01-01T13:00:00Z'),playTracker:c.tracker};
 const p=meta.save({...args,tx:delayed});c.sample(350);await assert.rejects(meta.save({...args,tx:s.tx()}),/déjà en cours/);assert.equal(c.tracker.pending(),350);release();const r=await p;
 assert.equal(meta.decode(r.raw,id).saveMeta45.observedPlayMs,200);assert.equal(c.tracker.pending(),150);
 const r2=await meta.save({...args,expectedRaw:r.raw,tx:s.tx()});assert.equal(meta.decode(r2.raw,id).saveMeta45.observedPlayMs,350);assert.equal(c.tracker.pending(),0);
});