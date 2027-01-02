const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const box={window:{}};vm.createContext(box);vm.runInContext(fs.readFileSync('modules/lumea/school.js','utf8'),box);
const school=box.window.AcademySchool,janApi=require('../modules/lumea/adaptive/jan15.js');
const jan=janApi.buildAcademy(school),skills=require('../modules/lumea/adaptive/skills.js');
const bank=require('../modules/lumea/adaptive/transfer-questions36.js').build(school,janApi);
const contract=require('../modules/lumea/adaptive/evidence-contract52.js');
const STREAM='1234567890abcdef1234567890abcdef',OTHER='abcdef1234567890abcdef1234567890';
const A='recevoir|futur simple|0',B='recevoir|futur simple|3',INF='recevoir|infinitif présent|0',DAY=86400000;
const [VA,VB]=bank.questions.filter(q=>q.cardId===A).map(q=>q.variantId);
const service=capacity=>contract.build({school,skills,jan,bank,...(capacity===undefined?{}:{capacity})});
const date=n=>new Date(Date.parse('2027-01-02T00:00:00Z')+n*DAY).toISOString().slice(0,10);
const stamp=(n,h=12)=>({day:date(n),at:Date.parse(date(n)+'T00:00:00Z')+h*3600000});
const seed=(api,stream=STREAM)=>api.empty({stream,scope:contract.SCOPE});
const cmd=(type,day,extras={},hour=12)=>({type,...stamp(day,hour),...extras});
function apply(api,journal,command){const p=api.project(journal);assert.equal(p.valid,true);const r=api.append(journal,p.head,command);assert.equal(r.valid,true,r.reason);return r.journal;}
const present=(api,j,day,cardId=A,role='practice',variantId=null,hour=12)=>apply(api,j,cmd('present',day,{cardId,role,variantId},hour));
const answer=(api,j,day,response,hour=12)=>apply(api,j,cmd('answer',day,{presentationId:api.project(j).activePresentationId,response},hour));
const expose=(api,j,day,cardIds,hour=12)=>apply(api,j,cmd('expose',day,{cardIds},hour));
const defer=(api,j,day,hour=12)=>apply(api,j,cmd('defer',day,{presentationId:api.project(j).activePresentationId},hour));
const observations=(api,j)=>api.project(j).observations;
const observation=(api,j)=>observations(api,j).at(-1);

