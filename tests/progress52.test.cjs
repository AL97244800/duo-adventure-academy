const test=require('node:test'),assert=require('node:assert/strict'),P=require('../modules/ui/progress52.js');
const e=(cardId,outcome,mode='practice')=>({cardId,outcome,mode});
test('only appended committed learning events, unique corrections and no exam credit',()=>{
const old=[e('a','error')],after=[...old,e('a','assisted'),e('b','error'),e('b','assisted'),e('b','autonomous'),e('c','autonomous','exam'),e('d','autonomous','practice')];
assert.deepEqual(P.summarize(old,after,['d']),{newForms:1,autonomous:2,assisted:2,corrected:1});
assert.equal(P.summarize(old,[e('a','autonomous')]),null);assert.equal(P.summarize(old,[]),null);
assert.equal(P.summaryText(P.summarize(old,old)),'');
});