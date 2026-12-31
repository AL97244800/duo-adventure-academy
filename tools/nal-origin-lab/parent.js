(function(){'use strict';
 const $=id=>document.getElementById(id),J=AcademyParentJournal,D=NokiOriginDescriptor;
 const skills=['orthographe.homophones.a-a','orthographe.homophones.et-est'];
 const proposal={schema:'noki.parent-proposal',version:1,taxonomyVersion:1,origin:'parent-manual',sourceKind:'dictation',observations:skills.map(skillId=>({skillId,finding:'possible_error',count:1,assistance:'unknown',certainty:'clear'})),practice:skills.map(skillId=>({skillId,templateId:'homophone-in-context',quantity:1}))};
 let journal=J.empty();const confirm=$('confirm'),output=$('descriptor'),status=$('status');
 function clear(){journal=J.empty();output.value='';confirm.checked=false;status.textContent='Aucune mission proposée.'}
 $('skill').addEventListener('change',clear);$('remove').addEventListener('click',clear);
 $('approve').addEventListener('click',()=>{
  const skillId=$('skill').value,index=skills.indexOf(skillId);output.value='';journal=J.empty();
  if(!confirm.checked||index<0){status.textContent='Confirmez votre choix fictif.';return}
  const decision={confirmed:true,batchId:crypto.randomUUID(),origin:proposal.origin,sourceKind:proposal.sourceKind,observedOn:'2026-01-02',approvedOn:'2026-01-02',observations:[{index,value:proposal.observations[index]}],practice:[{index,value:proposal.practice[index]}]};
  const review=J.review(journal,proposal,decision),result=review.ok?D.fromApprovedJournal(review.journal,skillId,true):{ok:false};
  if(!result.ok){status.textContent='Aucune mission proposée.';return}
  journal=review.journal;output.value=result.text;status.textContent='Une mission fictive est prête. Copier volontairement son code dans le laboratoire Aventurier. Ne transmettre aucun écrit scolaire.';
 });
 // A random public-test marker lives only in this Parent origin. It carries
 // no pedagogical record; it is a canary to test actual browser isolation.
 async function seed(){
  const key='noki-origin-fixture-sentinel',marker=localStorage.getItem(key)||('FICTIF-'+crypto.randomUUID());localStorage.setItem(key,marker);$('sentinel').textContent=marker;
  await new Promise((resolve,reject)=>{
   const request=indexedDB.open('noki-origin-fixture-sentinel',1);request.onerror=reject;request.onupgradeneeded=()=>request.result.createObjectStore('marker');
   request.onsuccess=()=>{const db=request.result,tx=db.transaction('marker','readwrite');tx.objectStore('marker').put(marker,'canary');tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(Error('test storage'))}};
  });
  $('ready').textContent='Marqueur de test prêt';
 }
 seed().catch(()=>$('ready').textContent='Stockage test indisponible');
})( );
