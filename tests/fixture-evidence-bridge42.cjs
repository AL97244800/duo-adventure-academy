/*
 * Lecture commune des preuves de conjugaison D32–39, sans migration.
 * Les identifiants de carte/compétence/famille sont ceux du catalogue NAL.
 * Une observation n'est ni une récompense ni une décision de maîtrise.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyEvidenceBridge42=api})(globalThis,()=>{
 'use strict';
 const MAX_EVENTS=4096, origin='game-observed', source='academy-jan15';
 const fields=['cardId','day','outcome','mode','rule'];
 const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const dayValid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='2000-01-01'&&d<='2099-12-31'&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(Date.parse(d+'T00:00:00Z')).toISOString().slice(0,10)===d;
 const invalid=reason=>({valid:false,reason,origin,source,observations:[],studySnapshots:[],atCapacity:false});
 function build({school,skills,jan,study}={}){
  if(!school||!Array.isArray(school.cards)||typeof skills?.describeCard!=='function'||typeof jan?.clean!=='function'||typeof study?.clean!=='function')throw Error('Contrat de lecture des preuves invalide');
  const descriptors=new Map();
  for(const card of school.cards){if(!card?.verb)continue;const d=skills.describeCard(card);
   if(d.type!=='conjugation'||descriptors.has(card.id))throw Error('Catalogue conjugaison ambigu');
   descriptors.set(card.id,Object.freeze({cardId:d.cardId,skillId:d.skillId,familyId:d.familyId,verb:d.verb,tense:d.tense}));
  }
  // Il n'existe pas d'identité d'événement persistante ni de date de tentative
  // infrajournalière. L'ordinal sert seulement dans cette projection, jamais
  // comme clé de fusion dans un journal NAL.
  function project({events,studyState,day,now}={}){
   if(!dayValid(day)||!Number.isSafeInteger(now)||now<Date.parse('2000-01-01T00:00:00Z')||now>=Date.parse('2100-01-02T00:00:00Z'))return invalid('clock-invalid');
   if(!Array.isArray(events)||events.length>MAX_EVENTS)return invalid('journal-invalid');
   if(events.some(e=>!plain(e)||Object.keys(e).length!==fields.length||!fields.every(k=>Object.hasOwn(e,k))||!descriptors.has(e.cardId)))return invalid('event-invalid');
   const clean=jan.clean(events);
   if(clean.length!==events.length)return invalid('event-invalid');
   const observations=[],blocked=new Map(),seen=new Map();let previous=null;
   for(const [ordinal,e] of clean.entries()){
    if(e.day>day||previous!==null&&e.day<previous)return invalid('calendar-disorder');
    if(e.day!==previous){blocked.clear();seen.clear();previous=e.day;}
    const sameDayBlocked=blocked.has(e.cardId),already=seen.has(e.cardId);
    // Les anciennes traces ne conservent pas le numéro de tentative. On garde
    // le résultat observé séparément, sans reconstruire ce numéro.
    const eligibleReportedAutonomy=e.outcome==='autonomous'&&!sameDayBlocked;
    const assistance=e.outcome==='assisted'?'helped':eligibleReportedAutonomy?'none':'unknown';
    const outcome=e.outcome==='error'?'incorrect':'correct';
    const role=e.mode==='memorize'?'guided-recall':e.mode==='exam'?'unseen-form-exam':e.mode==='recall-exam'?'studied-form-exam':'practice';
    const observation={ordinal,...descriptors.get(e.cardId),origin,source,day:e.day,role,outcome,assistance,firstAttempt:null,
      reportedOutcome:e.outcome,firstObservedOnDay:!already,ambiguousAutonomy:e.outcome==='autonomous'&&!eligibleReportedAutonomy,rule:e.rule};
    if(e.outcome==='error'||e.outcome==='assisted'&&e.mode!=='memorize')blocked.set(e.cardId,true);
    seen.set(e.cardId,true);observations.push(Object.freeze(observation));
   }
   const studySnapshots=[];
   const normalized=study.clean(studyState);
   for(const [id,s] of Object.entries(normalized.cards)){
    if(!descriptors.has(id))continue;
    if(s.observedDay>day||s.observedAt>now||s.lastMemoryAt!==null&&(s.lastMemoryDay>day||s.lastMemoryAt>now))continue;
    // Un instantané et ses compteurs ne deviennent jamais des événements
    // reconstitués : certains essais apparaissent déjà dans le journal.
    studySnapshots.push(Object.freeze({...descriptors.get(id),origin,source:'study35-snapshot',role:'study-snapshot',
      observedDay:s.observedDay,memoryAttempts:s.memoryAttempts,memoryCorrect:s.memoryCorrect,
      lastMemoryDay:s.lastMemoryDay,lastMemoryOutcome:s.lastMemoryOutcome}));
   }
   return Object.freeze({valid:true,reason:null,origin,source,observations:Object.freeze(observations),studySnapshots:Object.freeze(studySnapshots),atCapacity:events.length===MAX_EVENTS});
  }
  return Object.freeze({project});
 }
 return Object.freeze({build,MAX_EVENTS});
});
