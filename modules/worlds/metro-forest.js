;(function(root){
'use strict';
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
const yShift=360;
const oldRects=[['surface-a',[0,420,420,70]],['surface-a-r',[520,420,330,70]],['surface-r-c',[995,420,555,70]],['cliff',[1550,180,750,780]],['bottom',[0,820,1550,140]],['a-pillar-left',[400,490,20,250]],['a-pillar-right',[520,490,20,190]],['a-ledge1',[420,520,45,20]],['a-ledge2',[475,620,45,20]],['a-ledge3',[420,720,45,20]],['r-pillar-left',[830,490,20,250]],['r-pillar-right',[995,490,20,190]],['r-ledge1',[850,520,55,20]],['r-ledge2',[940,620,55,20]],['r-ledge3',[850,720,55,20]],['cavern-column',[680,490,55,130]],['cavern-ledge',[600,650,130,20]],['cavern-ground',[600,760,135,60]],['cavern-east-step',[1110,765,110,55]],['cavern-east-overhang',[1240,490,90,170]]];
const newRects=[['h-branch-lower',[2000,330,220,24]],['h-core',[790,110,1150,24]],['h-knot-a',[1180,72,65,38]],['h-knot-b',[1470,80,105,30]],['h-roof',[1010,0,130,24]],['h-west-reserve',[0,0,580,360]],['h-shaft-left',[580,134,40,546]],['h-shaft-right',[750,134,40,546]],['h-step1',[620,680,50,20]],['h-step2',[700,580,50,20]],['h-step3',[620,480,50,20]],['h-step4',[700,380,50,20]],['h-step5',[620,280,50,20]],['h-step6',[700,180,50,20]],['high1',[2030,150,230,24]],['high2',[2340,180,180,24]],['high3',[2600,210,180,24]],['high4',[2860,260,180,24]],['high5',[3100,340,150,24]],['high6',[3320,460,160,24]],['high7',[3180,600,130,24]],['s-floor',[2910,780,790,540]],['main1',[2430,620,180,60]],['main2',[2680,690,170,90]],['rescue-floor',[2300,940,610,380]],['rescue1',[2400,850,140,24]],['rescue2',[2650,850,130,24]]];
const shift=([x,y,w,h])=>[x,y+yShift,w,h];
const terrain=[...oldRects.map(([id,rect])=>[id,shift(rect)]),...newRects].map(([id,rect])=>({id,rect,collision:'solid'}));
terrain.push({id:'h-shutter',rect:[620,440,130,20],collision:'gate'});
const world={
 id:'metro-forest-graybox-2',revision:32,bounds:[0,0,3700,1320],regions:[
 ...[{id:'A',bounds:[0,0,600,550]},{id:'R',bounds:[600,0,600,550]},{id:'C0',bounds:[1200,0,350,550]},{id:'C1',bounds:[1550,0,750,550]},{id:'G',bounds:[0,550,1550,410]}].map(r=>({...r,bounds:shift(r.bounds)})),
 {id:'H',bounds:[0,0,2300,360]},{id:'S',bounds:[2300,0,1400,1320]}],
 terrain,gates:[{id:'h-r',name:'Treuil des branches',terrainId:'h-shutter',openFrom:{region:'H',foot:[820,110],radius:48}}],
 refuges:[
 ...[{id:'a-start',region:'A',foot:[38,420]},{id:'r-rest',region:'R',foot:[710,420]},{id:'g-rest',region:'G',foot:[300,820]},{id:'c-foot',region:'C0',foot:[1450,420]},{id:'c-crest',region:'C1',foot:[1620,180]}].map(r=>({...r,foot:[r.foot[0],r.foot[1]+yShift]})),
 {id:'h-rest',region:'H',foot:[950,110]},{id:'s-rest',region:'S',foot:[3500,780]}],
 features:[
 ...[{id:'stele',region:'A',foot:[116,420]},{id:'chest',region:'A',foot:[355,420]},{id:'merlin',region:'A',foot:[540,420]},{id:'g-fissure',region:'G',foot:[1350,820],status:'future',requires:'dive'},{id:'c-gust',region:'C1',foot:[2200,180],status:'future',requires:'dash'}].map(r=>({...r,foot:[r.foot[0],r.foot[1]+yShift]})),
 {id:'cliff',region:'C0',foot:[1510,780]},{id:'h-grimpe',region:'H',foot:[880,110],status:'future',requires:'climb'},{id:'s-paravoile',region:'S',foot:[3180,340],status:'future',requires:'glide'}],
 routePlan:[{from:'A',to:'R',gate:'base'},{from:'A',to:'G',gate:'base'},{from:'R',to:'G',gate:'base'},{from:'R',to:'C0',gate:'base'},{from:'C0',to:'C1',gate:'plume'},{from:'C1',to:'H',gate:'plume'},{from:'C1',to:'S',gate:'plume'},{from:'H',to:'S',gate:'plume'},{from:'H',to:'R',gate:'h-r',openFrom:'H'}]
};
const api=freeze(world);
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AcademyMetroForest=api;
})(typeof window!=='undefined'?window:globalThis);
