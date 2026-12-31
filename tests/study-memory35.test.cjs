'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').resolve(__dirname,'../modules/lumea/school.js'),'utf8'),context);
const School=context.window.AcademySchool,J=require('../modules/lumea/adaptive/jan15.js').buildPermanent(School),S=require('../modules/lumea/adaptive/study-memory.js').build(School);
const base='2027-01-01',at=(d=base,m=0)=>Date.parse(d+'T12:00:00Z')+m*60000;
const id='tenir|passé simple|0',other='voir|indicatif présent|0',p={verbs:['tenir'],tenses:['passé simple'],deadline:null,objective:'balanced'};
const event=(day,outcome='autonomous',cardId=id)=>({cardId,day,outcome,mode:'practice',rule:outcome==='error'?'temps':null});
const observe=(state,cardIds=[id],day=base,m=0)=>S.observe({state,cardIds,day,now:at(day,m)});
const recall=(state,correct=true,day=base,m=1)=>S.recall({state,cardId:id,correct,day,now:at(day,m)});
const summary=(state,events=[],day=base,m=0,program=p,history={})=>S.summarize({state,events,day,now:at(day,m),program,history});
const row=(state,events,day,m,program,history)=>summary(state,events,day,m,program,history).rows.find(r=>r.cardId===id);
test('catalogue 1297, 196 prioritaires ; aucun état pédagogique par défaut',()=>{
 assert.equal(S.cardCount,1297);assert.equal(S.summarize({state:null,now:at(),day:base}).total,196);
 assert.equal(S.summarize({state:null,now:at(),day:base,program:null}).total,1297);
 assert.deepEqual(S.clean(null),{version:1,cards:{}});assert.equal(row(null).status,'unencountered');assert.equal(summary(null).dueCount,0);
});
test('consultation et consultation répétée ne donnent ni autonomie ni preuve de consolidation',()=>{
 let state=observe(null);assert.equal(row(state).status,'discovered');assert.equal(row(state).reviewDue,at(base,5));assert.equal(row(state).due,false);assert.equal(row(state,[],base,5).due,true);
 const initial=JSON.stringify(state);const newer=observe(state,[id],base,2);assert.equal(JSON.stringify(state),initial);assert.equal(row(newer,[],base,2).reviewDue,at(base,7));assert.equal(row(newer,[],base,2).autonomous,0);assert.equal(row(newer,[],base,2).spacedReviews,0);assert.equal(newer.cards[id].seenAt,at());
 assert.equal(S.recentExposure({state:newer,cardId:id,now:at(base,6)}),true);assert.equal(S.recentExposure({state:newer,cardId:id,now:at(base,7)}),false);
});
test('restitution masquée après observation : mémorisation, pas de réussite autonome',()=>{
 let state=recall(observe(null),true);assert.equal(row(state,[],base,1).status,'memorizing');assert.equal(row(state,[],base,1).memoryAttempts,1);assert.equal(row(state,[],base,1).memoryCorrect,1);assert.equal(row(state,[],base,1).reviewDue,at(base,6));
 assert.equal(S.recentExposure({state,cardId:id,now:at(base,5)}),true);assert.equal(S.recentExposure({state,cardId:id,now:at(base,6)}),false);
 state=recall(state,false,base,10);assert.equal(row(state,[],base,10).reviewDue,at(base,15));assert.equal(S.pickReview({state,program:p,now:at(base,15),day:base}).id,id);
 assert.equal(S.pickReview({state,program:p,now:at(base,15),day:base,exclude:[id]}),null);
 assert.equal(recall(null).cards[id],undefined);assert.equal(recall(state,true,base,10).cards[id].memoryAttempts,2);
});
test('réussites accompagnées et succès d’un premier essai distincts ; après aide le même jour pas de promotion',()=>{
 let state=observe(null),events=[event(base,'assisted')];assert.equal(row(state,events).status,'assisted');events.push(event(base));let r=row(state,events);assert.equal(r.status,'assisted');assert.equal(r.autonomousDays,0);assert.equal(r.ambiguousAutonomous,1);
 events.push(event('2027-01-02'));r=row(state,events,'2027-01-02');assert.equal(r.status,'autonomous');assert.equal(r.spacedReviews,0);assert.equal(r.autonomousDays,1);assert.equal(r.reviewDay,'2027-01-03');
});
test('J+1, J+3, J+7, J+14 : pas de promotion ni report anticipé du rappel',()=>{
 const events=[event(base),event(base),event('2027-01-02')];
 let r=row(null,events,'2027-01-02');assert.equal(r.status,'autonomous');assert.equal(r.spacedReviews,1);assert.equal(r.autonomousDays,2);assert.equal(r.reviewDay,'2027-01-05');
 events.push(event('2027-01-03'),event('2027-01-04'));r=row(null,events,'2027-01-04');assert.equal(r.status,'autonomous');assert.equal(r.reviewDay,'2027-01-05');assert.equal(r.spacedReviews,1);
 events.push(event('2027-01-05'));r=row(null,events,'2027-01-05');assert.equal(r.status,'consolidated');assert.equal(r.spacedReviews,2);assert.equal(r.reviewDay,'2027-01-12');
 events.push(event('2027-01-12'));r=row(null,events,'2027-01-12');assert.equal(r.reviewDay,'2027-01-26');assert.equal(r.spacedReviews,3);
 events.push(event('2027-01-26'),event('2027-01-26','error'));r=row(null,events,'2027-01-26');assert.equal(r.status,'memorizing');assert.equal(r.spacedReviews,0);assert.equal(r.autonomousDays,7);assert.equal(r.reviewDay,'2027-01-27');assert.equal(events.length,9);
});
test('échéance rapprochée déclenche un rappel ciblé sans simuler du temps écoulé',()=>{
 const events=[event(base),event('2027-01-02')],short={...p,deadline:'2027-01-04'};
 let r=row(null,events,'2027-01-02',0,short);assert.equal(r.reviewDay,'2027-01-03');assert.equal(r.accelerated,true);assert.equal(r.status,'autonomous');
 events.push(event('2027-01-03'));r=row(null,events,'2027-01-03',0,short);assert.equal(r.reviewDay,'2027-01-03');assert.equal(r.due,true);assert.equal(r.spacedReviews,1);
 r=row(null,events,'2027-01-05',0,short);assert.equal(r.reviewDay,'2027-01-05');assert.equal(r.accelerated,false);
});
test('changement de programme réversible, historique ancien non daté jamais consolidation',()=>{
 let state=observe(null,[id,other]);const bytes=JSON.stringify(state),before=summary(state);assert.equal(before.rows.filter(r=>r.observed).length,1);
 const switched=summary(state,[],base,0,{verbs:['voir'],tenses:['indicatif présent'],deadline:null});assert.equal(switched.rows.find(r=>r.cardId===other).status,'discovered');assert.equal(JSON.stringify(state),bytes);assert.deepEqual(summary(state),before);
 let r=row(null,[],base,0,p,{[id]:{ok:true,independent:true,tries:9}});assert.equal(r.status,'autonomous');assert.equal(r.historicalAutonomous,true);assert.equal(r.autonomousDays,0);assert.equal(r.spacedReviews,0);
 r=row(null,[],base,0,p,{[id]:{ok:true,tries:2}});assert.equal(r.status,'memorizing');assert.equal(r.historicalUnclassified,true);assert.equal(r.reviewDay,base);
});
test('horloge reculée : pas de nouvel état ni rappel autonome artificiellement avancé',()=>{
 const state=recall(observe(null,[id],base,20),true,base,21);
 assert.deepEqual(observe(state,[id],base,10),state);assert.deepEqual(recall(state,true,base,10),state);assert.equal(S.recentExposure({state,cardId:id,now:at(base,10)}),true);
 assert.equal(row(state,[],base,10).status,'unencountered');
 const events=[event(base),event('2027-01-05'),event('2027-01-02'),event('2027-01-06')],r=row(null,events,'2027-01-06');assert.equal(r.spacedReviews,1);assert.equal(r.ambiguousAutonomous,1);assert.equal(r.status,'autonomous');
});
test('validation canonique, borne du journal, absence de données brutes',()=>{
 const state=observe(null,[id,'__proto__','not-a-card']);const extra={...state,cards:{...state.cards,[id]:{...state.cards[id],childName:'FAUX',source:'FAUX'},[other]:{seenAt:-1}}};
 const clean=S.clean(extra);assert.deepEqual(clean,state);assert.ok(!JSON.stringify(clean).includes('FAUX'));assert.equal(S.clean({version:2,cards:state.cards}).cards[id],undefined);
 assert.equal(S.clean({version:1,cards:{[id]:{...state.cards[id],memoryAttempts:-1}}}).cards[id],undefined);
 assert.equal(summary(state,[],base,0,{...p,verbs:['tenir',,'voir']}).valid,false);
 const recent=Array.from({length:4096},()=>event(base,'assisted'));const r=row(state,[event('2026-12-30'),...recent]);assert.equal(r.autonomous,0);assert.equal(r.assisted,4096);assert.equal(r.status,'assisted');
 const invalid=[event('2027-02-31'),{...event(base),mode:'exam',outcome:'assisted'}, {...event(base),cardId:'__proto__'}];assert.equal(row(state,invalid).status,'discovered');
});
test('réutiliser le vrai journal D33 sans monnaie, réponse brute ni mutation',()=>{
 let events=J.record({program:p,cardId:id,day:base,ok:true,assisted:false});const copy=JSON.stringify(events);const history={[id]:{ok:true,tries:1,independent:true,reward34:{coins:3,points:10}}},old=JSON.stringify(history);
 const r=row(null,events,base,0,p,history);assert.equal(r.autonomous,1);assert.equal(r.status,'autonomous');assert.ok(!Object.hasOwn(r,'points'));assert.ok(!Object.hasOwn(r,'coins'));assert.equal(JSON.stringify(events),copy);assert.equal(JSON.stringify(history),old);
});
test('bulk recent ids, contrôle de restitution sans aide et échec tardif de mémorisation',()=>{
 const state=observe(null,[id,other]);assert.deepEqual(new Set(S.recentIds({state,now:at(base,4)})),new Set([id,other]));assert.deepEqual(S.recentIds({state,now:at(base,5)}),[]);
 assert.deepEqual(new Set(S.recentIds({state,now:at(base,-1)})),new Set([id,other]));
 const events=[event(base),{...event('2027-01-02'),mode:'recall-exam'},{...event('2027-01-05'),mode:'recall-exam'}];
 assert.equal(row(state,events,'2027-01-05').status,'consolidated');
 const late=recall(observe(state,[id],'2027-01-06'),false,'2027-01-06',1),r=row(late,events,'2027-01-06',1);
 assert.equal(r.status,'memorizing');assert.equal(r.reviewDue,at('2027-01-06',6));assert.equal(r.autonomousDays,3);
 assert.equal(row(state,[{...event(base,'assisted'),mode:'recall-exam'}]).status,'discovered');
});
test('mémorisation guidée réussie autorise un rappel différé autonome, pas une consolidation immédiate',()=>{
 const state=recall(observe(null),true),guided={...event(base,'assisted'),mode:'memorize'};
 let r=row(state,[guided],base,1);assert.equal(r.status,'assisted');assert.equal(r.reviewDue,at(base,6));assert.equal(r.due,false);
 r=row(state,[guided],base,6);assert.equal(r.due,true);assert.equal(S.recentExposure({state,cardId:id,now:at(base,6)}),false);
 const events=[guided,event(base)];r=row(state,events,base,6);assert.equal(r.status,'autonomous');assert.equal(r.assisted,1);assert.equal(r.autonomousDays,1);assert.equal(r.ambiguousAutonomous,0);assert.equal(r.spacedReviews,0);assert.equal(r.reviewDay,'2027-01-02');
 const failure={...event(base,'error'),mode:'memorize'};r=row(state,[failure,guided,event(base)],base,6);assert.equal(r.status,'assisted');assert.equal(r.errors,1);assert.equal(r.ambiguousAutonomous,1);assert.equal(r.autonomousDays,0);
 r=row(state,[{...event(base),mode:'memorize'}],base,6);assert.equal(r.status,'memorizing');assert.equal(r.autonomous,0);
});
