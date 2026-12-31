/* Tranche verticale NAL, démonstration locale fictive. Stockage facultatif de preuves fictives uniquement. */
(function(root){'use strict';
const skill='orthographe.homophones.a-a', secondSkill='orthographe.homophones.et-est';
const pilotSkills=[skill,secondSkill];
// Variantes originales réservées au pilote ; absentes de l'atelier ordinaire.
const pilotCards=Object.freeze([
 Object.freeze({id:'rem|homophones|nal-pilot-0',topic:'homophones',prompt:'La cartographe (a / à) dessiné un passage secret.',a:'a',rule:'« A dessiné » est au passé composé. On peut dire « avait dessiné ».',familyId:'pilot:a-auxiliary'}),
 Object.freeze({id:'rem|homophones|nal-pilot-1',topic:'homophones',prompt:'Le renard hésite (a / à) traverser la passerelle.',a:'à',rule:'« À » introduit ici le verbe à l’infinitif. « Hésite avait traverser » ne fonctionne pas.',familyId:'pilot:a-preposition-infinitive'}),
 Object.freeze({id:'rem|homophones|nal-pilot-2',topic:'homophones',prompt:'Le hibou (a / à) retrouvé le parchemin.',a:'a',rule:'On peut dire « avait retrouvé ».',familyId:'pilot:a-auxiliary'}),
 Object.freeze({id:'rem|homophones|nal-pilot-et-0',topic:'homophones',prompt:'La lanterne (et / est) allumée près du pont.',a:'est',rule:'« Est » est le verbe être ; on peut dire « était allumée ».',familyId:'pilot:est-verbe'}),
 Object.freeze({id:'rem|homophones|nal-pilot-et-1',topic:'homophones',prompt:'La gardienne emporte une boussole (et / est) une corde.',a:'et',rule:'« Et » relie ici deux objets ; on peut dire « une boussole et aussi une corde ».',familyId:'pilot:et-coordination'})
]);
const fixture={schema:'noki.parent-proposal',version:1,taxonomyVersion:1,origin:'chatgpt-manual',sourceKind:'writing',observations:[{skillId:skill,finding:'possible_error',count:1,assistance:'unknown',certainty:'clear'}],practice:[{skillId:skill,templateId:'homophone-in-context',quantity:2}]};
// Demande locale fixe : uniquement une analyse d'un texte inventé ; aucune copie du joueur.
const mixedFixture={...fixture,observations:[fixture.observations[0],{...fixture.observations[0],skillId:secondSkill}],practice:[fixture.practice[0],{...fixture.practice[0],skillId:secondSkill}]};
const manualPrompt=[
 'Exercice de démonstration de Noki Adaptive Learning, strictement fictif. Analyse seulement cet écrit inventé : « Le mage va a la forge. La tour et gardée. »',
 'Identifie les confusions éventuelles a / à et et / est. Pour chacune, propose une observation prudente et au maximum deux nouvelles activités. Ne déduis ni maîtrise ni diagnostic de cet exemple.',
 'Renvoie uniquement un objet JSON valide (sans bloc Markdown ni commentaire), avec exclusivement les clés et valeurs du schéma v1 montré ci-dessous. Les constats possibles sont possible_error, possible_correct, topic_to_practice, uncertain ; certainty vaut clear ou ambiguous ; assistance reste unknown si non connue. Une observation ne vaut pas une preuve de réussite.',
 'N’inclus aucun texte source, réponse, nom, identité, note, date ou autre donnée personnelle. Un parent vérifiera et pourra corriger le résultat avant toute application. Les quantités sont des propositions seulement. Les exercices réels de jeu sont sélectionnés dans un corpus contrôlé, ne génère pas de phrase d’exercice dans le JSON.',
 'Exemple de structure autorisée :',JSON.stringify(mixedFixture,null,2)
].join('\n\n');
const storageKey=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)?'academy-nal-fiction-v1:'+id:null;
// Coffre expérimental : archive de synthèse fixe et fictive, distincte du journal jouable.
// Pas d'import, de texte libre, de clé stockée, de service distant ni de repli en clair.
const vaultKey=id=>storageKey(id)?'academy-nal-vault-fiction-v1:'+id:null;
const vaultSample=Object.freeze({schema:'noki.vault-fiction',version:1,source:'Exemple fictif uniquement',writing:'Le mage va a la forge.',finding:'Préposition à : confusion à / a.',practice:'Deux missions homophones facultatives ; aucun acquis attesté.'});
const vaultIterations=600000;
const enc=value=>new TextEncoder().encode(value);
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
function unhex(value,length){if(typeof value!=='string'||value.length!==2*length||!/^[a-f0-9]+$/.test(value))throw Error('Coffre invalide');return Uint8Array.from(value.match(/../g),b=>parseInt(b,16))}
const journalAAD=id=>enc('noki.journal-fiction/v2|'+storageKey(id)+'|PBKDF2-SHA256/600000|AES-GCM-256');
function journalEnvelope(raw){if(typeof raw!=='string'||raw.length>10000)throw Error('Journal invalide');const v=JSON.parse(raw);if(!v||Object.getPrototypeOf(v)!==Object.prototype||Object.keys(v).sort().join(',')!=='ciphertext,iv,salt,schema,version'||v.schema!=='noki.journal-envelope'||v.version!==2||typeof v.ciphertext!=='string'||v.ciphertext.length%2||v.ciphertext.length<32||v.ciphertext.length>8224)throw Error('Journal invalide');return {salt:unhex(v.salt,16),iv:unhex(v.iv,12),ciphertext:unhex(v.ciphertext,v.ciphertext.length/2)}}
async function journalSeal(id,key,salt,value){const iv=root.crypto.getRandomValues(new Uint8Array(12)),bytes=enc(value);try{const ciphertext=await root.crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:journalAAD(id),tagLength:128},key,bytes);return JSON.stringify({schema:'noki.journal-envelope',version:2,salt:hex(salt),iv:hex(iv),ciphertext:hex(ciphertext)})}finally{bytes.fill(0)}}
async function journalOpen(id,key,v){const value=new Uint8Array(await root.crypto.subtle.decrypt({name:'AES-GCM',iv:v.iv,additionalData:journalAAD(id),tagLength:128},key,v.ciphertext));try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(value))}finally{value.fill(0)}}
const vaultAvailable=()=>Boolean(root.isSecureContext&&root.crypto?.subtle&&root.crypto?.getRandomValues);
function vaultAAD(id){return enc('noki.vault-fiction/v1|'+vaultKey(id)+'|PBKDF2-SHA256/600000|AES-GCM-256')}
async function vaultDerive(pass,salt){
 const bytes=enc(pass);let material;
 try{material=await root.crypto.subtle.importKey('raw',bytes,'PBKDF2',false,['deriveKey']);return await root.crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:vaultIterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}finally{bytes.fill(0)}
}
async function vaultSeal(id,pass){
 const salt=root.crypto.getRandomValues(new Uint8Array(16)),iv=root.crypto.getRandomValues(new Uint8Array(12)),key=await vaultDerive(pass,salt);
 const value=enc(JSON.stringify(vaultSample));try{const ciphertext=await root.crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:vaultAAD(id),tagLength:128},key,value);return JSON.stringify({schema:'noki.vault-envelope',version:1,salt:hex(salt),iv:hex(iv),ciphertext:hex(ciphertext)})}finally{value.fill(0)}
}
async function vaultOpen(id,pass,raw){
 if(typeof raw!=='string'||raw.length>4096)throw Error('Coffre invalide');
 const v=JSON.parse(raw);
 if(!v||Object.getPrototypeOf(v)!==Object.prototype||Object.keys(v).sort().join(',')!=='ciphertext,iv,salt,schema,version'||v.schema!=='noki.vault-envelope'||v.version!==1)throw Error('Coffre invalide');
 const salt=unhex(v.salt,16),iv=unhex(v.iv,12),ciphertext=unhex(v.ciphertext,enc(JSON.stringify(vaultSample)).length+16);
 const key=await vaultDerive(pass,salt);
 const value=new Uint8Array(await root.crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:vaultAAD(id),tagLength:128},key,ciphertext));
 try{if(new TextDecoder('utf-8',{fatal:true}).decode(value)!==JSON.stringify(vaultSample))throw Error('Coffre invalide');return vaultSample}finally{value.fill(0)}
}
function vaultPurge(storage,id){const key=vaultKey(id);if(key){storage.removeItem(key);if(storage.getItem(key)!==null)throw Error('Effacement du coffre fictif non confirmé.')}}
function purgeJournal(storage,id){const key=storageKey(id);if(key){storage.removeItem(key);if(storage.getItem(key)!==null)throw Error('Effacement NAL non confirmé.')}}
function purge(storage,id){vaultPurge(storage,id);purgeJournal(storage,id)}
function mount({host,onOpen,onClose,onMissionAvailable,storage,profileId,checkCurrent=()=>{}}){
 const J=root.AcademyParentJournal, M=root.AcademyAdaptiveMastery, S=root.AcademyAdaptiveSkills;
 // Adapter localement les deux familles annotées, sans modifier le corpus historique.
 const pilotRemediation={cards:pilotCards};
 const base=S.buildCatalog(root.AcademySchool,pilotRemediation);
 const cards=new Map(pilotCards.map(c=>[c.id,c]));
 const entries=Object.freeze(base.entries.filter(e=>pilotSkills.includes(e.skillId)&&e.type==='remediation').map(e=>Object.freeze({...e,familyId:cards.get(S.decodeLegacyId(e.cardId)).familyId})));
 const byId=new Map(entries.map(e=>[e.cardId,e]));
 const catalog={entries,get:id=>byId.get(id),eligible:base.eligible};
 const assessor=root.AcademyAdaptiveAssessment.build(root.AcademySchool,pilotRemediation);
 let lockVault=()=>{},hideVault=()=>{};
 root.addEventListener('pagehide',()=>{hideVault();lockJournal()});
 root.addEventListener('storage',()=>{hideVault();if(secure)lockJournal()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){hideVault();lockJournal()}});
 let journal=J.empty(),events=[],draft=null,mission=null,seen=new Set(),serial=0,mode=null,inertBefore=[];
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 const day=today(); // Jour civil local; un test peut simuler l’horloge, jamais une preuve humaine.
 const uuid=()=>{if(root.crypto?.randomUUID)return root.crypto.randomUUID();const b=root.crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)};
 const key=storageKey(profileId);let persistent=false,raw=null,storageWarning='',startedOn=null,secure=false,journalKey=null,journalSalt=null,epochJournal=0,writing=false;
 function lockJournal(){if(!secure){++epochJournal;return}++epochJournal;journalKey=null;journalSalt=null;events=[];seen.clear();serial=0;journal=J.empty();startedOn=null;changed();if(mode==='mission'){mission=null;body.replaceChildren(el('h2','Noki · Mission des mots','nalDemoTitle'),button('Retour au jeu avec Noki','nalDemoClose',close),notice('Journal chiffré verrouillé. Demande à l’adulte de le rouvrir dans l’Espace Parent.','nalMissionResult'))}else if(mode==='parent'){close();openParent('advanced')}}
 const fixedJournal=()=>J.review(J.empty(),fixture,{confirmed:true,batchId:'00000000-0000-4000-8000-000000000001',origin:fixture.origin,sourceKind:fixture.sourceKind,observedOn:startedOn,approvedOn:startedOn,observations:fixture.observations.map((value,index)=>({value,index})),practice:fixture.practice.map((value,index)=>({value,index}))}).journal;
 function validateStored(v){
  if(!v||Object.getPrototypeOf(v)!==Object.prototype||Object.keys(v).sort().join(',')!=='events,schema,startedOn,version'||v.schema!=='noki.fiction'||v.version!==1||typeof v.startedOn!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.startedOn)||!Number.isFinite(Date.parse(v.startedOn+'T00:00:00Z'))||new Date(v.startedOn+'T00:00:00Z').toISOString().slice(0,10)!==v.startedOn||v.startedOn<'2000-01-01'||v.startedOn>day||!Array.isArray(v.events)||v.events.length>3)throw Error('Journal fictif invalide');
  M.summarise(v.events,skill);
  const used=new Set();for(const [i,e] of v.events.entries()){const entry=catalog.get(e.cardId);if(!entry||e.eventId!=='demo-'+(i+1)||e.skillId!==skill||e.familyId!==entry.familyId||e.day<v.startedOn||e.day>day||e.firstAttempt!==true||used.has(e.cardId)||!['none','helped'].includes(e.assistance))throw Error('Preuve fictive invalide');used.add(e.cardId);}
  return v;
 }
 function load(){if(!key||!storage)return;try{raw=storage.getItem(key);if(raw===null)return;if(raw.length>10000)throw Error('Journal trop grand');const parsed=JSON.parse(raw);if(parsed?.schema==='noki.journal-envelope'){secure=true;persistent=true;journalEnvelope(raw);return}loadValue(validateStored(parsed));}catch{storageWarning='Journal fictif illisible ou inaccessible : aucune réécriture. Efface-le explicitement ou recharge.';}}
 function loadValue(v){startedOn=v.startedOn;events=v.events;serial=events.length;seen=new Set(events.map(e=>e.cardId));journal=fixedJournal();persistent=true}
 async function write(next){if(writing)return false;writing=true;const token=epochJournal,expected=raw;try{checkCurrent();if(storage.getItem(key)!==expected)throw Error('Conflit');let value=JSON.stringify(validateStored({schema:'noki.fiction',version:1,startedOn,events:next}));if(secure){if(!journalKey)throw Error('Verrouillé');value=await journalSeal(profileId,journalKey,journalSalt,value);if(token!==epochJournal)return false}checkCurrent();if(storage.getItem(key)!==expected)throw Error('Conflit');storage.setItem(key,value);if(storage.getItem(key)!==value)throw Error('Conflit');raw=value;events=next;return true;}catch{storageWarning='Écriture fictive refusée (conflit ou stockage indisponible). Recharge avant de continuer.';return false;}finally{writing=false}}
 function erase(){try{checkCurrent();if(storage.getItem(key)!==raw)throw Error('Conflit');purgeJournal(storage,profileId);++epochJournal;journalKey=null;journalSalt=null;secure=false;raw=null;persistent=false;storageWarning='';startedOn=null;journal=J.empty();events=[];seen.clear();serial=0;return true;}catch{storageWarning='Effacement non confirmé ; recharge avant de réessayer.';return false;}}
 load();
 const el=(tag,text,id)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(id)a.id=id;return a};
 const button=(text,id,fn)=>{const b=el('button',text,id);b.type='button';b.onclick=fn;return b};
 const panel=el('div',null,'nalDemoPanel');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','nalDemoTitle');panel.style.cssText='position:fixed;inset:0;z-index:120;background:#101b2af5;padding:12px;box-sizing:border-box;overflow:auto;touch-action:pan-y';
 const body=el('section',null,'nalDemoBody');body.style.cssText='box-sizing:border-box;max-width:560px;margin:auto;background:#25364b;padding:16px;border-radius:12px;overflow:auto;touch-action:pan-y;display:grid;gap:12px';panel.append(body);host.append(panel);
 function approvedQuantity(id=skill){return Math.min(2,Math.max(0,...journal.batches.flatMap(b=>b.practice.filter(r=>r.value.skillId===id).map(r=>r.value.quantity))))}
 function volatileRemaining(id){return Math.max(0,approvedQuantity(id)-events.filter(e=>e.skillId===id).length)}
 function choices(){const due=M.summarise(events,skill).nextDue;return catalog.entries.filter(e=>{
  if(seen.has(e.cardId))return false;
  const delayed=S.decodeLegacyId(e.cardId)==='rem|homophones|nal-pilot-2';
  // Le scénario stocké reste exclusivement a / à et n'accepte jamais le second lot.
  if(persistent)return e.skillId===skill&&(!delayed||due&&due<=day&&events.some(v=>v.day<day&&v.outcome!=='unassessed'));
  return !delayed&&volatileRemaining(e.skillId)>0;
 })}
 function remaining(){if(storageWarning||secure&&!journalKey||persistent&&events.length>=3)return 0;return persistent?choices().length:pilotSkills.reduce((sum,id)=>sum+volatileRemaining(id),0)}
 function changed(){onMissionAvailable(remaining()>0)}
 function close(){lockVault();if(mode==='mission'&&!persistent&&mission&&!mission.answered)record('unassessed');if(mode==='parent')++epochJournal;draft=null;mission=null;mode=null;body.classList.remove('nal-parent-body');body.replaceChildren();panel.hidden=true;for(const child of inertBefore)child.inert=false;inertBefore=[];changed();onClose()}
 function start(next,title){if(mode)return false;mode=next;onOpen(next);inertBefore=[...host.children].filter(child=>child!==panel&&!child.inert);for(const child of inertBefore)child.inert=true;panel.hidden=false;body.replaceChildren(el('h2',title,'nalDemoTitle'),button('Retour','nalDemoClose',close));body.querySelector('h2').setAttribute('tabindex','-1');body.querySelector('h2').focus();return true}
 function notice(text,id='nalDemoStatus'){const p=el('p',text,id);p.setAttribute('role','status');return p}
 const labelSkill=id=>({[skill]:'a / à','orthographe.homophones.son-sont':'son / sont','orthographe.homophones.et-est':'et / est','orthographe.homophones.on-ont':'on / ont','orthographe.homophones.ce-se':'ce / se','grammaire.accord.nominal':'Accord nominal','grammaire.accord.sujet-verbe':'Accord sujet-verbe','conjugaison.infinitif-participe':'Infinitif / participe'})[id];
 const findingLabels={possible_error:'Erreur possible',possible_correct:'Forme possiblement correcte',topic_to_practice:'Notion à retravailler',uncertain:'À revoir ensemble'};
 const select=(pairs,value)=>{const s=el('select');for(const [v,t] of Object.entries(pairs)){const o=el('option',t);o.value=v;s.append(o)}s.value=value;return s};
 const field=(name,input)=>{const l=el('label',name+' ');l.style.cssText='display:grid;gap:4px';l.append(input);return l};
 const sourceLabels={dictation:'Dictée',writing:'Rédaction',exercise:'Exercice','corrected-homework':'Devoir corrigé','parent-observation':'Observation du parent'};
 // Le rapport ne lit jamais les archives, le texte importé, le profil ou le DOM.
 function canExportSession(){
  if(persistent||secure||storageWarning||!storage)return false;
  try{checkCurrent();return (!key||storage.getItem(key)===null)&&(!vaultKey(profileId)||storage.getItem(vaultKey(profileId))===null)}catch{return false}
 }
 function sessionExportBox(){
  const section=el('section');section.append(el('h4','Conserver le bilan fictif'));
  if(!canExportSession()){
   section.append(el('p','Export indisponible pour les journaux mémorisés ou chiffrés, les coffres et les stockages inaccessibles. Le rapport est réservé à la démonstration de cette séance.'));
   return section;
  }
  section.append(el('p','Télécharge un résumé fictif lisible (fichier texte). Il ne contient ni nom, ni copie scolaire, ni réponse, ni archive. Le jeu ne transmet pas ce fichier. Il reste en dehors du jeu dans tes téléchargements, qui peuvent être synchronisés par ton appareil. Tu peux le supprimer toi-même depuis tes téléchargements. Ce résumé ne peut pas être réimporté dans une sauvegarde.'));
  const status=notice('','nalExportStatus');
  const hasEvidence=()=>events.some(e=>e.outcome==='correct'||e.outcome==='incorrect');
  const download=button('Télécharger le bilan fictif (TXT non chiffré)','nalExportSession',()=>{
   // Revalider à chaque clic, y compris si une autre page a changé le stockage.
   if(mode!=='parent'||panel.hidden||!section.isConnected||!canExportSession()||!hasEvidence()){status.textContent='Export indisponible : aucune donnée téléchargée.';return}
   let url=null;
   try{
    const lines=['DUO ADVENTURE ACADEMY — Bilan de démonstration fictive','Cette séance uniquement. Aucun résultat scolaire réel.',''];
    for(const id of pilotSkills){
     const v=M.summarise(events,id);
     const quota=approvedQuantity(id);
     lines.push(labelSkill(id),'Objectif actuel : '+quota+' message(s) facultatif(s).','Réussites autonomes : '+v.independent,'Réussites avec indice : '+v.aided,'Réponses à retravailler : '+v.errors,'Exercices non évalués : '+v.unassessed,'');
    }
    lines.push('Pas de maîtrise démontrée ni de révision espacée mesurée.','Ce résumé ne permet pas de confirmer une difficulté récurrente ou un progrès scolaire durable.','Fichier indépendant du jeu, non réimportable. Supprime-le manuellement dans tes téléchargements si nécessaire.');
    const blob=new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'});
    url=root.URL.createObjectURL(blob);
    const link=el('a');link.href=url;link.download='bilan-noki-demonstration-fictive.txt';link.hidden=true;
    section.append(link);try{link.click()}finally{link.remove()}
    status.textContent='Le téléchargement du bilan fictif a été demandé. Vérifie les téléchargements de ton navigateur.';
   }catch{status.textContent='Téléchargement impossible sur ce navigateur.'}
   finally{if(url)root.setTimeout(()=>root.URL.revokeObjectURL(url),1000)}
  });
  download.disabled=!hasEvidence();
  if(download.disabled)status.textContent='Joue au moins un exercice évalué avant de télécharger un bilan.';
  section.append(download,status);
  return section;
 }
 function approvedView(box,view="all"){box.replaceChildren(el('h3',persistent?'Scénario fictif mémorisé':'Synthèses validées — cette séance'));
  if(!journal.batches.length)box.append(el('p','Aucune synthèse approuvée.'));
  for(const [i,b] of journal.batches.entries()){const section=el('section');section.append(el('h4','Lot '+(i+1)+' · '+sourceLabels[b.sourceKind]+' · '+(b.origin==='chatgpt-manual'?'ChatGPT, import manuel':'Saisie parentale')));
   for(const kind of ['observations','practice']) for(const r of b[kind]){const p=el('p',labelSkill(r.value.skillId)+' : '+(kind==='observations'?findingLabels[r.value.finding]+' × '+r.value.count:'Exercices proposés × '+r.value.quantity)+(r.provenance==='parent-corrected'?' (corrigé par le parent)':''));if(!persistent&&view!=="progress")p.append(button('Supprimer cette ligne',null,()=>{if(!root.confirm('Supprimer uniquement cette ligne ?'))return;const x=J.remove(journal,{confirmed:true,scope:'row',batchId:b.batchId,kind,index:r.index});if(x.ok){journal=x.journal;changed();approvedView(box,view)}}));section.append(p)}
   if(!persistent&&view!=="progress")section.append(button('Supprimer ce lot',null,()=>{if(root.confirm('Supprimer ce lot ?')){const x=J.remove(journal,{confirmed:true,scope:'batch',batchId:b.batchId});if(x.ok){journal=x.journal;changed();approvedView(box,view)}}}));box.append(section)}
  if(persistent)box.append(el('p',remaining()>0?'Mission fictive disponible : '+remaining()+' message(s), facultative.':'Mission fictive : aucun message restant à cette échéance.'));
  else {const active=pilotSkills.filter(id=>approvedQuantity(id)>0);if(!active.length)box.append(el('p','Aucune mission disponible : ce pilote propose les paires a / à, et / est.'));
   for(const id of active)box.append(el('p',volatileRemaining(id)>0?'Mission '+labelSkill(id)+' proposée à Noki (facultative) : '+volatileRemaining(id)+' message(s) disponible(s) dans cette séance, sur '+approvedQuantity(id)+' maximum approuvé par le parent.':'Mission '+labelSkill(id)+' : aucun message restant dans cette séance.'))}
  if(view!=="goals"){
  const s=M.summarise(events,skill);
  const evidence=el('section',null,'nalEvidence');evidence.setAttribute('role','status');
  const relevant=persistent?[skill]:pilotSkills.filter(id=>events.some(e=>e.skillId===id)||approvedQuantity(id)>0);
  for(const id of relevant.length?relevant:[skill]){const v=M.summarise(events,id);
   evidence.append(el('p',labelSkill(id)+' · Exercices joués : '+v.independent+' réussite(s) autonome(s), '+v.aided+' aidée(s), '+v.errors+' erreur(s), '+v.unassessed+' non évalué(s). Familles distinctes réussies sans aide : '+v.autonomousFamilies+'/2. '+(v.nextDue?(persistent?'Échéance calculée : ':'Rappel théorique : ')+v.nextDue+'. ':'')))}
  evidence.append(el('p',persistent?'Rappels à échéance observés en démonstration : '+s.delayed+'. Pas de maîtrise démontrée ni preuve humaine.':'Pas de maîtrise démontrée ni révision espacée mesurée. Variantes réservées au pilote, pas de preuve de transfert durable.'));box.append(evidence);
  // Présenter seulement les événements réellement enregistrés, jamais les observations importées.
  const detail=el('section',null,'nalEvidenceDetail');detail.append(el('h4','Détail des exercices fictifs'));
  detail.append(el('p','Les constats approuvés sont distincts des réponses observées en jeu. Le bilan ne mesure ni note scolaire ni maîtrise durable.'));
  if(!events.length)detail.append(el('p','Aucun exercice enregistré.'));
  else {const list=el('ul');for(const e of events){const card=cards.get(S.decodeLegacyId(e.cardId));
   const result=e.outcome==='unassessed'?'Non évalué (interrompu ou sans réponse)':e.outcome==='incorrect'?'Réponse à retravailler'+(e.assistance==='helped'?' (indice demandé)':''):e.assistance==='none'?'Réussite autonome au premier essai':'Réussite avec indice';
   const kind={'pilot:a-auxiliary':'Avoir (auxiliaire)','pilot:a-preposition-infinitive':'Préposition à','pilot:est-verbe':'Être (verbe)','pilot:et-coordination':'Conjonction et'}[e.familyId];
   list.append(el('li',e.day+' · '+kind+' · '+card.prompt+' : '+result));}detail.append(list)}
  if(persistent){
   const practice=remaining()>0;
   const pending=events.length<3;
   detail.append(notice(storageWarning?'Journal indisponible : recharge avant de poursuivre.':practice?'Un message fictif est disponible.':pending&&s.nextDue&&s.nextDue>day?'Prochain essai fictif à partir du '+s.nextDue+' (rouvrir le jeu à cette date).':pending?'Pas de rappel planifié : aucun résultat évaluable pour fixer une échéance.':'Les trois exemples réservés sont épuisés. Aucun autre exercice n’est prévu par ce pilote.','nalNextPlan'));
  }else detail.append(el('p','Séance volatile : aucun rappel n’est conservé après rechargement.'));
  if(view==='progress')box.prepend(evidence,detail);else box.append(detail);
  }
  box.append(button('Effacer la démonstration et ses exercices','nalErase',()=>{if(root.confirm('Effacer toutes les synthèses et preuves de cette séance ?')){if(persistent||storageWarning){if(erase()){changed();close();openParent('advanced')}else approvedView(box,view)}else{journal=J.empty();events=[];seen.clear();serial=0;changed();approvedView(box,view)}}}));
  if(view==='progress')box.append(sessionExportBox());
 }
 function mountVault(target=body){
  const section=el('section',null,'nalVault');section.style.cssText='border-top:1px solid #8797aa;padding:8px;display:grid;gap:8px';
  section.append(el('h3','Coffre Parent · essai de chiffrement'),el('p','Archive fixe fictive séparée du journal de missions. Le chiffrement de ce dernier se règle dans « Journal des missions · chiffré ». Cette archive ne protège ni l’ensemble de l’espace Parent, ni les imports. N’ajoute aucune donnée réelle. Aucun envoi ni export. Un script de même origine ou un appareil compromis peut lire les données affichées ou intercepter la phrase secrète.'));
  target.append(section);const k=vaultKey(profileId);if(!k||!storage){section.append(notice('Crée un profil d’essai fictif distinct pour ce coffre.','nalVaultStatus'));return}
  let epoch=0,rawVault,view=el('div'),status=notice('','nalVaultStatus');section.append(status,view);
  const live=token=>token===epoch&&mode==='parent'&&section.isConnected&&!panel.hidden;
  function refresh(message=''){
   ++epoch;view.replaceChildren();let unavailable=false;
   try{checkCurrent();rawVault=storage.getItem(k)}catch{unavailable=true}
   status.textContent=message||(unavailable?'Stockage indisponible : coffre inaccessible.':rawVault===null?'Aucune archive fictive.':'Coffre verrouillé.');
   if(unavailable)return;
   if(rawVault!==null)view.append(button('Effacer le coffre fictif','nalVaultErase',()=>{if(!root.confirm('Effacer définitivement cette archive fictive ?'))return;try{checkCurrent();if(storage.getItem(k)!==rawVault)throw Error('Conflit');vaultPurge(storage,profileId);refresh('Coffre fictif effacé.')}catch{refresh('Effacement non confirmé ; vérifie le stockage.') }}));
   if(!vaultAvailable()){status.textContent='Chiffrement WebCrypto indisponible : aucune archive en clair ne sera créée.';return}
   const create=rawVault===null;
   const secret=el('input',null,'nalVaultPassword');secret.type='password';secret.autocomplete='off';secret.maxLength=128;secret.style.cssText='width:100%;box-sizing:border-box;font:16px system-ui;user-select:text';
   view.append(field('Phrase secrète d’essai (16 à 128 caractères, distincte de tes vrais mots de passe)',secret));
   let confirmSecret=null,optIn=null;
   if(create){confirmSecret=el('input',null,'nalVaultRepeat');confirmSecret.type='password';confirmSecret.autocomplete='off';confirmSecret.maxLength=128;confirmSecret.style.cssText=secret.style.cssText;optIn=el('input',null,'nalVaultConfirm');optIn.type='checkbox';view.append(field('Répéter la phrase secrète d’essai',confirmSecret),field('Je confirme un profil fictif et une archive fictive ; aucune récupération si la phrase est oubliée.',optIn))}
   view.append(button(create?'Créer et verrouiller le coffre fictif':'Déverrouiller le coffre fictif','nalVaultAction',async()=>{
    let pass=secret.value;const repeated=!create||pass===confirmSecret.value;secret.value='';if(confirmSecret)confirmSecret.value='';
    if(pass.length<16||pass.length>128||!repeated||create&&!optIn.checked){status.textContent='Phrase secrète de 16 à 128 caractères, confirmation et accord explicite requis.';pass='';return}
    const expected=rawVault,token=++epoch;view.replaceChildren();status.textContent='Chiffrement en cours…';
    try{checkCurrent();if(storage.getItem(k)!==expected)throw Error('Conflit');
     if(create){const envelope=await vaultSeal(profileId,pass);if(!live(token))return;checkCurrent();if(storage.getItem(k)!==expected)throw Error('Conflit');storage.setItem(k,envelope);if(storage.getItem(k)!==envelope)throw Error('Conflit');refresh('Coffre fictif créé et verrouillé.')}
     else{const sample=await vaultOpen(profileId,pass,expected);if(!live(token))return;checkCurrent();if(storage.getItem(k)!==expected)throw Error('Conflit');status.textContent='Coffre fictif déverrouillé pour cet affichage uniquement.';view.append(el('p',sample.writing,'nalVaultWriting'),el('p',sample.finding),el('p',sample.practice),button('Verrouiller','nalVaultLock',()=>refresh('Coffre verrouillé.')));}
    }catch{if(live(token))refresh('Opération refusée : phrase incorrecte, coffre altéré, conflit ou stockage indisponible. Aucun repli en clair.')}finally{pass=''}
   }));
  }
  hideVault=()=>refresh('Coffre verrouillé.');
  lockVault=()=>{++epoch;view.replaceChildren();status.textContent='Coffre verrouillé.';lockVault=()=>{};hideVault=()=>{}};
  // Le secret affiché disparaît aussi en changeant d’onglet ; aucune clé conservée pour déverrouiller.
  refresh();
 }
 function mountSecureJournal(target=body){
  const box=el('section',null,'nalSecureJournal');box.style.cssText='display:grid;gap:8px;border:1px solid #8797aa;border-radius:8px;padding:8px';target.append(box);
  box.append(el('h3','Journal des missions · chiffré'),el('p','Scénario fictif uniquement. Le journal est chiffré au repos et ouvert en mémoire pendant les missions. Aucun accès parental authentifié ni protection d’un appareil compromis. Aucun écrit réel.'));
  if(secure&&journalKey){box.append(notice('Journal chiffré ouvert pour cette séance.','nalSecureStatus'),button('Verrouiller le journal','nalSecureLock',lockJournal));return}
  if(secure)box.append(button('Effacer le journal chiffré','nalSecureErase',()=>{if(root.confirm('Effacer définitivement ce journal fictif, même sans phrase secrète ?')&&erase()){close();openParent('advanced')}}));
  if(storageWarning){box.append(notice(storageWarning,'nalSecureStatus'));return}
  if(!vaultAvailable()){box.append(notice('Chiffrement WebCrypto indisponible.','nalSecureStatus'));return}
  const create=!secure,secret=el('input',null,'nalSecurePassword');secret.type='password';secret.autocomplete='off';secret.maxLength=128;box.append(field('Phrase secrète fictive (16 à 128 caractères)',secret));
  let repeat,consent;if(create){repeat=el('input',null,'nalSecureRepeat');repeat.type='password';repeat.autocomplete='off';repeat.maxLength=128;consent=el('input',null,'nalSecureConsent');consent.type='checkbox';box.append(field('Répéter la phrase secrète fictive',repeat),field('Je confirme : profil fictif uniquement, aucune récupération de la phrase. '+(persistent?'Je choisis de chiffrer le journal existant sans perdre ses preuves.':''),consent))}
  const status=notice(secure?'Journal verrouillé.':'Chiffrement facultatif du scénario fixe.','nalSecureStatus');
  const action=button(create?(persistent?'Chiffrer le journal existant':'Activer le scénario chiffré'):'Ouvrir pour cette séance','nalSecureAction',async()=>{
   let pass=secret.value;const valid=pass.length>=16&&pass.length<=128&&(!create||pass===repeat.value&&consent.checked);secret.value='';if(repeat)repeat.value='';if(!valid){status.textContent='Phrase et accord explicite requis.';pass='';return}
   const token=++epochJournal,expected=raw;action.disabled=true;status.textContent='Chiffrement en cours…';
   try{checkCurrent();if(storage.getItem(key)!==expected)throw Error('Conflit');const envelope=create?null:journalEnvelope(expected),salt=create?root.crypto.getRandomValues(new Uint8Array(16)):envelope.salt,k=await vaultDerive(pass,salt);const v=create?validateStored({schema:'noki.fiction',version:1,startedOn:startedOn||day,events}):validateStored(await journalOpen(profileId,k,envelope));const result=create?await journalSeal(profileId,k,salt,JSON.stringify(v)):expected;if(token!==epochJournal||mode!=='parent'||!box.isConnected)return;checkCurrent();if(storage.getItem(key)!==expected)throw Error('Conflit');if(create){storage.setItem(key,result);if(storage.getItem(key)!==result)throw Error('Conflit')}raw=result;secure=true;journalKey=k;journalSalt=salt;loadValue(v);changed();close();openParent('advanced');}
   catch{if(token===epochJournal&&box.isConnected){status.textContent='Opération refusée : phrase incorrecte, altération, conflit ou stockage indisponible. Aucun repli en clair.';action.disabled=false}}finally{pass=''}
  });box.append(action,status);
 }
 let toured=false;
 function openParent(initial='home'){if(!start('parent','Espace Parent'))return;
  // All screens share the same journal, review and mission engine; only the
  // presentation changes. Advanced remains reachable but never the default.
  body.classList.add('nal-parent-body');
  const nav=el('nav',null,'nalParentNav');nav.className='nal-parent-nav';
  const screen=el('section',null,'nalParentScreen');screen.className='nal-parent-screen';
  body.append(nav,screen);let current=null,source='writing',sourceDemo=null;
  const advanced=el('section',null,'nalParentAdvancedPanel');
  const status=notice('Aucune donnée appliquée.'),reviewBox=el('section',null,'nalReview'),approved=el('section',null,'nalApproved');
  approved.className='nal-parent-progress';
  const intro=el('p','Démonstration fictive : ne transmets ni ne colle de travail réel. Aucun envoi automatique, aucune donnée scolaire dans la sauvegarde. Cet espace n’est pas protégé par un code parental.');
  intro.className='nal-parent-note';
  const available=()=>!persistent&&!storageWarning&&(!secure||!!journalKey);
  let advancedBuilt=false,input=null,guide=null;
  const go=(name)=>{if(current==='advanced'&&name!=='advanced'){hideVault();lockVault();++epochJournal;if(input)input.value='';advanced.replaceChildren();advancedBuilt=false;input=null;}
   // A parent draft remains only during this open panel. Explicit consent
   // remains necessary after navigation; technical and simple modes share it.
   current=name;nav.replaceChildren();if(name!=='home')nav.append(button('← Accueil parent','nalParentHome',()=>go('home')));
   screen.replaceChildren();screen.dataset.parentScreen=name;panel.scrollTop=0;
   if(name==='home'){
    const home=el('div');home.className='nal-parent-home';
    home.append(el('h3','Bienvenue, compagnon de l’aventure'),el('p','Choisis une étape pour accompagner les découvertes de ton enfant.'),intro.cloneNode(true));
    const grid=el('div');grid.className='nal-parent-grid';
    for(const [id,title,desc,icon,dest] of [
     ['nalParentAdd','Ajouter un travail scolaire','Partir d’un exemple et préparer une analyse.','add','add'],
     ['nalParentUnderstand','Comprendre les difficultés de mon enfant','Lire des constats simples, sans jugement.','understand','understand'],
     ['nalParentPersonalize','Personnaliser son aventure','Choisir les missions proposées à Noki.','personalize','personalize'],
     ['nalParentProgress','Suivre ses progrès','Voir ce qui a été réellement essayé.','progress','progress']]){
      const b=button(null,id,()=>go(dest));b.className='nal-parent-card';b.dataset.icon=icon;const picture=el('span');picture.className='nal-parent-icon';picture.setAttribute('aria-hidden','true');b.append(picture,el('strong',title),el('small',desc));grid.append(b)}
    home.append(grid,button(toured?'Revoir le didacticiel parent':'Découvrir le rôle du parent','nalParentHelp',()=>walkthrough(0)),button('Fonctions avancées · import et confidentialité','nalParentAdvanced',()=>go('advanced')));screen.append(home);
    if(secure&&!journalKey)home.append(el('p','Journal fictif verrouillé : ouvre les fonctions avancées pour accéder à tes preuves.'));
    if(storageWarning)home.append(el('p',storageWarning));
    if(!toured)home.append(el('p','Première visite ? Suis le didacticiel avec un exemple inventé. Tu pourras le revoir à tout moment.'));
   }else if(name==='add'){
    screen.append(el('h3','Ajouter un travail scolaire'),intro.cloneNode(true),el('p','Disponible aujourd’hui : découverte avec un travail inventé. Les copies réelles, photos, reconnaissance manuscrite et évaluations personnelles sont encore en développement.'));
    const sourceSelect=select(sourceLabels,source);sourceSelect.id='nalExampleSource';sourceSelect.onchange=()=>{source=sourceSelect.value;sourceDemo=null};
    screen.append(field('Type de travail fictif',sourceSelect),el('blockquote','« Le mage va a la forge. La tour et gardée. »'),button('Analyser cet exemple fictif','nalAnalyzeExample',()=>{if(!available()){go('advanced');return}sourceDemo={...mixedFixture,origin:'parent-manual',sourceKind:source};go('understand')}));
    screen.append(el('p','L’analyse présentée est préparée à l’avance, sans appel à ChatGPT. Pour essayer l’import manuel fictif, ouvre les fonctions avancées.'));
   }else if(name==='understand'){
    screen.append(el('h3','Comprendre les difficultés'),el('p','Un constat est une hypothèse de travail, jamais une note ou un diagnostic.'));
    if(sourceDemo&&available()){
     screen.append(el('p','Exemple : '+sourceLabels[sourceDemo.sourceKind]),el('p','Le mage va à la forge : « à » introduit un lieu ; on ne peut pas dire « avait la forge ».'),
      el('p','La tour est gardée : « est » est une forme du verbe être ; « était gardée » fonctionne.'),
      el('p','Proposition : deux messages de Noki par notion, à valider ou modifier.'),button('Choisir les objectifs proposés','nalReviewExample',()=>{const parsed=J.prepare(JSON.stringify(sourceDemo));if(parsed.ok){draft=parsed.draft;status.textContent='Exemple inventé à vérifier. Aucun objectif appliqué.';renderDraft()}go('personalize')}));
    }else if(!secure||journalKey){
     const rows=journal.batches.flatMap(b=>b.observations);if(!rows.length)screen.append(el('p','Aucun constat validé pour le moment. Ajoute un exemple pour voir comment cela fonctionne.'));
     for(const r of rows)screen.append(el('p',labelSkill(r.value.skillId)+' : '+findingLabels[r.value.finding]+' · '+r.value.count+' observation(s).'));
    }else screen.append(el('p','Le journal fictif est verrouillé. Ouvre les fonctions avancées pour le consulter.'));
    screen.append(button('Ajouter un exemple',null,()=>go('add')));
   }else if(name==='personalize'){
    screen.append(el('h3','Personnaliser son aventure'),el('p','Les objectifs approuvés donnent des messages facultatifs à Noki. Ils ne changent ni les pièces, ni les pouvoirs déjà acquis, ni l’accès aux salles. Ateliers, énigmes et pouvoirs personnalisés : à venir.'));
    if(available()&&draft)screen.append(status,reviewBox);
    if(!secure||journalKey){screen.append(approved);approvedView(approved,'goals')}else screen.append(el('p','Journal verrouillé.'));
    screen.append(button('Ajouter un exemple',null,()=>go('add')),button('Retour à l’aventure','nalParentPlay',close));
   }else if(name==='progress'){
    screen.append(el('h3','Suivre ses progrès'),el('p','Les preuves de jeu sont séparées des constats du parent. Pas de score de maîtrise inventé, ni classement.'),el('p','Notions maîtrisées et difficultés récurrentes : les données de ce pilote ne permettent pas encore de les confirmer.'));
    if(!secure||journalKey){screen.append(approved);approvedView(approved,'progress')}else screen.append(el('p','Journal verrouillé : aucun détail n’est affiché.'),sessionExportBox());
    screen.append(el('p','Conseil : laisse l’aventurier essayer seul, puis demander un indice s’il le souhaite. Reviens ici pour distinguer les réussites autonomes et accompagnées. L’export des données scolaires réelles n’est pas encore disponible.'));
   }else if(name==='advanced'){
    if(!advancedBuilt){buildAdvanced();advancedBuilt=true}
    screen.append(advanced);
    if(!secure||journalKey){if(input)advanced.append(status,reviewBox);advanced.append(approved);approvedView(approved)}
   }
   const head=screen.querySelector('h3');if(head){head.tabIndex=-1;head.focus({preventScroll:true})}
  };
  function walkthrough(step){current='guide';nav.replaceChildren(button('← Accueil parent','nalParentHome',()=>go('home')));screen.replaceChildren();panel.scrollTop=0;
   const content=el('section');content.className='nal-parent-guide';const steps=[
    ['Ton rôle','Tu choisis des objectifs avec bienveillance. Noki propose de jouer, pas de noter.'],
    ['Ajouter un exemple','Un travail inventé permet de découvrir le parcours sans nom ni copie réelle.'],
    ['Comprendre','L’assistant explique des confusions possibles. Une analyse n’est pas une preuve de difficulté durable.'],
    ['Valider','Tu peux corriger, retirer ou approuver chaque recommandation. Rien n’est appliqué sans ton accord.'],
    ['Jouer','Noki propose des messages facultatifs dans l’aventure. Une erreur ne retire jamais un pouvoir.'],
    ['Observer','Reviens dans Suivre ses progrès pour voir réussites autonomes, avec aide, et prochaines révisions.']];
   content.append(el('p','Découverte du parent · '+(step+1)+' / '+steps.length),el('h3',steps[step][0]),el('p',steps[step][1]));
   if(step)content.append(button('Précédent','nalGuideBack',()=>walkthrough(step-1)));
   content.append(button(step===steps.length-1?'Essayer avec un travail fictif':'Suivant','nalGuideNext',()=>{if(step===steps.length-1){toured=true;go('add')}else walkthrough(step+1)}),button('Quitter la découverte',null,()=>{toured=true;go('home')}));screen.append(content);content.querySelector('h3').tabIndex=-1;content.querySelector('h3').focus();
  }
  function buildAdvanced(){
   advanced.append(el('h3','Fonctions avancées'),intro.cloneNode(true));
   if(storageWarning)advanced.append(notice(storageWarning,'nalStorageWarning'));
   if(key&&(secure||!storageWarning&&(!journal.batches.length&&!events.length||persistent)))mountSecureJournal(advanced);
   if(secure&&!journalKey)return;
   mountVault(advanced);
   if(key&&!persistent&&!storageWarning&&!journal.batches.length&&!events.length)advanced.append(button('Ancien mode d’essai non chiffré','nalPersist',async()=>{if(!root.confirm('Je confirme un profil d’essai fictif, aucune donnée scolaire réelle. Les seules réponses au scénario fixe resteront sur cet appareil sans protection d’accès. Continuer ?'))return;startedOn=day;if(await write([])){persistent=true;journal=fixedJournal();changed();close();openParent('advanced')}else{close();openParent('advanced')}}));
   if(persistent||storageWarning)return;
   input=el('textarea',null,'nalImport');input.rows=7;input.maxLength=32768;input.setAttribute('autocomplete','off');input.setAttribute('spellcheck','false');input.style.cssText='width:100%;box-sizing:border-box;font:16px system-ui;user-select:text;touch-action:pan-y';advanced.append(field('JSON de synthèse (sans texte source, uniquement fictif)',input),button('Charger l’exemple fictif','nalExample',()=>loadExample(fixture)),button('Exemple fictif et / est','nalExampleEt',()=>loadExample({...fixture,observations:[{...fixture.observations[0],skillId:secondSkill}],practice:[{...fixture.practice[0],skillId:secondSkill}]})));
   guide=el('section');guide.hidden=true;guide.style.cssText='display:grid;gap:8px;';guide.style.display='none';
   const prompt=el('textarea',null,'nalManualPrompt');prompt.readOnly=true;prompt.rows=7;prompt.value=manualPrompt;prompt.setAttribute('autocomplete','off');prompt.style.cssText='width:100%;box-sizing:border-box;font:16px system-ui;user-select:text;touch-action:pan-y';
   const guideToggle=button('Préparer une demande ChatGPT fictive','nalManualGuide',()=>{guide.hidden=!guide.hidden;guide.style.display=guide.hidden?'none':'grid';guideToggle.setAttribute('aria-expanded',String(!guide.hidden));});
   guideToggle.setAttribute('aria-expanded','false');guide.id='nalManualGuideContent';guideToggle.setAttribute('aria-controls',guide.id);
   guide.append(el('p','1. Copie cette demande prédéfinie dans ChatGPT, à ton initiative. Elle ne contient qu’un écrit inventé. Aucune connexion au jeu. 2. Copie le résultat JSON dans le champ de synthèse ci-dessus, puis examine et confirme les choix. Ne colle aucun écrit réel. 3. Sans ChatGPT, utilise l’exemple mixte pour essayer le même parcours.'),field('Demande fictive à sélectionner et copier manuellement',prompt),button('Sélectionner la demande','nalManualSelect',()=>{prompt.focus();prompt.select()}),button('Charger l’exemple mixte a / à et et / est','nalExampleMixed',()=>{loadExample(mixedFixture);input.focus()}));
   advanced.append(guideToggle,guide,button('Examiner la synthèse','nalReviewButton',()=>{draft=null;reviewBox.replaceChildren();const parsed=J.prepare(input.value);input.value='';if(!parsed.ok){status.textContent='Synthèse refusée : format non conforme. Rien n’a été appliqué.';return}draft=parsed.draft;status.textContent='Brouillon uniquement. Vérifie, corrige ou décoche chaque ligne.';renderDraft()}),status,reviewBox);
  }
  function loadExample(sample){draft=null;reviewBox.replaceChildren();input.value=JSON.stringify(sample,null,2);status.textContent='Exemple prêt à examiner.'}
  function renderDraft(){reviewBox.replaceChildren(el('h3','Revue parentale'));const rows={observations:[],practice:[]},simple=current!=='advanced';
   reviewBox.append(el('p',simple?'Exemple préparé localement · '+sourceLabels[draft.sourceKind]+' · ajuste les objectifs proposés, puis confirme.':'Origine déclarée : '+(draft.origin==='chatgpt-manual'?'ChatGPT (manuel)':'Parent')+' · '+sourceLabels[draft.sourceKind]));
   const skills=Object.fromEntries(Object.keys(root.AcademyParentProposal.families).map(k=>[k,labelSkill(k)]));
   for(const kind of ['observations','practice'])draft[kind].forEach((value,index)=>{
    const observation=kind==='observations',section=el('section');section.style.cssText='border-top:1px solid #8797aa;padding:8px;display:grid;gap:6px';
    const keep=el('input');keep.type='checkbox';keep.checked=true;
    const sk=select(skills,value.skillId),num=el('input');num.type='number';num.min=1;num.max=observation?30:simple?2:5;num.value=observation?value.count:value.quantity;num.style.fontSize='16px';
    const fi=observation?select(findingLabels,value.finding):null,ass=observation?select({unknown:'Inconnue',reported_helped:'Aidée, déclarée',reported_independent:'Autonome, déclarée'},value.assistance):null,cert=observation?select({clear:'Claire',ambiguous:'Ambiguë'},value.certainty):null;
    if(simple){
     section.append(el('h4',(observation?'Constat possible : ':'Objectif de jeu : ')+labelSkill(value.skillId)),el('p',observation?(value.skillId===skill?'Distinguer « a » (avoir) et « à » (préposition).':'Distinguer « est » (être) et « et » (relier deux éléments).'):'Noki proposera des messages facultatifs pour a / à et et / est. Les autres notions restent à développer.'),field(observation?'Retenir ce constat':'Proposer cette mission',keep));
     const details=el('details');details.append(el('summary',observation?'Détails et correction du constat':'Modifier la notion'),field('Notion',sk));
     if(observation){details.append(field('Constat',fi),field('Aide déclarée',ass),field('Certitude',cert),field('Occurrences',num));section.append(details)}
     else{section.append(field('Nombre de messages (1 ou 2)',num),details)}
    }else{
     section.append(field('Garder '+(observation?'l’observation':'la proposition')+' '+(index+1),keep),field('Compétence',sk));
     if(fi)section.append(field('Constat',fi),field('Aide déclarée',ass),field('Certitude',cert));section.append(field(observation?'Occurrences':'Quantité proposée',num));
    }
    rows[kind].push(()=>keep.checked?{index,value:observation?{skillId:sk.value,finding:fi.value,count:Number(num.value),assistance:ass.value,certainty:cert.value}:{skillId:sk.value,templateId:root.AcademyParentProposal.families[sk.value],quantity:Number(num.value)}}:null);reviewBox.append(section)});
   const check=el('input',null,'nalConfirm');check.type='checkbox';reviewBox.append(field('Adulte : j’ai vérifié cette synthèse fictive et confirme ces choix.',check),button('Appliquer les choix','nalApprove',()=>{if(!check.checked){status.textContent='Confirmation parentale explicite requise.';return}const result=J.review(journal,draft,{confirmed:true,batchId:uuid(),origin:draft.origin,sourceKind:draft.sourceKind,observedOn:day,approvedOn:day,observations:rows.observations.map(fn=>fn()).filter(Boolean),practice:rows.practice.map(fn=>fn()).filter(Boolean)});if(!result.ok){status.textContent='Choix non appliqués (doublon, valeur invalide ou journal plein).';return}journal=result.journal;draft=null;reviewBox.replaceChildren();status.textContent='Synthèse approuvée. Les observations ne comptent pas comme des réponses du joueur.';changed();approvedView(approved,current==='personalize'?'goals':'all')}),button('Rejeter le brouillon','nalReject',()=>{draft=null;reviewBox.replaceChildren();status.textContent='Brouillon rejeté, aucune donnée appliquée.'}));
  }
  go(initial);
 }
 async function record(outcome){const event={eventId:'demo-'+(persistent?serial:++serial),skillId:mission.entry.skillId,cardId:mission.entry.cardId,familyId:mission.entry.familyId,day,outcome,assistance:mission.helped?'helped':'none',firstAttempt:true};if(persistent){if(!await write([...events.slice(0,-1),event])){if(mission)mission.answered=true;changed();return false}}else events.push(event);if(!mission)return false;seen.add(mission.entry.cardId);mission.answered=true;changed();return true}
 async function nextMission(){body.replaceChildren(el('h2','Noki · Mission des mots','nalDemoTitle'),button('Retour au jeu avec Noki','nalDemoClose',close));body.querySelector('h2').setAttribute('tabindex','-1');body.querySelector('h2').focus();const entries=choices();const restricted={entries,get:catalog.get,eligible:catalog.eligible};const pick=remaining()>0?root.AcademyAdaptiveSelection.select(restricted,M,events,day,{includeRemediation:true,exclude:[...seen]}):null;
  if(!pick){mission=null;body.append(notice('Mission terminée pour aujourd’hui. Merci, compagnon !','nalMissionResult'),el('p','Retourne librement à la forêt.'));return}
  const entry=catalog.get(pick.cardId),card=cards.get(S.decodeLegacyId(entry.cardId));mission={entry,card,helped:false,answered:false};
  const activeMission=mission;if(persistent){const reservation={eventId:'demo-'+(++serial),skillId:skill,cardId:entry.cardId,familyId:entry.familyId,day,outcome:'unassessed',assistance:'none',firstAttempt:true};if(!await write([...events,reservation])){if(mode==='mission'&&mission===activeMission){mission=null;changed();body.append(notice(storageWarning||'Journal verrouillé.','nalMissionResult'))}return}seen.add(entry.cardId)}
  if(mode!=='mission'||mission!==activeMission)return;
  if(pick.reason==='rappel-du')body.append(el('p',events.some(e=>e.day<day&&e.outcome==='correct'&&e.assistance==='none')?'Rappel fictif à échéance · nouveau contexte':'Consolidation fictive à échéance · nouveau contexte'));
  body.append(el('p',seen.size?'Un nouveau message dans un autre contexte, à essayer sans aide si tu veux.':'Les messagers doivent distinguer les mots pour livrer leurs lettres.'),el('p',card.prompt,'nalQuestion'));const feedback=notice('Choisis le mot adapté.','nalMissionFeedback');const actions=el('div');actions.style.cssText='display:flex;flex-wrap:wrap;gap:12px';const choice=word=>button(word,'nalChoice'+({a:'A','à':'Accent',et:'Et',est:'Est'}[word]),async()=>{if(mission.answered||writing)return;for(const b of actions.querySelectorAll('button'))b.disabled=true;const ok=assessor.assess(card.id,word).status==='match';const recorded=await record(ok?'correct':'incorrect');if(mode!=='mission'||mission!==activeMission)return;feedback.textContent=!recorded?storageWarning:ok?'Bien joué ! Le message est lisible. '+card.rule:card.rule+(remaining()>0?' Essaie un nouveau message.':' Tu pourras réessayer une autre fois.');for(const b of actions.querySelectorAll('button'))b.disabled=true;body.append(button(remaining()>0?'Nouveau message':'Terminer la mission','nalNext',nextMission))});const isEt=entry.skillId===secondSkill;actions.append(...(isEt?['et','est']:['a','à']).map(choice),button('Demander un indice','nalHint',()=>{if(!mission.answered){mission.helped=true;feedback.textContent=isEt?'Essaie de remplacer par « était ». Si cela fonctionne, choisis est ; sinon, et peut relier deux éléments.':'Essaie de remplacer par « avait ». Si cela fonctionne, choisis a.'}}));body.append(actions,feedback);
 }
 function openMission(){if(writing||!remaining()||!start('mission','Noki · Mission des mots'))return;nextMission()}
 changed();return Object.freeze({openParent,openMission,hasMission:()=>remaining()>0});
}
root.AcademyNALDemo=Object.freeze({mount,purge,storageKey});
})(globalThis);
