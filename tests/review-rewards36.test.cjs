'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').resolve(__dirname,'../modules/lumea/school.js'),'utf8'),ctx);
const school=ctx.window.AcademySchool,J=require('../modules/lumea/adaptive/jan15.js').buildAcademy(school),study=require('../modules/lumea/adaptive/study-memory.js').build(school),baseRewards=require('../modules/lumea/adaptive/reward-policy.js'),{build,limits}=require('../modules/lumea/adaptive/review-rewards36.js');
const hasVariant=(id,v)=>[1,2,3,4].some(n=>v==='v'+n+':'+id),R=build({school,hasVariant,study});
const primary='tenir|passé simple|0',program={verbs:['tenir','cueillir','voir','recevoir'],tenses:J.tenses,deadline:'2027-01-15',objective:'balanced'};
const when=(d,h=12,m=0)=>new Date(2027,0,d,h,m).getTime(),localDay=t=>{const x=new Date(t);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const v=(id,n)=>'v'+n+':'+id;
function session(events=[],now=when(1)){
 const s={state:R.start({events,now}),events:[...events],history:Object.create(null),studyState:study.clean(null),earnedBase:0,earnedBonus:0};assert.ok(s.state);return s;
}
function act(s,{id=primary,now=when(1),kind='practice',variant=R.baseId(id),correct=true,assisted=false,mode='practice',fresh=true,firstAttempt=true,helpUsed=assisted,studyState=s.studyState,overrideHistory,opts={}}={}){
 const day=localDay(now),prior=s.history[id]||{ok:false};
 const reward=baseRewards.answer({history:prior,day,correct,assisted});
 // This mirrors the existing D34 validated event + history flow in miniature.
 const observedAutonomous=correct&&reward.autonomous&&firstAttempt&&!helpUsed&&mode!=='memorize';
 const h={...prior,ok:prior.ok||correct,independent:prior.independent||observedAutonomous,jan15Autonomous:prior.jan15Autonomous||observedAutonomous,reward34:reward.state};
 s.history[id]=h;
 const oldCount=s.events.length;
 const events=J.record({events:s.events,cardId:id,day,ok:correct,assisted:correct&&!observedAutonomous,mode,seen:[id],history:s.history,program});assert.equal(events.length,oldCount+1,'Une tentative nouvelle enregistrée');
 s.events=events;
 const input={state:s.state,events,eventIndex:events.length-1,now,day,variantId:variant,activity:kind,firstAttempt,helpUsed,fresh,history:overrideHistory??s.history,studyState,...opts};
 const before=JSON.stringify(s.state);const result=R.evaluate(input);assert.equal(JSON.stringify(s.state),before,'Entrée immuable');
 s.state=result.state;s.earnedBonus+=result.bonusCoins;if(mode==='practice')s.earnedBase+=reward.coins;return {result,input,reward};
}
function paid(s,opts){const r=act(s,opts).result;assert.equal(r.bonusCoins,1,r.reason);assert.equal(r.effortPoints,0);assert.ok(r.consumed);return r}
function zero(s,opts,reason){const r=act(s,opts).result;assert.equal(r.bonusCoins,0,r.reason);if(reason)assert.equal(r.reason,reason);return r}
test('cycle réel D34/D35 : 3 pièces initiales, +1 à J+1, +1 à J+3 après première prime, aucun point ni retrait',()=>{
 const s=session();zero(s,{},'anchor-established');assert.equal(s.earnedBase,3);assert.equal(s.earnedBonus,0);
 const a=paid(s,{now:when(2),kind:'review',variant:v(primary,1)});assert.equal(a.credit.milestone,1);assert.equal(s.earnedBase,3);
 const b=paid(s,{now:when(5),kind:'review',variant:v(primary,2)});assert.equal(b.credit.milestone,2);assert.equal(s.earnedBase+s.earnedBonus,5);
 zero(s,{now:when(12),kind:'review',variant:v(primary,3)},'form-cap');assert.equal(s.earnedBonus,2);assert.equal(s.earnedBase,3);assert.ok(Object.isFrozen(s.state));assert.ok(R.validate(s.state,s.events));
 assert.ok(!JSON.stringify(s.state).includes('maîtrise'));assert.equal(R.allowance({state:s.state,events:s.events,now:when(12)}).lifetime,2);
});
test('une date différente sans 24 h, répétitions faciles, variant vu tôt, échéance ne donnent pas de pièces',()=>{
 const s=session([],when(1,23));zero(s,{now:when(1,23)},'anchor-established');
 zero(s,{now:when(2,0),kind:'review',variant:v(primary,1),opts:{deadline:'2027-01-02'}},'too-early');
 zero(s,{now:when(2,23),kind:'review',variant:v(primary,1)},'not-a-fresh-review');
 zero(s,{now:when(3,0),kind:'review',variant:R.baseId(primary)},'not-a-fresh-review');
 zero(s,{now:when(3,1),kind:'review',variant:v(primary,2),fresh:false},'not-a-fresh-review');
 paid(s,{now:when(3,2),kind:'review',variant:v(primary,3)});
 zero(s,{now:when(6,1),kind:'review',variant:v(primary,4)},'too-early');assert.equal(s.earnedBonus,1);
});
test('erreur et correction du jour, aide D34 explicite, mémorisation, contrôle même inédit : zéro prime',()=>{
 const s=session();zero(s,{},'anchor-established');zero(s,{now:when(2),mode:'memorize',assisted:true,kind:'review',variant:v(primary,1)},'not-independent-practice');
 zero(s,{now:when(3),mode:'recall-exam',kind:'review',variant:v(primary,2)},'not-independent-practice');
 zero(s,{now:when(4),correct:false,kind:'review',variant:v(primary,3)},'setback');assert.equal(s.state.cards[primary].anchor,null);
 zero(s,{now:when(4,12,1),kind:'review',variant:v(primary,3)},'setback');
 zero(s,{now:when(5),kind:'practice'},'anchor-established');
 paid(s,{now:when(6),kind:'review',variant:v(primary,4)});assert.equal(s.earnedBonus,1);
});
test('une vraie aide ou exposition récente, journal contradictoire après erreur : refus conservateur',()=>{
 const s=session();zero(s,{},'anchor-established');
 const day=localDay(when(2));const malformed={...s.history,[primary]:{independent:true,jan15Autonomous:true,reward34:{version:1,day,help:'hint',misses:0,points:10,coins:3}}};
 zero(s,{now:when(2),kind:'review',variant:v(primary,1),overrideHistory:malformed},'not-confirmed-by-D34');
 zero(s,{now:when(3),kind:'practice'},'anchor-established');
 s.studyState=study.observe({state:s.studyState,cardIds:[primary],now:when(4,12,0)});
 zero(s,{now:when(4,12,4),kind:'review',variant:v(primary,2)},'recent-exposure');
 paid(s,{now:when(4,12,6),kind:'review',variant:v(primary,3)});
});
test('idempotence, journal tronqué ou manquant, variante inconnue, recul horloge, état invalide : pas de création automatique',()=>{
 const s=session();zero(s,{},'anchor-established');const {result,input}=act(s,{now:when(2),kind:'review',variant:v(primary,1)});assert.equal(result.bonusCoins,1);
 const serialized=JSON.parse(JSON.stringify(result.state));const again=R.evaluate({...input,state:serialized});assert.equal(again.bonusCoins,0);assert.equal(again.reason,'duplicate-or-gap');
 assert.equal(R.evaluate({...input,state:serialized,now:when(1),day:localDay(when(1))}).bonusCoins,0);
 const changed={...serialized,credits:[{...serialized.credits[0],milestone:2}]};assert.equal(R.evaluate({...input,state:changed}).reason,'invalid-state-or-journal');
 assert.equal(R.evaluate({...input,state:serialized,events:[]}).reason,'invalid-state-or-journal');
 assert.equal(R.evaluate({...input,state:null}).reason,'invalid-state-or-journal');
 const gap=s.events.concat(s.events.at(-1),s.events.at(-1));assert.equal(R.evaluate({...input,state:serialized,events:gap,eventIndex:gap.length-1}).reason,'duplicate-or-gap');
 const future=when(4),day=localDay(future),e={...s.events.at(-1),day},next=s.events.concat(e);
 assert.equal(R.evaluate({...input,state:serialized,events:next,eventIndex:next.length-1,now:future,day,variantId:'unknown'}).reason,'unknown-variant');
 assert.equal(R.start({events:[{...e,childName:'FAUX'}],now:future}),null);
});
test('simulation multi-formes : maximum 3 /24 h et 12 /7 jours, le changement de jour ne contourne pas',()=>{
 const ids=school.cards.filter(c=>c.id.startsWith('tenir|')).slice(0,20).map(c=>c.id),s=session();
 for(const id of ids)zero(s,{id,variant:R.baseId(id)},'anchor-established');
 for(let day=2;day<=5;day++)for(const id of ids.slice((day-2)*3,(day-1)*3))paid(s,{id,now:when(day),kind:'review',variant:v(id,1)});
 assert.equal(s.earnedBonus,12);assert.equal(R.allowance({state:s.state,events:s.events,now:when(5)}).available,0);
 for(const id of ids.slice(12,16))zero(s,{id,now:when(6),kind:'review',variant:v(id,1)},'budget-cap');
 assert.equal(s.earnedBonus,12);assert.equal(R.allowance({state:s.state,events:s.events,now:when(6)}).available,0);
 for(const id of ids.slice(16,19))paid(s,{id,now:when(9,12),kind:'review',variant:v(id,1)});assert.equal(s.earnedBonus,15);
 zero(s,{id:ids[19],now:when(10,0),kind:'review',variant:v(ids[19],1)},'budget-cap');
 assert.equal(s.earnedBonus,15);assert.ok(R.validate(s.state,s.events));
});
test('migration volontaire : historique ancien jamais payé rétroactivement, premier nouvel autonome ancre seulement',()=>{
 const historical=J.record({cardId:primary,day:localDay(when(1)),ok:true,assisted:false,program});const s=session(historical,when(10));s.history[primary]={ok:true,independent:true,jan15Autonomous:true};
 zero(s,{now:when(10),kind:'review',variant:v(primary,1)},'anchor-established');assert.equal(s.earnedBonus,0);assert.equal(s.earnedBase,0);
 paid(s,{now:when(11),kind:'review',variant:v(primary,2)});assert.equal(s.earnedBonus,1);assert.equal(s.earnedBase,0);
});
