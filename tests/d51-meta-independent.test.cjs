const {test}=require('node:test'),assert=require('node:assert/strict'),A=require('../modules/saves/save-meta51.js');
const binding={profileId:'legacy',sourceKind:'play',edition:'aventurier51'};
let serial=0;const UUID=()=> (++serial).toString().padStart(8,'0')+'-2222-4222-8222-222222222222';
const base=Date.parse('2027-01-01T14:00:00Z');
const raw=m=>JSON.stringify({schema:2,saveMeta51:m});
const session=(previous,opts={})=>A.createSession({binding,previous,newAdventure:false,wallNow:opts.wallNow||(()=>base),monoNow:opts.monoNow||(()=>0),randomUUID:UUID});
function firstTwo(){const one=session(null),first=one.commit(one.prepare({previousRaw:null,backupRaw:null,rotate:false})),two=session(first),second=two.commit(two.prepare({previousRaw:raw(first),backupRaw:null,rotate:true}));return {first,second}}
test('D51 audit refuse session périmée même si ancien backup correspond',()=>{
 const {first,second}=firstTwo();assert.throws(()=>session(first).prepare({previousRaw:raw(second),backupRaw:raw(first),rotate:true}));assert.throws(()=>session(null).prepare({previousRaw:raw(second),backupRaw:raw(first),rotate:true}))
});
test('D51 audit refuse backup de lineage/sequence incompatible',()=>{
 const {second}=firstTwo();for(const id of [second.adventureId+':999',second.adventureId+':2','99999999-2222-4222-8222-222222222222:1'])assert.equal(A.validate({...second,backup:{snapshotId:id,savedAt:second.lastSavedAt,copiedAt:second.lastSavedAt}},binding),null)
});
test('D51 audit durée legacy partielle, interruption courte et abort sans date avancée',()=>{
 let wall=base,mono=0;const s=session(null,{wallNow:()=>wall,monoNow:()=>mono});
 s.sample(true);mono=100;s.sample(true);s.interrupt();mono=200;s.sample(true);mono=230;s.sample(true);assert.equal(s.pending(),130);
 const t=s.prepare({previousRaw:null,backupRaw:null,rotate:false});assert.equal(t.metadata.playTimeComplete,false);assert.equal(t.metadata.createdAt,null);assert.equal(t.metadata.observedPlayMs,130);s.abort(t);assert.equal(s.current(),null);assert.equal(s.pending(),130);
 wall+=1000;const m=s.commit(s.prepare({previousRaw:null,backupRaw:null,rotate:false}));assert.equal(m.lastSavedAt,new Date(wall).toISOString());assert.equal(s.pending(),0);assert.match(A.display(m,binding).playTime,/durée antérieure inconnue/);
 wall-=2000;const after=s.commit(s.prepare({previousRaw:raw(m),backupRaw:null,rotate:true}));assert.equal(after.lastSavedAt,null);assert.equal(after.clockFloorMs,base+1000);assert.equal(after.backup.savedAt,m.lastSavedAt);assert.equal(after.backup.copiedAt,null);
});
