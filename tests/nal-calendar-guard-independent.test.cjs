const {test}=require('node:test'),assert=require('node:assert/strict');global.window=global;require('../modules/lumea/school.js');
const school=global.AcademySchool,jan=require('../modules/lumea/adaptive/jan15.js').buildAcademy(school),study=require('../modules/lumea/adaptive/study-memory.js').build(school),skills=require('../modules/lumea/adaptive/skills.js'),bridge=require('./fixture-evidence-bridge42.cjs').build({school,skills,jan,study});
const id='recevoir|futur simple|0',old='cueillir|futur simple|0',event=(cardId,day,outcome='autonomous',mode='practice')=>({cardId,day,outcome,mode,rule:outcome==='error'?'a-revoir':null});
test('Independent: rollback blocked, old valid prefix remains projectable',()=>{
 const events=[event(old,'2027-01-05')],before=JSON.stringify(events);const next=jan.record({events,cardId:id,day:'2027-01-03',ok:true,assisted:false});assert.deepEqual(next,events);assert.equal(JSON.stringify(events),before);
 const p=bridge.project({events:next,studyState:null,day:'2027-01-05',now:Date.parse('2027-01-05T12:00:00Z')});assert.equal(p.valid,true);assert.equal(p.observations.length,1);assert.equal(jan.clockBlocked(events,'2027-01-03'),true);
});
test('Independent: legacy disorder cannot be worsened, max day (not last), no sorting',()=>{
 const events=[event(old,'2027-01-05'),event(old,'2027-01-03','error')],before=JSON.stringify(events);
 for(const day of ['2027-01-03','2027-01-04']){assert.equal(jan.clockBlocked(events,day),true);assert.deepEqual(jan.record({events,cardId:id,day,ok:true,assisted:false}),events);}
 assert.equal(JSON.stringify(events),before);assert.equal(jan.clockBlocked(events,'2027-01-05'),false);let next=jan.record({events,cardId:id,day:'2027-01-05',ok:true,assisted:false});assert.deepEqual(next.slice(0,2),events);assert.equal(next.length,3);assert.equal(next[2].day,'2027-01-05');
});
test('Independent: equal day and later valid, capacity unchanged, no fake repair',()=>{
 const events=[event(old,'2027-01-04')];let next=jan.record({events,cardId:id,day:'2027-01-04',ok:true,assisted:false});assert.equal(next.length,2);
 next=jan.record({events:next,cardId:id,day:'2027-01-05',ok:true,assisted:false});assert.equal(next.length,3);
 const full=Array.from({length:4096},()=>event(old,'2027-01-04'));assert.equal(jan.clockBlocked(full,'2027-01-04'),false);assert.deepEqual(jan.record({events:full,cardId:id,day:'2027-01-04',ok:true,assisted:false}),full);
});