'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').resolve(__dirname,'../modules/lumea/school.js'),'utf8'),context);
const school=context.window.AcademySchool,skills=require('../modules/lumea/adaptive/skills.js'),jan=require('../modules/lumea/adaptive/jan15.js').buildAcademy(school),study=require('../modules/lumea/adaptive/study-memory.js').build(school),bridge=require('../modules/lumea/adaptive/evidence-bridge42.js').build({school,skills,jan,study});
const day='2027-01-02',now=Date.parse(day+'T15:00:00Z'),id='tenir|passé simple|0',other='recevoir|passé composé|1';
const event=(cardId=id,outcome='autonomous',mode='practice',d=day)=>({cardId,day:d,outcome,mode,rule:outcome==='error'?'temps':null});
const project=(events=[],studyState)=>bridge.project({events,studyState,day,now});
test('identités NAL canoniques et provenance de chaque résultat, pas de réévaluation',()=>{
 const events=[event(id,'assisted','memorize'),event(id),event(other,'error'),event(other,'autonomous','practice'),event(other,'autonomous','recall-exam'),event('voir|indicatif présent|1','autonomous','exam')];
 const frozen=Object.freeze(events.map(Object.freeze));const r=project(frozen);
 assert.equal(r.valid,true);assert.equal(r.observations.length,events.length);
 const o=r.observations;
 assert.equal(o[0].role,'guided-recall');assert.equal(o[0].assistance,'helped');assert.equal(o[1].assistance,'none');
 assert.equal(o[2].outcome,'incorrect');assert.equal(o[2].rule,'temps');
 assert.equal(o[3].ambiguousAutonomy,true);assert.equal(o[3].assistance,'unknown');
 assert.equal(o[4].role,'studied-form-exam');assert.equal(o[5].role,'unseen-form-exam');
 assert.ok(o.every(x=>x.origin==='game-observed'&&x.firstAttempt===null));
 assert.equal(skills.decodeLegacyId(o[1].cardId),id);assert.equal(o[1].skillId,'conjugaison.passe-simple');assert.equal(o[2].familyId,'verb:'+skills.encodeLegacyId('recevoir'));
 assert.equal(o[0].firstObservedOnDay,true);assert.equal(o[1].firstObservedOnDay,false);
});
test('réussite distincte le lendemain sans preuve de transfert ni consolidation reconstruite',()=>{
 const r=project([event(id,'error','practice','2027-01-01'),event(id,'autonomous','practice','2027-01-01'),event(id)]);
 assert.equal(r.observations[1].ambiguousAutonomy,true);
 assert.equal(r.observations[2].assistance,'none');
 assert.equal(r.observations[2].firstObservedOnDay,true);
 for(const o of r.observations)for(const k of ['eventId','mastery','transfer','reward','coins','score','response'])assert.equal(Object.hasOwn(o,k),false);
});
test('consultations et compteurs de mémorisation restent des instantanés, pas des événements ni double comptage',()=>{
 let state=study.observe({state:null,cardIds:[id,other],now:now-120000,day});
 state=study.recall({state,cardId:id,now:now-60000,day,correct:true});
 const source=JSON.stringify(state);
 let r=project([],state);
 assert.equal(r.observations.length,0);assert.equal(r.studySnapshots.length,2);
 r=project([event(id,'assisted','memorize')],state);
 assert.equal(r.observations.length,1);assert.equal(r.studySnapshots.find(x=>skills.decodeLegacyId(x.cardId)===id).memoryCorrect,1);
 assert.equal(JSON.stringify(state),source);assert.equal(project([],study.observe({state:null,cardIds:[id],now:now+60000,day})).studySnapshots.length,0);
});
test('journal invalide fermé : hors corpus, données inventées, futur, horloge reculée, champs arbitraires',()=>{
 for(const bad of [
  [event('FAUX')],[{...event(),response:'FAUX'}],[{...event(),origin:'parent'}],
  [event(id,'autonomous','memorize')],[event(id,'assisted','exam')],[event(id,'error','practice','2027-02-31')],
  [event(id,'autonomous','practice','2027-01-03')],[event(),event(id,'autonomous','practice','2027-01-01')],
  Array(4097).fill(event())
 ]){const r=project(bad);assert.equal(r.valid,false);assert.equal(r.observations.length,0);assert.ok(!JSON.stringify(r).includes('FAUX'))}
 assert.equal(bridge.project({events:[],day:'2027-02-31',now}).valid,false);
});
test('capacité et répétitions exactes : aucune suppression arbitraire, aucune identité persistante inventée',()=>{
 const r=project(Array(4096).fill(event()));
 assert.equal(r.valid,true);assert.equal(r.atCapacity,true);assert.equal(r.observations.length,4096);assert.equal(new Set(r.observations.map(x=>x.ordinal)).size,4096);
 assert.equal(r.observations.filter(x=>x.firstObservedOnDay).length,1);
 assert.ok(r.observations.every(x=>x.firstAttempt===null));
});
