const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const box={window:{}};vm.createContext(box);vm.runInContext(fs.readFileSync('modules/lumea/school.js','utf8'),box);
const school=box.window.AcademySchool,jan=require('../modules/lumea/adaptive/jan15.js'),bank=require('../modules/lumea/adaptive/transfer-questions36.js').build(school,jan),api=require('../modules/lumea/adaptive/context-assessment42.js').build(bank);
test('presentation is reserved before response; interrupted evidence remains separate; repeat not novel',()=>{
 const ids=bank.plan().questions.map(x=>x.variantId);
 let s=api.start(undefined,'novel',2);s=api.present(s,ids[0]);assert.deepEqual(s.seen,[ids[0]]);
 assert.equal(api.present(s,ids[1]),null);s=api.answer(s,ids[0],true);s=api.present(s,ids[1]);s=api.recover(s);
 assert.equal(s.latest.status,'interrupted');assert.equal(api.report(s).latest.answered,1);assert.equal(api.report(s).latest.presented,2);
 assert.equal(api.present(api.start(s,'novel',1),ids[0]),null);
 s=api.answer(api.present(api.start(s,'repeat',1),ids[0]),ids[0],false);assert.equal(s.latest.status,'complete');assert.equal(api.report(s).totals.repeat.incorrect,1);assert.equal(api.report(s).totals.novel.correct,1);
 assert.equal(api.clean({...s,seen:['bad']}),null);assert.equal(api.clean({...s,latest:{...s.latest,items:[{id:ids[0],ok:true,raw:'no'}]}}),null);
});
