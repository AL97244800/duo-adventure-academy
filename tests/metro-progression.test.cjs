const {test}=require('node:test');const assert=require('node:assert/strict');
require('../modules/worlds/metro-geometry.js');const progress=require('../modules/worlds/metro-progression.js');
function fixture(){return {revision:32,bounds:[0,0,500,200],regions:[{id:'R',bounds:[0,0,250,200]},{id:'H',bounds:[250,0,250,200]}],terrain:[{id:'base',rect:[0,160,500,40],collision:'solid'},{id:'closed',rect:[240,0,20,160],collision:'gate'},{id:'future-crack',rect:[400,110,70,20],collision:'fragile'}],gates:[{id:'h-r',terrainId:'closed',openFrom:{region:'H',foot:[285,160]}}]}}
function make(w=fixture()){const g=AcademyMetroGeometry.create(w);return {g,p:progress.create(w,g)}}
const actor=(cx,y=160)=>({x:cx-13,y:y-32,ground:true});
test('gate is a distinct solid: fragile disable flag cannot open it; open state cannot remove solids/fragile',()=>{
 const {g,p}=make(),x=actor(200);
 assert.equal(g.move(x,100,0).x,214);
 assert.equal(g.move(x,100,0,{disabledIds:new Set(['closed'])}).x,214);
 assert.equal(g.move(x,100,0,{openGateIds:p.openGateIds(new Set(['cleared:0','branch:0:2:mechanism','metro32:gate:h-r:open','closed','metro31:gate:wrong:open']))}).x,214);
 const key=progress.gateKey('h-r'),opts={openGateIds:p.openGateIds(new Set([key,'future-crack','base']))};
 assert.equal(g.move(x,100,0,opts).x,287);
 assert.equal(g.move(actor(430,100),0,100,opts).y,78);
 assert.equal(g.move(actor(300,120),0,100,opts).y,128);
 assert.equal(g.move(actor(300),-100,0,opts).x,187)
});
test('activation only standing at H side, never R, far H, airborne, dead, wrong ID; pure no mutation',()=>{
 const {p}=make(),r=new Set(['cleared:0']);
 assert.equal(p.activation(actor(220),r,'h-r'),null);
 assert.equal(p.activation(actor(340),r,'h-r'),null);
 assert.equal(p.activation({...actor(285),ground:false},r,'h-r'),null);assert.equal(p.activation(actor(250),r,'h-r'),null);
 assert.equal(p.activation({...actor(285),dead:3},r,'h-r'),null);
 assert.equal(p.activation(actor(285),r,'wrong'),null);
 assert.equal(p.activation(actor(285),r,'h-r'),progress.gateKey('h-r'));
 assert.deepEqual([...r],['cleared:0']);
 r.add(progress.gateKey('h-r'));assert.equal(p.activation(actor(285),r,'h-r'),null)
});
test('reject invalid gate schema: missing, wrong collision, duplicate terrain, wrong region/foot, remote anchor',()=>{
 for(const bad of [
   w=>w.gates=[],w=>w.terrain[1].collision='solid',w=>w.gates.push({...w.gates[0],id:'copy'}),w=>w.gates[0].openFrom.region='R',
   w=>w.gates[0].openFrom.foot=[250,160],w=>w.gates[0].openFrom.foot=[285,130],w=>w.gates[0].openFrom.foot=[460,160],w=>w.gates[0].id='@evil',w=>w.gates[0].openFrom.radius=200
 ]){const w=fixture();bad(w);assert.throws(()=>make(w),/Raccourci|raccourci/)}
});
test('map reveal keys are revision specific, derived from actual cells; no overlap, no implicit old visit',()=>{
 const {p}=make();assert.equal(p.cells.length,4);const a=p.cellAt(25,145),b=p.cellAt(300,145);assert.equal(a.region,'R');assert.equal(b.region,'H');assert.notEqual(a.key,b.key);assert.equal(p.cellAt(-5,145),null);assert.ok(a.key.startsWith('metro32:cell:'));assert.ok(!['metro31:visit:R','forest:room:R:visited'].includes(a.key));
 const w=fixture();w.revision=33;assert.notEqual(make(w).p.cellAt(25,145).key,a.key);
 w.mapCells=[{id:'one',region:'R',bounds:[0,0,100,100]},{id:'two',region:'R',bounds:[20,20,100,100]}];assert.throws(()=>make(w),/superposées/)
});
test('story gates are never opened by shortcut or flag strings in the generic mechanism',()=>{
 const w=fixture();w.storyGates={key:'seal',victory:'victory'};w.terrain.push({id:'seal',rect:[350,0,10,160],collision:'gate'},{id:'victory',rect:[470,0,10,160],collision:'gate'});
 const {p}=make(w);const flags=new Set(['forest:gate:opened','forest:donjon:guardian','cleared:0',progress.gateKey('seal'),progress.gateKey('victory')]);
 assert.deepEqual([...p.openGateIds(flags)],[]);assert.equal(p.activation(actor(330),flags,'seal'),null);assert.equal(p.activation(actor(450),flags,'victory'),null);
 for(const storyGates of [{key:'closed'},{key:'absent'},{key:'seal',victory:'seal'}, {extra:'seal'}])assert.throws(()=>make({...w,storyGates}),/Verrou/);
});
