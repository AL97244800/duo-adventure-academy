'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const oracle=require('./fixtures/conjugaison-reference-38.json');
const schoolSource=fs.readFileSync(path.resolve(__dirname,'../modules/lumea/school.js'),'utf8');
function actual(source){
 const ctx={window:{}};
 vm.runInNewContext(source,ctx);
 return Array.from(ctx.window.AcademySchool.cards).filter(c=>c.verb);
}
function compare(source){
 const cards=actual(source);
 const ids=cards.map(c=>c.id);
 assert.equal(new Set(ids).size,cards.length,'Duplicate IDs');
 assert.deepEqual(ids.slice().sort(),Object.keys(oracle.forms).sort(),'Missing or unexpected ID');
 return cards.filter(c=>c.a!==oracle.forms[c.id]).map(c=>c.id);
}
test('D38 : référence grammaticale indépendante, 28 sources officielles et 1297 formes',()=>{
 assert.equal(oracle.version,1);
 assert.equal(Object.keys(oracle.sources).length,28);
 assert.equal(Object.keys(oracle.forms).length,1297);
 assert.match(oracle.collectedUtc,/^\d{4}-\d{2}-\d{2}$/);
 for(const [verb,source] of Object.entries(oracle.sources)){
  assert.match(source.url,/^https:\/\/www\.dictionnaire-academie\.fr\/conjuguer\/A9\w\d+$/);
  assert.match(source.sha256Html,/^[0-9a-f]{64}$/);
  assert.equal(Object.keys(oracle.forms).filter(id=>id.startsWith(verb+'|')).length,source.count);
 }
 assert.deepEqual(compare(schoolSource),[]);
});
test('D38 : une erreur introduite dans le code source réel est détectée par la fixture indépendante',()=>{
 // Two mutations preserving the game schema / ID count: irregular passé simple
 // and masculine participle spelling. No alteration to the frozen oracle.
 const bad=schoolSource.replace('tins tins tint tînmes tîntes tinrent','tenis tins tint tînmes tîntes tinrent');
 assert.notEqual(bad,schoolSource);
 assert.deepEqual(compare(bad),['tenir|passé simple|0']);
 const badAccent=schoolSource.replace("'dû','devant'","'du','devant'");
 assert.notEqual(badAccent,schoolSource);
 const failures=compare(badAccent);
 assert.ok(failures.includes('devoir|participe passé|0'));
 assert.ok(failures.includes('devoir|passé composé|0'));
 assert.ok(failures.includes('devoir|infinitif passé|0'));
});
