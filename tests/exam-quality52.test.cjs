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

test('D36 contextual cue sources cannot leak a subsequent written answer in any test of a present/infinitive family, both variants and modes',()=>{
 const jan=require('../modules/lumea/adaptive/jan15.js'),transfer=require('../modules/lumea/adaptive/transfer-questions36.js'),bank=transfer.build(school,jan);
 for(const verb of transfer.VERBS)for(const variant of ['a','b'])for(const mode of ['novel','repeat']){
  const recognition=bank.questions.find(q=>q.verb===verb&&q.tense==='infinitif présent'&&q.variant===variant);
  const scope=bank.questions.filter(q=>q.verb===verb&&q.tense==='indicatif présent');
  const seen=mode==='repeat'?[recognition.variantId,...scope.map(q=>q.variantId)]:[bank.questions.find(q=>q.cardId===recognition.cardId&&q.variant!==variant).variantId];
  const program={verbs:[verb],tenses:['indicatif présent','infinitif présent'],deadline:'2027-01-15',objective:'balanced'};
  const plan=bank.plan({program,mode,seen});assert.equal(plan.questions[0].variantId,recognition.variantId);
  const source=school.cards.find(c=>c.id===verb+'|indicatif présent|'+(variant==='a'?2:3));
  assert.ok(recognition.cue.endsWith(source.a));assert.ok(!plan.questions.slice(1).some(q=>q.cardId===source.id));
  const tokenize=s=>s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu)||[];
  const cue=tokenize(recognition.cue);for(const q of plan.questions.slice(1)){const answer=tokenize(bank.correction(q.variantId));assert.ok(!cue.some((_,i)=>answer.every((v,j)=>v===cue[i+j])),q.variantId)}
 }
});
