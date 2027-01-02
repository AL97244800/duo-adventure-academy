const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const box={window:{}};vm.createContext(box);vm.runInContext(fs.readFileSync('modules/lumea/school.js','utf8'),box);
const school=box.window.AcademySchool,study=require('../modules/lumea/adaptive/study-memory.js');
test('recognition exam correctness is not consolidation; historical raw observations/powers not mutated',()=>{
 const id='recevoir|infinitif présent|0',program={verbs:['recevoir'],tenses:['infinitif présent'],deadline:'2027-01-15',objective:'balanced'};
 const events=['2027-01-01','2027-01-02','2027-01-05'].map((day,i)=>({cardId:id,day,outcome:'autonomous',mode:i?'recall-exam':'exam',rule:null}));
 const before=JSON.stringify(events),args={events,program,now:new Date('2027-01-06T12:00:00Z').valueOf(),day:'2027-01-06'};
 const old=study.build(school).summarize(args).rows[0],candidate=study.build(school,{recognitionExam:true}).summarize(args).rows[0];
 assert.equal(old.status,'consolidated');assert.equal(old.autonomous,3);assert.equal(candidate.status,'discovered');assert.equal(candidate.recognitionExamCorrect,3);assert.equal(candidate.autonomous,0);assert.equal(candidate.spacedReviews,0);assert.equal(candidate.reviewDay,'2027-01-06');assert.equal(JSON.stringify(events),before);
 // Existing historic yes/no flag remains visible; raw events stay unchanged.
 const historic=study.build(school,{recognitionExam:true}).summarize({...args,history:{[id]:{ok:true,independent:true}}}).rows[0];assert.equal(historic.historicalAutonomous,true);
});
