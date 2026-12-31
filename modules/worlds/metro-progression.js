(function(root){
'use strict';
// Machine pure pour raccourcis physiques : ne lit/écrit ni profil ni stockage.
// La décision d'ouvrir est une action locale, enregistrée par le moteur existant.
const idOK=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(s);
const distance=(x,y,[a,b,w,h])=>Math.hypot(Math.max(a-x,0,x-a-w),Math.max(b-y,0,y-b-h));
const owns=(rewards,key)=>rewards instanceof Set?rewards.has(key):Array.isArray(rewards)&&rewards.includes(key);
const gateKey=id=>'metro31:gate:'+id+':open';
const positiveRect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[2]>0&&r[3]>0;
const inside=([x,y,w,h],[a,b,c,d])=>x>=a&&y>=b&&x+w<=a+c&&y+h<=b+d;
const overlaps=([x,y,w,h],[a,b,c,d])=>x<a+c&&x+w>a&&y<b+d&&y+h>b;
const contains=(r,x,y)=>x>=r[0]&&x<r[0]+r[2]&&y>=r[1]&&y<r[1]+r[3];
function create(world,geometry){
 if(!Number.isSafeInteger(world?.revision)||world.revision<=0||!geometry||!Array.isArray(world.regions)||!Array.isArray(world.terrain))throw TypeError('Progression géographique invalide');
 const byRegion=new Map(world.regions.map(r=>[r.id,r]));
 const terrain=new Map(world.terrain.map(t=>[t.id,t]));
 if(world.gates!=null&&(!Array.isArray(world.gates)||world.gates.length>100))throw TypeError('Raccourcis invalides');
 const used=new Set(),ids=new Set();
 const gates=Object.freeze((world.gates||[]).map(g=>{
   const t=terrain.get(g?.terrainId),f=g?.openFrom,region=f&&byRegion.get(f.region),radius=f?.radius??35;
   if(!idOK(g?.id)||ids.has(g.id)||!t||t.collision!=='gate'||used.has(t.id)||!region||
      !Array.isArray(f.foot)||f.foot.length!==2||!f.foot.every(Number.isFinite)||
      !geometry.standable(...f.foot)||!geometry.standable(...f.foot,{openGateIds:new Set([t.id])})||geometry.locate(f.foot[0],f.foot[1]-16)!==region.id||
      !Number.isFinite(radius)||radius<8||radius>60||distance(f.foot[0],f.foot[1]-16,t.rect)>500)
      throw TypeError('Mécanisme de raccourci invalide : '+g?.id);
   ids.add(g.id);used.add(t.id);
   return Object.freeze({id:g.id,terrainId:t.id,rect:Object.freeze(t.rect.slice()),region:region.id,foot:Object.freeze(f.foot.slice()),radius,name:g.name||'Raccourci',rewardKey:gateKey(g.id)});
 }));
 const story=world.storyGates??{};
 if(typeof story!=='object'||Array.isArray(story)||Object.keys(story).some(k=>!['key','victory'].includes(k)))throw TypeError('Verrous narratifs invalides');
 for(const id of Object.values(story)){if(!idOK(id)||used.has(id)||terrain.get(id)?.collision!=='gate')throw TypeError('Verrou narratif invalide');used.add(id)}
 if(world.terrain.some(t=>t.collision==='gate'&&!used.has(t.id)))throw TypeError('Raccourci sans mécanisme');
 // Cartographie progressive: cellules dérivées des régions du même monde,
 // ou cellules explicites validées. Les IDs sont révisionnés; aucun ancien
 // drapeau de salle visitée n'expose automatiquement une nouvelle géométrie.
 let raw=world.mapCells;
 if(raw==null){raw=[];for(const r of world.regions){const [x,y,w,h]=r.bounds;for(let j=0;j<h;j+=192)for(let i=0;i<w;i+=256)raw.push({id:r.id.toLowerCase()+'-'+i/256+'-'+j/192,region:r.id,bounds:[x+i,y+j,Math.min(256,w-i),Math.min(192,h-j)]})}}
 if(!Array.isArray(raw)||!raw.length||raw.length>5000)throw TypeError('Cellules cartographiques invalides');
 const ci=new Set(),cells=Object.freeze(raw.map(c=>{
   const r=byRegion.get(c?.region);
   if(!idOK(c?.id)||ci.has(c.id)||!r||!positiveRect(c.bounds)||!inside(c.bounds,r.bounds))throw TypeError('Cellule cartographique invalide : '+c?.id);
   ci.add(c.id);return Object.freeze({id:c.id,region:c.region,bounds:Object.freeze(c.bounds.slice()),key:'metro'+world.revision+':cell:'+c.id})
 }));
 // Validation des cellules: aucune superposition pouvant fausser le brouillard.
 for(let i=0;i<cells.length;i++)for(let j=i+1;j<cells.length;j++)if(overlaps(cells[i].bounds,cells[j].bounds))throw TypeError('Cellules cartographiques superposées');
 const openGateIds=rewards=>new Set(gates.filter(g=>owns(rewards,g.rewardKey)).map(g=>g.terrainId));
 const cellAt=(x,y)=>cells.find(c=>contains(c.bounds,x,y))||null;
 function nearGate(p,rewards){
   if(!p||p.dead||p.ground!==true||!Number.isFinite(p.x)||!Number.isFinite(p.y))return null;
   const body={x:p.x,y:p.y,w:26,h:32},cx=p.x+13,feet=p.y+32;
   const region=geometry.locate(cx,p.y+16);
   const g=gates.find(g=>!owns(rewards,g.rewardKey)&&g.region===region&&Math.abs(cx-g.foot[0])<=g.radius&&Math.abs(feet-g.foot[1])<=10);
   if(!g)return null;const opts={openGateIds:openGateIds(rewards)};
   return geometry.isFree(body,opts)&&geometry.standable(cx,feet,opts)?g:null;
 }
 function activation(p,rewards,id){const g=nearGate(p,rewards);return g&&g.id===id?g.rewardKey:null}
 return Object.freeze({gates,cells,openGateIds,cellAt,nearGate,activation})
}
const api=Object.freeze({create,gateKey});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AcademyMetroProgression=api;
})(typeof window==='undefined'?globalThis:window);
