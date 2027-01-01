const {test}=require('node:test');
const assert=require('node:assert/strict');
const {validateSnapshot,activeOf}=require('../tools/build-lab44.cjs');
test('D44 instantané RAM borné : clés locales fictives exactes, aucun espace Aventurier, octets UTF-8',()=>{
 const valid=[['academy-game04','é'],['academy-profiles-v1','[]'],['academy-active-v1','legacy'],['academy-nal-fiction-v1:12345678-1234-4234-8123-123456789abc','fictif'],['academy-touch-preferences-v1:legacy','{}']];
 assert.deepEqual(validateSnapshot(valid),valid);assert.notEqual(validateSnapshot(valid),valid);
 assert.equal(activeOf(valid),'legacy');
 for(const bad of [null,{},[[42,'value']],[['academy-game04',{}]],[['academy-preview:x:play:academy-game04','fictif']],[['academy-game04','a'],['academy-game04','b']],[['academy-game04','é'.repeat(1000001)]],[['academy-fake','x']],new Array(257).fill(['academy-game04','x'])])assert.equal(validateSnapshot(bad),null);
 assert.equal(activeOf([['academy-active-v1','outside']]),null);assert.equal(activeOf([['academy-active-v1','']]),null);
});
