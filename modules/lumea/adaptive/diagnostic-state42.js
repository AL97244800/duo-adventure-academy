/* Observations bornées du diagnostic D42. Pas de réponse, de texte libre,
 * de score de maîtrise, de sélection automatique ni d'effet sur les points.
 * Une catégorie et une forme sont comptées au plus une fois par jour civil.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyDiagnosticState42=api})(globalThis,()=>{
 'use strict';
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
 const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&s>='2000-01-01'&&s<='2099-12-31'&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
 const labels=Object.freeze({radical:'Radical',terminaison:'Terminaison',auxiliaire:'Auxiliaire','participe-passe':'Participe passé',accord:'Accord',accent:'Graphie et accents',personne:'Personne',temps:'Temps ou mode',pronom:'Pronom',presentation:'Présentation de la réponse','a-revoir':'Écart non identifié'});
 function build(school,Jan){
  const cards=school.cards.filter(c=>Jan.VERBS.includes(c.verb));
  const ids=new Map(cards.map(c=>[c.id,c]));
  if(ids.size!==196||cards.length!==196)throw Error('Catalogue diagnostic D42 invalide');
  function clean(raw){
   const out={version:1,forms:Object.create(null)};
   if(!object(raw)||raw.version!==1||!object(raw.forms))return out;
   for(const id of ids.keys()){
    const source=Object.hasOwn(raw.forms,id)?raw.forms[id]:null;
    if(!object(source))continue;
    const row=Object.create(null);
    for(const category of Object.keys(labels)){
     const q=Object.hasOwn(source,category)?source[category]:null;
     if(!object(q)||Object.keys(q).length!==2||!Object.hasOwn(q,'days')||!Object.hasOwn(q,'lastDay')||!Number.isInteger(q.days)||q.days<1||q.days>99||!validDay(q.lastDay))continue;
     row[category]={days:q.days,lastDay:q.lastDay};
    }
    if(Object.keys(row).length)out.forms[id]=row;
   }
   return out;
  }
  function observe(raw,id,category,day){
   const state=clean(raw);
   if(!ids.has(id)||!Object.hasOwn(labels,category)||!validDay(day))return state;
   const row=state.forms[id]||Object.create(null),prior=row[category];
   if(prior&&day<=prior.lastDay)return state;
   row[category]={days:Math.min(99,(prior?.days||0)+1),lastDay:day};state.forms[id]=row;return state;
  }
  function summarize(raw,program){
   const state=clean(raw),out=[];
   for(const [id,row] of Object.entries(state.forms)){
    const card=ids.get(id),[,tense]=id.split('|');
    if(program&&(!program.verbs.includes(card.verb)||!program.tenses.includes(tense)))continue;
    for(const [category,q] of Object.entries(row))out.push({cardId:id,verb:card.verb,tense,category,label:labels[category],days:q.days});
   }
   return out.sort((a,b)=>b.days-a.days||a.cardId.localeCompare(b.cardId)||a.category.localeCompare(b.category));
  }
  return Object.freeze({clean,observe,summarize,hasCard:id=>ids.has(id)});
 }
 return Object.freeze({build,labels});
});
