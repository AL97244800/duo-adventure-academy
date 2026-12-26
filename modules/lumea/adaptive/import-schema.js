/* NAL — validation pure d'un brouillon externe, sans données personnelles ni écriture. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.AcademyParentProposal=api;
})(typeof globalThis==='object'?globalThis:this,()=>{
 'use strict';
 const MAX_BYTES=32768, MAX_DEPTH=6;
 // Catalogue pilote: uniquement familles couvertes par les cartes existantes.
 // Un gabarit désigne une famille de cartes, pas la génération de texte libre.
 const families=Object.freeze({
  'orthographe.homophones.a-a':'homophone-in-context',
  'orthographe.homophones.son-sont':'homophone-in-context',
  'orthographe.homophones.et-est':'homophone-in-context',
  'orthographe.homophones.on-ont':'homophone-in-context',
  'orthographe.homophones.ce-se':'homophone-in-context',
  'grammaire.accord.nominal':'adjective-in-context',
  'grammaire.accord.sujet-verbe':'verb-in-context',
  'conjugaison.infinitif-participe':'verb-form-choice'
 });
 const allowed=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 const enums=(value,values)=>values.includes(value);
 const int=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
 const keys=(obj,expected)=>obj!==null&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===expected.length&&expected.every(k=>allowed(obj,k));
 // JSON.parse alone quietly accepts duplicate key names. Walk the JSON token
 // grammar first, rejecting duplicates even when encoded with Unicode escapes.
 // The parser below returns no input text in errors, avoiding accidental logs.
 function parseUnique(text){
  let i=0;
  const space=()=>{while(i<text.length&&/[\x20\t\r\n]/.test(text[i]))i++;};
  function string(){
   if(text[i]!=='"')throw Error('syntax');
   let start=i++;
   while(i<text.length){const c=text[i++];if(c==='\\'){i++;continue;}if(c==='"')return JSON.parse(text.slice(start,i));if(c.charCodeAt(0)<32)throw Error('syntax');}
   throw Error('syntax');
  }
  function value(depth){
   if(depth>MAX_DEPTH)throw Error('depth');space();const c=text[i];
   if(c==='{'){
    i++;space();const seen=new Set();if(text[i]==='}'){i++;return;}
    for(;;){space();const key=string();if(seen.has(key)||['__proto__','prototype','constructor'].includes(key))throw Error('key');seen.add(key);space();if(text[i++]!==':')throw Error('syntax');value(depth+1);space();if(text[i]==='}'){i++;return;}if(text[i++]!==',')throw Error('syntax');}
   }
   if(c==='['){i++;space();if(text[i]===']'){i++;return;}for(;;){value(depth+1);space();if(text[i]===']'){i++;return;}if(text[i++]!==',')throw Error('syntax');}}
   if(c==='"'){string();return;}
   const token=/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i));if(!token)throw Error('syntax');i+=token[0].length;
  }
  value(0);space();if(i!==text.length)throw Error('syntax');return JSON.parse(text);
 }
 function validate(input){
  const fail=code=>({ok:false,code});
  let text;
  try{
   if(typeof input==='string'){
    if(input.length>MAX_BYTES||new TextEncoder().encode(input).length>MAX_BYTES)return fail('size');
    // Reject malformed UTF-16 in copy/paste rather than silently replacing it.
    if(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(new TextEncoder().encode(input))!==input)return fail('encoding');
    text=input;
   }else if(input instanceof Uint8Array){
    if(input.byteLength>MAX_BYTES)return fail('size');
    text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(input);
   }else return fail('type');
  }catch{return fail('encoding');}
  let obj;try{obj=parseUnique(text);}catch(e){return fail(enums(e.message,['key','depth'])?e.message:'syntax');}
  if(!keys(obj,['schema','version','taxonomyVersion','origin','sourceKind','observations','practice']))return fail('shape');
  if(obj.schema!=='noki.parent-proposal'||obj.version!==1||obj.taxonomyVersion!==1)return fail('version');
  if(!enums(obj.origin,['chatgpt-manual','parent-manual'])||!enums(obj.sourceKind,['dictation','writing','exercise','corrected-homework','parent-observation']))return fail('source');
  if(!Array.isArray(obj.observations)||obj.observations.length>30||!Array.isArray(obj.practice)||obj.practice.length>10)return fail('limits');
  const observations=[],practice=[];
  for(const item of obj.observations){
   if(!keys(item,['skillId','finding','count','assistance','certainty'])||typeof item.skillId!=='string'||!allowed(families,item.skillId)||!enums(item.finding,['possible_error','possible_correct','topic_to_practice','uncertain'])||!int(item.count,1,30)||!enums(item.assistance,['unknown','reported_helped','reported_independent'])||!enums(item.certainty,['clear','ambiguous']))return fail('observation');
   observations.push({skillId:item.skillId,finding:item.finding,count:item.count,assistance:item.assistance,certainty:item.certainty});
  }
  for(const item of obj.practice){
   if(!keys(item,['skillId','templateId','quantity'])||typeof item.skillId!=='string'||!allowed(families,item.skillId)||item.templateId!==families[item.skillId]||!int(item.quantity,1,5))return fail('practice');
   practice.push({skillId:item.skillId,templateId:item.templateId,quantity:item.quantity});
  }
  return {ok:true,draft:{schema:'noki.parent-proposal',version:1,taxonomyVersion:1,origin:obj.origin,sourceKind:obj.sourceKind,observations,practice}};
 }
 return Object.freeze({validate,families,MAX_BYTES});
});
