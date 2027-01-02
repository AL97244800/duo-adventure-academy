const {test}=require('node:test'),assert=require('node:assert/strict');global.window=global;require('../modules/lumea/school.js');
const school=global.AcademySchool,jan=require('../modules/lumea/adaptive/jan15.js').buildAcademy(school),study=require('../modules/lumea/adaptive/study-memory.js').build(school),skills=require('../modules/lumea/adaptive/skills.js'),bridge=require('./fixture-evidence-bridge42.cjs').build({school,skills,jan,study});require('../modules/lumea/adaptive/mastery.js');
const id='recevoir|futur simple|0',old='cueillir|futur simple|0',event=(cardId,day,outcome='autonomous',mode='practice')=>({cardId,day,outcome,mode,rule:outcome==='error'?'a-revoir':null}),now=Date.parse('2027-01-03T12:00:00Z');
test('Audit: horloge reculée journal accepté, pont legacy entier bloqué – trace ambiguë non perte',()=>{
 let events=[event(old,'2027-01-05')];events=jan.record({events,cardId:id,day:'2027-01-03',ok:true,assisted:false});assert.equal(events.length,2);
 const projection=bridge.project({events,studyState:null,day:'2027-01-05',now:Date.parse('2027-01-05T12:00:00Z')});assert.equal(projection.valid,false);assert.equal(projection.reason,'calendar-disorder');assert.equal(projection.observations.length,0);assert.equal(events.length,2);
});
test('Audit: journal plein refuse nouvelle tentative, pas identité d’évènement – ne rien inventer',()=>{
 const events=Array.from({length:4096},()=>event(old,'2027-01-02'));let next=jan.record({events,cardId:id,day:'2027-01-03',ok:true,assisted:false});assert.deepEqual(next,events);
 const p=bridge.project({events:next,studyState:null,day:'2027-01-03',now});assert.equal(p.valid,true);assert.equal(p.atCapacity,true);assert.equal(p.observations.length,4096);assert.ok(p.observations.every(e=>e.firstAttempt===null&&e.eventId===undefined));
});
test('Audit: ancienne projection ne peut certifier premier essai ni contexte J+1',()=>{
 const events=[event(id,'2027-01-02','assisted','memorize'),event(id,'2027-01-02'),event(id,'2027-01-03')],p=bridge.project({events,studyState:null,day:'2027-01-03',now});assert.equal(p.valid,true);assert.ok(p.observations.every(e=>e.firstAttempt===null));assert.equal(p.observations[0].role,'guided-recall');
});
test('Audit: mastery historique peut produire transfert par famille même sans contexte',()=>{
 const forms=['recevoir|futur simple|0','voir|futur simple|0','voir|futur simple|1','recevoir|futur simple|1'];const records=forms.map((id,i)=>{const d=skills.describeCard(school.cards.find(x=>x.id===id));return {eventId:'x'+i,cardId:d.cardId,skillId:d.skillId,familyId:d.familyId,day:i<3?'2027-01-02':'2027-01-03',outcome:'correct',assistance:'none',firstAttempt:true}});const summary=global.AcademyAdaptiveMastery.summarise(records,records[0].skillId);assert.ok(summary.transfer>0);assert.ok(summary.delayed>0);assert.equal(summary.status,'probablement-maitrisee');
});
