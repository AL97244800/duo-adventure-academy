const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=global;require('../modules/lumea/school.js');
const school=global.AcademySchool,skills=require('../modules/lumea/adaptive/skills.js'),janApi=require('../modules/lumea/adaptive/jan15.js'),jan=janApi.buildAcademy(school),bank=require('../modules/lumea/adaptive/transfer-questions36.js').build(school,janApi),api=require('../modules/lumea/adaptive/evidence-contract52.js');
const A='recevoir|futur simple|0',B='recevoir|futur simple|3',INF='recevoir|infinitif présent|0',V='d36v1|'+A+'|a',W='d36v1|'+A+'|b';
const clock=(day,time='12:00:00')=>({day:'2027-01-'+day,at:Date.parse('2027-01-'+day+'T'+time+'Z')});
const stream='0123456789abcdef0123456789abcdef',other='a123456789abcdef0123456789abcdef';
const copy=o=>JSON.parse(JSON.stringify(o));
function fixture(capacity=64,streamID=stream){
 const engine=api.build({school,skills,jan,bank,capacity});let journal=engine.empty({stream:streamID,scope:'fresh-fictitious'});
 const project=()=>engine.project(journal);
 const command=(cmd,head=project().head)=>engine.append(journal,head,cmd);
 const add=cmd=>{const before=JSON.stringify(journal),r=command(cmd);assert.equal(r.valid,true,r.reason);assert.equal(JSON.stringify(journal),before);journal=copy(r.journal);assert.equal(project().valid,true);return r;};
 const reject=(cmd,head)=>{const before=JSON.stringify(journal),r=command(cmd,head);assert.equal(r.valid,false);assert.equal(JSON.stringify(journal),before);assert.deepEqual(r.observations,[]);return r.reason;};
 const present=(t,cardId=A,role='practice',variantId=null)=>add({type:'present',...t,cardId,role,variantId});
 const answer=(t,response='je recevrai')=>add({type:'answer',...t,presentationId:project().activePresentationId,response});
 const expose=(t,cardIds)=>add({type:'expose',...t,cardIds});
 const defer=t=>add({type:'defer',...t,presentationId:project().activePresentationId});
 const last=()=>project().observations.at(-1);
 return {engine,project,command,add,reject,present,answer,expose,defer,last,journal:()=>journal};
}
test('independent: isolation scope, stale cursor, divergence, deterministic reread, no raw',()=>{
 const f=fixture(),t=clock('02');
 assert.equal(f.engine.empty({stream,scope:'legacy'}),null);
 assert.equal(f.engine.empty({stream:'nom-profil',scope:'fresh-fictitious'}),null);
 const emptyHead=f.project().head;f.present(t);
 assert.equal(f.reject({type:'expose',...t,cardIds:[A]},emptyHead),'curseur-obsolete');
 const presentId=f.project().activePresentationId;
 f.answer(clock('02','12:00:01'),'FICTIF-RAW-PRIVATE');let x=f.last();
 assert.equal(x.outcome,'incorrect');assert.equal(x.firstAttempt,true);assert.equal(x.independentObserved,false);assert.equal(x.presentationId,presentId);
 assert.equal(JSON.stringify(f.journal()).includes('FICTIF-RAW-PRIVATE'),false);assert.equal(JSON.stringify(f.project()).includes('FICTIF-RAW-PRIVATE'),false);
 assert.equal(f.engine.project(copy(f.journal())).valid,true);assert.deepEqual(f.engine.project(copy(f.journal())).observations,f.project().observations);
 const fork=copy(f.journal());fork.events[1].outcome='correct';fork.events[1].rule=null;assert.equal(f.engine.project(fork).valid,false);assert.equal(f.engine.project(fork).observations.length,0);
 const wrongStream=fixture(64,other);assert.equal(f.reject({type:'defer',...t,presentationId:presentId},wrongStream.project().head),'curseur-obsolete');
});
test('independent: subsequent correct after error, after defer, same civil day never autonomy',()=>{
 const f=fixture();f.present(clock('02'));f.answer(clock('02','12:00:01'),'je recevrons');f.answer(clock('02','12:00:02'));
 let x=f.last();assert.equal(x.outcome,'correct');assert.equal(x.firstAttempt,false);assert.equal(x.firstForCardToday,false);assert.equal(x.independentObserved,false);assert.equal(f.project().activePresentationId,null);
 f.present(clock('02','12:10:00'));f.answer(clock('02','12:10:01'));
 x=f.last();assert.equal(x.firstAttempt,true);assert.equal(x.firstForCardToday,false);assert.equal(x.independentObserved,false);
 f.present(clock('02','12:15:00'),B);const before=f.project().observations.length;f.defer(clock('02','12:15:01'));assert.equal(f.project().observations.length,before);
 f.present(clock('02','12:15:02'),B);f.answer(clock('02','12:15:03'),'nous recevrons');assert.equal(f.last().independentObserved,true);
});
test('independent: active help to a different form contaminates active target; no false first-try autonomous',()=>{
 const f=fixture();f.present(clock('02'));f.expose(clock('02','12:00:01'),[B]);f.answer(clock('02','12:00:02'));
 let x=f.last();assert.equal(x.assistance,'helped');assert.equal(x.sameDayExposure,true);assert.equal(x.immediateAfterLearning,true);assert.equal(x.independentObserved,false);
 f.present(clock('02','12:10:00'),B);f.answer(clock('02','12:10:01'),'nous recevrons');
 x=f.last();assert.equal(x.assistance,'helped');assert.equal(x.independentObserved,false);assert.equal(x.immediateAfterLearning,false);
});
test('independent: midnight does not fabricate deferred retention, old date rejection keeps prior exact',()=>{
 const f=fixture();f.present(clock('02','23:58:00'));f.answer(clock('02','23:58:30'));assert.equal(f.last().independentObserved,true);
 f.present(clock('03','00:01:00'),A,'recall');f.answer(clock('03','00:01:10'));
 const x=f.last();assert.equal(x.recentPriorAttempt,true);assert.equal(x.delayedRecallObserved,false);assert.equal(x.independentObserved,false);
 assert.equal(f.reject({type:'present',...clock('02','12:00:00'),cardId:B,role:'recall',variantId:null}),'horloge-invalide-ou-reculee');
 assert.equal(f.project().observations.length,2);
 f.present(clock('04','12:00:00'),A,'recall');f.answer(clock('04','12:00:01'));assert.equal(f.last().delayedRecallObserved,true);
});
test('independent: crossing midnight active unanswered may defer only, no silent carry',()=>{
 const f=fixture();f.present(clock('02','23:59:59'));const pid=f.project().activePresentationId;
 assert.equal(f.reject({type:'answer',...clock('03','00:00:01'),presentationId:pid,response:'je recevrai'}),'tentative-invalide');
 f.defer(clock('03','00:00:02'));assert.equal(f.project().observations.length,0);
 f.present(clock('03','00:00:03'));f.answer(clock('03','00:00:04'));assert.equal(f.last().delayedRecallObserved,false);
});
test('independent: variant mismatch and abandonment cannot fabricate novelty; true new context appears only after prior autonomous',()=>{
 const f=fixture();f.present(clock('02'));f.answer(clock('02','12:00:01'));
 assert.equal(f.reject({type:'present',...clock('03'),cardId:B,role:'context-assessment',variantId:V}),'presentation-invalide');
 f.present(clock('03'),A,'context-assessment',V);f.defer(clock('03','12:00:01'));f.present(clock('03','12:00:02'),A,'context-assessment',V);f.answer(clock('03','12:00:03'),bank.correction(V));assert.equal(f.last().applicationNewContextObserved,false);
 f.present(clock('04'),A,'context-assessment',W);f.answer(clock('04','12:00:01'),bank.correction(W));assert.equal(f.last().applicationNewContextObserved,true);
 f.present(clock('05'),A,'context-assessment',W);f.answer(clock('05','12:00:01'),bank.correction(W));assert.equal(f.last().applicationNewContextObserved,false);
});
test('independent: infinitive recognition is never proof even in contextual variant; no context claim from canonical card alone',()=>{
 const f=fixture();f.present(clock('02'),INF);f.answer(clock('02','12:00:01'),'recevoir');assert.equal(f.last().assistance,'helped');assert.equal(f.last().independentObserved,false);
 const inf='d36v1|'+INF+'|a';f.present(clock('03'),INF,'context-assessment',inf);f.answer(clock('03','12:00:01'),bank.correction(inf));assert.equal(f.last().independentObserved,false);assert.equal(f.last().applicationNewContextObserved,false);
});
test('independent: capacity during active presentation never returns an unrecorded new observation or mutates journal',()=>{
 const f=fixture(2);f.present(clock('02'));f.expose(clock('02','12:00:01'),[A]);assert.equal(f.project().atCapacity,true);
 const pid=f.project().activePresentationId;assert.equal(f.reject({type:'answer',...clock('02','12:00:02'),presentationId:pid,response:'je recevrai'}),'journal-plein');assert.equal(f.project().observations.length,0);
 const orig=f.journal();assert.equal(f.engine.project({...orig,length:1,events:orig.events.slice(0,1)}).valid,false);
 assert.equal(f.engine.project({...orig,events:[]}).valid,false);
});
test('independent: local day not UTC, but invalid dates and backdated day with monotonic at rejected; no same-day help reset',()=>{
 const f=fixture();const t={day:'2027-01-03',at:Date.parse('2027-01-02T10:00:00Z')};f.present(t);f.answer({...t,at:t.at+1000});assert.equal(f.last().day,'2027-01-03');
 const pid=f.project().activePresentationId;
 assert.equal(f.reject({type:'present',day:'2027-01-02',at:t.at+5000,cardId:B,role:'practice',variantId:null}),'horloge-invalide-ou-reculee');
 assert.equal(f.reject({type:'present',day:'2027-02-31',at:t.at+5000,cardId:B,role:'practice',variantId:null}),'horloge-invalide-ou-reculee');
 assert.equal(f.project().activePresentationId,pid);
});