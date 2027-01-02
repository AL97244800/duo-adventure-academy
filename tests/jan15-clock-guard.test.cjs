const {test}=require('node:test'),assert=require('node:assert/strict');
global.window=global;require('../modules/lumea/school.js');
const school=global.AcademySchool,api=require('../modules/lumea/adaptive/jan15.js');
const id='recevoir|futur simple|0',old='cueillir|futur simple|0';
const event=(cardId,day,outcome='autonomous',mode='practice')=>({cardId,day,outcome,mode,rule:outcome==='error'?'a-revoir':null});
const args={cardId:id,ok:true,assisted:false};
for(const name of ['build','buildPermanent','buildAcademy'])test(name+' : recul refusé, égal et futur admis, aucune réécriture',()=>{
 const jan=api[name](school),history=Object.freeze([Object.freeze(event(old,'2027-01-04'))]),raw=JSON.stringify(history);
 assert.equal(jan.clockBlocked(history,'2027-01-02'),true);assert.equal(jan.clockBlocked(history,'2027-01-04'),false);assert.equal(jan.clockBlocked(history,'2027-01-05'),false);assert.equal(jan.clockBlocked(history,'2027-01-00'),false);
 const blocked=jan.record({...args,events:history,day:'2027-01-02'});
 assert.equal(JSON.stringify(blocked),raw);assert.equal(JSON.stringify(history),raw);
 const resumed=jan.record({...args,events:blocked,day:'2027-01-04'});assert.deepEqual(resumed,[...history,event(id,'2027-01-04')]);
 const later=jan.record({...args,events:resumed,day:'2027-01-05'});assert.deepEqual(later,[...resumed,event(id,'2027-01-05')]);
 assert.equal(JSON.stringify(history),raw);
});
test('un ancien désordre n’est ni trié, ni réparé, ni aggravé par une date intermédiaire',()=>{
 const jan=api.buildAcademy(school),events=[event(old,'2027-01-04'),event(old,'2027-01-02')],raw=JSON.stringify(events);
 assert.equal(jan.clockBlocked(events,'2027-01-03'),true);assert.equal(JSON.stringify(jan.record({...args,events,day:'2027-01-03'})),raw);
 assert.equal(jan.clockBlocked(events,'2027-01-04'),false);assert.deepEqual(jan.record({...args,events,day:'2027-01-04'}),[...events,event(id,'2027-01-04')]);assert.equal(JSON.stringify(events),raw);
});
test('une trace invalide est ignorée comme avant ; seule une date valide bloque',()=>{
 const jan=api.buildAcademy(school),events=[event(old,'2027-01-02'),event(old,'2027-02-30'),{...event(old,'2027-01-05'),rule:'invalide'}];
 assert.equal(jan.clockBlocked(events,'2027-01-03'),false);assert.deepEqual(jan.record({...args,events,day:'2027-01-03'}),[events[0],event(id,'2027-01-03')]);
});
test('aucun append rétroactif en examen, mémorisation, rappel, erreur ou réussite aidée',()=>{
 const jan=api.buildAcademy(school),events=[event(old,'2027-01-04')],opts={...args,events,day:'2027-01-02',seen:[id]};
 for(const [mode,ok,assisted] of [['practice',false,false],['practice',true,true],['exam',true,false],['recall-exam',true,false],['memorize',true,true]]){
  assert.deepEqual(jan.record({...opts,mode,ok,assisted}),events);
 }
 assert.deepEqual(jan.record({...opts,mode:'memorize',day:'2027-01-05',assisted:true}),[...events,event(id,'2027-01-05','assisted','memorize')]);
 assert.deepEqual(jan.record({...opts,mode:'recall-exam',day:'2027-01-05'}),[...events,event(id,'2027-01-05','autonomous','recall-exam')]);
});
test('journal à la capacité : toujours inchangé et raison horloge distincte',()=>{
 const jan=api.buildAcademy(school),events=Array.from({length:jan.maxEvents},()=>event(old,'2027-01-04')),raw=JSON.stringify(events);
 assert.equal(jan.clockBlocked(events,'2027-01-05'),false);assert.equal(jan.clockBlocked(events,'2027-01-02'),true);
 for(const day of ['2027-01-02','2027-01-04','2027-01-05'])assert.equal(JSON.stringify(jan.record({...args,events,day})),raw);
});
test('pont NAL D42 redevient lisible à la date valide, aucune trace nouvelle fabriquée',()=>{
 const jan=api.buildAcademy(school),study=require('../modules/lumea/adaptive/study-memory.js').build(school),skills=require('../modules/lumea/adaptive/skills.js'),bridge=require('./fixture-evidence-bridge42.cjs').build({school,skills,jan,study});
 const events=[event(old,'2027-01-04')],blocked=jan.record({...args,events,day:'2027-01-02'});
 const projected=bridge.project({events:blocked,studyState:null,day:'2027-01-04',now:Date.parse('2027-01-04T12:00:00Z')});
 assert.equal(projected.valid,true);assert.equal(projected.observations.length,1);assert.equal(projected.observations[0].firstAttempt,null);assert.deepEqual(blocked,events);
 const resumed=jan.record({...args,events:blocked,day:'2027-01-04'});
 const after=bridge.project({events:resumed,studyState:null,day:'2027-01-04',now:Date.parse('2027-01-04T12:00:00Z')});
 assert.equal(after.valid,true);assert.equal(after.observations.length,2);assert.ok(after.observations.every(e=>e.firstAttempt===null));
});
