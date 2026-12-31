;(function(root){
'use strict';
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
const yShift=360;
const oldRects=[['surface-a',[0,420,420,70]],['surface-a-r',[520,420,330,70]],['surface-r-c',[995,420,555,70]],['cliff',[1550,180,750,780]],['bottom',[0,820,1550,140]],['a-pillar-left',[400,490,20,250]],['a-pillar-right',[520,490,20,190]],['a-ledge1',[420,520,45,20]],['a-ledge2',[475,620,45,20]],['a-ledge3',[420,720,45,20]],['r-pillar-left',[830,490,20,250]],['r-pillar-right',[995,490,20,190]],['r-ledge1',[850,520,55,20]],['r-ledge2',[940,620,55,20]],['r-ledge3',[850,720,55,20]],['cavern-column',[680,490,55,130]],['cavern-ledge',[600,650,130,20]],['cavern-ground',[600,760,135,60]],['cavern-east-step',[1110,765,110,55]],['cavern-east-overhang',[1240,490,90,170]]];
const newRects=[['h-branch-lower',[2000,330,220,24]],['h-core',[790,110,1150,24]],['h-knot-a',[1180,72,65,38]],['h-knot-b',[1470,80,105,30]],['h-roof',[1010,0,130,24]],['h-west-reserve',[0,0,580,360]],['h-shaft-left',[580,134,40,546]],['h-shaft-right',[750,134,40,546]],['h-step1',[620,680,50,20]],['h-step2',[700,580,50,20]],['h-step3',[620,480,50,20]],['h-step4',[700,380,50,20]],['h-step5',[620,280,50,20]],['h-step6',[700,180,50,20]],['high1',[2080,150,180,24]],['high2',[2340,180,180,24]],['high3',[2600,210,180,24]],['high4',[2860,260,180,24]],['high5',[3100,340,150,24]],['high6',[3320,460,160,24]],['high7',[3180,600,130,24]],['s-floor',[2910,780,790,540]],['main1',[2430,620,180,60]],['main2',[2680,690,170,90]],['rescue-floor',[2300,940,610,380]],['rescue1',[2400,850,140,24]],['rescue2',[2650,850,130,24]]];
const shift=([x,y,w,h])=>[x,y+yShift,w,h];
const terrain=[...oldRects.filter(([id])=>!['cliff','bottom'].includes(id)).map(([id,rect])=>[id,shift(rect)]),...newRects].map(([id,rect])=>({id,rect,collision:'solid'}));
const s3Rects=[
 ['g-floor-west',[0,1180,900,140]],['g-floor-east',[1040,1180,510,140]],['g-approach',[1350,1125,130,20]],
 ['cliff-roof-a',[1550,540,200,290]],['cliff-roof-b',[1750,540,470,180]],['cliff-roof-c',[2220,540,80,240]],
 ['aquifer-entry',[1550,925,200,395]],['aquifer-cavity',[1750,1120,240,200]],['aquifer-step',[1990,900,230,420]],['aquifer-last',[2220,990,80,330]],
 ['service-step1',[900,1280,48,20]],['service-step2',[992,1380,48,20]],['service-floor',[0,1450,5100,210]],
 ['key-roof',[3700,0,500,670]],['crypt-entry',[3700,780,100,540]],['crypt-wall',[3950,670,250,650]],
 ['crypt-step1',[3800,880,50,20]],['crypt-step2',[3900,980,50,20]],['crypt-step3',[3800,1080,50,20]],['crypt-step4',[3900,1180,50,20]],['crypt-step5',[3800,1280,50,20]],['crypt-step6',[3900,1380,50,20]],
 ['arena-roof',[4200,0,900,1100]],['s-plate',[3425,690,100,22]],['s-crystal',[3600,605,85,24]]
];terrain.push(...s3Rects.map(([id,rect])=>({id,rect,collision:'solid'})));
terrain.push(...[['h-shutter',[620,440,130,20]],['service-gate',[1430,1320,40,130]],['key-gate',[3700,670,40,110]],['victory-gate',[4630,1100,40,350]]].map(([id,rect])=>({id,rect,collision:'gate'})));
const world={
 id:'metro-forest-graybox-3',revision:33,bounds:[0,0,5100,1660],regions:[
 ...[{id:'A',bounds:[0,0,600,550]},{id:'R',bounds:[600,0,600,550]},{id:'C0',bounds:[1200,0,350,550]},{id:'G',bounds:[0,550,1550,410]}].map(r=>({...r,bounds:shift(r.bounds)})),
 {id:'H',bounds:[0,0,2300,360]},{id:'C1',bounds:[1550,360,750,360]},{id:'G2',bounds:[1550,720,750,600]},{id:'S',bounds:[2300,0,1400,1320]},{id:'D0-crypt',bounds:[3700,0,500,1320]},{id:'D0-service',bounds:[0,1320,4200,340]},{id:'D1',bounds:[4200,0,430,1660]},{id:'E',bounds:[4630,0,470,1660]}],
 terrain,gates:[{id:'h-r',name:'Treuil des branches',terrainId:'h-shutter',openFrom:{region:'H',foot:[820,110],radius:48}},{id:'d0-g',name:'Treuil de la galerie',terrainId:'service-gate',openFrom:{region:'D0-service',foot:[1510,1450],radius:48}}],
 storyGates:{key:'key-gate',victory:'victory-gate'},
 anchors:{crateStart:[3395,780],crateEnd:[3560,780],plate:[3475,690],crystal:[3645,580],guardian:[4450,1404],refuge:[4160,1450],exit:[5065,1450],return:[4950,1450]},
 reserves:[{id:'plunge-depths',bounds:[0,1450,750,210],requires:'dive'},{id:'crystal-ravine',bounds:[2350,330,500,90],requires:'dash'},{id:'climb-trunks',bounds:[200,50,380,280],requires:'climb'},{id:'glide-cloister',bounds:[3500,120,900,530],requires:'glide'}],
 refuges:[
 ...[{id:'a-start',region:'A',foot:[38,420]},{id:'r-rest',region:'R',foot:[710,420]},{id:'g-rest',region:'G',foot:[300,820]},{id:'c-foot',region:'C0',foot:[1450,420]},{id:'c-crest',region:'C1',foot:[1620,180]}].map(r=>({...r,foot:[r.foot[0],r.foot[1]+yShift]})),
 {id:'h-rest',region:'H',foot:[950,110]},{id:'s-rest',region:'S',foot:[3500,780]},{id:'d0-rest',region:'D0-service',foot:[4160,1450]},{id:'e-rest',region:'E',foot:[4730,1450]}],
 features:[
 ...[{id:'stele',region:'A',foot:[116,420]},{id:'chest',region:'A',foot:[355,420]},{id:'merlin',region:'A',foot:[540,420]},{id:'g-fissure',region:'G',foot:[1350,820],status:'future',requires:'dive'},{id:'c-gust',region:'C1',foot:[2200,180],status:'future',requires:'dash'}].map(r=>({...r,foot:[r.foot[0],r.foot[1]+yShift]})),
 {id:'cliff',region:'C0',foot:[1510,780]},{id:'h-grimpe',region:'H',foot:[880,110],status:'future',requires:'climb'},{id:'s-paravoile',region:'S',foot:[3180,340],status:'future',requires:'glide'}],
 routePlan:[{from:'A',to:'R',gate:'base'},{from:'A',to:'G',gate:'base'},{from:'R',to:'G',gate:'base'},{from:'R',to:'C0',gate:'base'},{from:'C0',to:'C1',gate:'plume'},{from:'C1',to:'H',gate:'plume'},{from:'C1',to:'S',gate:'plume'},{from:'H',to:'S',gate:'plume'},{from:'H',to:'R',gate:'h-r',openFrom:'H'},{from:'G',to:'G2',gate:'plume'},{from:'G2',to:'S',gate:'plume'},{from:'S',to:'D0-crypt',gate:'key'},{from:'D0-crypt',to:'D0-service',gate:'base'},{from:'D0-service',to:'G',gate:'d0-g',openFrom:'D0-service'},{from:'D0-service',to:'D1',gate:'base'},{from:'D1',to:'E',gate:'victory'}]
};
const api=freeze(world);
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AcademyMetroForest=api;
})(typeof window!=='undefined'?window:globalThis);