test('nouveau flux fictif, identités stables et provenance réelle du catalogue, aucune réponse brute',()=>{
 const api=service(),empty=seed(api);assert.ok(Object.isFrozen(empty));assert.equal(api.empty({stream:'nom',scope:contract.SCOPE}),null);
 assert.equal(api.empty({stream:STREAM}),null);assert.equal(api.project([{cardId:A,outcome:'autonomous'}]).valid,false);
 let j=present(api,empty,0);const presentationId=api.project(j).activePresentationId;assert.equal(presentationId,'e52:'+STREAM+':1');
 j=answer(api,j,0,'je recevrai');const o=observation(api,j);
 assert.equal(o.eventId,'e52:'+STREAM+':2');assert.equal(o.presentationId,presentationId);
 assert.equal(o.cardId,skills.describeCard(school.cards.find(x=>x.id===A)).cardId);assert.equal(o.skillId,'conjugaison.futur-simple');
 assert.equal(o.origin,'game-observed');assert.equal(o.source,'academy-jan15');assert.equal(o.role,'practice');assert.equal(o.independentObserved,true);
 assert.equal(o.firstAttempt,true);assert.equal(o.attempt,1);assert.equal(o.assistance,'none');assert.equal(o.delayedRecallObserved,false);
 assert.equal(api.project(j).observedOnly,true);assert.equal(api.project(j).activePresentationId,null);
 assert.equal(JSON.stringify(j).includes('je recevrai'),false);assert.equal(JSON.stringify(o).includes('je recevrai'),false);
 assert.equal(Object.hasOwn(o,'mastery'),false);assert.equal(Object.hasOwn(o,'coins'),false);
 const restored=JSON.parse(JSON.stringify(j));assert.deepEqual(api.project(restored),api.project(j));assert.equal(empty.length,0);
});
test('exposition avant défi, modèle pendant l’exercice, et réponse guidée bloquent la fausse autonomie',()=>{
 const api=service();let j=expose(api,seed(api),0,[A,B]);j=answer(api,present(api,j,0,A),0,'je recevrai');
 let o=observation(api,j);assert.equal(o.outcome,'correct');assert.equal(o.assistance,'helped');assert.equal(o.independentObserved,false);assert.equal(o.immediateAfterLearning,true);
 j=present(api,j,0,B);j=expose(api,j,0,[A]);j=answer(api,j,0,'nous recevrons');o=observation(api,j);
 assert.equal(o.independentObserved,false);assert.equal(o.assistance,'helped');
 let g=present(api,seed(api),0,A,'guided-recall');g=defer(api,g,0);g=answer(api,present(api,g,0),0,'je recevrai');assert.equal(observation(api,g).independentObserved,false);
});
test('erreur, tentative suivante, réouverture et répétition le même jour ne créent pas de preuve autonome',()=>{
 const api=service();let j=present(api,seed(api),0);j=answer(api,j,0,'je recevrons');
 assert.equal(observation(api,j).outcome,'incorrect');assert.equal(observation(api,j).attempt,1);assert.equal(observation(api,j).independentObserved,false);
 j=answer(api,j,0,'je recevrai');assert.equal(observation(api,j).attempt,2);assert.equal(observation(api,j).firstAttempt,false);assert.equal(observation(api,j).assistance,'none');
 assert.equal(observation(api,j).independentObserved,false);
 j=answer(api,present(api,j,0),0,'je recevrai');assert.equal(observation(api,j).firstAttempt,true);assert.equal(observation(api,j).firstForCardToday,false);assert.equal(observation(api,j).independentObserved,false);
 j=answer(api,present(api,j,1),1,'je recevrai');assert.equal(observation(api,j).independentObserved,true);assert.equal(observation(api,j).delayedRecallObserved,false); // pas un rôle rappel
});
test('rappel immédiat, changement de jour civil, intervalle réellement >=24 h distincts',()=>{
 const api=service();let j=expose(api,seed(api),0,[A],23);
 j=answer(api,present(api,j,0,A,'recall',null,23),0,'je recevrai',23);assert.equal(observation(api,j).delayedRecallObserved,false);
 j=answer(api,present(api,j,1,A,'recall',null,1),1,'je recevrai',1);let o=observation(api,j);
 assert.equal(o.independentObserved,true);assert.equal(o.laterCivilDay,true);assert.equal(o.elapsedSincePriorMs,2*3600000);assert.equal(o.delayedRecallObserved,false);
 j=answer(api,present(api,j,2,A,'recall',null,1),2,'je recevrai',1);o=observation(api,j);
 assert.equal(o.elapsedSincePriorMs,DAY);assert.equal(o.delayedRecallObserved,true);assert.equal(o.applicationNewContextObserved,false);
});
test('transfert proche : variante contextualisée inédite, même forme déjà restituée sans aide ; rejouer ou reporter ne la rend pas inédite',()=>{
 const api=service();let j=answer(api,present(api,seed(api),0),0,'je recevrai');
 j=answer(api,present(api,j,1,A,'context-assessment',VA),1,'recevrai');
 let o=observation(api,j);assert.equal(o.source,'d36-context');assert.equal(o.variantId,VA);assert.equal(o.applicationNewContextObserved,true);
 j=answer(api,present(api,j,2,A,'context-assessment',VA),2,'recevrai');o=observation(api,j);
 assert.equal(o.independentObserved,true);assert.equal(o.applicationNewContextObserved,false);
 j=present(api,j,3,A,'context-assessment',VB);j=defer(api,j,3);
 j=answer(api,present(api,j,4,A,'context-assessment',VB),4,'recevrai');
 assert.equal(observation(api,j).applicationNewContextObserved,false);
 let fresh=answer(api,present(api,seed(api,OTHER),2,A,'context-assessment',VA),2,'recevrai');
 assert.equal(observation(api,fresh).applicationNewContextObserved,false); // aucune observation antérieure
});
test('l’infinitif présent reconnaissable reste accompagné, direct et contexte',()=>{
 const api=service(),vi=bank.questions.find(q=>q.cardId===INF).variantId;
 let j=answer(api,present(api,seed(api),0,INF),0,'recevoir');
 assert.equal(observation(api,j).independentObserved,false);assert.equal(observation(api,j).assistance,'helped');
 j=answer(api,present(api,j,1,INF,'context-assessment',vi),1,'recevoir');assert.equal(observation(api,j).applicationNewContextObserved,false);
});
test('réservation, report non noté, pas de double clic ni réponse à une question périmée',()=>{
 const api=service(),empty=seed(api);let j=present(api,empty,0);const p=api.project(j);
 assert.equal(api.append(j,p.head,cmd('present',0,{cardId:B,role:'practice',variantId:null})).valid,false);
 assert.equal(api.append(j,p.head,cmd('answer',0,{presentationId:'e52:'+STREAM+':99',response:'je recevrai'})).valid,false);
 assert.equal(api.append(j,p.head,cmd('answer',1,{presentationId:p.activePresentationId,response:'je recevrai'})).valid,false);
 j=defer(api,j,0);assert.equal(observations(api,j).length,0);
 assert.equal(api.append(j,p.head,cmd('defer',0,{presentationId:p.activePresentationId})).valid,false);
 let k=present(api,j,0);k=answer(api,k,0,'je recevrai');const head=api.project(k).head;
 assert.equal(api.append(k,head,cmd('answer',0,{presentationId:p.activePresentationId,response:'je recevrai'})).valid,false);
});
test('recul d’horloge, date civile impossible et horodatage incohérent refusés sans dégrader le passé',()=>{
 const api=service();let j=answer(api,present(api,seed(api),1),1,'je recevrai'),before=JSON.stringify(j),head=api.project(j).head;
 for(const c of [cmd('expose',0,{cardIds:[A]}),cmd('expose',1,{cardIds:[A]},11),{type:'expose',day:'2027-02-30',at:stamp(1).at,cardIds:[A]},{type:'expose',day:date(8),at:stamp(1).at,cardIds:[A]}]){
  assert.equal(api.append(j,head,c).valid,false);assert.equal(JSON.stringify(j),before);assert.equal(observations(api,j)[0].independentObserved,true);
 }
});
test('journal amputé, lacune, duplicata, identifiant modifié, ancien format et curseur divergent refusés',()=>{
 const api=service();let j=answer(api,present(api,seed(api),0),0,'je recevrai');
 j=answer(api,present(api,j,1),1,'je recevrai');const raw=JSON.parse(JSON.stringify(j));
 for(const bad of [{...raw,events:raw.events.slice(1)}, {...raw,events:raw.events.slice(0,-1)}, {...raw,events:[raw.events[0],raw.events[0],...raw.events.slice(2)]},
  {...raw,events:[{...raw.events[0],eventId:'e52:'+OTHER+':1'},...raw.events.slice(1)]}, {...raw,events:[{...raw.events[0],raw:'texte interdit'},...raw.events.slice(1)]},{...raw,cursor:'00000000'},{...raw,scope:'legacy'}]){
  assert.equal(api.project(bad).valid,false);assert.equal(api.project(bad).observations.length,0);
 }
 const left=present(api,seed(api),0,A),right=present(api,seed(api),0,B);
 const wrongHead=api.project(left).head,rightBefore=JSON.stringify(right);
 assert.notEqual(wrongHead.cursor,api.project(right).head.cursor);
 assert.equal(api.append(right,wrongHead,cmd('defer',0,{presentationId:api.project(right).activePresentationId})).valid,false);assert.equal(JSON.stringify(right),rightBefore);
});
test('capacité saturée et métadonnées dangereuses : aucun remplacement silencieux ou crédit',()=>{
 const api=service(2);let j=answer(api,present(api,seed(api),0),0,'je recevrai');
 const p=api.project(j),before=JSON.stringify(j);assert.equal(p.atCapacity,true);
 const full=api.append(j,p.head,cmd('present',1,{cardId:B,role:'practice',variantId:null}));
 assert.equal(full.valid,false);assert.equal(full.reason,'journal-plein');assert.equal(JSON.stringify(j),before);
 assert.equal(api.project(j).observations.length,1);assert.equal(service().project(j).valid,false);
 const standard=service(),empty=seed(standard),h=standard.project(empty).head;
 assert.equal(standard.append(empty,h,cmd('present',0,{cardId:B,role:'context-assessment',variantId:VA})).valid,false);
 assert.equal(standard.append(empty,h,cmd('expose',0,{cardIds:[A,'__proto__']})).valid,false);
 const q=present(standard,empty,0),qh=standard.project(q).head,pc=standard.project(q).activePresentationId;
 assert.equal(standard.append(q,qh,cmd('answer',0,{presentationId:pc,response:'je recevrai',raw:'ne pas garder'})).valid,false);
 assert.equal(standard.append(q,qh,cmd('answer',0,{presentationId:pc,response:'\u0000'})).valid,false);
});

test('un minuit civil ne transforme pas une exposition ou une erreur datant de 2 minutes en autonomie',()=>{
 const api=service();let j=expose(api,seed(api),0,[A],23+59/60);
 j=answer(api,present(api,j,1,A,'recall',null,1/60),1,'je recevrai',1/60);
 let o=observation(api,j);assert.equal(o.immediateAfterLearning,true);assert.equal(o.sameDayExposure,false);assert.equal(o.assistance,'helped');assert.equal(o.independentObserved,false);assert.equal(o.delayedRecallObserved,false);
 let k=answer(api,present(api,seed(api,OTHER),0,A,'practice',null,23+59/60),0,'je recevrons',23+59/60);
 k=defer(api,k,0,23+59/60);k=answer(api,present(api,k,1,A,'recall',null,1/60),1,'je recevrai',1/60);o=observation(api,k);
 assert.equal(o.recentPriorAttempt,true);assert.equal(o.independentObserved,false);assert.equal(o.delayedRecallObserved,false);
});
