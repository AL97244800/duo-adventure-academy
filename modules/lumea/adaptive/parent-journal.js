/* NAL — journal de synthèses approuvées, sans stockage ni preuve de maîtrise. */
(function(root,factory){
 'use strict';
 const api=factory(typeof module==='object'&&module.exports?require('./import-schema.js'):root.AcademyParentProposal);
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.AcademyParentJournal=api;
})(globalThis,proposal=>{
 'use strict';
 const VERSION=1,MAX_BATCHES=100,MAX_ROWS=1000;
 const KINDS=['observations','practice'];
 const fail=code=>Object.freeze({ok:false,code});
 const plain=o=>o&&Object.getPrototypeOf(o)===Object.prototype;
 const shape=(obj,keys)=>plain(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
 const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x};
 const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(x);
 const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x>='2000-01-01'&&x<='2099-12-31'&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
 const empty=()=>freeze({schema:'noki.parent-journal',version:VERSION,batches:[]});
 const canonical=(origin,sourceKind,observations,practice)=>({schema:'noki.parent-proposal',version:1,taxonomyVersion:1,origin,sourceKind,observations,practice});
 function validate(x){
  if(!shape(x,['schema','version','taxonomyVersion','origin','sourceKind',...KINDS])||!KINDS.every(k=>Array.isArray(x[k])&&x[k].length<=(k==='observations'?30:10)))return fail('shape');
  for(const k of KINDS)for(const r of x[k]){
   const fields=k==='observations'?['skillId','finding','count','assistance','certainty']:['skillId','templateId','quantity'];
   if(!shape(r,fields)||!fields.every(f=>typeof r[f]==='number'||(typeof r[f]==='string'&&r[f].length<=128)))return fail('shape');
  }
  if(typeof x.schema!=='string'||x.schema.length>128||typeof x.origin!=='string'||x.origin.length>128||typeof x.sourceKind!=='string'||x.sourceKind.length>128||typeof x.version!=='number'||typeof x.taxonomyVersion!=='number')return fail('shape');
  return proposal.validate(JSON.stringify(x));
 }
 function prepare(input){const result=proposal.validate(input);return freeze(result)}
 // Canonical row comparison ignores order of object keys; source text never retained.
 const rowKey=x=>JSON.stringify(x);
 const sortedRows=rows=>rows.map(r=>rowKey(r.value)).sort();
 const dedupKey=b=>JSON.stringify([b.sourceKind,b.observedOn,...KINDS.map(k=>sortedRows(b[k]))]);
 function batchRows(batch,kind){
  const max=kind==='observations'?30:10,rows=batch[kind];
  if(!Array.isArray(rows)||rows.length>max)return false;
  const ids=new Set();
  for(const r of rows){
   if(!shape(r,['index','provenance','value'])||!Number.isInteger(r.index)||r.index<0||r.index>=max||ids.has(r.index)||!['parent-confirmed','parent-corrected'].includes(r.provenance))return false;
   ids.add(r.index);
  }
  return true;
 }
 function checkJournal(j){
  if(!shape(j,['schema','version','batches'])||j.schema!=='noki.parent-journal'||j.version!==VERSION||!Array.isArray(j.batches)||j.batches.length>MAX_BATCHES)return fail('journal');
  const batches=[],ids=new Set();let total=0;
  for(const b of j.batches){
   if(!shape(b,['batchId','origin','sourceKind','observedOn','approvedOn',...KINDS])||!uuid(b.batchId)||ids.has(b.batchId)||!date(b.observedOn)||!date(b.approvedOn)||b.observedOn>b.approvedOn||!KINDS.every(k=>batchRows(b,k)))return fail('journal');
   const n=b.observations.length+b.practice.length;if(n===0||(total+=n)>MAX_ROWS)return fail('journal');
   const v=validate(canonical(b.origin,b.sourceKind,b.observations.map(r=>r.value),b.practice.map(r=>r.value)));if(!v.ok)return fail('journal');
   const copy={batchId:b.batchId,origin:b.origin,sourceKind:b.sourceKind,observedOn:b.observedOn,approvedOn:b.approvedOn};
   for(const k of KINDS)copy[k]=b[k].map((r,i)=>({index:r.index,provenance:r.provenance,value:v.draft[k][i]}));
   if(KINDS.some(k=>new Set(sortedRows(copy[k])).size!==copy[k].length))return fail('duplicate-row');
   ids.add(copy.batchId);batches.push(copy);
  }
  return freeze({ok:true,journal:{schema:'noki.parent-journal',version:VERSION,batches}});
 }
 function review(journal,draft,decision){
  // decision must be constructed by a local parent UI, NEVER read from imported JSON.
  const j=checkJournal(journal);if(!j.ok)return j;
  const v=validate(draft);if(!v.ok)return fail('draft');const p=v.draft;
  if(!shape(decision,['confirmed','batchId','origin','sourceKind','observedOn','approvedOn',...KINDS])||decision.confirmed!==true||!uuid(decision.batchId)||decision.origin!==p.origin||decision.sourceKind!==p.sourceKind||!date(decision.observedOn)||!date(decision.approvedOn)||decision.observedOn>decision.approvedOn)return fail('confirmation');
  const batch={batchId:decision.batchId,origin:p.origin,sourceKind:p.sourceKind,observedOn:decision.observedOn,approvedOn:decision.approvedOn};
  for(const k of KINDS){
   const selected=decision[k];if(!Array.isArray(selected)||selected.length>p[k].length)return fail('selection');
   const seen=new Set();batch[k]=[];
   for(const r of selected){
    if(!shape(r,['index','value'])||!Number.isInteger(r.index)||r.index<0||r.index>=p[k].length||seen.has(r.index))return fail('selection');seen.add(r.index);
    // Revalidate edited values against the same finite taxonomy and enums.
    const item=validate(canonical(p.origin,p.sourceKind,k==='observations'?[r.value]:[],k==='practice'?[r.value]:[]));if(!item.ok)return fail('selection');
    const value=item.draft[k][0];batch[k].push({index:r.index,provenance:rowKey(value)===rowKey(p[k][r.index])?'parent-confirmed':'parent-corrected',value});
   }
  }
  if(!KINDS.some(k=>batch[k].length))return fail('empty');
  if(j.journal.batches.some(b=>b.batchId===batch.batchId||dedupKey(b)===dedupKey(batch)))return fail('duplicate');
  if(j.journal.batches.length>=MAX_BATCHES||j.journal.batches.reduce((n,b)=>n+b.observations.length+b.practice.length,0)+batch.observations.length+batch.practice.length>MAX_ROWS)return fail('full');
  return checkJournal({...j.journal,batches:[...j.journal.batches,batch]});
 }
 function remove(journal,decision){
  const j=checkJournal(journal);if(!j.ok)return j;
  if(shape(decision,['confirmed','scope'])&&decision.confirmed===true&&decision.scope==='all')return freeze({ok:true,journal:empty()});
  const isBatch=shape(decision,['confirmed','scope','batchId'])&&decision.scope==='batch';
  const isRow=shape(decision,['confirmed','scope','batchId','kind','index'])&&decision.scope==='row'&&KINDS.includes(decision.kind)&&Number.isInteger(decision.index);
  if((!isBatch&&!isRow)||decision.confirmed!==true||!uuid(decision.batchId))return fail('confirmation');
  const found=j.journal.batches.find(b=>b.batchId===decision.batchId);if(!found)return fail('not-found');
  if(isRow&&!found[decision.kind].some(r=>r.index===decision.index))return fail('not-found');
  const batches=j.journal.batches.flatMap(b=>{
   if(b!==found)return [b];if(isBatch)return [];
   const copy={...b,[decision.kind]:b[decision.kind].filter(r=>r.index!==decision.index)};return KINDS.some(k=>copy[k].length)?[copy]:[];
  });
  // Partial deletion can make two formerly distinct batches equivalent. Never
  // delete other batches implicitly; only new identical approvals are blocked.
  return checkJournal({...j.journal,batches});
 }
 return Object.freeze({prepare,empty,checkJournal,review,remove,MAX_BATCHES,MAX_ROWS});
});
