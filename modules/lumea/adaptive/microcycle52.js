/* D52 — Adaptation de l'atelier existant. Sélection et suggestions locales, sans
 * mutation de preuves, monnaie, échéances ou sauvegardes. Une recommandation
 * ne constitue ni une évaluation ni un diagnostic émotionnel. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyMicrocycle52=api})(globalThis,()=>{
'use strict';
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const fan=(id)=>typeof id==='string'?id.split('|').slice(0,2).join('|'):'';
function build(school,jan15,study35){
 if(!school||!Array.isArray(school.cards)||typeof jan15?.validateProgram!=='function'||typeof jan15?.clean!=='function'||typeof study35?.summarize!=='function')throw Error('Moteur de microcycle indisponible');
 const cards=new Map(school.cards.filter(c=>c?.verb&&jan15.hasCard(c.id)).map(c=>[c.id,c]));
 const ids=list=>Array.isArray(list)?[...new Set(list.filter(id=>cards.has(id)))]:[];
 const scope=p=>p===undefined?jan15.defaultProgram:jan15.validateProgram(p);
 function stage(row){
  if(row.status==='unencountered')return 'diagnostic';
  if(row.status==='discovered')return 'memory';
  if(row.status==='memorizing')return row.memoryCorrect>0?'application':'guided';
  if(row.status==='assisted')return 'application';
  if(row.status==='autonomous'||row.status==='consolidated')return 'consolidation';
  return 'diagnostic';
 }
 function next(args={}){
  const {events=[],history={},state,now,day,seen=[],previousId=null,deferredIds=[],includeReserved=false,plumeObjective=false}=args;
  const program=scope(args.program);if(!program)return null;
  const plan=jan15.plan(day,program);if(!plan.quantity)return null;
  const summary=study35.summarize({state,events,history,program,now,day});if(!summary.valid)return null;
  const session=ids(seen),deferred=new Set(ids(deferredIds)),blocked=new Set([...session,...deferred,previousId]);
  const active=summary.rows.filter(r=>cards.has(r.cardId));
  const families=new Map(),verbs=new Map(),tenses=new Map();
  for(const r of active){const f=fan(r.cardId),arr=families.get(f)||[];arr.push(r.cardId);families.set(f,arr)}
  const initial=program.verbs.length===4&&['cueillir','tenir','voir','recevoir'].every(v=>program.verbs.includes(v))&&program.tenses.length===12;
  const reserved=new Set(includeReserved||plan.phase==='free'?[]:initial?jan15.reservedIds:[...families.values()].filter(f=>f.length>1).map(f=>f.at(-1)));
  const familySeen=new Map();
  for(const id of session){const c=cards.get(id),t=id.split('|')[1],f=fan(id);verbs.set(c.verb,(verbs.get(c.verb)||0)+1);tenses.set(t,(tenses.get(t)||0)+1);familySeen.set(f,(familySeen.get(f)||0)+1)}
  const setbacks=new Map(),eventDay=jan15.clean(events).filter(e=>e.day===day&&e.mode==='practice');
  for(const e of eventDay){const f=fan(e.cardId);if(e.outcome==='error')setbacks.set(f,(setbacks.get(f)||0)+1);else if(e.outcome==='autonomous')setbacks.set(f,0)}
  // Ne pas faire revenir une forme juste corrigée avant son échéance.
  // Une difficulté peut être travaillée volontairement dans le grimoire ou
  // via le bouton d'aide ; le moteur ne l'impose pas après deux échecs.
  const dueOrNew=active.filter(r=>!blocked.has(r.cardId)&&!reserved.has(r.cardId)&&(r.due||r.status==='unencountered'));
  let pool=dueOrNew.filter(r=>(setbacks.get(fan(r.cardId))||0)<2);
  // Même dans un programme étroit, l'épuisement ou deux échecs d'une
  // famille appellent une pause/une méthode volontaire, jamais une boucle.
  if(!pool.length)return null;
  const prior=cards.get(previousId),priorTense=typeof previousId==='string'?previousId.split('|')[1]:null,priorFamily=fan(previousId);
  const plumeVerbs=['cueillir','tenir','voir','recevoir'],goalIds=new Set();
  if(plumeObjective===true){
   for(const e of jan15.clean(events)){if(e.day<=day&&e.mode==='practice'&&e.outcome==='autonomous'&&plumeVerbs.includes(cards.get(e.cardId)?.verb))goalIds.add(e.cardId)}
   for(const [id,c] of cards)if(plumeVerbs.includes(c.verb)&&history&&typeof history==='object'&&Object.hasOwn(history,id)&&history[id]?.jan15Autonomous===true)goalIds.add(id);
  }
  const goalVerbs=new Set([...goalIds].map(id=>id.split('|')[0])),goalTenses=new Set([...goalIds].map(id=>id.split('|')[1]));
  const goalPending=plumeObjective===true&&(goalIds.size<8||goalVerbs.size<4||goalTenses.size<3);
  // Pour le défi Plume, l'infinitif présent est déjà donné par le nom du verbe.
  // Choisir une vraie restitution si le programme offre une autre forme disponible.
  // Ne pas effacer de preuve passée ni interdire un entraînement explicite à cet infinitif.
  if(goalPending){const genuine=pool.filter(r=>r.tense!=='infinitif présent');if(genuine.length)pool=genuine;}
  const others=pool.filter(x=>fan(x.cardId)!==priorFamily);if(others.length)pool=others;
  const score=r=>{
   const due=r.due?40:0,novel=r.status==='unencountered'?25:0;
   // Au début alterner découverte et rappel dû ; limiter l'effet d'une
   // famille abondante sans écarter un rappel réellement en retard.
   const mix=r.due&&session.length%3===2?10:r.status==='unencountered'&&session.length%3===1?10:0;
   const diversity=20*(verbs.get(r.verb)||0)+10*(tenses.get(r.tense)||0)+22*(familySeen.get(fan(r.cardId))||0);
   const goal=goalPending&&plumeVerbs.includes(r.verb)?(!goalVerbs.has(r.verb)?45:0)+(goalTenses.size<3&&!goalTenses.has(r.tense)?25:0)+(!goalIds.has(r.cardId)?8:0):0;
   return due+novel+mix+goal-diversity-(prior?.verb===r.verb?7:0)-(priorTense===r.tense?5:0);
  };
  const familiar=r=>({'indicatif présent':0,'imparfait':1,'futur simple':2}[r.tense]??3);
  pool.sort((a,b)=>score(b)-score(a)||cmp(a.reviewDay||'',b.reviewDay||'')||
   (!session.length&&!a.due&&!b.due?familiar(a)-familiar(b):0)||cmp(a.cardId,b.cardId));
  const row=pool[0],phase=stage(row);
  return Object.freeze({card:cards.get(row.cardId),stage:phase,reason:row.due?'rappel-du':'decouverte'});
 }
 function afterError({cardId,attempts}={}){
  if(!cards.has(cardId)||!Number.isSafeInteger(attempts)||attempts<1)return null;
  return Object.freeze({stage:attempts>=2?'guided':'diagnostic',offerGuide:true,canDefer:true});
 }
 function defer({cardId,seen=[],deferredIds=[]}={}){
  const previous=ids(seen),skips=ids(deferredIds);
  if(!cards.has(cardId))return {seen:previous,deferredIds:skips};
  return {seen:ids([...previous,cardId]),deferredIds:ids([...skips,cardId])};
 }
 function progress(args={}){const program=scope(args.program);if(!program)return null;
  const s=study35.summarize({...args,program});if(!s.valid)return null;
  const rows=s.rows,active=new Set(rows.map(r=>r.cardId)),failed=new Set(),recovered=new Set(),lastDays=new Map();
  for(const e of jan15.clean(args.events)){if(!active.has(e.cardId)||e.day>args.day||!['practice','memorize'].includes(e.mode)||e.day<(lastDays.get(e.cardId)||''))continue;
   lastDays.set(e.cardId,e.day);if(e.outcome==='error')failed.add(e.cardId);else if(failed.has(e.cardId))recovered.add(e.cardId);
  }
  return Object.freeze({total:s.total,counts:{...s.counts},dueCount:s.dueCount,autonomousForms:rows.filter(r=>r.autonomous>0||r.historicalAutonomous).length,assistedForms:rows.filter(r=>r.assisted>0).length,
  correctedForms:recovered.size,spacedForms:rows.filter(r=>r.spacedReviews>0).length});
 }
 return Object.freeze({next,afterError,defer,progress});
}
return Object.freeze({build});
});
