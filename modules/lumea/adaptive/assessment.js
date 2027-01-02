(function(root,factory){'use strict';
const api=factory();
if(typeof module==='object'&&module.exports)module.exports=api;
else root.AcademyAdaptiveAssessment=api;
})(globalThis,()=>{
'use strict';
const MAX=1024;
const hints=Object.freeze({
  'homophones':'Vérifie le sens et la fonction des deux mots proposés.',
  'infinitif-participe':'Teste la forme avec un verbe dont on entend la différence (prendre, pris).',
  'accord-nominal':'Repère le nom auquel l’adjectif se rapporte, puis son genre et son nombre.',
  'accord-sujet-verbe':'Repère le sujet et sa personne avant de choisir la forme du verbe.',
  'accent':'Relis la graphie et les accents du mot.',
  'personne':'Vérifie la personne demandée dans la consigne.',
  'temps':'Vérifie le temps demandé dans la consigne.',
  'a-revoir':'Compare la consigne et le corrigé avec un adulte.'
});
function normalize(s){
  if(typeof s!=='string'||s.length>MAX||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(s))return null;
  return s.normalize('NFC').trim().replace(/[’‘]/g,"'").replace(/\s+/gu,' ').replace(/\s+([!?,.;:])/g,'$1');
}
const lower=t=>t.toLocaleLowerCase('fr');
const strip=t=>t.normalize('NFD').replace(/\p{M}/gu,'');
const result=(status,rule=null)=>Object.freeze({status,rule,hint:rule?hints[rule]:null});
// Alternatives contrôlées, pas de suffixes inventés ni d'analyse du texte libre.
const nominal=Object.freeze({
 petites:['petit','petite','petits'], étroits:['étroit','étroite','étroites'], verte:['vert','verts','vertes'],
 anciens:['ancien','ancienne','anciennes'], grandes:['grand','grande','grands'], lumineuses:['lumineux','lumineuse'],
 belles:['beau','bel','belle','beaux'], épais:['épaisse','épaisses'], blanches:['blanc','blanche','blancs']
});
const subject=Object.freeze({
 surveillent:['surveille','surveilles','surveillons','surveillez'], choisis:['choisit','choisissons','choisissez','choisissent'],
 résonne:['résonnes','résonnons','résonnez','résonnent'], avancent:['avance','avances','avançons','avancez'],
 prenons:['prends','prend','prenez','prennent'], brillent:['brille','brilles','brillons','brillez'],
 arrive:['arrives','arrivons','arrivez','arrivent'], faites:['fais','fait','faisons','font'],
 partent:['pars','part','partons','partez']
});
const homophonePairs=['a/à','son/sont','et/est','on/ont','ce/se'];
const finite=new Set(['indicatif présent','imparfait','futur simple','conditionnel présent','passé composé','passé simple','plus-que-parfait']);
function build(school,remediation){
 if(!school||!Array.isArray(school.cards)||!remediation||!Array.isArray(remediation.cards)||school.cards.length+remediation.cards.length>5000)throw new Error('Corpus NAL invalide');
 const byId=new Map(),byVerb=new Map();
 for(const [cards,source] of [[school.cards,'school'],[remediation.cards,'remediation']])for(const c of cards){
  if(!c||typeof c.id!=='string'||!c.id||c.id.length>96||byId.has(c.id)||typeof c.prompt!=='string'||c.prompt.length>MAX)throw new Error('Carte NAL invalide');
  const raw=normalize(c.a);
  if(!raw)throw new Error('Corrigé NAL invalide');
  const entry={raw,answer:lower(raw),sensitive:source==='school'&&!c.verb||c.listen===true,topic:null,prompt:c.prompt,verb:null,tense:null,person:null};
  if(source==='remediation'){
   if(typeof c.topic!=='string'||!c.id.startsWith('rem|'+c.topic+'|'))throw new Error('Remédiation NAL invalide');
   entry.topic=c.topic;
  }else if(c.verb){
   const parts=c.id.split('|');
   if(parts.length!==3||c.verb!==parts[0]||!/^\d+$/.test(parts[2]))throw new Error('Conjugaison NAL invalide');
   [entry.verb,entry.tense,entry.person]=parts;
   if(finite.has(entry.tense)&&/^[0-5]$/.test(entry.person)){
    if(!byVerb.has(c.verb))byVerb.set(c.verb,[]);
    byVerb.get(c.verb).push(entry);
   }
  }else if(!Number.isInteger(c.list)||!c.id.startsWith('mot|'))throw new Error('Liste NAL invalide');
  byId.set(c.id,entry);
 }
 function assess(id,response){
  if(typeof id!=='string'||id.length>96||!byId.has(id))return result('unassessed','a-revoir');
  const raw=normalize(response);
  if(!raw)return result('unassessed','a-revoir');
  const e=byId.get(id),actual=lower(raw),target=e.answer;
  if(actual===target)return raw===e.raw||!e.sensitive?result('match'):result('review','a-revoir');
  const choice=e.prompt.match(/\(([^()]+)\)/);
  if(choice&&(e.topic==='homophones'||e.topic==='ending')){
   const pair=lower(choice[1]).split(/\s*\/\s*/u);
   if(pair.length===2&&pair.includes(target)&&pair.includes(actual)){
    if(e.topic==='homophones'&&homophonePairs.includes(pair.join('/')))return result('observed','homophones');
    if(e.topic==='ending'&&((pair[0].endsWith('er')&&pair[1]===pair[0].slice(0,-2)+'é')||(pair[1].endsWith('er')&&pair[0]===pair[1].slice(0,-2)+'é')))return result('observed','infinitif-participe');
   }
  }
  if(e.topic==='nominal'&&Object.hasOwn(nominal,target)&&nominal[target].includes(actual))return result('observed','accord-nominal');
  if(e.topic==='subject'&&Object.hasOwn(subject,target)&&subject[target].includes(actual))return result('observed','accord-sujet-verbe');
  if(e.verb&&finite.has(e.tense)&&/^[0-5]$/.test(e.person)){
   const matches=(byVerb.get(e.verb)||[]).filter(c=>c.answer===actual);
   // Accord sur tous les candidats, jamais diagnostic d'une cause.
   if(matches.length&&matches.every(c=>c.tense===e.tense&&c.person!==e.person))return result('observed','personne');
   if(matches.length&&matches.every(c=>c.person===e.person&&c.tense!==e.tense))return result('observed','temps');
   if(matches.length)return result('review','a-revoir');
  }
  // Différence diacritique seule : signal graphique, hors paire grammaticale.
  // Pas d'inférence pour texte composé de plusieurs mots, ni sur réponses ambiguës.
  if(/^[\p{L}\p{M}]+$/u.test(target)&&/^[\p{L}\p{M}]+$/u.test(actual)&&strip(target)===strip(actual)&&target.length>1&&e.topic!=='homophones'&&e.topic!=='ending')return result('observed','accent');
  return result('review','a-revoir');
 }
 return Object.freeze({assess});
}
return Object.freeze({build});
});
