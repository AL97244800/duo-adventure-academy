/*
 * Directive 35 — observation, restitution masquée et rappels indicatifs.
 * Lire les événements D33 et l'historique existant : aucun second barème,
 * aucune nouvelle attribution de monnaie, aucun contenu de réponse stocké.
 * Une consolidation observée exige des réussites autonomes espacées et non
 * une consultation/une copie ou une accumulation de points.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyStudy35=api})(globalThis,()=>{'use strict';
 const DAY=86400000,MINUTE=60000,SHORT=5*MINUTE,MAX_ATTEMPTS=100000,MAX_EVENTS=4096;
 const STATUS=Object.freeze(['unencountered','discovered','memorizing','assisted','autonomous','consolidated']);
 const DEFAULT_VERBS=['cueillir','tenir','voir','recevoir'];
 const TENSES=['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','passé composé','plus-que-parfait','infinitif présent','infinitif passé','participe présent','participe passé','impératif présent'];
 const minTime=Date.parse('2000-01-01T00:00:00Z'),maxTime=Date.parse('2100-01-02T00:00:00Z')-1;
 const time=t=>Number.isSafeInteger(t)&&t>=minTime&&t<=maxTime;
 const date=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='2000-01-01'&&d<='2099-12-31'&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
 const dayUTC=d=>Date.parse(d+'T00:00:00Z');
 const add=(d,n)=>new Date(dayUTC(d)+n*DAY).toISOString().slice(0,10);
 const localDay=t=>{const d=new Date(t);return String(d.getFullYear()).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=MAX_ATTEMPTS;
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const empty=()=>({version:1,cards:{}});
 const blankCounts=()=>Object.fromEntries(STATUS.map(s=>[s,0]));
 const clock=(now,day)=>time(now)&&(day===undefined?date(localDay(now)):date(day));
 const eventRule=['personne','temps','accent','pronom','a-revoir'];
 const intervals=[1,3,7,14,14];
 function build(school,{recognitionExam=false}={}){
  if(!school||!Array.isArray(school.cards))throw Error('Corpus de mémorisation invalide');
  const byId=new Map(),data=[],verbs=new Set();
  for(const card of school.cards){if(!card?.verb)continue;const parts=typeof card.id==='string'?card.id.split('|'):[],[verb,tense,num]=parts;
   if(parts.length!==3||verb!==card.verb||!TENSES.includes(tense)||!/^\d$/.test(num)||byId.has(card.id)||typeof card.a!=='string'||!card.a.trim())throw Error('Forme de mémorisation invalide');
   const d={card,cardId:card.id,verb,tense};data.push(d);byId.set(card.id,d);verbs.add(verb);
  }
  if(!data.length)throw Error('Catalogue de mémorisation vide');
  function clean(raw){
   const out=empty();if(!object(raw)||raw.version!==1||!object(raw.cards))return out;
   // Parcourir uniquement les identifiants du catalogue, jamais les propriétés injectées.
   for(const {cardId} of data){if(!Object.hasOwn(raw.cards,cardId))continue;const r=raw.cards[cardId];
    if(!object(r)||!time(r.seenAt)||!time(r.observedAt)||r.observedAt<r.seenAt||!date(r.observedDay)||!count(r.memoryAttempts)||!count(r.memoryCorrect)||r.memoryCorrect>r.memoryAttempts)continue;
    const none=r.memoryAttempts===0&&r.memoryCorrect===0&&r.lastMemoryAt===null&&r.lastMemoryDay===null&&r.lastMemoryOutcome===null;
    const done=r.memoryAttempts>0&&time(r.lastMemoryAt)&&r.lastMemoryAt>=r.seenAt&&date(r.lastMemoryDay)&&['correct','error'].includes(r.lastMemoryOutcome)&&!(r.lastMemoryOutcome==='correct'&&r.memoryCorrect===0)&&!(r.lastMemoryOutcome==='error'&&r.memoryCorrect===r.memoryAttempts);
    if(!none&&!done)continue;
    out.cards[cardId]={seenAt:r.seenAt,observedAt:r.observedAt,observedDay:r.observedDay,memoryAttempts:r.memoryAttempts,memoryCorrect:r.memoryCorrect,lastMemoryAt:r.lastMemoryAt,lastMemoryDay:r.lastMemoryDay,lastMemoryOutcome:r.lastMemoryOutcome};
   }return out;
  }
  function observe({state,cardIds,now,day}={}){
   const next=clean(state);if(!clock(now,day)||!Array.isArray(cardIds))return next;day=day??localDay(now);
   for(const id of new Set(cardIds.slice(0,data.length))){if(!byId.has(id))continue;const old=next.cards[id];
    // Une horloge reculée ne permet pas de supprimer l'indice temporel.
    if(old&&(now<old.observedAt||day<old.observedDay||old.lastMemoryAt!==null&&(now<old.lastMemoryAt||day<old.lastMemoryDay)))continue;
    next.cards[id]=old?{...old,observedAt:now,observedDay:day}:{seenAt:now,observedAt:now,observedDay:day,memoryAttempts:0,memoryCorrect:0,lastMemoryAt:null,lastMemoryDay:null,lastMemoryOutcome:null};
   }return next;
  }
  function recall({state,cardId,now,day,correct}={}){
   const next=clean(state);if(!clock(now,day)||typeof correct!=='boolean'||!byId.has(cardId))return next;day=day??localDay(now);
   const r=next.cards[cardId];if(!r||now<r.observedAt||day<r.observedDay||r.lastMemoryAt!==null&&(now<=r.lastMemoryAt||day<r.lastMemoryDay)||r.memoryAttempts>=MAX_ATTEMPTS)return next;
   next.cards[cardId]={...r,memoryAttempts:r.memoryAttempts+1,memoryCorrect:r.memoryCorrect+Number(correct),lastMemoryAt:now,lastMemoryDay:day,lastMemoryOutcome:correct?'correct':'error'};
   return next;
  }
  function isRecent(r,now,windowMs){
   if(!r)return false;
   if(!time(now)||!Number.isSafeInteger(windowMs)||windowMs<SHORT||windowMs>DAY)return true;
   // Ne jamais réétiqueter une restitution juste après consultation/retour d'horloge.
   const latest=Math.max(r.observedAt,r.lastMemoryAt??r.observedAt);
   return now-latest<windowMs;
  }
  function recentExposure({state,cardId,now,windowMs=SHORT}={}){return isRecent(clean(state).cards[cardId],now,windowMs)}
  function recentIds({state,now,windowMs=SHORT}={}){const normalized=clean(state);return data.filter(d=>isRecent(normalized.cards[d.cardId],now,windowMs)).map(d=>d.cardId)}
  function wasExposedToday({state,cardId,now,day}={}){
   const r=clean(state).cards[cardId];if(!r)return false;if(!clock(now,day))return true;day=day??localDay(now);
   return now<r.observedAt||day<=r.observedDay||r.lastMemoryAt!==null&&(now<r.lastMemoryAt||day<=r.lastMemoryDay);
  }
  function programScope(program){
   if(program===null)return {all:true,deadline:null};
   if(program===undefined)return {verbs:DEFAULT_VERBS,tenses:TENSES,deadline:'2027-01-15'};
   if(!object(program)||!Array.isArray(program.verbs)||!program.verbs.length||program.verbs.length>verbs.size||!Array.isArray(program.tenses)||!program.tenses.length||program.tenses.length>TENSES.length||
    new Set(program.verbs).size!==program.verbs.length||new Set(program.tenses).size!==program.tenses.length||!Array.from(program.verbs).every(v=>verbs.has(v))||!Array.from(program.tenses).every(t=>TENSES.includes(t))||!(program.deadline===null||date(program.deadline)))return null;
   return program;
  }
  function indexEvents(events,day){
   const byCard=new Map();if(!Array.isArray(events))return byCard;
   for(const e of events.slice(-MAX_EVENTS)){if(!object(e)||!byId.has(e.cardId)||!date(e.day)||e.day>day||!['practice','memorize','exam','recall-exam'].includes(e.mode)||!['autonomous','assisted','error'].includes(e.outcome)||!(e.rule===null||eventRule.includes(e.rule))||((e.outcome==='error')!==(e.rule!==null))||(['exam','recall-exam'].includes(e.mode)&&e.outcome==='assisted')||(e.mode==='memorize'&&e.outcome==='autonomous'))continue;
    const list=byCard.get(e.cardId)||[];list.push(e);byCard.set(e.cardId,list);
   }return byCard;
  }
  function evidence(list,old,recognitionTask=false){
   const acceptedDays=new Set(),setbackDays=new Set();let stage=-1,anchor=null,last=null,latestDay=null,autonomous=0,assisted=0,errors=0,ambiguous=0,recognized=0,lastRecognitionDay=null;
   // Compter les résultats historiques, mais les événements injectés en retard
   // (horloge remontée) ne font pas avancer une chaîne de consolidation.
   for(const e of list){
    if(e.outcome==='assisted')assisted++;else if(e.outcome==='error')errors++;
    if(latestDay!==null&&e.day<latestDay){if(e.outcome==='autonomous')ambiguous++;continue}
    latestDay=e.day;
    // Une identification du verbe à partir d'une forme fléchie reste une
    // réponse correcte au contrôle, sans preuve de production ou d'espacement.
    if(recognitionTask&&e.outcome==='autonomous'&&['exam','recall-exam'].includes(e.mode)){recognized++;lastRecognitionDay=e.day;continue}
    // Une restitution masquée correctement effectuée est accompagnée, mais
    // n'est pas une erreur ni une demande de correction explicite. Après un
    // délai réel (géré par recentExposure), un exercice autonome le même
    // jour est observable. Il ne fait jamais avancer deux étapes ce jour.
    if(e.mode==='memorize'&&e.outcome==='assisted'){if(stage<0)last=e;continue}
    if(e.outcome!=='autonomous'){setbackDays.add(e.day);last=e;stage=-1;anchor=null;continue}
    // Un ancien journal peut contenir un rappel prétendument indépendant
    // après avoir montré la réponse le même jour. Ne conserver que le
    // résultat brut ambigu, sans fabriquer de consolidation.
    if(setbackDays.has(e.day)){ambiguous++;continue}
    autonomous++;acceptedDays.add(e.day);last=e;
    if(stage<0){stage=0;anchor=e.day;continue}
    // Un rappel trop précoce ne repousse ni n'avance l'échéance.
    const spacing=intervals[Math.min(stage,intervals.length-1)];
    if(e.day>=add(anchor,spacing)){stage=Math.min(stage+1,intervals.length-1);anchor=e.day}
   }
   const historicalAutonomous=old?.independent===true;
   const historicalUnclassified=old?.ok===true&&!historicalAutonomous;
   const historicalTried=Number.isFinite(old?.tries)&&old.tries>0;
   return {stage,anchor,last,autonomous,assisted,errors,ambiguous,autonomousDays:acceptedDays.size,historicalAutonomous,historicalUnclassified,historicalTried,recognized,lastRecognitionDay};
  }
  function rowFor(d,r,ev,scope,now,day){
   const observed=!!r,attempts=r?.memoryAttempts??0,memorized=r?.memoryCorrect??0;
   let status='unencountered';
   if(observed)status=attempts?'memorizing':'discovered';
   if(ev.recognized>0&&status==='unencountered')status='discovered';
   if(ev.historicalTried||ev.historicalUnclassified)status='memorizing';
   if(ev.last?.outcome==='error')status='memorizing';
   else if(ev.last?.outcome==='assisted')status='assisted';
   else if(ev.stage>=2)status='consolidated';
   else if(ev.stage>=0||!ev.last&&ev.historicalAutonomous)status='autonomous';
   let reviewDue=null,reviewDay=null,reviewKind=null,accelerated=false;
   // Les jours du journal D33 sont des dates locales, non des heures. Pour un
   // rappel à quelques minutes seules les observations D35 horodatées sont utilisées.
   const memoryAfterEvent=observed&&r.lastMemoryAt!==null&&(!ev.last||r.lastMemoryDay>ev.last.day||r.lastMemoryDay===ev.last.day&&ev.last.outcome!=='autonomous');
   if(memoryAfterEvent&&r.lastMemoryOutcome==='error'){reviewDue=r.lastMemoryAt+SHORT;reviewKind='minutes';if(ev.stage>=0&&r.lastMemoryDay>ev.last?.day)status='memorizing'}
   else if(ev.stage>=0&&ev.anchor){reviewDay=add(ev.anchor,intervals[Math.min(ev.stage,intervals.length-1)]);reviewKind='espacé';}
   else if(memoryAfterEvent){
    // Même un rappel guidé juste après observation ne prouve pas une
    // rétention : attendre quelques minutes avant une restitution libre.
    reviewDue=r.lastMemoryAt+SHORT;reviewKind='minutes';
   }else if(observed&&(!ev.last||r.observedDay>=ev.last.day)&&(!attempts||r.observedAt>r.lastMemoryAt)){reviewDue=r.observedAt+SHORT;reviewKind='minutes'}
   else if(ev.last){reviewDay=add(ev.last.day,1);reviewKind='journée'}
   else if(ev.historicalAutonomous||ev.historicalUnclassified||ev.historicalTried){reviewDay=day;reviewKind='révision'}
   else if(ev.lastRecognitionDay){reviewDay=add(ev.lastRecognitionDay,1);reviewKind='journée'}
   // Échéance scolaire : proposer un rappel ciblé au plus tard la veille,
   // sans accélérer artificiellement les seuils de consolidation.
   if(scope.deadline&&scope.deadline>day&&reviewDay&&reviewDay>=scope.deadline){reviewDay=add(scope.deadline,-1);accelerated=true}
   const due=reviewDue!==null?time(reviewDue)&&now>=reviewDue:!!reviewDay&&day>=reviewDay;
   return {cardId:d.cardId,verb:d.verb,tense:d.tense,status,observed,memoryAttempts:attempts,memoryCorrect:memorized,
      autonomous:ev.autonomous,assisted:ev.assisted,errors:ev.errors,ambiguousAutonomous:ev.ambiguous,autonomousDays:ev.autonomousDays,
      historicalAutonomous:ev.historicalAutonomous,historicalUnclassified:ev.historicalUnclassified,
      spacedReviews:Math.max(0,ev.stage),reviewDue,reviewDay,reviewKind,due,accelerated,...(recognitionExam?{recognitionExamCorrect:ev.recognized}:{})};
  }
  function summarize({state,events=[],history={},program,now,day}={}){
   const scope=programScope(program),result={valid:false,total:0,counts:blankCounts(),rows:[],dueCount:0};
   if(!scope||!clock(now,day))return result;day=day??localDay(now);
   const cleanState=clean(state),eventIndex=indexEvents(events,day);result.valid=true;
   for(const d of data){if(!scope.all&&!(scope.verbs.includes(d.verb)&&scope.tenses.includes(d.tense)))continue;
    const old=object(history)&&Object.hasOwn(history,d.cardId)&&object(history[d.cardId])?history[d.cardId]:null;
    const r=cleanState.cards[d.cardId]; // Ne pas avancer via un état ensuite placé dans le futur par l'horloge.
    const current=r&&r.observedAt<=now&&r.observedDay<=day&&(r.lastMemoryAt===null||r.lastMemoryAt<=now&&r.lastMemoryDay<=day)?r:null;
    const row=rowFor(d,current,evidence(eventIndex.get(d.cardId)||[],old,recognitionExam&&d.tense==='infinitif présent'),scope,now,day);
    result.rows.push(row);result.total++;result.counts[row.status]++;if(row.due)result.dueCount++;
   }return result;
  }
  function pickReview(args={}){
   const exclude=new Set(Array.isArray(args.exclude)||args.exclude instanceof Set?args.exclude:[]);
   const rows=summarize(args).rows.filter(r=>r.due&&!exclude.has(r.cardId));
   const urgency=r=>r.reviewDue??dayUTC(r.reviewDay);
   rows.sort((a,b)=>urgency(a)-urgency(b)||STATUS.indexOf(a.status)-STATUS.indexOf(b.status)||a.cardId.localeCompare(b.cardId,'fr'));
   return rows.length?byId.get(rows[0].cardId).card:null;
  }
  return Object.freeze({clean,observe,recall,recentExposure,recentIds,wasExposedToday,summarize,pickReview,hasCard:id=>byId.has(id),cardCount:data.length});
 }
 return Object.freeze({build,STATUS,SHORT,MAX_ATTEMPTS});
});
