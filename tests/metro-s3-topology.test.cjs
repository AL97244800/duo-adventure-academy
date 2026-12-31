// Géométrie seule : composantes connexes du centre d'un corps 26x32,
// sans gravité et sans contrainte de saut. Un mur infranchissable ici
// ne peut être contourné par un pouvoir de déplacement normal.
// Ce test n'établit PAS la faisabilité physique des sauts ou le plaisir.
const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../modules/worlds/metro-geometry.js');
const world=require('../modules/worlds/metro-forest.js');
const geom=AcademyMetroGeometry.create(world);
function connectivity(openGateIds=[]){
 const [x,y,w,h]=world.bounds,xlo=x+13,xhi=x+w-13,ylo=y+16,yhi=y+h-16;
 const solids=world.terrain.filter(t=>t.collision!=='oneway'&&!(t.collision==='gate'&&openGateIds.includes(t.id)));
 const axis=(a,b,values)=>{const marks=[...new Set([a,b,...values.filter(v=>v>=a&&v<=b)])].sort((a,b)=>a-b);return marks.flatMap((v,i)=>i===marks.length-1?[v]:[v,(v+marks[i+1])/2])};
 const xs=axis(xlo,xhi,solids.flatMap(t=>[t.rect[0]-13,t.rect[0]+t.rect[2]+13])),
 ys=axis(ylo,yhi,solids.flatMap(t=>[t.rect[1]-16,t.rect[1]+t.rect[3]+16]));
 const free=new Uint8Array(xs.length*ys.length),opts={openGateIds:new Set(openGateIds)};
 for(let j=0;j<ys.length;j++)for(let i=0;i<xs.length;i++)free[j*xs.length+i]=geom.isFree({x:xs[i]-13,y:ys[j]-16,w:26,h:32},opts);
 // Each interval between exact configuration-space boundaries has constant occupancy.
 // Adjacent boundary/midpoint nodes therefore give axis-aligned continuous edges.
 const node=(cx,cy)=>{const nearest=(a,v)=>a.reduce((k,e,i)=>Math.abs(e-v)<Math.abs(a[k]-v)?i:k,0);
 return nearest(ys,cy)*xs.length+nearest(xs,cx)};
 const anchor=(foot)=>node(foot[0],foot[1]-16);
 const flood=foot=>{assert.ok(geom.isFree({x:foot[0]-13,y:foot[1]-32,w:26,h:32},opts),'ancre libre '+foot);const n=anchor(foot);assert.ok(free[n],'ancre voisine libre '+foot);const seen=new Uint8Array(free.length),q=[n];seen[n]=1;
 for(let head=0;head<q.length;head++){
 const k=q[head],i=k%xs.length,j=(k-i)/xs.length;
 for(const next of [i>0?k-1:-1,i+1<xs.length?k+1:-1,j>0?k-xs.length:-1,j+1<ys.length?k+xs.length:-1])if(next>=0&&free[next]&&!seen[next]){seen[next]=1;q.push(next)}
 }
 return foot=>!!seen[anchor(foot)];
 };
 return {flood};
}
test('S3 topologie des verrous : séparation conservatrice même sans gravité',()=>{
 assert.equal(world.revision,33);
 const closed=connectivity().flood([38,780]);
 assert.ok(closed([3500,780]),'sanctuaire dans la composante accessible');
 assert.equal(closed([4160,1450]),false,'refuge derrière clé/service fermé');
 assert.equal(closed([4450,1450]),false,'arène inaccessible avant clé');
 assert.equal(closed([4730,1450]),false,'E inaccessible avant victoire');
 const key=connectivity(['key-gate']).flood([38,780]);
 assert.ok(key([4160,1450]));assert.ok(key([4450,1450]));assert.equal(key([4730,1450]),false);
 const won=connectivity(['key-gate','victory-gate','service-gate']).flood([38,780]);
 assert.ok(won([4730,1450]));assert.ok(won([5065,1450]));
});
