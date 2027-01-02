(function(root){'use strict';
// Socle expérimental : projection pure d'un journal local d'exercices.
// Ne reçoit ni réponses libres, ni imports Parent, ni données de sauvegarde.
const DELAYS=Object.freeze([1,3,7,14,30]), DAY=86400000, MAX_EVENTS=1000;
const fields=['eventId','skillId','cardId','familyId','day','outcome','assistance','firstAttempt'];
const idPattern=/^[A-Za-z0-9][A-Za-z0-9_.:|-]{0,95}$/;
function validId(id){return typeof id==='string'&&idPattern.test(id)&&!['constructor','prototype'].includes(id)}
function dayNumber(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<'2000-01-01'||day>'2099-12-31')throw new Error('Jour local invalide');
  // UTC ne représente ici qu'un nombre de jours calendaires, sans fuseau.
  const ms=Date.parse(day+'T00:00:00.000Z');
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==day)throw new Error('Jour local invalide');
  return ms/DAY;
}
const dayText=n=>new Date(n*DAY).toISOString().slice(0,10);
function validateEvent(e){
  if(!e||Object.getPrototypeOf(e)!==Object.prototype||Object.keys(e).length!==fields.length||
    !fields.every(k=>Object.hasOwn(e,k))||
    !['eventId','skillId','cardId','familyId'].every(k=>validId(e[k]))||
    !['correct','incorrect','unassessed'].includes(e.outcome)||
    !['none','helped','unknown'].includes(e.assistance)||typeof e.firstAttempt!=='boolean')throw new Error('Événement local NAL invalide');
  dayNumber(e.day);
}
function summarise(events,skillId){
  if(!Array.isArray(events)||events.length>MAX_EVENTS||!validId(skillId))throw new Error('Journal expérimental NAL invalide ou plein');
  const ids=new Set(),families=new Map(),seen=new Set(),autonomousCards=new Set(),autonomousFamilies=new Set(),attemptedToday=new Set();
  let previous=-Infinity,currentDay=-Infinity,due=null,stage=0,independent=0,aided=0,repeated=0,unknown=0,errors=0,unassessed=0,transfer=0,delayed=0,lastAdvance=-Infinity,lastAutonomous=-Infinity,lastSetback=-Infinity,needsReview=false;
  for(const e of events){
    validateEvent(e);
    const day=dayNumber(e.day);
    if(day<previous||ids.has(e.eventId))throw new Error('Journal NAL désordonné ou événement dupliqué');
    previous=day;ids.add(e.eventId);
    if(e.skillId!==skillId)continue;
    if(families.has(e.cardId)&&families.get(e.cardId)!==e.familyId)throw new Error('Famille de carte incohérente');
    families.set(e.cardId,e.familyId);
    if(day!==currentDay){currentDay=day;attemptedToday.clear()}
    const fresh=!seen.has(e.cardId),firstToday=!attemptedToday.has(e.cardId);
    seen.add(e.cardId);attemptedToday.add(e.cardId);
    if(e.outcome==='unassessed'){unassessed++;continue}
    const autonomous=e.outcome==='correct'&&e.assistance==='none'&&e.firstAttempt&&firstToday;
    // Une réponse exacte répétée le même jour sans aide explicite n'est
    // ni une preuve nouvelle, ni une régression à traiter.
    if(e.outcome==='correct'&&e.assistance==='none'&&e.firstAttempt&&!firstToday){repeated++;continue}
    if(!autonomous){
      if(e.outcome==='incorrect')errors++;
      else if(e.assistance==='unknown')unknown++;
      else aided++;
      // Retravailler rapidement, sans reporter un rappel déjà exigible.
      stage=0;due=due===null?day+1:Math.min(due,day+1);lastSetback=day;needsReview=true;
      continue;
    }
    independent++;
    if(fresh&&autonomousCards.size>=3&&autonomousFamilies.size>=2&&autonomousFamilies.has(e.familyId))transfer++;
    autonomousCards.add(e.cardId);autonomousFamilies.add(e.familyId);
    // Une séance précoce ou plusieurs réponses le même jour ne gonflent pas l'intervalle.
    if(due===null){stage=0;due=day+DELAYS[stage];lastAdvance=day}
    else if(day>=due&&day>lastAdvance&&day>lastSetback&&lastAutonomous<day&&lastAutonomous!==-Infinity){
      delayed++;stage=Math.min(stage+1,DELAYS.length-1);due=day+DELAYS[stage];lastAdvance=day;needsReview=false;
    }else if(lastAutonomous===-Infinity){
      // La première réussite autonome initialise la révision, même après échec.
      due=day+DELAYS[0];stage=0;lastAdvance=day;
    }
    lastAutonomous=day;
  }
  const enough=autonomousCards.size>=4&&autonomousFamilies.size>=2&&transfer>0&&delayed>0;
  let status='donnees-insuffisantes';
  if(needsReview)status=enough?'a-revoir':'a-consolider';
  else if(enough)status='probablement-maitrisee';
  else if(independent>0)status='en-cours';
  return {skillId,status,independent,aided,repeated,unknown,errors,unassessed,distinctAutonomous:autonomousCards.size,
    autonomousFamilies:autonomousFamilies.size,transfer,delayed,nextDue:due===null?null:dayText(due),intervalDays:due===null?null:DELAYS[stage]};
}
root.AcademyAdaptiveMastery=Object.freeze({summarise,DELAYS,MAX_EVENTS});
})(globalThis);
