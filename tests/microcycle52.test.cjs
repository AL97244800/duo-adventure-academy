'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
global.window={};require('../modules/lumea/school.js');const school=window.AcademySchool;delete global.window;
const jan=require('../modules/lumea/adaptive/jan15.js').buildAcademy(school);
const study=require('../modules/lumea/adaptive/study-memory.js').build(school);
const api=require('../modules/lumea/adaptive/microcycle52.js').build(school,jan,study);
const Day='2027-01-02',now=Date.parse(Day+'T12:00:00Z'),prog=jan.defaultProgram,base={program:prog,now,day:Day,includeReserved:true};
const e=(cardId,outcome,day=Day,mode='practice')=>({cardId,outcome,day,mode,rule:outcome==='error'?'a-revoir':null});
const first='tenir|passé simple|0',family=id=>id.split('|').slice(0,2).join('|');
test('196 formes accessibles dans une série, diversité, aucune boucle automatique',()=>{
 const seen=[];let previousId=null;
 for(let i=0;i<196;i++){const n=api.next({...base,seen,previousId});assert.ok(n);assert.equal(n.stage,'diagnostic');assert.ok(!seen.includes(n.card.id));if(i<190&&previousId)assert.notEqual(family(n.card.id),family(previousId));seen.push(n.card.id);previousId=n.card.id}
 assert.equal(api.next({...base,seen,previousId}),null);assert.equal(new Set(seen).size,196);
 assert.equal(new Set(seen.map(id=>id.split('|')[0])).size,4);
});
test('les formes réservées ne deviennent pas visibles sans option',()=>{let seen=[];let n;while(n=api.next({...base,includeReserved:false,seen})){seen.push(n.card.id)}
 assert.equal(seen.length,196-jan.reservedIds.length);assert.ok(seen.every(id=>!jan.reservedIds.includes(id)));
});
test('une réussite autonome non due ne revient pas en boucle, même avec une seule forme',()=>{
 const program={verbs:['tenir'],tenses:['participe passé'],deadline:null,objective:'balanced'},card='tenir|participe passé|0';
 assert.equal(api.next({...base,program,previousId:card}),null);
 assert.equal(api.next({...base,program,events:[e(card,'autonomous')]}),null);
 assert.equal(api.next({...base,program,day:'2027-01-03',now:Date.parse('2027-01-03T12:00Z'),events:[e(card,'autonomous')]}).reason,'rappel-du');
});
test('deux échecs changent de famille, sans poser de diagnostic émotionnel',()=>{
 const events=[e(first,'error'),e(first,'error')],history={},state={version:1,cards:{}};
 const n=api.next({...base,events,history,state,previousId:first});assert.notEqual(family(first),family(n.card.id));assert.equal(api.afterError({cardId:first,attempts:2}).stage,'guided');assert.equal(api.afterError({cardId:first,attempts:1}).canDefer,true);
 const program={verbs:['tenir'],tenses:['passé simple'],deadline:null,objective:'targeted'};
 assert.equal(api.next({...base,program,events}),null);
});
test('déferral et sélection ne mutent ni événements ni historique',()=>{const events=Object.freeze([Object.freeze(e(first,'error'))]),seen=Object.freeze([first]),deferredIds=Object.freeze([]);const out=api.defer({cardId:first,seen,deferredIds});
 assert.deepEqual(out,{seen:[first],deferredIds:[first]});assert.deepEqual(deferredIds,[]);assert.equal(events.length,1);const n=api.next({...base,events,...out});assert.notEqual(n.card.id,first);
});
test('rappel espacé de D35 et progression factuelle après erreur',()=>{const events=[e(first,'autonomous','2027-01-01'),e(first,'error'),e(first,'assisted')];const p=api.progress({...base,events});
 assert.equal(p.correctedForms,1);assert.equal(p.autonomousForms,1);assert.equal(p.assistedForms,1);assert.equal(api.progress({...base,events:events.slice(0,2)}).correctedForms,0);
 const program={verbs:['tenir'],tenses:['participe passé'],deadline:null,objective:'balanced'},card='tenir|participe passé|0';
 const state=study.observe({cardIds:[card],now:now-600000,day:Day});
 assert.equal(api.next({...base,program,state}).stage,'memory');
 const recent=study.observe({cardIds:[card],now:now-60000,day:Day});assert.equal(api.next({...base,program,state:recent}),null);
});
test('programme invalide et date hors corpus échouent sans sélection',()=>{assert.equal(api.next({...base,program:{verbs:['fake'],tenses:['passé simple'],deadline:null,objective:'balanced'}}),null);assert.equal(api.next({...base,day:'bad'}),null);assert.equal(api.afterError({cardId:'fake',attempts:2}),null)});

test('la Plume privilégie les lacunes de diversité sans crédit aidé ni injection hors programme',()=>{const events=[e('tenir|passé simple|0','autonomous','2027-01-01'),e('cueillir|passé simple|0','autonomous','2027-01-01'),e('recevoir|passé simple|0','autonomous','2027-01-01'),e('voir|passé simple|0','assisted','2027-01-01')];const n=api.next({...base,events,plumeObjective:true});assert.equal(n.card.verb,'voir');assert.notEqual(n.card.id.split('|')[1],'passé simple');const program={verbs:['tenir'],tenses:['participe passé'],deadline:null,objective:'balanced'};assert.equal(api.next({...base,program,events,plumeObjective:true}).card.verb,'tenir');});

test('la Plume préfère une vraie restitution à la forme donnée par la consigne',()=>{const events=[],seen=[];let previousId=null;
 for(let i=0;i<8;i++){const n=api.next({...base,events,seen,previousId,plumeObjective:true});assert.ok(n);if(i===0)assert.equal(n.card.id.split('|')[1],'indicatif présent');assert.notEqual(n.card.id.split('|')[1],'infinitif présent');seen.push(n.card.id);events.push(e(n.card.id,'autonomous'));previousId=n.card.id}
 assert.equal(new Set(seen.map(id=>id.split('|')[0])).size,4);assert.ok(new Set(seen.map(id=>id.split('|')[1])).size>=3);
 const program={verbs:['tenir'],tenses:['infinitif présent'],deadline:null,objective:'balanced'};assert.equal(api.next({...base,program,plumeObjective:true}).card.id,'tenir|infinitif présent|0');assert.equal(api.next({...base,program,plumeObjective:false}).card.id,'tenir|infinitif présent|0');
});
