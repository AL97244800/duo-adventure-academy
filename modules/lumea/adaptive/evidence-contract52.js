/* D42/D52 — contrat pilote d'observations nouvelles, sans stockage ni maîtrise.
 * Le moteur du jeu et les historiques existants ne sont pas modifiés.
 * Ne jamais créer un flux "neuf" à partir d'une sauvegarde historique. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyEvidenceContract52=api})(globalThis,()=>{
 'use strict';
 const VERSION=1,MAX_EVENTS=4096,DAY=86400000,SHORT=5*60000,INITIAL='811c9dc5';
 const ORIGIN='game-observed',SCOPE='fresh-fictitious';
 const BASE=['eventId','day','at','type'];
 const SHAPES=Object.freeze({
  present:[...BASE,'cardId','role','variantId'],
  expose:[...BASE,'cardIds'],
  answer:[...BASE,'presentationId','attempt','outcome','rule'],
  defer:[...BASE,'presentationId']
 });
 const ROLES=['practice','guided-recall','recall','context-assessment'];
 const RULES=['personne','temps','accent','pronom','a-revoir'];
 const plain=x=>x!==null&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype;
 const keys=(x,fields)=>plain(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
 const integer=n=>Number.isSafeInteger(n)&&n>=0;
 const streamId=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
 const dayValid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>='2000-01-01'&&d<='2099-12-31'&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(Date.parse(d+'T00:00:00Z')).toISOString().slice(0,10)===d;
 // Jour civil fourni par le runtime local. Ne pas le reconstruire en UTC.
 // Le décalage d'un fuseau est possible ; une discordance >1 jour ne l'est pas.
 const clock=(day,at)=>dayValid(day)&&integer(at)&&at>=Date.parse('1999-12-31T00:00:00Z')&&at<Date.parse('2100-01-02T00:00:00Z')&&at>=Date.parse(day+'T00:00:00Z')-DAY&&at<Date.parse(day+'T00:00:00Z')+2*DAY;
 const id=(stream,sequence)=>'e52:'+stream+':'+sequence;
 // Détection de divergence accidentelle seulement, PAS une signature de sécurité.
 const digest=(previous,event)=>{let h=parseInt(previous,16)>>>0;for(const c of JSON.stringify(SHAPES[event.type].map(k=>event[k])))h=Math.imul(h^c.codePointAt(0),16777619)>>>0;return h.toString(16).padStart(8,'0')};
 const copyEvent=e=>Object.freeze(Object.fromEntries(SHAPES[e.type].map(k=>[k,k==='cardIds'?Object.freeze([...e[k]]):e[k]])));
 const frozenState=(stream,capacity,events,cursor)=>Object.freeze({version:VERSION,scope:SCOPE,stream,capacity,length:events.length,cursor,events:Object.freeze(events.map(copyEvent))});
 const fail=reason=>Object.freeze({valid:false,reason,observations:Object.freeze([])});
 function build({school,skills,jan,bank,capacity=MAX_EVENTS}={}){
  if(!Array.isArray(school?.cards)||typeof skills?.describeCard!=='function'||typeof jan?.hasCard!=='function'||typeof jan?.classify!=='function'||typeof bank?.get!=='function'||typeof bank?.classify!=='function'||!Number.isInteger(capacity)||capacity<1||capacity>MAX_EVENTS)throw Error('Services NAL ou capacité invalides');
  const catalogue=new Map();
  for(const card of school.cards){if(!card?.verb)continue;const d=skills.describeCard(card);
   if(d.type!=='conjugation'||catalogue.has(card.id)||!jan.hasCard(card.id))throw Error('Catalogue NAL incohérent');
   catalogue.set(card.id,d);
  }
  if(!catalogue.size)throw Error('Catalogue NAL vide');
  const known=id=>typeof id==='string'&&catalogue.has(id);
  const knownVariant=(variantId,cardId)=>typeof variantId==='string'&&bank.get(variantId)?.cardId===cardId;
  function empty({stream,scope}={}){
   return streamId(stream)&&scope===SCOPE?frozenState(stream,capacity,[],INITIAL):null;
  }
  // Relecture stricte de tout le préfixe. Aucune "réparation" silencieuse,
  // historique amputé ou D32-D39 reconstitué en nouveaux événements.
  function replay(journal){
   if(!keys(journal,['version','scope','stream','capacity','length','cursor','events'])||journal.version!==VERSION||journal.scope!==SCOPE||!streamId(journal.stream)||journal.capacity!==capacity||!integer(journal.length)||journal.length>capacity||!Array.isArray(journal.events)||journal.events.length!==journal.length||typeof journal.cursor!=='string'||!/^[0-9a-f]{8}$/.test(journal.cursor))return fail('journal-incomplet-ou-invalide');
   let cursor=INITIAL,previousDay=null,previousAt=-1,active=null;
   const observations=[],latest=new Map(),latestAutonomous=new Map(),lastAttempt=new Map(),lastExposure=new Map(),seenVariants=new Set(),exposedToday=new Set(),attemptedToday=new Set();
   for(let i=0;i<journal.events.length;i++){
    const e=journal.events[i],type=e?.type;
    if(typeof type!=='string'||!Object.hasOwn(SHAPES,type)||!keys(e,SHAPES[type])||e.eventId!==id(journal.stream,i+1)||!clock(e.day,e.at)||e.at<previousAt||previousDay!==null&&e.day<previousDay)return fail('ordre-identite-ou-horloge');
    if(e.day!==previousDay){exposedToday.clear();attemptedToday.clear();}
    previousDay=e.day;previousAt=e.at;
    if(type==='present'){
     if(active||!known(e.cardId)||!ROLES.includes(e.role)||!(e.role==='context-assessment'?knownVariant(e.variantId,e.cardId):e.variantId===null))return fail('presentation-invalide');
     active={event:e,attempt:0,prior:latest.get(e.cardId)||null,priorAutonomous:latestAutonomous.get(e.cardId)||null,
      novelVariant:e.variantId!==null&&!seenVariants.has(e.variantId)};
     if(e.variantId!==null)seenVariants.add(e.variantId); // même une question reportée n'est plus inédite
     if(e.role==='guided-recall'||catalogue.get(e.cardId).tense==='infinitif présent'){exposedToday.add(e.cardId);lastExposure.set(e.cardId,{day:e.day,at:e.at});latest.set(e.cardId,{day:e.day,at:e.at});}
    }else if(type==='expose'){
     if(!Array.isArray(e.cardIds)||e.cardIds.length<1||e.cardIds.length>catalogue.size||!Array.from(e.cardIds).every(known)||new Set(e.cardIds).size!==e.cardIds.length)return fail('exposition-invalide');
     // Toute aide/consultation pendant une question peut avoir aidé sa cible.
     for(const cardId of new Set([...e.cardIds,...(active?[active.event.cardId]:[])])){exposedToday.add(cardId);lastExposure.set(cardId,{day:e.day,at:e.at});latest.set(cardId,{day:e.day,at:e.at});}
    }else if(type==='defer'){
     if(!active||e.presentationId!==active.event.eventId)return fail('report-invalide');
     active=null; // pas une erreur, pas une preuve et pas de crédit.
    }else{
     if(!active||e.presentationId!==active.event.eventId||e.day!==active.event.day||!Number.isSafeInteger(e.at)||e.at<active.event.at||e.attempt!==active.attempt+1||!['correct','incorrect'].includes(e.outcome)||!(e.outcome==='correct'?e.rule===null:RULES.includes(e.rule)))return fail('tentative-invalide');
     const p=active.event,d=catalogue.get(p.cardId),firstAttempt=e.attempt===1,firstForCardToday=!attemptedToday.has(p.cardId);
     // L'infinitif présent est une reconnaissance dans les formats existants.
     // Ne pas valoriser une copie/consultation ni une autre carte exposée dans la forge.
     const exposure=lastExposure.get(p.cardId),sinceExposure=exposure?e.at-exposure.at:null,priorAttempt=lastAttempt.get(p.cardId);
     const recentExposure=sinceExposure!==null&&sinceExposure<SHORT,recentAttempt=!!priorAttempt&&e.at-priorAttempt.at<SHORT;
     const helped=p.role==='guided-recall'||d.tense==='infinitif présent'||exposedToday.has(p.cardId)||recentExposure;
     const assistance=helped?'helped':'none';
     const independent=e.outcome==='correct'&&firstAttempt&&firstForCardToday&&!helped&&!recentAttempt;
     const prior=active.prior,elapsed=prior?e.at-prior.at:null;
     const laterCivilDay=independent&&!!prior&&prior.day<e.day;
     const delayedRecall=p.role==='recall'&&laterCivilDay&&elapsed>=DAY;
     // Variante inédite ET forme déjà restituée sans aide sur un jour précédent :
     // un indice d'application proche, pas une preuve de transfert scolaire.
     const applicationNewContext=independent&&p.role==='context-assessment'&&active.novelVariant&&!!active.priorAutonomous&&active.priorAutonomous.day<e.day;
     observations.push(Object.freeze({eventId:e.eventId,presentationId:p.eventId,origin:ORIGIN,source:p.role==='context-assessment'?'d36-context':'academy-jan15',
      cardId:d.cardId,skillId:d.skillId,familyId:d.familyId,variantId:p.variantId,role:p.role,day:e.day,attempt:e.attempt,outcome:e.outcome,assistance,firstAttempt,firstForCardToday,independentObserved:independent,
      immediateAfterLearning:recentExposure,sameDayExposure:exposedToday.has(p.cardId),recentPriorAttempt:recentAttempt,elapsedSinceExposureMs:sinceExposure,laterCivilDay,elapsedSincePriorMs:elapsed,delayedRecallObserved:delayedRecall,applicationNewContextObserved:applicationNewContext,rule:e.rule}));
     attemptedToday.add(p.cardId);lastAttempt.set(p.cardId,{day:e.day,at:e.at});latest.set(p.cardId,{day:e.day,at:e.at});if(independent)latestAutonomous.set(p.cardId,{day:e.day,at:e.at});
     active.attempt=e.attempt;if(e.outcome==='correct')active=null;
    }
    cursor=digest(cursor,e);
   }
   if(cursor!==journal.cursor)return fail('empreinte-divergente');
   return {valid:true,reason:null,stream:journal.stream,length:journal.length,cursor,previousDay,previousAt,active,observations:Object.freeze(observations)};
  }
  function project(journal){const r=replay(journal);return r.valid?Object.freeze({valid:true,origin:ORIGIN,observedOnly:true,observations:r.observations,head:Object.freeze({stream:r.stream,length:r.length,cursor:r.cursor}),atCapacity:r.length===capacity,activePresentationId:r.active?.event.eventId??null}):r}
  function append(journal,expected,command){
   const r=replay(journal);if(!r.valid)return r;
   // L'appelant devra comparer ce curseur avec celui effectivement relu du
   // stockage et commettre atomiquement. Ce module n'écrit aucun octet.
   if(!keys(expected,['stream','length','cursor'])||expected.stream!==r.stream||expected.length!==r.length||expected.cursor!==r.cursor)return fail('curseur-obsolete');
   if(r.length>=capacity)return fail('journal-plein');
   if(!plain(command)||!clock(command.day,command.at)||command.at<r.previousAt||r.previousDay!==null&&command.day<r.previousDay)return fail('horloge-invalide-ou-reculee');
   const {type,day,at}=command;const base={eventId:id(r.stream,r.length+1),day,at,type};let event;
   if(type==='present'){
    if(!keys(command,['type','day','at','cardId','role','variantId'])||r.active||!known(command.cardId)||!ROLES.includes(command.role)||!(command.role==='context-assessment'?knownVariant(command.variantId,command.cardId):command.variantId===null))return fail('presentation-invalide');
    event={...base,cardId:command.cardId,role:command.role,variantId:command.variantId};
   }else if(type==='expose'){
    if(!keys(command,['type','day','at','cardIds'])||!Array.isArray(command.cardIds)||command.cardIds.length<1||command.cardIds.length>catalogue.size||!Array.from(command.cardIds).every(known)||new Set(command.cardIds).size!==command.cardIds.length)return fail('exposition-invalide');
    event={...base,cardIds:[...command.cardIds]};
   }else if(type==='defer'){
    if(!keys(command,['type','day','at','presentationId'])||!r.active||command.presentationId!==r.active.event.eventId)return fail('report-invalide');
    event={...base,presentationId:command.presentationId};
   }else if(type==='answer'){
    if(!keys(command,['type','day','at','presentationId','response'])||!r.active||command.presentationId!==r.active.event.eventId||day!==r.active.event.day||typeof command.response!=='string'||command.response.length>256||!command.response.trim()||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(command.response))return fail('tentative-invalide');
    const p=r.active.event;const result=p.role==='context-assessment'?bank.classify(p.variantId,command.response):jan.classify(p.cardId,command.response);
    if(!result||typeof result.ok!=='boolean'||(!result.ok&&!RULES.includes(result.rule)))return fail('classification-invalide');
    event={...base,presentationId:command.presentationId,attempt:r.active.attempt+1,outcome:result.ok?'correct':'incorrect',rule:result.ok?null:result.rule};
   }else return fail('action-inconnue');
   const next=frozenState(r.stream,capacity,[...journal.events,event],digest(r.cursor,event)),projection=project(next);
   if(!projection.valid)return projection;
   return Object.freeze({valid:true,journal:next,projection,observedOnly:true});
  }
  return Object.freeze({empty,project,append});
 }
 return Object.freeze({build,MAX_EVENTS,SCOPE});
});