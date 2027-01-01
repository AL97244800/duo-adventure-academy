/* D36 prototype: optional delayed-review bonus, not a mastery model.
 * Pure, no storage, no raw answers, no network. Do not mount in the game yet.
 * The host must commit its answer/event, wallet and this ledger atomically.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyReviewRewards36=api})(globalThis,()=>{'use strict';
 const DAY=86400000;
 const limits=Object.freeze({perForm:2,perDay:3,rollingDay:3,rolling7Days:12,days:Object.freeze([1,3]),maxEvents:4096,maxVariantsPerForm:64});
 const min=Date.parse('2000-01-01T00:00:00Z'),max=Date.parse('2100-01-01T00:00:00Z')-1;
 const at=x=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const validDay=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x>='2000-01-01'&&x<='2099-12-31'&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
 const localDay=t=>{const d=new Date(t);return String(d.getFullYear()).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const dayGap=(a,b)=>(Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/DAY;
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===null||Object.getPrototypeOf(x)===Object.prototype);
 const keys=(x,allowed)=>object(x)&&Object.keys(x).length===allowed.length&&allowed.every(k=>Object.hasOwn(x,k));
 const index=x=>Number.isInteger(x)&&x>=-1&&x<limits.maxEvents;
 const cleanId=x=>typeof x==='string'&&x.length>0&&x.length<=180&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(x)&&!['__proto__','constructor','prototype'].includes(x);
 const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const value of Object.values(x))freeze(value);Object.freeze(x)}return x};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const eventKeys=['cardId','day','outcome','mode','rule'];
 const allowedRules=['personne','temps','accent','pronom','a-revoir'];
 function build({school,hasVariant,study}={}){
  if(!school||!Array.isArray(school.cards)||typeof hasVariant!=='function'||!study||typeof study.recentExposure!=='function'||typeof study.clean!=='function')throw Error('Catalogue et mémoire de révision requis');
  const cards=new Set(school.cards.filter(c=>c?.verb&&cleanId(c.id)).map(c=>c.id));
  if(!cards.size)throw Error('Catalogue vide');
  const baseId=id=>'base:'+id;
  function validVariant(cardId,variantId){
   if(!cards.has(cardId)||!cleanId(variantId))return false;
   if(variantId===baseId(cardId))return true;
   if(variantId.startsWith('base:'))return false;
   try{return hasVariant(cardId,variantId)===true}catch{return false}
  }
  const newVariant=(id,v)=>v!==baseId(id)&&validVariant(id,v);
  function validEvent(e){return keys(e,eventKeys)&&cards.has(e.cardId)&&validDay(e.day)&&['autonomous','assisted','error'].includes(e.outcome)&&['practice','memorize','exam','recall-exam'].includes(e.mode)&&((e.outcome==='error'&&allowedRules.includes(e.rule))||(e.outcome!=='error'&&e.rule===null))&&!(e.mode==='memorize'&&e.outcome==='autonomous')&&!(['exam','recall-exam'].includes(e.mode)&&e.outcome==='assisted')}
  const sameEvent=(a,b)=>a===null?b===null:b!==null&&validEvent(a)&&validEvent(b)&&eventKeys.every(k=>a[k]===b[k]);
  function validJournal(events,day){return Array.isArray(events)&&events.length<=limits.maxEvents&&events.every(e=>validEvent(e)&&e.day<=day)}
  function start({events,now,day=at(now)?localDay(now):null}={}){
   if(!at(now)||!validDay(day)||localDay(now)!==day||!validJournal(events,day))return null;
   // Explicit migration only, never silently reset a corrupt or unavailable ledger.
   return freeze({version:1,lastAt:now,lastDay:day,lastIndex:events.length-1,lastEvent:events.length?clone(events[events.length-1]):null,cards:{},credits:[]});
  }
  const stampKeys=['index','at','day','variantId'];
  const creditKeys=['index','at','day','variantId','cardId','milestone'];
  function stamp(x,id,state,kind){return keys(x,kind==='credit'?creditKeys:stampKeys)&&index(x.index)&&x.index>=0&&x.index<=state.lastIndex&&at(x.at)&&x.at<=state.lastAt&&validDay(x.day)&&x.day<=state.lastDay&&validVariant(id,x.variantId)}
  const creditCount=(state,id)=>state.credits.reduce((n,c)=>n+(c.cardId===id),0);
  const within=(a,b,n)=>b-a<n*DAY;
  function budget(credits,now,day){return {day:credits.filter(c=>c.day===day).length,h24:credits.filter(c=>within(c.at,now,1)).length,d7:credits.filter(c=>within(c.at,now,7)).length}}
  function validate(state,events){
   if(!keys(state,['version','lastAt','lastDay','lastIndex','lastEvent','cards','credits'])||state.version!==1||!at(state.lastAt)||!validDay(state.lastDay)||!index(state.lastIndex)||(state.lastIndex===-1?state.lastEvent!==null:!validEvent(state.lastEvent)||state.lastEvent.day>state.lastDay)||!object(state.cards)||Object.keys(state.cards).length>cards.size||!Array.isArray(state.credits)||state.credits.length>cards.size*limits.perForm||!Array.isArray(events)||state.lastIndex>=events.length)return false;
   if(state.lastIndex>=0&&!sameEvent(state.lastEvent,events[state.lastIndex]))return false;
   const checkStamp=(x,id,kind)=>stamp(x,id,state,kind)&&validEvent(events[x.index])&&events[x.index].cardId===id&&events[x.index].day===x.day&&events[x.index].mode==='practice'&&events[x.index].outcome==='autonomous'&&events[x.index].rule===null;
   for(const [id,row] of Object.entries(state.cards)){
    if(!cards.has(id)||!keys(row,['anchor','seen'])||!Array.isArray(row.seen)||row.seen.length>limits.maxVariantsPerForm||new Set(row.seen).size!==row.seen.length||!row.seen.every(v=>validVariant(id,v))||!(row.anchor===null||(checkStamp(row.anchor,id)&&row.seen.includes(row.anchor.variantId))))return false;
   }
   const countByCard=new Map(),paidByCard=new Map();let prevAt=-1,prevIndex=-1,prevDay='';
   for(let i=0;i<state.credits.length;i++){
    const c=state.credits[i];if(!object(c)||!cards.has(c.cardId)||!Object.hasOwn(state.cards,c.cardId)||!checkStamp(c,c.cardId,'credit')||!newVariant(c.cardId,c.variantId)||!state.cards[c.cardId].seen.includes(c.variantId)||c.at<prevAt||c.index<=prevIndex||c.day<prevDay)return false;
    const n=(countByCard.get(c.cardId)||0)+1,prev=paidByCard.get(c.cardId);if(c.milestone!==n||n>limits.perForm||prev&&(c.at-prev.at<limits.days[1]*DAY||dayGap(prev.day,c.day)<limits.days[1]||prev.variantId===c.variantId))return false;
    const b=budget(state.credits.slice(0,i),c.at,c.day);if(b.day>=limits.perDay||b.h24>=limits.rollingDay||b.d7>=limits.rolling7Days)return false;
    countByCard.set(c.cardId,n);paidByCard.set(c.cardId,c);prevAt=c.at;prevIndex=c.index;prevDay=c.day;
   }
   for(const [id,paid] of paidByCard){
    const anchor=state.cards[id].anchor;
    if(anchor&&(anchor.index<paid.index||anchor.at<paid.at||anchor.day<paid.day||anchor.index===paid.index&&(anchor.variantId!==paid.variantId||anchor.at!==paid.at||anchor.day!==paid.day)))return false;
   }
   return true;
  }
  function evaluate({state,events,eventIndex,now,day=at(now)?localDay(now):null,variantId=null,activity='other',firstAttempt=false,helpUsed=true,fresh=false,history={},studyState}={}){
   const denied=(reason,next=state)=>Object.freeze({state:next,bonusCoins:0,effortPoints:0,reason,consumed:next!==state});
   if(!at(now)||!validDay(day)||localDay(now)!==day||!validJournal(events,day)||!validate(state,events))return denied('invalid-state-or-journal');
   // Same millisecond answers are possible, but elapsed-time reversal never pays.
   if(now<state.lastAt||day<state.lastDay)return denied('clock-backwards');
   if(eventIndex!==events.length-1||eventIndex!==state.lastIndex+1)return denied('duplicate-or-gap');
   const e=events[eventIndex];if(e.day!==day)return denied('event-day-mismatch');
   if(variantId!==null&&!validVariant(e.cardId,variantId))return denied('unknown-variant');
   const next=clone(state);next.lastAt=now;next.lastDay=day;next.lastIndex=eventIndex;next.lastEvent=clone(e);
   const row=Object.hasOwn(next.cards,e.cardId)?next.cards[e.cardId]:{anchor:null,seen:[]};next.cards[e.cardId]=row;
   const already=row.seen.includes(variantId);
   if(variantId!==null&&!already){if(row.seen.length===limits.maxVariantsPerForm){if(e.outcome==='error'||e.outcome==='assisted'&&e.mode!=='memorize')row.anchor=null;return denied('variant-cap',freeze(next))}row.seen.push(variantId)}
   const finish=reason=>denied(reason,freeze(next));
   // Any actual error or assisted practice resets the prospective spacing; an
   // assisted memorization that is correct is a learning activity, not setback.
   // Past bonuses are permanent and are never clawed back.
   if(e.outcome==='error'||e.outcome==='assisted'&&e.mode!=='memorize'){row.anchor=null;return finish('setback')}
   if(e.mode!=='practice'||e.outcome!=='autonomous'||e.rule!==null||!['practice','review'].includes(activity)||firstAttempt!==true||helpUsed!==false||variantId===null)return finish('not-independent-practice');
   // D34 stores the actual day, misses and hint state. An event claiming
   // autonomy cannot override a recorded help/error or a revealed D35 form.
   const h=object(history)&&Object.hasOwn(history,e.cardId)?history[e.cardId]:null,r=h?.reward34;
   const earlierSetback=events.slice(0,eventIndex).some(x=>x.cardId===e.cardId&&x.day===day&&(x.outcome==='error'||x.outcome==='assisted'&&x.mode!=='memorize'));
   if(!h||h.independent!==true||h.jan15Autonomous!==true||r?.version!==1||r.day!==day||r.help!=='none'||r.misses!==0||r.points!==10||r.coins!==3||earlierSetback){row.anchor=null;return finish('not-confirmed-by-D34')}
   if(!object(studyState)||studyState.version!==1||!object(studyState.cards))return finish('study-state-unavailable');
   try{
    const known=Object.hasOwn(studyState.cards,e.cardId)?studyState.cards[e.cardId]:null,normalized=study.clean(studyState).cards[e.cardId];
    if(Object.hasOwn(studyState.cards,e.cardId)&&(!object(known)||!normalized||Object.keys(known).length!==Object.keys(normalized).length||Object.keys(normalized).some(k=>known[k]!==normalized[k])))return finish('study-state-unavailable');
    if(study.recentExposure({state:studyState,cardId:e.cardId,now}))return finish('recent-exposure');
   }catch{return finish('study-state-unavailable')}
   const receipt={index:eventIndex,at:now,day,variantId};
   const paid=creditCount(next,e.cardId);
   if(paid>=limits.perForm)return finish('form-cap');
   if(row.anchor===null){row.anchor=receipt;return finish('anchor-established')}
   if(activity!=='review'||already||fresh!==true||!newVariant(e.cardId,variantId)||row.anchor.variantId===variantId)return finish('not-a-fresh-review');
   const delay=limits.days[paid];
   if(now-row.anchor.at<delay*DAY||dayGap(row.anchor.day,day)<delay)return finish('too-early');
   const b=budget(next.credits,now,day);
   if(b.day>=limits.perDay||b.h24>=limits.rollingDay||b.d7>=limits.rolling7Days)return finish('budget-cap');
   const credit={...receipt,cardId:e.cardId,milestone:paid+1};next.credits.push(credit);row.anchor=receipt;
   return freeze({state:next,bonusCoins:1,effortPoints:0,reason:'spaced-review',consumed:true,credit});
  }
  function allowance({state,events,now,day=at(now)?localDay(now):null}={}){
   if(!at(now)||!validDay(day)||day!==localDay(now)||!validJournal(events,day)||!validate(state,events)||now<state.lastAt||day<state.lastDay||events.length!==state.lastIndex+1)return {valid:false,available:0};
   const b=budget(state.credits,now,day);return {valid:true,available:Math.max(0,Math.min(limits.perDay-b.day,limits.rollingDay-b.h24,limits.rolling7Days-b.d7)),awardedToday:b.day,awardedRollingDay:b.h24,awardedRolling7Days:b.d7,lifetime:state.credits.length};
  }
  return Object.freeze({start,evaluate,allowance,baseId,validate});
 }
 return Object.freeze({build,limits});
});
