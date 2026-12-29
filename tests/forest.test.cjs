const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const forest=require('../modules/worlds/forest.js');
const context=vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../modules/worlds/levels.js'),'utf8'),context);
const level=context.window.AcademyWorlds.levels[0];
const graphCopy=graph=>JSON.parse(JSON.stringify({rooms:graph.rooms,edges:graph.edges}));
const edge=(g,id)=>g.edges.find(e=>e.id===id);
const reachable=(g,owned=[],rewards=[])=>{
 const seen=new Set(['A']);let changed=true;
 while(changed){changed=false;for(const e of g.edges)if(seen.has(e.from)&&!seen.has(e.to)&&g.canTraverse(e,{owned,rewards})){seen.add(e.to);changed=true;}}
 return [...seen].sort();
};

test('forêt : module autonome navigateur et CommonJS, catalogue immuable',()=>{
 const sandbox=vm.createContext({window:{}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../modules/worlds/forest.js'),'utf8'),sandbox);
 assert.equal(sandbox.window.AcademyForest.revision,1);
 assert.equal(sandbox.window.AcademyForest.adult.revision,2);
 assert.deepEqual(forest.rooms.map(r=>r.id).sort(),['A','C','D','G','H','R','S']);
 assert.ok(Object.isFrozen(forest.rooms)&&Object.isFrozen(forest.rooms[0].bounds)&&Object.isFrozen(forest.edges[0].arrival));
 assert.ok(Object.isFrozen(forest.adult.edges));
 assert.notEqual(forest.edges,forest.adult.edges);
});
test('forêt : deux graphes à indices historiques et falaise révisée, portes et arrivées en sûreté',()=>{
 const before=JSON.stringify(level);
 assert.equal(level.revision,7);assert.equal(level.mainWidth,5140);assert.equal(level.w,9940);
 for(const g of [forest,forest.adult])assert.deepEqual(g.validate(level),{ok:true,errors:[]});
 assert.equal(JSON.stringify(level),before);
 const source=level.branches;
 for(const [id,b] of [['R-H',0],['C-G',1],['D-S',2]]){
  assert.deepEqual(edge(forest,id).at,Array.from(source[b].entry));
  assert.deepEqual(edge(forest,id).arrival,[source[b].base+35,420]);
 }
 assert.deepEqual(edge(forest,'G-C-secours').at,[source[1].base+48,875]);
 assert.equal(edge(forest,'H-G-cycle').legacyCycle,true);
 assert.ok(forest.adult.edges.every(e=>!e.oneWay));
});
test('forêt : localiser le centre, distinguer les vides et ne pas téléporter les passages continus',()=>{
 for(const [x,id] of [[0,'A'],[679.9,'A'],[680,'R'],[2199,'R'],[2200,'C'],[3840,'D'],[5139,'D'],[5140,null],[5940,'H'],[6740,null],[7540,'G'],[8340,null],[9140,'S'],[9940,null],[-1,null],[NaN,null],['680',null]])assert.equal(forest.locate(x),id);
 assert.equal(forest.getRoom('__proto__'),null);
 assert.equal(forest.crossing('A','R').threshold,680);
 assert.equal(forest.crossing('R','C').physical,true);
 assert.equal(forest.crossing('R','G'),null);
 assert.deepEqual(forest.transition('R',680,420,{}),{status:'none'});
 assert.deepEqual(forest.transition('H',810,330,{owned:['jump']}),{status:'none'});
});
test('forêt : garde et retour legacy par portes, aucun raccourci sans relique',()=>{
 const locked=forest.transition('R',810,330);
 assert.equal(locked.status,'locked');assert.equal(locked.edge.requiredPower,'jump');assert.equal(locked.edge.seenReward,'branch:0:0:seen');
 const enter=forest.transition('R',810,330,{owned:new Set(['jump'])});
 assert.equal(enter.status,'open');assert.equal(enter.roomId,'H');assert.deepEqual(enter.arrival,[5975,420]);assert.equal(enter.edge.visitReward,'branch:0:0:visit');
 enter.arrival[0]=0;assert.equal(edge(forest,'R-H').arrival[0],5975);
 assert.equal(forest.transition('H',5988,420).roomId,'R');
 assert.equal(forest.transition('G',7588,875).roomId,'C');
 assert.equal(forest.transition('H',6630,115).status,'none');
 assert.equal(forest.transition('H',6630,115,{rewards:['branch:0:0:relic']}).roomId,'R');
 assert.equal(forest.transition('H',6675,245,{devMode:true}).status,'locked');
 assert.equal(forest.transition('H',6675,245,{devMode:true,rewards:['branch:0:0:relic']}).roomId,'G');
 for(const portalCD of [1,-1,NaN])assert.equal(forest.transition('H',5988,420,{portalCD}).status,'none');
});
test('forêt adulte : G libre, sanctuaire avec Plume et donjon après clé',()=>{
 const g=forest.adult;
 assert.deepEqual(reachable(forest),['A','R']);assert.deepEqual(reachable(g),['A','G','R']);
 assert.deepEqual(reachable(g,['jump']),['A','C','G','H','R','S']);
 assert.deepEqual(reachable(g,['jump'],['forest:gate:opened']),['A','C','D','G','H','R','S']);
 assert.deepEqual(reachable(g,['jump'],['cleared:0']),['A','C','D','G','H','R','S']);
 assert.equal(g.canTraverse(g.crossing('C','D'),{owned:['jump'],devMode:true}),false);
 assert.equal(g.canTraverse(g.crossing('D','C')),true);
 const main=g.getRoom('S').features.find(f=>f.id==='mainGate');assert.equal(main.reward,'forest:gate:opened');assert.equal(main.optional,false);assert.equal(main.requiredPower,undefined);
 assert.equal(g.transition('R',810,330).roomId,'G');assert.equal(g.transition('G',7588,875).roomId,'R');
 for(const [x,y,to] of [[2485,100,'H'],[3000,420,'S']]){assert.equal(g.transition('C',x,y).status,'locked');assert.equal(g.transition('C',x,y,{owned:['jump']}).roomId,to);}
 assert.equal(g.transition('H',5988,420).roomId,'C');assert.equal(g.transition('S',9188,420).roomId,'C');
 assert.equal(g.getRoom('H').features.find(f=>f.id==='guardian').optional,true);
 const seal=g.getRoom('S').features.find(f=>f.id==='seal');assert.equal(seal.requiredPower,'dive');assert.equal(seal.optional,true);
 assert.ok(g.edges.every(e=>e.requiredReward!=='branch:0:0:guardian'&&e.requiredReward!=='branch:0:2:mechanism'));
});
test('forêt adulte : raccourci H-R bidirectionnel après relique, G-S facultatif',()=>{
 const g=forest.adult,canopy=['branch:0:0:relic'],roots=['branch:0:1:relic'];
 assert.equal(g.transition('H',6675,245).status,'locked');assert.equal(g.transition('R',1500,420).status,'locked');
 assert.equal(g.transition('H',6675,245,{rewards:canopy}).roomId,'R');assert.equal(g.transition('R',1500,420,{rewards:canopy}).roomId,'H');
 assert.equal(g.transition('G',8275,745,{owned:['jump']}).status,'locked');assert.equal(g.transition('G',8275,745,{rewards:roots}).status,'locked');
 assert.equal(g.transition('G',8275,745,{rewards:roots,owned:['jump']}).roomId,'S');assert.equal(g.transition('S',9875,245,{rewards:roots}).roomId,'G');
});
test('forêt : contrôles négatifs du validateur (collision, chevauchement, retour absent, destination inconnue)',()=>{
 const g=forest.adult;
 for(const change of [
  x=>{x.rooms[1].id='A';},
  x=>{x.rooms[1].bounds.minX=600;},
  x=>{x.edges.find(e=>e.id==='C-S').arrival=[9175,200];},
  x=>{x.edges.find(e=>e.id==='C-S').at=[3480,420];},
  x=>{x.edges.find(e=>e.id==='C-S').to='Z';},
  x=>{x.edges=x.edges.filter(e=>!(e.from==='S'&&e.to==='C'));},
  x=>{x.edges.find(e=>e.id==='C-S').requiredPower='grappin';}
 ]){const bad=graphCopy(g);change(bad);const r=g.validate(level,bad);assert.equal(r.ok,false);assert.ok(r.errors.length>0);}
});

test('gems forêt : 56 identifiants historiques préservés après modification des deux appuis',()=>{
 const gems=forest.adult.gems;assert.equal(gems.length,56);assert.deepEqual(gems.map(g=>g.id),Array.from({length:56},(_,i)=>i));
 assert.deepEqual(gems[5],{id:5,x:2260,y:91});assert.deepEqual(gems[6],{id:6,x:2700,y:91});assert.deepEqual(gems[7],{id:7,x:2940,y:386});assert.deepEqual(gems[20],{id:20,x:1620,y:276});assert.deepEqual(gems[55],{id:55,x:9850,y:211});
 for(const g of gems)assert.ok(Number.isFinite(g.x)&&Number.isFinite(g.y)&&forest.locate(g.x));
});

test('forêt : les trois pièges conservés reposent sur le sol, aucun pic ne traverse un mur plein',()=>{
 const spikes=JSON.parse(JSON.stringify(level.spikes));
 assert.deepEqual(spikes,[[1120,420,48],[1640,420,48],[4540,420,64]]);
 const intersects=(a,b)=>a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
 for(const [x,y,w] of spikes){
  assert.ok(level.p.some(([px,py,pw])=>py===y&&px<=x&&px+pw>=x+w));
  assert.ok(!level.walls.some(b=>intersects([x,y-18,w,18],b)));
 }
 assert.deepEqual(JSON.parse(JSON.stringify(level.walls)),[[2200,125,560,335],[3370,185,400,275]]);
 for(const wall of level.walls)assert.ok(level.p.some(p=>JSON.stringify(p)===JSON.stringify(wall)));
 assert.equal(level.revision,7);
});
