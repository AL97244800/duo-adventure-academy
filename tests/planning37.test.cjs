'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.runInNewContext(fs.readFileSync(require('node:path').resolve(__dirname,'../modules/lumea/school.js'),'utf8'),context);
const School=context.window.AcademySchool,J=require('../modules/lumea/adaptive/jan15.js').buildAcademy(School),S=require('../modules/lumea/adaptive/study-memory.js').build(School),P=require('../modules/lumea/adaptive/planning37.js').build(School,S,J);
const id='tenir|passé simple|0',other='tenir|passé simple|1',day='2027-01-01',at=d=>Date.parse(d+'T12:00:00Z');
const program={verbs:['tenir'],tenses:['passé simple'],deadline:'2027-01-03',objective:'balanced'};
const event=(d=day,outcome='autonomous',cardId=id)=>({cardId,day:d,outcome,mode:'practice',rule:outcome==='error'?'temps':null});
const plan=(minutes,extra={})=>P.plan({minutes,program,day,now:at(day),...extra});
const journalId='fiction-journal-01',initial=()=>P.emptyCheckpoint(journalId);
function preview(prior,events,throughOffset=prior.offset+events.length,extra={}){
 return P.previewCheckpoint({prior,journalId,baseOffset:prior.offset,cursor:prior.cursor,events,throughOffset,...extra});
}
test('quatre budgets exacts, facultatifs, déterministes, programme respecté, pas de rappel inventé',()=>{
 for(const minutes of [5,10,15,25]){
  const p=plan(minutes);assert.equal(p.valid,true);assert.equal(p.blocks.reduce((n,b)=>n+b.minutes,0),minutes);
  assert.equal(p.dueCount,0);assert(!p.blocks.some(b=>b.kind==='recall-due'));assert(p.blocks.every(b=>b.optional&&b.minutes>0));
  const ids=p.blocks.flatMap(b=>b.cards);assert.equal(new Set(ids).size,ids.length);assert(ids.every(s=>s.startsWith('tenir|passé simple|')));assert.deepEqual(p,plan(minutes));
 }
 assert.equal(plan(3).valid,false);assert.equal(plan(10,{program:{verbs:['inventé']}}).valid,false);
});
test('rappel dû issu D35, échéance courte, acquisition dispensée de leçon et temps restant libre',()=>{
 const state=S.observe({state:null,cardIds:[other],now:at(day),day});
 const p=plan(15,{day:'2027-01-02',now:at('2027-01-02'),events:[event()],state});
 assert.equal(p.daysUntilDeadline,1);const due=p.blocks.find(b=>b.kind==='recall-due');
 assert(due.cards.includes(id));assert(due.cards.includes(other));
 assert(!p.blocks.filter(b=>b.kind==='learn').flatMap(b=>b.cards).includes(id));
 assert.equal(p.blocks.reduce((n,b)=>n+b.minutes,0),15);
 const events=Array.from({length:6},(_,i)=>event(day,'autonomous','tenir|passé simple|'+i));
 const sameDay=plan(5,{events});assert(!sameDay.blocks.some(b=>b.kind==='learn'));assert.equal(sameDay.dueCount,0);
});
test('planner ne fabrique pas une échéance remontant une horloge en arrière',()=>{
 assert.equal(plan(10,{events:[event('2027-01-02')]}).valid,false);
 const state=S.observe({state:null,cardIds:[id],now:at(day)+60000,day});assert.equal(plan(10,{state}).valid,false);
});
test('checkpoint préfixe strict, reprise sans double comptage, données non modifiées',()=>{
 const list=[event(),event(day,'assisted'),event('2027-01-02','error'),event('2027-01-03','autonomous',other)];
 const raw=JSON.stringify(list),cp=initial(),base=JSON.stringify(cp);
 const first=preview(cp,list,2);assert(first.valid);assert.equal(first.checkpoint.offset,2);assert.equal(first.checkpoint.cards[id].lastDayMixed,true);
 assert.equal(first.checkpoint.cards[id].observedAutonomousDays,1);assert.equal(first.checkpoint.cards[id].lastOutcome,'assisted');
 const next=preview(first.checkpoint,first.remainingEvents);assert(next.valid);assert.equal(next.checkpoint.offset,4);assert.equal(next.checkpoint.cards[id].error,1);
 assert.equal(next.checkpoint.cards[id].lastDayMixed,false);assert.deepEqual(preview(cp,list).checkpoint,next.checkpoint);
 assert.equal(preview(next.checkpoint,list,4,{baseOffset:0,cursor:cp.cursor}).valid,false);
 assert.equal(preview(next.checkpoint,[],4,{journalId:'different-journal-01'}).valid,false);
 assert.equal(JSON.stringify(list),raw);assert.equal(JSON.stringify(cp),base);assert.equal(next.observedOnly,true);
});
test('refus invalide, horloge reculée même dans le suffixe, identité, dépassement et structure injectée',()=>{
 const cp=preview(initial(),[event()]).checkpoint;
 for(const events of [[event('2026-12-31')],[{...event(),rule:'temps'}],[{...event(),raw:'réponse privée'}],[{...event(),cardId:'__proto__'}],[{...event(),mode:'memorize'}]])assert.equal(preview(cp,events).valid,false);
 assert.equal(preview(initial(),[event(),event('2026-12-31')],1).valid,false);
 assert.equal(preview(cp,[],2).valid,false);
 assert.equal(P.verifyCheckpoint({...cp,offset:2},journalId),false);
});
test('journal saturé : agrégat borné par catalogue et lot suivant, aucune perte ni preuve de maîtrise',()=>{
 const events=Array.from({length:J.maxEvents},()=>event());
 const first=preview(initial(),events);assert(first.valid);assert.equal(first.checkpoint.offset,J.maxEvents);
 assert.equal(first.checkpoint.cards[id].autonomous,J.maxEvents);assert.equal(first.checkpoint.cards[id].observedAutonomousDays,1);
 assert.equal(preview(initial(),[...events,event()]).valid,false);
 const next=preview(first.checkpoint,[event('2027-01-02')]);assert(next.valid);
 assert.equal(next.checkpoint.cards[id].autonomous,J.maxEvents+1);assert.equal(next.checkpoint.cards[id].observedAutonomousDays,2);
 assert(!Object.hasOwn(next.checkpoint.cards[id],'mastery'));assert.equal(next.remainingEvents.length,0);
});
