/* Fictitious local vault proof. No persisted passphrase or decrypted session. */
(function(){'use strict';
 const $=id=>document.getElementById(id),J=AcademyParentJournal,R=NokiFixtureRetention,S=NokiFixtureStore,D=NokiOriginDescriptor;
 const id='fixture-00000000000000000000000000000030';
 const enc=s=>new TextEncoder().encode(s),hex=v=>Array.from(new Uint8Array(v),b=>b.toString(16).padStart(2,'0')).join(''),unhex=s=>Uint8Array.from(s.match(/../g),b=>parseInt(b,16));
 const aad=enc('noki-origin-vault/v1|'+location.origin+'|'+id+'|PBKDF2-SHA256/600000|AES-GCM-256');
 const today=()=>new Date().toISOString().slice(0,10);
 let epoch=0,timer=null;
 // Only a content-free advisory notification; direct same-origin writers or
 // browsers without BroadcastChannel remain outside this protection.
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('noki-fixture-vault-change'):null;
 const changed=()=>channel?.postMessage('changed');
 function clear(message='Coffre verrouillé.'){
  epoch++;clearTimeout(timer);$('descriptor').value='';$('pass').value='';$('confirm').checked=false;$('status').textContent=message;
 }
 function current(token){return token===epoch&&!document.hidden}
 async function key(salt,pass){
  const bytes=enc(pass);let material;
  try{material=await crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveKey'])}finally{bytes.fill(0)}
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }
 async function seal(k,salt,document){
  const iv=crypto.getRandomValues(new Uint8Array(12)),bytes=enc(JSON.stringify(document));
  try{const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad,tagLength:128},k,bytes);return {schema:'noki.fixture-envelope',version:1,salt:hex(salt),iv:hex(iv),ciphertext:hex(cipher)}}finally{bytes.fill(0)}
 }
 async function decrypt(k,envelope){
  const bytes=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:unhex(envelope.iv),additionalData:aad,tagLength:128},k,unhex(envelope.ciphertext)));
  try{return R.check(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))}finally{bytes.fill(0)}
 }
 function fixture(skill,day,days){
  const p={schema:'noki.parent-proposal',version:1,taxonomyVersion:1,origin:'parent-manual',sourceKind:'dictation',observations:[{skillId:skill,finding:'possible_error',count:1,assistance:'unknown',certainty:'clear'}],practice:[{skillId:skill,templateId:'homophone-in-context',quantity:1}]};
  const rev=J.review(J.empty(),p,{confirmed:true,batchId:crypto.randomUUID(),origin:p.origin,sourceKind:p.sourceKind,observedOn:day,approvedOn:day,observations:[{index:0,value:p.observations[0]}],practice:[{index:0,value:p.practice[0]}]});
  return rev.ok?R.start(rev.journal,day,days,true):{ok:false};
 }
 async function run(action){
  const pass=$('pass').value,confirmed=$('confirm').checked,skill=$('skill').value,days=Number($('days').value);
  clear('Vérification fictive…');const token=epoch;
  const say=message=>{if(current(token))$('status').textContent=message};
  if(!confirmed||pass.length<16||pass.length>128){say('Confirmation et phrase fictive requises.');return}
  try{
   const read=await S.read(id);if(!current(token))return;if(!read.ok)throw Error();
   const h=read.head;
   if(action==='create'){
    if(h?.envelope){say('Le coffre existe déjà.');return}
    const now=today(),f=fixture(skill,now,days);if(!f.ok)throw Error();
    const salt=crypto.getRandomValues(new Uint8Array(16)),k=await key(salt,pass);
    if(!current(token))return;const e=await seal(k,salt,f.document);if(!current(token))return;
    const commit=await S.replace(id,h,e);if(commit.ok)changed();say(commit.ok?'Coffre créé et verrouillé.':'Écriture refusée.');return;
   }
   if(!h?.envelope){say('Aucun coffre.');return}
   const salt=unhex(h.envelope.salt),k=await key(salt,pass);if(!current(token))return;
   const opened=await decrypt(k,h.envelope);if(!current(token))return;if(!opened.ok)throw Error();
   if(action==='purge'){
    const removed=await S.purge(id,h,true);if(removed.ok)changed();say(removed.ok?'Coffre supprimé.':'Suppression refusée.');return;
   }
   const retained=R.prune(opened.document,today());if(!retained.ok){say('Horloge ou conservation incohérente. Aucune proposition.');return}
   const e=await seal(k,salt,retained.document);if(!current(token))return;
   // Every disclosure follows successful CAS, even when retention did not change.
   const commit=await S.replace(id,h,e);if(commit.ok)changed();if(!current(token))return;if(!commit.ok){say('Écriture refusée. Aucune proposition.');return}
   const latest=await S.read(id);if(!current(token))return;
   if(!latest.ok||JSON.stringify(latest.head)!==JSON.stringify(commit.head)){say('Coffre modifié. Aucune proposition.');return}
   const result=D.fromApprovedJournal(retained.document.journal,skill,true);
   if(!result.ok){say('Aucune proposition (absente ou expirée).');return}
   $('descriptor').value=result.text;say('Proposition fictive disponible 30 secondes.');timer=setTimeout(()=>clear(),30000);
  }catch{say('Ouverture ou stockage refusé. Aucune proposition.')}
 }
 channel?.addEventListener('message',()=>clear());
 for(const action of ['create','open','purge'])$(action).addEventListener('click',()=>run(action));
 $('lock').addEventListener('click',()=>clear());$('skill').addEventListener('change',()=>clear());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 window.addEventListener('pagehide',()=>clear());window.addEventListener('pageshow',e=>{if(e.persisted)clear()});
})();
