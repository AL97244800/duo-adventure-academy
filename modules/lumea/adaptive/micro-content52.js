/* D52: short guided activities on the verified January catalogue.
 * No storage, points or evidence; all decisions remain in the existing NAL runtime. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyMicroContent52=api})(globalThis,()=>{
'use strict';
const verbs=['cueillir','tenir','voir','recevoir'];
const types=Object.freeze(['worked','assembly','transform','correction','context','write']);
const norm=s=>typeof s==='string'?s.normalize('NFC').toLowerCase().replace(/’/g,"'").trim(): '';
const body=s=>norm(s).replace(/^(?:je |tu |il |nous |vous |ils |j')/u,'');
const tokens=s=>norm(s).match(/[\p{L}\p{M}]+/gu)||[];
const has=(text,target)=>{const a=tokens(text),b=tokens(target);return b.length>0&&a.some((_,i)=>b.every((v,j)=>a[i+j]===v));};
const compound=new Set(['passé composé','plus-que-parfait','infinitif passé']);
const objects={cueillir:['une feuille blanche','des fleurs au refuge','des fruits près du sentier'],tenir:['la corde sans la lâcher','la carte du village','une lanterne bien droite'],voir:['les tours du sanctuaire','une lumière dans les ruines','le passage devant le refuge'],recevoir:['une clé du gardien','un message de Merlin','un cristal du refuge']};
const contextPrefix={'indicatif présent':'En ce moment, ','imparfait':'Chaque soir, ','futur simple':'Bientôt, ','conditionnel présent':'Si le chemin était libre, ','passé simple':'À cet instant, ','passé composé':'Ce matin, ','plus-que-parfait':'Avant la nuit, '};
function context(row,v){
 const obj=objects[row.verb][v%3],t=row.tense;
 if(Object.hasOwn(contextPrefix,t))return contextPrefix[t]+'… '+obj+'.';
 if(t==='infinitif présent')return 'Noki me demande de … '+obj+'.';
 if(t==='infinitif passé')return 'Après … '+obj+', le héros repart.';
 if(t==='participe présent')return 'Le héros, … '+obj+', poursuit sa quête.';
 if(t==='participe passé')return 'Le héros a … '+obj+'.';
 if(t==='impératif présent')return 'Merlin dit : « … '+obj+' ! »';
 return null;
}
function build(school,study,jan){
 if(!Array.isArray(school?.cards)||typeof study?.card!=='function'||typeof jan?.classify!=='function')throw Error('Catalogue D52 indisponible');
 const pool=school.cards.filter(c=>verbs.includes(c.verb)).map(c=>{const r=study.card(c.id);if(!r||!jan.classify(c.id,r.answer).ok||r.segments.map(x=>x.text).join('')!==r.answer)throw Error('Forme D52 incohérente');return r;});
 if(pool.length!==196||new Set(pool.map(r=>r.cardId)).size!==196)throw Error('Corpus D52 incomplet');
 const rows=new Map(pool.map(r=>[r.cardId,r]));
 const allExposures=text=>pool.filter(r=>has(text,body(r.answer))).map(r=>r.cardId);
 const sameForm=(a,b)=>body(a.answer)===body(b.answer);
 function peers(r,mode){
  return pool.filter(x=>x.cardId!==r.cardId&&!sameForm(r,x)&&!has(x.answer,body(r.answer))&&!has(x.prompt,body(r.answer))&&(mode==='transform'?x.verb===r.verb:x.tense===r.tense)).sort((a,b)=>{
   const rank=x=>(x.verb===r.verb?0:4)+(x.tense===r.tense?0:2)+(x.person===r.person?0:1);return rank(a)-rank(b)||a.cardId.localeCompare(b.cardId,'fr');
  });
 }
 function operation(r){
  if(compound.has(r.tense)){const aux=r.segments.find(x=>x.kind==='auxiliary');return aux?'Dans cet exemple, '+aux.text+' est l’auxiliaire. Garde le participe passé séparé.':'Repère les deux mots : avoir, puis le participe passé.';}
  if(r.tense==='participe passé')return 'Observe la forme de base, sans auxiliaire.';
  if(r.tense==='infinitif présent')return 'Observe la forme du dictionnaire.';
  if(r.tense==='participe présent')return 'Repère la fin en -ant.';
  if(r.tense==='impératif présent')return 'Observe la forme sans pronom sujet.';
  const fin=r.segments.find(x=>x.kind==='termination');if(fin)return 'Repère la terminaison de cet exemple : -'+fin.text+'.';
  return 'Repère le sujet et la fin du verbe.';
 }
 function example(x){return Object.freeze({cardId:x.cardId,label:x.prompt,answer:x.answer,operation:operation(x)});}
 function falseForm(r,v){
  const n=norm(r.answer),stripped=n.normalize('NFD').replace(/\p{M}/gu,'');
  const altered=[stripped, n.replace(/(\p{L})$/u,'$1$1')];
  const peers=pool.filter(x=>x.verb===r.verb&&x.cardId!==r.cardId&&!jan.classify(r.cardId,x.answer).ok&&!has(x.answer,body(r.answer))).map(x=>x.answer);
  const a=[...new Set([...peers,...altered])].filter(s=>s!==n&&!jan.classify(r.cardId,s).ok&&!has(s,body(r.answer)));
  return a.length?a[v%a.length]:null;
 }
 function makeTiles(r,v){
  let pieces=r.segments.map(x=>x.text).filter(Boolean);
  if(pieces.length<2)pieces=[...r.answer];
  // Attach spaces to the preceding tile to make whitespace visible on labels.
  const out=[];for(const p of pieces){if(/^\s+$/u.test(p)&&out.length)out[out.length-1]+=p;else out.push(p);}
  if(out.length<2||out.join('')!==r.answer)return null;
  let shuffled=out.slice().reverse();if(v%2&&out.length>2)shuffled=[...out.slice(1),out[0]];
  if(shuffled.join('')===r.answer)shuffled=[...out.slice(1),out[0]];
  return shuffled.join('')!==r.answer?Object.freeze(shuffled):null;
 }
 function activity(cardId,method,options={}){
  if(!options||typeof options!=='object'||Array.isArray(options))return null;
  const {variant=0}=options;
  const r=rows.get(cardId);if(!r||!types.includes(method)||!Number.isInteger(variant)||variant<0||variant>1000)return null;
  let prompt=r.prompt,consigne='',exposures=[],extra={};let assisted=!(method==='write'||method==='context')||r.tense==='infinitif présent';
  if(method==='write')consigne='Écris la forme demandée de mémoire.';
  if(method==='context'){prompt=context(r,variant);if(!prompt||has(prompt,body(r.answer)))return null;consigne='Complète la phrase avec la forme entière demandée.'; if(!/^(infinitif|participe|impératif)/u.test(r.tense))consigne+=' Écris aussi le pronom.';}
  if(method==='assembly'){let tiles=makeTiles(r,variant);if(!tiles)return null;consigne='Remets les morceaux dans l’ordre.';extra.tiles=tiles;exposures.push(r.cardId);}
  if(method==='correction'){let fault=falseForm(r,variant);if(!fault)return null;consigne='Le manuscrit contient une forme à corriger. Écris celle demandée.';extra.fault=fault;exposures.push(...allExposures(fault));}
  if(method==='worked'||method==='transform'){
   let candidates=peers(r,method);
   if(!candidates.length&&method==='transform')return null;
   // For worked examples, an alternative verb of the same tense remains useful.
   candidates=candidates.filter(x=>!has(operation(x),body(r.answer)));
   if(!candidates.length)return null;
   const x=candidates[variant%candidates.length];extra.example=example(x);
   consigne=method==='worked'?'Observe cet autre exemple. Puis retrouve la forme demandée.':'Transforme cet autre exemple pour répondre à la consigne.';
   exposures.push(x.cardId,...allExposures(x.answer),...allExposures(x.prompt),...allExposures(operation(x)));
  }
  // Prompt lemma can be the requested infinitive. Never call that retrieval autonomous.
  if(r.tense==='infinitif présent')exposures.push(r.cardId);
  return Object.freeze({cardId,method,consigne,prompt,expectedFormat:'form',assisted,exposedCardIds:Object.freeze([...new Set(exposures)].sort()),...extra});
 }
 const methods=id=>Object.freeze(types.filter(type=>activity(id,type)!==null));
 const evaluate=(id,response)=>rows.has(id)?jan.classify(id,response):null;
 return Object.freeze({activity,methods,evaluate});
}
return Object.freeze({build});
});
