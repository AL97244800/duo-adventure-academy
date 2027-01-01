/* D37 - plan facultatif et preuve de faisabilité d'un checkpoint.
 * Aucun accès aux sauvegardes, aucune mutation/récompense/preuve de maîtrise. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyPlanning37=api})(globalThis,()=>{'use strict';
 const DAY=86400000,MINUTES=Object.freeze([5,10,15,25]);
 const date=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='2000-01-01'&&d<='2099-12-31'&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
 const int=n=>Number.isSafeInteger(n)&&n>=0;
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const keys=(v,k)=>object(v)&&Object.keys(v).sort().join(',')===k.slice().sort().join(',');
 const identity=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{16,96}$/.test(s);
 // Identifiant d'intégrité accidentelle du lot, PAS une signature de sécurité.
 const digest=(previous,value)=>{let h=parseInt(previous,16)>>>0;for(const c of JSON.stringify(value)){h=Math.imul(h^c.codePointAt(0),16777619)>>>0}return h.toString(16).padStart(8,'0')};
 const outcomes=['autonomous','assisted','error'];
 function build(school,study,jan){
  if(!Array.isArray(school?.cards)||typeof study?.summarize!=='function'||typeof jan?.validateProgram!=='function'||typeof jan?.clean!=='function')throw Error('Services pédagogiques requis');
  const fail=reason=>({valid:false,reason,blocks:[],totalMinutes:0});
  const isClockSafe=({day,now,events,state})=>date(day)&&Number.isSafeInteger(now)&&
    !events.some((e,i)=>date(e?.day)&&(e.day>day||(i>0&&date(events[i-1]?.day)&&e.day<events[i-1].day)))&&
    !Object.values(study.clean(state).cards).some(r=>r.observedAt>now||r.observedDay>day||(r.lastMemoryAt!==null&&(r.lastMemoryAt>now||r.lastMemoryDay>day)));
  function plan({minutes,program,state,events=[],history={},now,day}={}){
   if(!MINUTES.includes(minutes))return fail('duration');
   if(!Array.isArray(events)||!isClockSafe({day,now,events,state}))return fail('clock-or-journal');
   const scope=program===undefined?jan.defaultProgram:jan.validateProgram(program);
   if(!scope)return fail('program');
   const summary=study.summarize({state,events,history,program:scope,now,day});
   if(!summary.valid)return fail('summary');
   const rows=summary.rows;
   const until=scope.deadline?Math.round((Date.parse(scope.deadline)-Date.parse(day))/DAY):null;
   const near=until!==null&&until>=0&&until<=3;
   const order=(a,b)=>a.cardId<b.cardId?-1:a.cardId>b.cardId?1:0;
   const due=rows.filter(r=>r.due).sort((a,b)=>(a.reviewDue??Date.parse(a.reviewDay))-(b.reviewDue??Date.parse(b.reviewDay))||order(a,b));
   const needs=rows.filter(r=>['unencountered','discovered','memorizing','assisted'].includes(r.status)).sort((a,b)=>(b.errors+b.assisted)-(a.errors+a.assisted)||order(a,b));
   const practice=rows.filter(r=>r.status!=='consolidated'&&!r.due).sort((a,b)=>Number(a.status==='autonomous')-Number(b.status==='autonomous')||order(a,b));
   const applied=rows.filter(r=>r.status==='autonomous'||r.status==='consolidated').sort(order);
   let remaining=minutes-(minutes>=15?2:1);const blocks=[],used=new Set();
   function add(kind,list,budget){
    const cards=list.filter(r=>!used.has(r.cardId)).slice(0,Math.max(1,Math.floor(budget/2)));
    if(!cards.length||budget<1||remaining<1)return;
    const duration=Math.min(remaining,budget,cards.length*2);
    const chosen=cards.slice(0,Math.max(1,Math.ceil(duration/2)));
    for(const card of chosen)used.add(card.cardId);
    blocks.push({kind,minutes:duration,cards:chosen.map(r=>r.cardId),optional:true});remaining-=duration;
   }
   // D35 reste seule source des rappels dus; échéance ne crée pas de preuve.
   add('recall-due',due,Math.min(remaining,Math.ceil(minutes*(near ? 0.6 : 0.35))));
   add('learn',needs.filter(r=>r.status==='unencountered'),Math.min(remaining,minutes>=15?4:2));
   add('memorize',needs.filter(r=>r.status!=='unencountered'),Math.min(remaining,minutes>=15?4:2));
   add('practice',practice,Math.min(remaining,minutes>=15?6:2));
   // Recommandation d'application, pas de banque de contextes ni d'épreuve
   // déclarée valide. La mise en service doit fournir un item vérifié.
   add('context-suggestion',applied,Math.min(remaining,minutes>=15?4:2));
   add('practice',practice,remaining);
   if(remaining>0){blocks.push({kind:'free-choice',minutes:remaining,cards:[],optional:true});remaining=0}
   blocks.push({kind:'bilan',minutes:minutes>=15?2:1,cards:[],optional:true});
   return {valid:true,optional:true,totalMinutes:minutes,deadline:scope.deadline,daysUntilDeadline:until,dueCount:summary.dueCount,blocks};
  }
  const rowKeys=['autonomous','assisted','error','firstDay','lastDay','lastOutcome','lastAutonomousDay','observedAutonomousDays','lastDayMixed'];
  function empty(journalId){
   if(!identity(journalId))return null;
   return {version:1,journalId,offset:0,cursor:'811c9dc5',lastDay:null,cards:{}};
  }
  const canonical=e=>keys(e,['cardId','day','outcome','mode','rule'])&&jan.clean([e]).length===1;
  function verify(cp,journalId){
   if(!keys(cp,['version','journalId','offset','cursor','lastDay','cards'])||cp.version!==1||cp.journalId!==journalId||!identity(journalId)||!int(cp.offset)||typeof cp.cursor!=='string'||!/^[0-9a-f]{8}$/.test(cp.cursor)||!(cp.lastDay===null||date(cp.lastDay))||!object(cp.cards)||Object.keys(cp.cards).length>jan.cardCount)return false;
   let total=0,maxDay=null;
   for(const [id,r] of Object.entries(cp.cards)){
    if(!jan.hasCard(id)||!keys(r,rowKeys)||!outcomes.every(k=>int(r[k]))||!date(r.firstDay)||!date(r.lastDay)||r.firstDay>r.lastDay||!outcomes.includes(r.lastOutcome)||!r[r.lastOutcome]||!(r.lastAutonomousDay===null||date(r.lastAutonomousDay)&&r.lastAutonomousDay>=r.firstDay&&r.lastAutonomousDay<=r.lastDay)||!int(r.observedAutonomousDays)||r.observedAutonomousDays>r.autonomous||Boolean(r.observedAutonomousDays)!==Boolean(r.lastAutonomousDay)||Boolean(r.autonomous)!==Boolean(r.observedAutonomousDays)||r.observedAutonomousDays>Math.round((Date.parse(r.lastDay)-Date.parse(r.firstDay))/DAY)+1||r.lastOutcome==='autonomous'&&r.lastAutonomousDay!==r.lastDay||typeof r.lastDayMixed!=='boolean'||r.lastDayMixed&&outcomes.filter(k=>r[k]>0).length<2)return false;
    total+=r.autonomous+r.assisted+r.error;if(!int(total))return false;
    if(maxDay===null||r.lastDay>maxDay)maxDay=r.lastDay;
   }
   return total===cp.offset&&maxDay===cp.lastDay&&(cp.offset!==0||cp.cursor==='811c9dc5');
  }
  function checkpoint({prior,journalId,baseOffset,cursor,events,throughOffset}={}){
   const bad=reason=>({valid:false,reason}); // aucun remplacement partiel
   if(!verify(prior,journalId)||baseOffset!==prior.offset||cursor!==prior.cursor)return bad('stale-offset-or-identity');
   if(!Array.isArray(events)||events.length>jan.maxEvents||!int(throughOffset)||throughOffset<baseOffset||throughOffset>baseOffset+events.length||!int(baseOffset+events.length))return bad('bounds');
   let last=prior.lastDay;
   for(const e of events){if(!canonical(e))return bad('invalid-event');if(last!==null&&e.day<last)return bad('clock-rollback');last=e.day}
   const next={...prior,cards:Object.fromEntries(Object.entries(prior.cards).map(([id,r])=>[id,{...r}]))};
   const count=throughOffset-baseOffset;
   for(let i=0;i<count;i++){
    const e=events[i],r=next.cards[e.cardId]??{autonomous:0,assisted:0,error:0,firstDay:e.day,lastDay:e.day,lastOutcome:e.outcome,lastAutonomousDay:null,observedAutonomousDays:0,lastDayMixed:false};
    if(e.day!==r.lastDay)r.lastDayMixed=false;
    else if(r.lastOutcome!==e.outcome)r.lastDayMixed=true;
    r[e.outcome]++;
    if(e.outcome==='autonomous'&&r.lastAutonomousDay!==e.day){r.observedAutonomousDays++;r.lastAutonomousDay=e.day}
    r.lastDay=e.day;r.lastOutcome=e.outcome;next.cards[e.cardId]=r;
    next.offset++;next.lastDay=e.day;next.cursor=digest(next.cursor,[next.offset,e.cardId,e.day,e.outcome,e.mode,e.rule]);
   }
   if(!verify(next,journalId))return bad('overflow');
   // Prévisualisation uniquement. L'appelant doit garder le journal original
   // et effectuer un futur remplacement transactionnel CAS+backup.
   return {valid:true,previousOffset:baseOffset,previousCursor:cursor,checkpoint:next,remainingEvents:events.slice(count).map(e=>({...e})),observedOnly:true};
  }
  return Object.freeze({plan,emptyCheckpoint:empty,verifyCheckpoint:verify,previewCheckpoint:checkpoint});
 }
 return Object.freeze({build,MINUTES});
});
