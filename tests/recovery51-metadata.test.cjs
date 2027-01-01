const test=require('node:test'),assert=require('node:assert/strict');
const recovery=require('../modules/saves/recovery43.js'),meta51=require('../modules/saves/save-meta51.js');
const edition={sha:'a'.repeat(40),prefix:'academy-preview:future-d51:play:',meta51Writer:'daa-d51-v1',meta51Edition:'future-d51'},profileId='legacy',stamp='2027-01-03T22:04:00.000Z';
const meta={schema:1,adventureId:'a9db0054-4a80-4c22-8d14-ba32e9c99775',profileId,sourceKind:'play',edition:'future-d51',writer:'daa-d51-v1',origin:'new',createdAt:'2027-01-01T10:00:00.000Z',lastSavedAt:stamp,lastSessionStartedAt:'2027-01-01T10:00:00.000Z',sessionId:'b9db0054-4a80-4c22-8d14-ba32e9c99775',observedPlayMs:7800000,playTimeComplete:true,saveKind:'automatic',sequence:3,clockFloorMs:Date.parse(stamp),backup:null};
const none={lastSavedAt:null,playTimeMs:null,observedPlayMs:null,createdAt:null,lastSessionStartedAt:null,backupSavedAt:null,backupCopiedAt:null,saveKind:null};const read=(m=meta,e=edition,p=profileId,helpers={meta51})=>recovery.extractMetadata({schema:2,saveMeta51:m},e,p,helpers);
test('D51 : les 26 éditions historiques excluent la métadonnée même structurellement valide',()=>{
 assert.equal(recovery.editions.length,26);assert.ok(meta51.validate(meta));
 for(const e of recovery.editions){assert.equal(e.meta51Writer,undefined);assert.deepEqual(read(meta,e),none);}
});
test('D51 : provenance future explicite et véritable validateur commun',()=>{
 assert.deepEqual(read(),{lastSavedAt:stamp,playTimeMs:7800000,observedPlayMs:7800000,createdAt:meta.createdAt,lastSessionStartedAt:meta.lastSessionStartedAt,backupSavedAt:null,backupCopiedAt:null,saveKind:'automatic'});
 for(const e of [{...edition,prefix:'academy-preview:future-d51:dev:'},{...edition,prefix:'academy-preview:other:play:'},{...edition,sha:'a'},{...edition,meta51Writer:'old'},{...edition,meta51Edition:'other'}])assert.deepEqual(read(meta,e),none);
 assert.deepEqual(read(meta,edition,profileId,{}),none);
 assert.deepEqual(read({...meta,sourceKind:'test'}),none);assert.deepEqual(read({...meta,writer:'old'}),none);assert.deepEqual(read({...meta,edition:'other'}),none);assert.deepEqual(read({...meta,profileId:'a9db0054-4a80-4c22-8d14-ba32e9c99775'}),none);assert.deepEqual(read({...meta,clockFloorMs:Date.parse(stamp)-1000}),none);assert.deepEqual(read({...meta,lastSavedAt:'hier'}),none);
 assert.deepEqual(recovery.extractMetadata({schema:1,saveMeta51:meta},edition,profileId,{meta51}),none);
 for(const snapshotId of [meta.adventureId+':3',meta.adventureId+':99','c9db0054-4a80-4c22-8d14-ba32e9c99775:2'])assert.deepEqual(read({...meta,backup:{snapshotId,savedAt:'2027-01-02T10:00:00.000Z',copiedAt:stamp}}),none);
});
test('D51 : temps partiel et secours, jamais substitués à une vraie date',()=>{
 const partial={...meta,origin:'legacy',createdAt:null,playTimeComplete:false,observedPlayMs:720000};assert.deepEqual(read(partial),{lastSavedAt:stamp,playTimeMs:null,observedPlayMs:720000,createdAt:null,lastSessionStartedAt:meta.lastSessionStartedAt,backupSavedAt:null,backupCopiedAt:null,saveKind:'automatic'});
 const backup={...partial,lastSavedAt:null,backup:{snapshotId:meta.adventureId+':2',savedAt:'2027-01-02T10:00:00.000Z',copiedAt:stamp}};
 assert.ok(meta51.validate(backup));assert.deepEqual(read(backup),{lastSavedAt:null,playTimeMs:null,observedPlayMs:720000,createdAt:null,lastSessionStartedAt:meta.lastSessionStartedAt,backupSavedAt:backup.backup.savedAt,backupCopiedAt:backup.backup.copiedAt,saveKind:'automatic'});
});