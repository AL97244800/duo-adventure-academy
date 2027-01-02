(function(root,factory){'use strict';
const api=factory();
if(typeof module==='object'&&module.exports)module.exports=api;
else root.AcademyAdaptiveSkills=api;
})(globalThis,()=>{
'use strict';
const prefix='c1:', MAX_ID_LENGTH=96;
function encodeLegacyId(id){
  if(typeof id!=='string'||!id||id.length>MAX_ID_LENGTH)throw new Error('Identifiant historique invalide');
  const bytes=new TextEncoder().encode(id);
  if(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)!==id)throw new Error('Identifiant historique invalide');
  const key=prefix+btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(key.length>MAX_ID_LENGTH)throw new Error('Identifiant historique trop long');
  return key;
}
function decodeLegacyId(key){
  if(typeof key!=='string'||key.length>MAX_ID_LENGTH||!/^c1:[A-Za-z0-9_-]+$/.test(key))throw new Error('Identifiant NAL invalide');
  let id;
  try{
    const chars=atob(key.slice(prefix.length).replace(/-/g,'+').replace(/_/g,'/'));
    id=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Uint8Array.from(chars,c=>c.charCodeAt(0)));
  }catch{throw new Error('Identifiant NAL invalide')}
  if(encodeLegacyId(id)!==key)throw new Error('Identifiant NAL non canonique');
  return id;
}
function civilDay(day){
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<'2000-01-01'||day>'2099-12-31')throw new Error('Jour civil invalide');
  const ms=Date.parse(day+'T00:00:00.000Z');
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==day)throw new Error('Jour civil invalide');
  return day;
}
const tenses=Object.freeze({
  'indicatif présent':'present','imparfait':'imparfait','futur simple':'futur-simple',
  'conditionnel présent':'conditionnel-present','passé composé':'passe-compose',
  'infinitif présent':'infinitif-present','infinitif passé':'infinitif-passe',
  'participe présent':'participe-present','participe passé':'participe-passe',
  'impératif présent':'imperatif-present','passé simple':'passe-simple','plus-que-parfait':'plus-que-parfait'
});
const topics=Object.freeze({
  nominal:'grammaire.accord.nominal',subject:'grammaire.accord.sujet-verbe',
  ending:'conjugaison.infinitif-participe',homophones:'orthographe.homophones',
  spelling:'orthographe.lexicale',dictation:'orthographe.dictee',review:'orthographe.relecture'
});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function homophoneSkill(prompt){
  // Correspondances aux choix explicites du corpus, non à une analyse de copie.
  const choice=typeof prompt==='string'&&prompt.match(/\(([^()]+)\)/);
  if(!choice)return topics.homophones;
  const pair=choice[1].toLowerCase().split(/\s*\/\s*/).join('/');
  const pairs={'a/à':'orthographe.homophones.a-a','son/sont':'orthographe.homophones.son-sont',
    'et/est':'orthographe.homophones.et-est','on/ont':'orthographe.homophones.on-ont',
    'ce/se':'orthographe.homophones.ce-se'};
  return own(pairs,pair)?pairs[pair]:topics.homophones;
}
function describeCard(card){
  if(!card||typeof card!=='object')throw new Error('Carte invalide');
  const cardId=encodeLegacyId(card.id), kinds=[typeof card.verb==='string',Number.isInteger(card.list),typeof card.topic==='string'];
  if(kinds.filter(Boolean).length!==1)throw new Error('Type de carte ambigu');
  if(kinds[0]){
    const [verb,tense,person,...extra]=card.id.split('|');
    if(verb!==card.verb||!own(tenses,tense)||!/^\d+$/.test(person)||extra.length)throw new Error('Carte conjugaison invalide');
    return Object.freeze({cardId,type:'conjugation',skillId:'conjugaison.'+tenses[tense],familyId:'verb:'+encodeLegacyId(verb),introducedOn:civilDay(card.date),verb,tense});
  }
  if(kinds[1]){
    if(card.list<1||card.list>5||!card.id.startsWith('mot|'))throw new Error('Carte de mots invalide');
    return Object.freeze({cardId,type:'word-list',skillId:'orthographe.lexicale',familyId:'list:'+card.list,list:card.list,introducedOn:null});
  }
  if(!own(topics,card.topic)||!card.id.startsWith('rem|'+card.topic+'|'))throw new Error('Carte remédiation invalide');
  const skillId=card.topic==='homophones'?homophoneSkill(card.prompt):topics[card.topic];
  // Faute de familles contextuelles annotées, une seule famille par thème : conservateur pour le transfert.
  return Object.freeze({cardId,type:'remediation',skillId,familyId:'rem:'+card.topic,topic:card.topic,introducedOn:null});
}
function buildCatalog(school,remediation){
  if(!school||!Array.isArray(school.cards)||!Array.isArray(school.calendar)||!remediation||!Array.isArray(remediation.cards))throw new Error('Corpus absent');
  const dates=new Map();
  for(const [date,...verbs] of school.calendar){
    civilDay(date);
    for(const verb of verbs){
      if(typeof verb!=='string'||dates.has(verb))throw new Error('Calendrier ambigu');
      dates.set(verb,date);
    }
  }
  const ids=new Map();
  for(const [cards,source] of [[school.cards,'school'],[remediation.cards,'remediation']]){
    for(const card of cards){
      const entry=describeCard(card);
      if((entry.type==='remediation')!==(source==='remediation')||ids.has(entry.cardId))throw new Error('Corpus incohérent');
      if(entry.type==='conjugation'&&dates.get(entry.verb)!==entry.introducedOn)throw new Error('Calendrier incohérent');
      ids.set(entry.cardId,entry);
    }
  }
  const entries=Object.freeze([...ids.values()]);
  // Seul le catalogue validé est éligible. Date civile obligatoire, jamais d'heure UTC implicite.
  // Les listes sans date nécessitent une sélection explicite du parent; la remédiation reste facultative.
  function eligible(cardId,day,{reviewLists=[],includeRemediation=false}={}){
    civilDay(day);
    if(!Array.isArray(reviewLists)||reviewLists.some(n=>!Number.isInteger(n)||n<1||n>5)||typeof includeRemediation!=='boolean')throw new Error('Sélection de révision invalide');
    const card=ids.get(cardId);
    if(!card)return false;
    if(card.type==='conjugation')return card.introducedOn<=day;
    if(card.type==='word-list')return reviewLists.includes(card.list);
    return includeRemediation;
  }
  return Object.freeze({entries,get:cardId=>ids.get(cardId),eligible});
}
return Object.freeze({encodeLegacyId,decodeLegacyId,describeCard,buildCatalog,MAX_ID_LENGTH});
});
