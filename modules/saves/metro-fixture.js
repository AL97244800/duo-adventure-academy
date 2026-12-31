/* D31: pure graybox migration/crossing contract for synthetic fixtures only.
 * Never loaded by the shipped game. No storage, network, automatic imports or
 * new rewards. A fictional example flag is not an authentication mechanism.
 */
(function(root){'use strict';
const savings=typeof module==='object'&&module.exports?(require('./storage.js'),globalThis.AcademySaves):root.AcademySaves;
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v)}return v};
const clone=v=>JSON.parse(JSON.stringify(v));
const profileIdOk=id=>typeof id==='string'&&(id==='legacy'||/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));
const saveFields=['schema','difficulty','world','money','ore','art','forged','owned','weapon','climb','credited','rewards','level','history'];
const requiredFields=['money','ore','art','forged','owned','credited','rewards','level','history'];
// Canonical identities emitted by current 0.8u runtime, NOT derived from new terrain.
const forestGemIds=freeze(Array.from({length:56},(_,i)=>i));
const forestLoot=freeze([
 ['ore',3],['heal',3],['chest',4],['ore',5],['ore',7],['ore',9],['heal',9],['ore',11],['chest',11],['ore',13],['ore',15],['heal',15],['chest',18],['ore',19],['ore',21],['heal',21],['ore',23],['ore',25],['chest',25],['ore',27],['heal',27],['ore',29],['ore',31],['chest',32],['ore',33],['heal',33],['ore',35],['ore',37],['ore',39],['chest',39],['heal',39],['ore',41],['ore',43],['ore',45],['heal',45],['chest',46],['ore',47],['ore',49]
].map(([kind,j])=>({kind,j,id:'0:'+kind+':'+j,persistent:kind!=='heal'})));
const edges=freeze({
 'forest-desert':{from:0,to:1,source:'forest:E',arrival:'desert:west-refuge'},
 'desert-forest':{from:1,to:0,source:'desert:west-refuge',arrival:'forest:E'}
});
// No coordinates before collision audit. Fallback A/west refuge are intentions only.
const initialAnchor=(level)=>level===0?'forest:A':'desert:west-refuge';
function decode({fictive,profileId,transferJson}={}){
 if(fictive!==true||!profileIdOk(profileId)||typeof transferJson!=='string'||transferJson.length>2_000_000)throw Error('Fixture fictive ou identité invalide.');
 const parsed=JSON.parse(transferJson);
 if(!parsed?.profile||!/^Fictif(?:\s|$)/.test(parsed.profile.name)||parsed.profile.id!==profileId)throw Error('Identité fictive non concordante.');
 const validated=savings.validateTransfer(parsed), d=validated.save;
 if(![0,1].includes(d.level)||!requiredFields.every(k=>Object.hasOwn(d,k))||Object.keys(d).some(k=>!saveFields.includes(k)))throw Error('Format non couvert par cette projection ; conserver la source.');
 if(d.schema!==undefined&&d.schema!==2)throw Error('Version non couverte.');
 // Explicitly refuse inconsistent legacy desert access rather than grant a power or reward.
 if(d.level===1&&(!d.owned.includes('jump')||!d.rewards.includes('cleared:0')))throw Error('Accès historique au désert non confirmé.');
 // Clone durable state exactly; an old dynamic snapshot is NEVER copied into new geometry.
 const {level,world,...durable}=clone(d);
 return {durable,sourceLevel:level};
}
function projectFixture(input){
 const {durable,sourceLevel}=decode(input);
 return freeze({format:'academy-metro-fixture',version:1,fictive:true,profileId:input.profileId,source:input.transferJson,save:{...durable,level:sourceLevel,world:null},anchor:initialAnchor(sourceLevel)});
}
function verify(state){
 if(!state||state.format!=='academy-metro-fixture'||state.version!==1)throw Error('Projection inconnue.');
 const {durable}=decode({fictive:state.fictive,profileId:state.profileId,transferJson:state.source});
 const {level,world,...now}=state.save;
 if(![0,1].includes(level)||world!==null||JSON.stringify(now)!==JSON.stringify(durable))throw Error('Projection modifiée ; retour à la fixture initiale.');
 if(level===1&&state.anchor!=='desert:west-refuge'||level===0&&!['forest:A','forest:E'].includes(state.anchor))throw Error('Ancre incohérente.');
 if((level===1||state.anchor==='forest:E')&&(!now.owned.includes('jump')||!now.rewards.includes('cleared:0')))throw Error('Passage non justifié.');
 return state;
}
// This is an eligibility/projection contract, not collision verification. Caller
// must establish actual presence at source seam in the future runtime.
function crossingPlan(state,edgeId,observedSource){
 verify(state);
 const edge=Object.hasOwn(edges,edgeId)?edges[edgeId]:null;
 if(!edge||state.save.level!==edge.from||observedSource!==edge.source)return freeze({ok:false,reason:'Mauvaise frontière.'});
 if(!state.save.owned.includes('jump')||!state.save.rewards.includes('cleared:0'))return freeze({ok:false,reason:'Forêt non terminée.'});
 return freeze({ok:true,level:edge.to,anchor:edge.arrival});
}
function crossFixture(state,edgeId,observedSource){
 const plan=crossingPlan(state,edgeId,observedSource);
 if(!plan.ok)throw Error(plan.reason);
 return freeze({...clone(state),save:{...clone(state.save),level:plan.level,world:null},anchor:plan.anchor});
}
function reloadFixture(serialized){
 if(typeof serialized!=='string'||serialized.length>4_500_000)throw Error('Projection invalide.');
 return freeze(verify(JSON.parse(serialized)));
}
// Revert experimental state by returning exact source string, never writing it.
function rollbackFixture(state){verify(state);return state.source}
function forestLedger(credited){
 if(!Array.isArray(credited)||!credited.every(x=>typeof x==='string'))throw Error('Crédits invalides.');
 const known=new Set(credited);
 return freeze({gems:forestGemIds.map(j=>({j,id:'0:'+j,credited:known.has('0:'+j)})),
  loot:forestLoot.map(x=>({...x,credited:x.persistent?known.has(x.id):null}))});
}
const api=Object.freeze({projectFixture,crossingPlan,crossFixture,reloadFixture,rollbackFixture,forestLedger,forestGemIds,forestLoot,edges});
if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyMetroFixture=api;
})(typeof window==='undefined'?globalThis:window);
