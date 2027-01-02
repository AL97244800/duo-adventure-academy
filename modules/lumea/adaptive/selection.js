(function(root,factory){'use strict';
const api=factory();
if(typeof module==='object'&&module.exports)module.exports=api;
else root.AcademyAdaptiveSelection=api;
})(globalThis,()=>{
'use strict';
// Une recommandation, jamais une preuve, une récompense ou une obligation.
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function select(catalog,mastery,events,day,{reviewLists=[],includeRemediation=false,exclude=[]}={}){
  if(!catalog||!Array.isArray(catalog.entries)||typeof catalog.get!=='function'||typeof catalog.eligible!=='function'||
    !mastery||typeof mastery.summarise!=='function'||!Array.isArray(events)||
    events.length>mastery.MAX_EVENTS||!Array.isArray(exclude)||exclude.length>1000||
    exclude.some(id=>!catalog.get(id)))throw new Error('Sélection NAL invalide');
  // Même avec un catalogue vide, vérifier date civile et options explicitement.
  catalog.eligible('',day,{reviewLists,includeRemediation});
  // Le moteur valide tout le journal (y compris les champs, les dates et l'ordre).
  mastery.summarise(events,'validation');
  const groups=new Map(),history=new Map(),blocked=new Set(exclude);
  for(const entry of catalog.entries){
    if(!groups.has(entry.skillId))groups.set(entry.skillId,[]);
    if(catalog.eligible(entry.cardId,day,{reviewLists,includeRemediation}))groups.get(entry.skillId).push(entry);
  }
  for(const e of events){
    const card=catalog.get(e.cardId);
    if(!card||card.skillId!==e.skillId||card.familyId!==e.familyId||e.day>day||
      (card.introducedOn&&e.day<card.introducedOn))throw new Error('Journal NAL incompatible avec le catalogue ou le jour');
    if(!history.has(e.skillId))history.set(e.skillId,[]);
    history.get(e.skillId).push(e);
    // Même un abandon ne sera plus présenté automatiquement ce jour.
    if(e.day===day)blocked.add(e.cardId);
  }
  const candidates=[];
  for(const [skillId,entries] of groups){
    if(!entries.length)continue;
    const records=history.get(skillId)||[],summary=mastery.summarise(records,skillId);
    const seen=new Map(),autonomous=new Set(),families=new Set(),familyLast=new Map(),errorDays=new Set();
    let setbacksToday=0;
    for(const e of records){
      const last=seen.get(e.cardId);
      // Même définition du premier essai autonome que mastery.js.
      if(e.outcome==='correct'&&e.assistance==='none'&&e.firstAttempt&&last!==e.day){
        autonomous.add(e.cardId);families.add(e.familyId);
      }
      if(e.outcome==='incorrect')errorDays.add(e.day);
      if(e.day===day&&(e.outcome==='incorrect'||(e.outcome==='correct'&&(e.assistance!=='none'||!e.firstAttempt))))setbacksToday++;
      seen.set(e.cardId,e.day);familyLast.set(e.familyId,e.day);
    }
    // Après deux difficultés le même jour, changer de compétence ou faire une pause.
    if(setbacksToday>=2)continue;
    const due=summary.nextDue!==null&&summary.nextDue<=day;
    const consolidate=summary.status==='a-revoir'||summary.status==='a-consolider';
    const transferReady=autonomous.size>=3&&families.size>=2&&summary.transfer===0;
    for(const card of entries){
      if(blocked.has(card.cardId))continue;
      const fresh=!seen.has(card.cardId);
      const transfer=transferReady&&fresh&&families.has(card.familyId);
      let priority,reason;
      if(due){priority=0;reason='rappel-du'}
      else if(consolidate&&errorDays.size>=2){priority=1;reason='consolidation'}
      else if(consolidate){priority=2;reason='consolidation'}
      else if(transfer){priority=3;reason='transfert-candidat'}
      else if(summary.status==='probablement-maitrisee')continue;
      else if(fresh){priority=4;reason='decouverte'}
      else continue; // Pas de répétition précoce automatique.
      candidates.push({card,priority,reason,transfer,fresh,dueDay:due?summary.nextDue:'',
        newFamily:!families.has(card.familyId),familyLast:familyLast.get(card.familyId)||'',
        cardLast:seen.get(card.cardId)||''});
    }
  }
  candidates.sort((a,b)=>a.priority-b.priority||cmp(a.dueDay,b.dueDay)||
    Number(b.transfer)-Number(a.transfer)||Number(b.fresh)-Number(a.fresh)||
    Number(b.newFamily)-Number(a.newFamily)||cmp(a.familyLast,b.familyLast)||
    cmp(a.cardLast,b.cardLast)||cmp(a.card.cardId,b.card.cardId));
  if(!candidates.length)return null;
  const {card,reason,transfer,fresh,dueDay}=candidates[0];
  return Object.freeze({cardId:card.cardId,skillId:card.skillId,reason,
    unseen:fresh,transferCandidate:transfer,dueOn:dueDay||null});
}
return Object.freeze({select});
});
