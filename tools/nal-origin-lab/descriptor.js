/* Laboratoire hors jeu. Une proposition de mission n'est ni autorité ni preuve. */
(function(root){'use strict';
 const LABELS=Object.freeze({'orthographe.homophones.a-a':'Distinguer a et à','orthographe.homophones.et-est':'Distinguer et et est'});
 const descriptor=skillId=>({schema:'noki.fixture-mission',version:1,skillId,templateId:'homophone-in-context'});
 const fail=()=>({ok:false,code:'descriptor'});
 const supported=skill=>typeof skill==='string'&&Object.hasOwn(LABELS,skill);
 function parse(text){
  if(typeof text!=='string'||text.length>256)return fail();
  let value;try{value=JSON.parse(text)}catch{return fail()}
  if(!value||Object.getPrototypeOf(value)!==Object.prototype||!supported(value.skillId))return fail();
  const canonical=descriptor(value.skillId);
  // Single canonical representation: extra, duplicated, reordered or escaped
  // keys, unexpected values and free text all fail. This is a deliberate
  // restricted laboratory transport, not a generic JSON import format.
  if(text!==JSON.stringify(canonical))return fail();
  return {ok:true,descriptor:Object.freeze(canonical),label:LABELS[canonical.skillId]};
 }
 function fromApprovedJournal(journal,skillId,confirmed){
  if(confirmed!==true||!supported(skillId)||!root.AcademyParentJournal)return fail();
  const result=root.AcademyParentJournal.checkJournal(journal);if(!result.ok)return fail();
  if(!result.journal.batches.some(b=>b.practice.some(r=>r.value.skillId===skillId&&r.value.templateId==='homophone-in-context'&&r.value.quantity>0)))return fail();
  return {ok:true,text:JSON.stringify(descriptor(skillId))};
 }
 root.NokiOriginDescriptor=Object.freeze({parse,fromApprovedJournal});
})(globalThis);
