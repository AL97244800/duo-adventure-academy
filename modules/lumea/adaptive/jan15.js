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
 const MAX_EVENTS=1024,PERMANENT_MAX_EVENTS=4096,DAY=86400000;
 const validDate=(v,min)=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>=min&&v<='2099-12-31'&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
 const date=v=>validDate(v,'2026-12-31');
 const objectives=Object.freeze(['balanced','targeted','revision']);
 const defaultProgram=Object.freeze({verbs:VERBS,tenses:TENSES,deadline:'2027-01-15',objective:'balanced'});
 const add=(day,n)=>new Date(Date.parse(day+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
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
 function buildCore(school,permanent,academy=false){
  const modes=academy?[...MODES,"recall-exam","memorize"]:MODES;
  const countBuckets=()=>academy?{...emptyCounts(),recallExamAutonomous:0,recallExamErrors:0}:emptyCounts();
  if(!school||!Array.isArray(school.cards))throw Error('Corpus de préparation invalide');
  const maxEvents=permanent?PERMANENT_MAX_EVENTS:MAX_EVENTS;
  const checkDate=permanent?v=>validDate(v,'2000-01-01'):date;
  const count=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,maxEvents):0;
  const data=[],byId=new Map(),groups=new Map();
  for(const raw of school.cards){if(permanent?!raw?.verb:!VERBS.includes(raw?.verb))continue;
   const parts=typeof raw.id==='string'?raw.id.split('|'):[],[verb,tense,num]=parts,i=Number(num);
   const finite=!/^(infinitif|participe)/u.test(tense||''),limit=finite?(tense==='impératif présent'?3:6):1;
   if(parts.length!==3||raw.verb!==verb||typeof verb!=='string'||!verb||verb.length>64||!TENSES.includes(tense)||!Number.isInteger(i)||i<0||i>=limit||(permanent&&String(i)!==num)||byId.has(raw.id)||typeof raw.prompt!=='string'||!normalize(raw.a))throw Error('Forme conjugaison invalide');
   const person=finite?PERSONS[tense==='impératif présent'?[1,3,4][i]:i]:tense==='participe passé'?'masculin singulier':'forme impersonnelle';
   const answer=normalize(raw.a),answers=[answer];
   if(permanent){
    // Variantes attestées par l'Académie française (A9P3829, A9V1230,
    // A9N0027) et accord du sujet avec être. Pas de suppression générale
    // des accents. Limiter les variantes à la personne/au temps concernés.
    if(raw.id==='pouvoir|indicatif présent|0')answers.push('je puis');
    if(verb==='vouloir'&&tense==='impératif présent')answers.push(['veux','voulons','voulez'][i]);
    if(['aller','naître'].includes(verb)&&['passé composé','plus-que-parfait'].includes(tense)&&[0,1,3,4].includes(i))answers.push(answer.replace(/(allé|né)(s?)$/u,'$1e$2'));
    if(verb==='naître'&&(tense==='infinitif présent'||tense==='indicatif présent'&&i===2||['futur simple','conditionnel présent'].includes(tense)))answers.push(answer.replace('î','i'));
   }
   const item={card:raw,verb,tense,person,i,finite,answer,answers};data.push(item);byId.set(raw.id,item);
   const key=verb+'|'+tense;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);
  }
  const initialData=data.filter(d=>VERBS.includes(d.verb));
  if(initialData.length!==196||VERBS.some(v=>TENSES.some(t=>!groups.has(v+'|'+t))))throw Error('Les 196 formes attendues ne sont pas disponibles');
  // Sur une famille annoncée, exiger toutes les personnes prévues. Une famille absente
  // n’est ni inventée ni proposée (ex. impératif de pouvoir, calendrier historique).
  if(permanent)for(const family of groups.values()){const d=family[0],expected=d.finite?(d.tense==='impératif présent'?3:6):1;if(family.length!==expected)throw Error('Famille conjugaison incomplète');}
  const verbs=Object.freeze(permanent?[...new Set(data.map(d=>d.verb))]:[...VERBS]);
  const catalog=Object.freeze(verbs.map(verb=>Object.freeze({verb,tenses:Object.freeze(TENSES.filter(t=>groups.has(verb+'|'+t)))})));
  function validateProgram(raw){
   if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!['verbs','tenses','deadline','objective'].includes(k))||!Array.isArray(raw.verbs)||!Array.isArray(raw.tenses)||!raw.verbs.length||!raw.tenses.length||raw.verbs.length>verbs.length||raw.tenses.length>TENSES.length||new Set(raw.verbs).size!==raw.verbs.length||new Set(raw.tenses).size!==raw.tenses.length||!Array.from(raw.verbs).every(v=>verbs.includes(v))||!Array.from(raw.tenses).every(t=>TENSES.includes(t))||!(raw.deadline===null||checkDate(raw.deadline))||!objectives.includes(raw.objective))return null;
   // Chaque choix doit mener à au moins une famille réellement présente. Toutes
   // les combinaisons ne sont pas forcément disponibles : le catalogue les indique.
   if(raw.verbs.some(v=>!raw.tenses.some(t=>groups.has(v+'|'+t)))||raw.tenses.some(t=>!raw.verbs.some(v=>groups.has(v+'|'+t))))return null;
   return {verbs:verbs.filter(v=>raw.verbs.includes(v)),tenses:TENSES.filter(t=>raw.tenses.includes(t)),deadline:raw.deadline,objective:raw.objective};
  }
  const inProgram=(d,p)=>!p||(p.verbs.includes(d.verb)&&p.tenses.includes(d.tense));
  const resolveProgram=p=>permanent?validateProgram(p===undefined?defaultProgram:p):defaultProgram;
  const defaultScope=p=>p&&p.verbs.length===VERBS.length&&VERBS.every(v=>p.verbs.includes(v))&&p.tenses.length===TENSES.length;
  const programSize=p=>{const valid=resolveProgram(p);return valid?data.filter(d=>inProgram(d,valid)).length:0};
  function programPlan(day,program=defaultProgram){
   if(!permanent)return plan(day);
   const p=resolveProgram(program),base=(phase,title,quantity,minutes,exam=false)=>({day,phase,title,quantity,minutes,exam});
   if(!p||!checkDate(day))return base('outside','Programme indisponible',0,0);
   if(p.deadline===defaultProgram.deadline&&defaultScope(p)&&day>='2026-12-31')return plan(day);
   if(p.deadline===null||day>p.deadline)return base('free','Entraînement volontaire',8,10);
   if(day===p.deadline)return base('deadline','Échéance : rappel libre et léger',8,5);
   if(add(day,1)===p.deadline)return base('exam','Évaluation blanche facultative sans aide',24,20,true);
   if(add(day,3)>=p.deadline)return base('targeted','Révisions ciblées',10,10);
   if(add(day,7)>=p.deadline)return base('consolidation','Consolidation',12,15);
   return base('school','Entraînement volontaire',10,10);
  }
  const slots=[],reserved=new Set();
  // Deux occurrences de chacun des 12 temps/catégories, six par verbe.
  for(let t=0;t<TENSES.length;t++)for(const shift of [0,2]){
   const v=VERBS[(t+shift)%4],family=groups.get(v+'|'+TENSES[t]),item=family[(t+shift)%family.length];slots.push({family,preferred:item});
   // A family with a single form must remain available for training.
   // Reserve only when another form of the same verb and tense is available.
   if(family.length>1)reserved.add(item.card.id);
  }
  function old(history,id){return history&&Object.hasOwn(history,id)&&history[id]&&typeof history[id]==='object'?history[id]:null}
  const cleanEvent=e=>e&&typeof e==='object'&&byId.has(e.cardId)&&checkDate(e.day)&&OUTCOMES.includes(e.outcome)&&modes.includes(e.mode)&&[null,...RULES].includes(e.rule)&&((e.outcome==='error')===(e.rule!==null))&&!(e.mode==='memorize'&&e.outcome==='autonomous')&&!(['exam','recall-exam'].includes(e.mode)&&(e.outcome==='assisted'||(!permanent&&e.day!=='2027-01-14')));
  // Legacy or malformed appended events are ignored, never used to award proof.
  function clean(events){if(!Array.isArray(events))return [];return events.slice(-maxEvents).filter(cleanEvent).map(e=>({cardId:e.cardId,day:e.day,outcome:e.outcome,mode:e.mode,rule:e.rule}))}
  // A local clock can move backwards. Never append a dated proof before a valid
  // historical day (even after previously disordered events); keep old traces intact.
  const earlierThanJournal=(list,day)=>list.some(e=>e.day>day);
  function clockBlocked(events,day){return checkDate(day)&&earlierThanJournal(clean(events),day)}
  function record({events=[],cardId,day,ok,assisted,rule=null,mode='practice',program,seen=[],history={}}={}){
   const list=clean(events),scope=resolveProgram(program),d=byId.get(cardId);if(!d||!scope||!inProgram(d,scope)||!checkDate(day)||earlierThanJournal(list,day)||typeof ok!=='boolean'||typeof assisted!=='boolean'||!modes.includes(mode)||mode==='exam'&&(assisted||(!permanent&&day!=='2027-01-14')||permanent&&list.some(e=>e.cardId===cardId))||mode==='recall-exam'&&(assisted||!seenIds(history,list,seen).has(cardId)||recallBlocked(cardId,day,list,history))||mode==='memorize'&&(!assisted||!seenIds(history,list,seen).has(cardId))||list.length>=maxEvents)return list;
   // One explicitly evaluated event per answer. Assistance is supplied by the UI and never inferred from old traces.
   const outcome=ok?(assisted?'assisted':'autonomous'):'error';return [...list,{cardId,day,outcome,mode,rule:outcome==='error'?(RULES.includes(rule)?rule:'a-revoir'):null}];
  }
  function classify(id,response){const e=byId.get(id),actual=normalize(response);if(!e||!actual)return {ok:false,rule:'a-revoir'};if(e.answers.includes(actual))return {ok:true,rule:null};
   if(e.answers.some(target=>strip(actual)===strip(target)))return {ok:false,rule:'accent'};
   if(e.finite&&e.tense!=='impératif présent'&&e.answers.some(target=>pronoun(target)===actual))return {ok:false,rule:'pronom'};
   const matches=data.filter(c=>c.verb===e.verb&&c.answers.includes(actual));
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
  const cleanSeen=seen=>Array.isArray(seen)?[...new Set(seen.filter(id=>typeof id==='string'&&byId.has(id)))]:[];
  const seenIds=(history,events,seen)=>{const all=new Set(cleanSeen(seen));for(const d of data){const h=old(history,d.card.id);if(h&&(h.tries>0||h.ok===true||h.independent===true||h.errors>0||permanent&&(h.reward34?.misses>0||['hint','explanation'].includes(h.reward34?.help))))all.add(d.card.id)}for(const e of clean(events))all.add(e.cardId);return all};
  function exam({history={},events=[],seen=[],program}={}){
   const p=resolveProgram(program);if(!p)return [];const used=seenIds(history,events,seen),result=[];
   if(!permanent||defaultScope(p)){for(const {family,preferred} of slots){const e=[preferred,...family].find(x=>!used.has(x.card.id));if(e){used.add(e.card.id);result.push(e.card)}}if(!permanent||result.length===24)return result}
   // Pour un objectif personnalisé, équilibrer les formes inédites disponibles
   // par verbe, temps et famille, même s’il reste moins de 24 questions.
   const pool=data.filter(d=>inProgram(d,p)&&!used.has(d.card.id)),byVerb=new Map(),byTense=new Map(),byFamily=new Map();
   for(const c of result){const d=byId.get(c.id);for(const [m,k] of [[byVerb,d.verb],[byTense,d.tense],[byFamily,familyKey(d)]])m.set(k,(m.get(k)||0)+1);}
   for(let i=result.length;i<24&&pool.length;i++){let best=0,bestScore=-Infinity;for(let j=0;j<pool.length;j++){const d=pool[j],score=-(byVerb.get(d.verb)||0)*25-(byTense.get(d.tense)||0)*20-(byFamily.get(familyKey(d))||0)*35;if(score>bestScore){best=j;bestScore=score}}const [d]=pool.splice(best,1);result.push(d.card);for(const [m,k] of [[byVerb,d.verb],[byTense,d.tense],[byFamily,familyKey(d)]])m.set(k,(m.get(k)||0)+1);}
   return result;
  }
  // D35 only: an explicit non-novel, unrewarded assessment of studied forms.
  // Never silently substitute it for the original unseen assessment.
  function recallBlocked(id,day,list,history){
   const h=old(history,id)?.reward34;
   // Historical D33 help is dated, not timestamped. Don't imply a 5-minute
   // delay we cannot prove; exclude actual corrections or errors of the day.
   return !!(h?.day===day&&(h.misses>0||['hint','explanation'].includes(h.help)))||
    list.some(e=>e.cardId===id&&e.day===day&&(['exam','recall-exam'].includes(e.mode)||e.mode==='practice'&&e.outcome!=='autonomous'||e.mode==='memorize'&&e.outcome==='error'));
  }
  function recallExam({history={},events=[],seen=[],program,day,exclude=[]}={}){
   if(!academy||!checkDate(day))return [];const p=resolveProgram(program);if(!p)return [];
   const used=seenIds(history,events,seen),skip=new Set(cleanSeen(exclude)),list=clean(events);
   const pool=data.filter(d=>inProgram(d,p)&&used.has(d.card.id)&&!skip.has(d.card.id)&&!recallBlocked(d.card.id,day,list,history)),out=[],v=new Map(),t=new Map(),f=new Map();
   for(let i=0;i<24&&pool.length;i++){let best=0,score=-Infinity;
    for(let j=0;j<pool.length;j++){const d=pool[j],p=-(v.get(d.verb)||0)*25-(t.get(d.tense)||0)*20-(f.get(familyKey(d))||0)*35;if(p>score){best=j;score=p}}
    const [d]=pool.splice(best,1);out.push(d.card);for(const [m,k] of [[v,d.verb],[t,d.tense],[f,familyKey(d)]])m.set(k,(m.get(k)||0)+1);
   }return out;
  }
  const familyKey=d=>d.verb+'|'+d.tense;
  function select({day,history={},events=[],seen=[],previousId=null,focusId=null,now=0,includeReserved=false,program}={}){
   const scope=resolveProgram(program),schedule=programPlan(day,scope);if(!scope||!schedule.quantity)return null;
   if(!permanent&&schedule.exam)return exam({history,events,seen})[0]||null;
   const active=data.filter(d=>inProgram(d,scope));
   const visited=new Set(Array.isArray(seen)?seen:[]),countsByVerb=new Map(),countsByTense=new Map(),familyErrors=new Map(),familySeen=new Map();
   for(const id of visited){const d=byId.get(id);if(d){countsByVerb.set(d.verb,(countsByVerb.get(d.verb)||0)+1);countsByTense.set(d.tense,(countsByTense.get(d.tense)||0)+1);familySeen.set(familyKey(d),(familySeen.get(familyKey(d))||0)+1)}}
   const byCard=evidence(events),focus=byId.get(focusId),prev=byId.get(previousId);
   for(const d of active){const h=old(history,d.card.id),e=byCard.get(d.card.id);familyErrors.set(familyKey(d),(familyErrors.get(familyKey(d))||0)+Math.min(3,count(h?.errors)+count(e?.errors)));}
   const fullProgram=includeReserved===true||schedule.phase==='free';
   const hold=defaultScope(scope)?reserved:new Set([...groups.values()].filter(f=>inProgram(f[0],scope)&&f.length>1).map(f=>f.at(-1).card.id));
   const available=active.filter(d=>fullProgram||!hold.has(d.card.id));
   const pool=available.filter(d=>!visited.has(d.card.id)&&(permanent&&available.length===1||d.card.id!==previousId&&d.card.id!==focusId));
   let best=null,bestScore=-Infinity;
   for(const d of pool){const h=old(history,d.card.id),e=byCard.get(d.card.id),due=e?.nextDay&&e.nextDay<=day,oldDue=Number.isFinite(h?.masteryDue)&&Number.isFinite(now)&&now>0&&h.masteryDue<=now;
    let score=-(countsByVerb.get(d.verb)||0)*25-(countsByTense.get(d.tense)||0)*15-(familySeen.get(familyKey(d))||0)*20;
    if(!e&&!h)score+=16;else if(!e&&!h?.independent)score+=8;
    if(due)score+=35;else if(oldDue)score+=16;
    score+=Math.min(30,(familyErrors.get(familyKey(d))||0)*4);
    if(e?.lastOutcome==='error'||e?.lastOutcome==='assisted')score+=16;
    if(schedule.phase==='targeted'&&familyErrors.get(familyKey(d)))score+=10;
    if(permanent&&scope.objective==='targeted'&&familyErrors.get(familyKey(d)))score+=20;
    if(permanent&&scope.objective==='revision'&&(due||oldDue))score+=30;
    if(prev&&prev.verb===d.verb)score-=6;if(prev&&prev.tense===d.tense)score-=4;
    // Following an error, a different person of the same verb and tense is
    // strongest; if unavailable, the same tense/person with a comparable verb.
    if(focus){if(focus.verb===d.verb&&focus.tense===d.tense&&focus.person!==d.person)score+=1000;else if(focus.tense===d.tense&&focus.person===d.person&&focus.verb!==d.verb)score+=700;else if(focus.verb===d.verb&&focus.person===d.person)score+=300}
    if(score>bestScore){best=d;bestScore=score}
   }return best?.card||null;
  }
  function summarize({history={},events=[],day='2026-12-31',program}={}){
   const scope=permanent&&program===null?null:resolveProgram(program),valid=!!scope||permanent&&program===null;
   const list=clean(events),counts=evidence(list),totals=countBuckets(),verbBuckets=new Map((valid?(scope?.verbs||verbs):[]).map(v=>[v,countBuckets()])),tenses=new Map((valid?(scope?.tenses||TENSES):[]).map(t=>[t,countBuckets()])),persons=new Map(),weak=new Map(),rules=Object.fromEntries(RULES.map(r=>[r,0]));
   const bucket=d=>{if(!persons.has(d.person))persons.set(d.person,countBuckets());if(!weak.has(d.card.id))weak.set(d.card.id,countBuckets());return [totals,verbBuckets.get(d.verb),tenses.get(d.tense),persons.get(d.person),weak.get(d.card.id)]};
   for(const d of data){if(!valid||!inProgram(d,scope))continue;const h=old(history,d.card.id),q=counts.get(d.card.id);for(const b of bucket(d)){
     if(h){b.historicalErrors+=count(h.errors);if(h.tries>0||h.ok===true||h.independent===true)b.historicalTried++;if(h.independent===true)b.historicalAutonomous++;else if(h.ok===true)b.historicalUnclassified++}
     if(q?.nextDay&&q.nextDay<=day)b.due++;
    }}
   for(const e of list){const d=byId.get(e.cardId);if(!valid||!inProgram(d,scope))continue;if(e.rule!==null)rules[e.rule]++;for(const b of bucket(d)){b[e.outcome==='error'?'errors':e.outcome]++;if(e.mode==='exam')b[e.outcome==='error'?'examErrors':'examAutonomous']++;else if(academy&&e.mode==='recall-exam')b[e.outcome==='error'?'recallExamErrors':'recallExamAutonomous']++}}
   const rows=(map,key)=>Array.from(map,([name,b])=>({[key]:name,...b}));
   const weaknesses=Array.from(weak,([id,b])=>{const d=byId.get(id),q=counts.get(id);return {cardId:id,verb:d.verb,tense:d.tense,person:d.person,...b,nextDay:q?.nextDay||null}}).filter(r=>r.errors+r.historicalErrors>0||r.assisted>0).sort((a,b)=>(b.errors+b.historicalErrors+b.assisted)-(a.errors+a.historicalErrors+a.assisted));
   const revisions=permanent?Array.from(counts,([id,q])=>{const d=byId.get(id);return {cardId:id,verb:d.verb,tense:d.tense,person:d.person,nextDay:q.nextDay,stage:q.stage,lastOutcome:q.lastOutcome};}).filter(r=>valid&&inProgram(byId.get(r.cardId),scope)&&r.nextDay).sort((a,b)=>a.nextDay.localeCompare(b.nextDay)):[];
   return {totals,byVerb:rows(verbBuckets,'verb'),byTense:rows(tenses,'tense'),byPerson:rows(persons,'person'),weaknesses,rules,remainingCapacity:maxEvents-list.length,...(permanent?{revisions}: {})};
  }
  return Object.freeze({plan:programPlan,select,exam,record,clockBlocked,classify,summarize,clean,...(academy?{recallExam}:{}),reservedIds:Object.freeze([...reserved]),cardCount:data.length,...(permanent?{catalog,defaultProgram,validateProgram,cleanProgram:validateProgram,programSize,cleanSeen,hasCard:id=>byId.has(id),verbs,tenses:TENSES,objectives,maxEvents}:{} )});
 }
 const build=school=>buildCore(school,false),buildPermanent=school=>buildCore(school,true),buildAcademy=school=>buildCore(school,true,true);
 return Object.freeze({build,buildPermanent,buildAcademy,plan,VERBS,TENSES,MAX_EVENTS,PERMANENT_MAX_EVENTS});
});
