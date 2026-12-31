const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=require('../modules/lumea/adaptive/jan15.js'),ctx={window:{}};vm.runInNewContext(fs.readFileSync('modules/lumea/school.js','utf8'),ctx);
const S=ctx.window.AcademySchool,J=api.buildAcademy(S),old=api.buildPermanent(S),day='2027-01-14',p={verbs:['tenir'],tenses:['passé simple'],deadline:'2027-01-15',objective:'balanced'},ids=S.cards.filter(c=>c.id.startsWith('tenir|passé simple|')).map(c=>c.id);
test('D35 test de rappel distinct : formes étudiées, exclut récentes et reste dans programme',()=>{
 assert.deepEqual(J.recallExam({program:p,day,seen:[]}),[]);
 assert.equal(J.exam({program:p,seen:ids}).length,0);
 const q=J.recallExam({program:p,day,seen:ids,exclude:[ids[0],ids[3]]});
 assert.equal(q.length,4);assert.ok(q.every(c=>ids.includes(c.id)&&![ids[0],ids[3]].includes(c.id)));
 assert.equal(old.recallExam,undefined);assert.equal(J.recallExam({program:p,day:'2027-02-31',seen:ids}).length,0);
});
test('D35 : rappel sans assistance, distinct des inédits, aucune seconde tentative du jour',()=>{
 const opts={program:p,day,cardId:ids[1],ok:true,assisted:false,mode:'recall-exam',seen:ids};
 assert.deepEqual(J.record({...opts,seen:[]}),[]);
 assert.deepEqual(J.record({...opts,assisted:true}),[]);
 const first=J.record(opts);assert.equal(first.length,1);assert.equal(first[0].mode,'recall-exam');assert.equal(first[0].outcome,'autonomous');
 assert.equal(J.record({...opts,events:first}).length,1);assert.equal(J.record({...opts,events:first,day:'2027-01-15'}).length,2);
 assert.equal(J.recallExam({program:p,day,seen:ids,events:first}).length,5);
 const sum=J.summarize({program:p,events:first,day});assert.equal(sum.totals.recallExamAutonomous,1);assert.equal(sum.totals.examAutonomous,0);
 assert.equal(old.clean(first).length,0);assert.equal(old.record(opts).length,0);
});
test('D35 all 196 studied, assessment balanced 24 and not passed as inédit',()=>{
 const seen=S.cards.filter(c=>J.defaultProgram.verbs.includes(c.verb)).map(c=>c.id);
 assert.equal(seen.length,196);assert.equal(J.exam({seen}).length,0);const q=J.recallExam({day,seen});assert.equal(q.length,24);assert.equal(new Set(q.map(c=>c.id)).size,24);assert.equal(new Set(q.map(c=>c.verb)).size,4);assert.equal(new Set(q.map(c=>c.id.split('|')[1])).size,12);
});
test('D35 mémorisation guidée explicite : ni autonomie ni preuve de contrôle, D33 intact',()=>{
 const opts={program:p,day,cardId:ids[1],ok:true,assisted:true,mode:'memorize',seen:ids};
 assert.equal(J.record({...opts,seen:[]}).length,0);assert.equal(J.record({...opts,assisted:false}).length,0);
 const e=J.record(opts);assert.equal(e.length,1);assert.equal(e[0].mode,'memorize');assert.equal(e[0].outcome,'assisted');assert.equal(J.clean(e).length,1);assert.equal(old.clean(e).length,0);
 assert.equal(J.recallExam({program:p,day,seen:ids,events:e}).length,6);
 assert.equal(J.record({...opts,mode:'practice',assisted:false,events:e}).at(-1).outcome,'autonomous');
 assert.equal(J.record({...opts,mode:'recall-exam',assisted:false,events:e}).at(-1).mode,'recall-exam');
});
test('D35 contrôle de restitution : un vrai échec ou indice du jour ne devient pas preuve sans aide',()=>{
 const e=J.record({program:p,day,cardId:ids[1],ok:false,assisted:true,mode:'practice',rule:'temps'});
 const history={[ids[2]]:{ok:false,tries:0,reward34:{version:1,day,points:0,coins:0,misses:0,help:'hint'}}};
 const q=J.recallExam({program:p,day,seen:ids,events:e,history});assert.equal(q.length,4);assert.ok(q.every(c=>![ids[1],ids[2]].includes(c.id)));
 assert.equal(J.record({program:p,day,cardId:ids[1],ok:true,assisted:false,mode:'recall-exam',seen:ids,events:e}).length,e.length);
});
