/* Politique laboratoire fictif. Réutilise le journal validé, pas de nouveau moteur NAL.
 * Toute date appartient au document chiffré. Purge possible au prochain déverrouillage,
 * jamais une promesse de minuterie en tâche de fond. Pas de renouvellement automatique.
 */
(function(root){'use strict';
 const J=root.AcademyParentJournal,DAY=86400000,DURATIONS=[30,90,180];
 const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x>='2000-01-01'&&x<='2099-12-31'&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
 const shape=(v,ks)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
 const failure=code=>({ok:false,code});
 const add=(day,n)=>new Date(Date.parse(day+'T00:00:00Z')+n*DAY).toISOString().slice(0,10);
 function check(document){
  if(!shape(document,['schema','version','lastDay','journal','deadlines'])||document.schema!=='noki.fixture-retention'||document.version!==1||!date(document.lastDay)||!Array.isArray(document.deadlines))return failure('document');
  const j=J.checkJournal(document.journal);if(!j.ok||document.deadlines.length!==j.journal.batches.length)return failure('document');
  const seen=new Set(),deadlines=[];
  for(const p of document.deadlines){
   if(!shape(p,['batchId','days'])||!DURATIONS.includes(p.days)||seen.has(p.batchId)||!j.journal.batches.some(b=>b.batchId===p.batchId&&b.approvedOn<=document.lastDay&&date(add(b.approvedOn,p.days))))return failure('document');
   seen.add(p.batchId);deadlines.push({batchId:p.batchId,days:p.days});
  }
  return {ok:true,document:{schema:'noki.fixture-retention',version:1,lastDay:document.lastDay,journal:j.journal,deadlines}};
 }
 function start(journal,today,days,confirmed){
  if(confirmed!==true||!DURATIONS.includes(days)||!date(today))return failure('confirmation');
  const j=J.checkJournal(journal);if(!j.ok)return failure('document');
  return prune({schema:'noki.fixture-retention',version:1,lastDay:today,journal:j.journal,deadlines:j.journal.batches.map(b=>({batchId:b.batchId,days}))},today);
 }
 function prune(document,today){
  const v=check(document);if(!v.ok)return v;
  if(!date(today))return failure('date');
  const d=v.document;if(today<d.lastDay)return failure('clock-backward');
  const policies=new Map(d.deadlines.map(p=>[p.batchId,p.days]));
  const kept=d.journal.batches.filter(b=>today<add(b.approvedOn,policies.get(b.batchId))),ids=new Set(kept.map(b=>b.batchId));
  return {ok:true,expired:d.journal.batches.length-kept.length,document:{...d,lastDay:today,journal:{...d.journal,batches:kept},deadlines:d.deadlines.filter(p=>ids.has(p.batchId))}};
 }
 // Future amendment and explicit renewal need their own validated transaction.
 // No real input, extension of deadline, or background scheduling in this slice.
 root.NokiFixtureRetention=Object.freeze({start,check,prune});
})(globalThis);
