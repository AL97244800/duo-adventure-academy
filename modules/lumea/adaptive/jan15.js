/* Préparation volontaire au 15 janvier : corpus scolaire existant, logique pure.
 * N'altère ni calendrier global, ni points, pouvoirs, ni historique historique.
 * Les événements de cet atelier sont des résultats d'exercices, pas la maîtrise.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyJan15=api})(globalThis,()=>{'use strict';
 const VERBS=Object.freeze(['cueillir','tenir','voir','recevoir']);
 const TENSES=Object.freeze(['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','passé composé','plus-que-parfait','infinitif présent','infinitif passé','participe présent','participe passé','impératif présent']);
 const PERSONS=['1re personne du singulier','2e personne du singulier','3e personne du singulier','1re personne du pluriel','2e personne du pluriel','3e personne du pluriel'];
 const RULES=['personne','temps','accent','pronom','a-revoir'];
 const OUTCOMES=['autonomous','assisted','error'],MODES=['practice','exam'];
 const MAX_EVENTS=1024,DAY=86400000;
 const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>='2026-12-31'&&v<='2099-12-31'&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
 const add=(day,n)=>new Date(Date.parse(day+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
 const count=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,MAX_EVENTS):0;
 function plan(day){
  const base=(phase,title,quantity,minutes,exam=false)=>({day,phase,title,quantity,minutes,exam});
  if(!date(day))return base('outside','Préparation du 31 décembre au 15 janvier',0,0);
  if(day<='2027-01-03')return base('vacation','Entraînement approfondi des vacances',20,20);
  if(day<='2027-01-08')return base('school','Révisions courtes',10,10);
  if(day<='2027-01-10')return base('consolidation','Consolidation approfondie',24,20);
  if(day<='2027-01-13')return base('targeted','Révisions ciblées',10,10);
  if(day==='2027-01-14')return base('exam','Évaluation blanche sans aide',24,20,true);
  if(day==='2027-01-15')return base('deadline','Échéance : rappel libre et léger',8,5);
  return base('free','Révision libre après l’échéance',8,10);
 }
 function normalize(v){if(typeof v!=='string'||v.length>256||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(v))return null;return v.normalize('NFC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/gu,' ').replace(/\s+([!?,.;:])/g,'$1')}
 const strip=v=>v.normalize('NFD').replace(/\p{M}/gu,'');
 const pronoun=v=>v.replace(/^(?:je |tu |il |nous |vous |ils |j')/u,'');
 const emptyCounts=()=>({autonomous:0,assisted:0,errors:0,examAutonomous:0,examErrors:0,historicalErrors:0,historicalAutonomous:0,historicalUnclassified:0,historicalTried:0,due:0});
 function build(school){
  if(!school||!Array.isArray(school.cards))throw Error('Corpus de préparation invalide');
  const data=[],byId=new Map(),groups=new Map();
  for(const raw of school.cards){if(!VERBS.includes(raw?.verb))continue;
   const parts=typeof raw.id==='string'?raw.id.split('|'):[],[verb,tense,num]=parts,i=Number(num);
   const finite=!/^(infinitif|participe)/u.test(tense||''),limit=finite?(tense==='impératif présent'?3:6):1;
   if(parts.length!==3||raw.verb!==verb||!TENSES.includes(tense)||!Number.isInteger(i)||i<0||i>=limit||byId.has(raw.id)||typeof raw.prompt!=='string'||!normalize(raw.a))throw Error('Forme conjugaison invalide');
   const person=finite?PERSONS[tense==='impératif présent'?[1,3,4][i]:i]:tense==='participe passé'?'masculin singulier':'forme impersonnelle';
   const item={card:raw,verb,tense,person,i,finite,answer:normalize(raw.a)};data.push(item);byId.set(raw.id,item);
   const key=verb+'|'+tense;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);
  }
  if(data.length!==196||VERBS.some(v=>TENSES.some(t=>!groups.has(v+'|'+t))))throw Error('Les 196 formes attendues ne sont pas disponibles');
  const slots=[],reserved=new Set();
  // Deux occurrences de chacun des 12 temps/catégories, six par verbe.
  for(let t=0;t<TENSES.length;t++)for(const shift of [0,2]){
   const v=VERBS[(t+shift)%4],family=groups.get(v+'|'+TENSES[t]),item=family[(t+shift)%family.length];slots.push({family,preferred:item});
   // A family with a single form must remain available for training.
   // Reserve only when another form of the same verb and tense is available.
   if(family.length>1)reserved.add(item.card.id);
  }
  function old(history,id){return history&&Object.hasOwn(history,id)&&history[id]&&typeof history[id]==='object'?history[id]:null}
  const cleanEvent=e=>e&&typeof e==='object'&&byId.has(e.cardId)&&date(e.day)&&OUTCOMES.includes(e.outcome)&&MODES.includes(e.mode)&&[null,...RULES].includes(e.rule)&&((e.outcome==='error')===(e.rule!==null))&&!(e.mode==='exam'&&(e.outcome==='assisted'||e.day!=='2027-01-14'));
  // Legacy or malformed appended events are ignored, never used to award proof.
  function clean(events){if(!Array.isArray(events))return [];return events.slice(-MAX_EVENTS).filter(cleanEvent).map(e=>({cardId:e.cardId,day:e.day,outcome:e.outcome,mode:e.mode,rule:e.rule}))}
  function record({events=[],cardId,day,ok,assisted,rule=null,mode='practice'}={}){
   const list=clean(events);if(!byId.has(cardId)||!date(day)||typeof ok!=='boolean'||typeof assisted!=='boolean'||!MODES.includes(mode)||mode==='exam'&&(assisted||day!=='2027-01-14')||list.length>=MAX_EVENTS)return list;
   // One explicitly evaluated event per answer. Assistance is supplied by the UI and never inferred from old traces.
   const outcome=ok?(assisted?'assisted':'autonomous'):'error';return [...list,{cardId,day,outcome,mode,rule:outcome==='error'?(RULES.includes(rule)?rule:'a-revoir'):null}];
  }
  function classify(id,response){const e=byId.get(id),actual=normalize(response);if(!e||!actual)return {ok:false,rule:'a-revoir'};const target=e.answer;
   if(actual===target)return {ok:true,rule:null};
   if(strip(actual)===strip(target))return {ok:false,rule:'accent'};
   if(e.finite&&e.tense!=='impératif présent'&&pronoun(target)===actual)return {ok:false,rule:'pronom'};
   const matches=data.filter(c=>c.verb===e.verb&&c.answer===actual);
   if(matches.length&&matches.every(c=>c.tense===e.tense&&c.person!==e.person))return {ok:false,rule:'personne'};
   if(matches.length&&matches.every(c=>c.person===e.person&&c.tense!==e.tense))return {ok:false,rule:'temps'};
   return {ok:false,rule:'a-revoir'};
  }
  function evidence(events){const byCard=new Map(),delays=[1,3,7];for(const e of clean(events)){
    const previous=byCard.get(e.cardId)||{autonomous:0,assisted:0,errors:0,lastDay:null,stage:0,nextDay:null};
    const q={...previous};q[e.outcome==='error'?'errors':e.outcome]++;
    if(q.lastDay===null||e.day>=q.lastDay){
     if(e.outcome==='autonomous'){if(q.stage===0||!q.nextDay||e.day>=q.nextDay){q.stage=Math.min(delays.length,q.stage+1);q.nextDay=add(e.day,delays[q.stage-1]);}}
     else{q.stage=0;q.nextDay=add(e.day,1)}
     q.lastDay=e.day;q.lastOutcome=e.outcome;
    }
    byCard.set(e.cardId,q);
   }return byCard}
  const seenIds=(history,events,seen)=>{const all=new Set(Array.isArray(seen)?seen:[]);for(const d of data){const h=old(history,d.card.id);if(h&&(h.tries>0||h.ok===true||h.independent===true||h.errors>0))all.add(d.card.id)}for(const e of clean(events))all.add(e.cardId);return all};
  function exam({history={},events=[],seen=[]}={}){const used=seenIds(history,events,seen),result=[];for(const {family,preferred} of slots){const e=[preferred,...family].find(x=>!used.has(x.card.id));if(e){used.add(e.card.id);result.push(e.card)}}return result}
  const familyKey=d=>d.verb+'|'+d.tense;
  function select({day,history={},events=[],seen=[],previousId=null,focusId=null,now=0,includeReserved=false}={}){
   const schedule=plan(day);if(!schedule.quantity)return null;
   if(schedule.exam)return exam({history,events,seen})[0]||null;
   const visited=new Set(Array.isArray(seen)?seen:[]),countsByVerb=new Map(),countsByTense=new Map(),familyErrors=new Map(),familySeen=new Map();
   for(const id of visited){const d=byId.get(id);if(d){countsByVerb.set(d.verb,(countsByVerb.get(d.verb)||0)+1);countsByTense.set(d.tense,(countsByTense.get(d.tense)||0)+1);familySeen.set(familyKey(d),(familySeen.get(familyKey(d))||0)+1)}}
   const byCard=evidence(events),focus=byId.get(focusId),prev=byId.get(previousId);
   for(const d of data){const h=old(history,d.card.id),e=byCard.get(d.card.id);familyErrors.set(familyKey(d),(familyErrors.get(familyKey(d))||0)+Math.min(3,count(h?.errors)+count(e?.errors)));}
   const fullProgram=includeReserved===true||schedule.phase==='free';
   const pool=data.filter(d=>(fullProgram||!reserved.has(d.card.id))&&!visited.has(d.card.id)&&d.card.id!==previousId&&d.card.id!==focusId);
   let best=null,bestScore=-Infinity;
   for(const d of pool){const h=old(history,d.card.id),e=byCard.get(d.card.id),due=e?.nextDay&&e.nextDay<=day,oldDue=Number.isFinite(h?.masteryDue)&&Number.isFinite(now)&&now>0&&h.masteryDue<=now;
    let score=-(countsByVerb.get(d.verb)||0)*25-(countsByTense.get(d.tense)||0)*15-(familySeen.get(familyKey(d))||0)*20;
    if(!e&&!h)score+=16;else if(!e&&!h?.independent)score+=8;
    if(due)score+=35;else if(oldDue)score+=16;
    score+=Math.min(30,(familyErrors.get(familyKey(d))||0)*4);
    if(e?.lastOutcome==='error'||e?.lastOutcome==='assisted')score+=16;
    if(schedule.phase==='targeted'&&familyErrors.get(familyKey(d)))score+=10;
    if(prev&&prev.verb===d.verb)score-=6;if(prev&&prev.tense===d.tense)score-=4;
    // Following an error, a different person of the same verb and tense is
    // strongest; if unavailable, the same tense/person with a comparable verb.
    if(focus){if(focus.verb===d.verb&&focus.tense===d.tense&&focus.person!==d.person)score+=1000;else if(focus.tense===d.tense&&focus.person===d.person&&focus.verb!==d.verb)score+=700;else if(focus.verb===d.verb&&focus.person===d.person)score+=300}
    if(score>bestScore){best=d;bestScore=score}
   }return best?.card||null;
  }
  function summarize({history={},events=[],day='2026-12-31'}={}){
   const list=clean(events),counts=evidence(list),totals=emptyCounts(),verbs=new Map(VERBS.map(v=>[v,emptyCounts()])),tenses=new Map(TENSES.map(t=>[t,emptyCounts()])),persons=new Map(),weak=new Map(),rules=Object.fromEntries(RULES.map(r=>[r,0]));
   const bucket=d=>{if(!persons.has(d.person))persons.set(d.person,emptyCounts());if(!weak.has(d.card.id))weak.set(d.card.id,emptyCounts());return [totals,verbs.get(d.verb),tenses.get(d.tense),persons.get(d.person),weak.get(d.card.id)]};
   for(const d of data){const h=old(history,d.card.id),q=counts.get(d.card.id);for(const b of bucket(d)){
     if(h){b.historicalErrors+=count(h.errors);if(h.tries>0||h.ok===true||h.independent===true)b.historicalTried++;if(h.independent===true)b.historicalAutonomous++;else if(h.ok===true)b.historicalUnclassified++}
     if(q?.nextDay&&q.nextDay<=day)b.due++;
    }}
   for(const e of list){const d=byId.get(e.cardId);if(e.rule!==null)rules[e.rule]++;for(const b of bucket(d)){b[e.outcome==='error'?'errors':e.outcome]++;if(e.mode==='exam')b[e.outcome==='error'?'examErrors':'examAutonomous']++}}
   const rows=(map,key)=>Array.from(map,([name,b])=>({[key]:name,...b}));
   const weaknesses=Array.from(weak,([id,b])=>{const d=byId.get(id),q=counts.get(id);return {cardId:id,verb:d.verb,tense:d.tense,person:d.person,...b,nextDay:q?.nextDay||null}}).filter(r=>r.errors+r.historicalErrors>0||r.assisted>0).sort((a,b)=>(b.errors+b.historicalErrors+b.assisted)-(a.errors+a.historicalErrors+a.assisted));
   return {totals,byVerb:rows(verbs,'verb'),byTense:rows(tenses,'tense'),byPerson:rows(persons,'person'),weaknesses,rules,remainingCapacity:MAX_EVENTS-list.length};
  }
  return Object.freeze({plan,select,exam,record,classify,summarize,clean,reservedIds:Object.freeze([...reserved]),cardCount:data.length});
 }
 return Object.freeze({build,plan,VERBS,TENSES,MAX_EVENTS});
});
