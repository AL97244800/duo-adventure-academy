(function(root){'use strict';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const strs=x=>Array.isArray(x)&&x.every(y=>typeof y==='string');
const finite=(o,keys)=>keys.every(k=>Number.isFinite(o[k]));
const optionalNumbers=(o,keys)=>keys.every(k=>!Object.hasOwn(o,k)||Number.isFinite(o[k]));
const counters=(o,keys)=>keys.every(k=>!Object.hasOwn(o,k)||Number.isSafeInteger(o[k])&&o[k]>=0);
const optionalBooleans=(o,keys)=>keys.every(k=>!Object.hasOwn(o,k)||typeof o[k]==='boolean');
const list=(v,check)=>Array.isArray(v)&&v.length<=5000&&v.every(x=>obj(x)&&check(x));
const bossLevels=[3,5,9];
// Validate the dynamic snapshot separately from durable progression. Incompatibility
// or corruption must never erase money, powers, history or unique rewards.
function validWorld(w,level){
  if(!obj(w)||w.level!==level||!Number.isInteger(level)||level<0||level>=10||
    !optionalNumbers(w,['revision','tick','cam','wait'])||!optionalBooleans(w,['gate'])||
    (w.mode!=null&&!['play','next','victory'].includes(w.mode))||(w.mode==='victory'&&level!==9)||
    !counters(w,['revision','tick','wait'])||(w.cam!=null&&w.cam<0))return false;
  if(!list(w.platforms,p=>finite(p,['x','y','w','h','bx','by','dx','dy'])&&p.w>0&&p.h>0&&optionalNumbers(p,['ax','ay'])&&counters(p,['timer','down'])&&optionalBooleans(p,['fragile','moving','nokiBridge'])&&(!p.moving||finite(p,['ax','ay']))&&(!Object.hasOwn(p,'restoredId')||typeof p.restoredId==='string')))return false;
  const index=i=>Number.isInteger(i)&&i>=-1&&i<w.platforms.length;
  const h=w.hero;
  if(!obj(h)||!finite(h,['x','y','vx','vy','hp','dead','safe','regen','face','cd','dash','slash','ac','jumps','shield','anim'])||h.hp<0||!Number.isInteger(h.dead)||h.dead<0||h.dead>180||![1,-1].includes(h.face)||!Array.isArray(h.checkpoint)||h.checkpoint.length!==2||!h.checkpoint.every(Number.isFinite)||!index(h.onIndex)||typeof h.ground!=='boolean'||!optionalNumbers(h,['crateX','secretHP'])||!counters(h,['dead','safe','regen','cd','dash','slash','ac','jumps','shield','slow','magicCD','healCD','diveCD','portalCD','secretHit','poison','forestBossHP','forestBossClock'])||!optionalBooleans(h,['climbing','diving','magicStrike','bossHit','duelHit'])||!['crateRoom','secretFight'].every(k=>h[k]==null||typeof h[k]==='string'))return false;
  if(!list(w.enemies,e=>finite(e,['x','y','bx','by','hp','max','hit','phase'])&&e.max>0&&typeof e.type==='string'&&typeof e.alive==='boolean'&&typeof e.flying==='boolean'&&index(e.onIndex)&&optionalNumbers(e,['vx','vy'])&&counters(e,['hit','phase'])&&(!Object.hasOwn(e,'dir')||[-1,1].includes(e.dir))&&(e.flying||finite(e,['vy','dir']))&&optionalBooleans(e,['ground'])))return false;
  const collectible=g=>finite(g,['x','y'])&&Number.isInteger(g.j)&&g.j>=0&&typeof g.got==='boolean';
  if(!list(w.gems,collectible)||!list(w.loot,g=>collectible(g)&&['ore','chest','heal'].includes(g.kind)))return false;
  const b=w.boss;
  if(bossLevels.includes(level)){
    if(!obj(b)||!finite(b,['x','y','w','h','hp','max','vy','clock','serial','hit','dir'])||b.w<=0||b.h<=0||b.max<=0||b.hp<0||![-1,1].includes(b.dir)||!counters(b,['clock','serial','hit'])||((w.mode||'play')==='play')!==(b.hp>0)||typeof b.ground!=='boolean'||!['walk','roots','wave','roll','whip','seeds','laser','meteor','blink','vortex','icicles','freeze','pillars','mirror'].includes(b.action)||(b.target!=null&&(!obj(b.target)||!finite(b.target,['x','y']))))return false;
  }else if(b!=null)return false;
  if(w.shots!=null&&!list(w.shots,s=>finite(s,['x','y','age','life'])&&Number.isSafeInteger(s.age)&&Number.isSafeInteger(s.life)&&s.life>0&&optionalNumbers(s,['vx','vy','r','w','h'])&&(!['meteor','icicle'].includes(s.type)||Number.isFinite(s.vy))&&(!Object.hasOwn(s,'vx')||Number.isFinite(s.vy))&&(['root','laser','breath','pillar'].includes(s.type)?finite(s,['w','h'])&&s.w>0&&s.h>0:['feather','arrow','fire','wave','shard','seed','meteor','icicle','blinkmark','explosion','vortex'].includes(s.type)&&Number.isFinite(s.r)&&s.r>0)))return false;
  return true;
}
function validateTransfer(v){
  if(!obj(v)||v.format!=='duo-adventure-academy'||v.version!==1||!obj(v.profile)||typeof v.profile.name!=='string'||!obj(v.save))throw Error('Format de sauvegarde inconnu.');
  const d=v.save;
  if(!validSave(d)||!obj(d.history)||!obj(d.ore)||!obj(d.art)||![d.forged,d.owned,d.credited].every(strs)||!validRewards(d.rewards))throw Error('Sauvegarde incomplète ou invalide.');
  if(d.world!=null&&!validWorld(d.world,d.level)){
    const w=d.world;
    // Until V0.7k, schema 2 stored the referenced platform as hero.on.
    // Normalise only this documented historical shape, never a broken onIndex.
    const h=w?.hero,controls={col:'#58cfff',left:'a',right:'d',up:'w',down:'s',attack:'f',rush:'g'};
    if(d.schema===2&&obj(w)&&obj(h)&&!Object.hasOwn(h,'onIndex')&&
      Object.entries(controls).every(([k,value])=>h[k]===value)&&Array.isArray(w.platforms)){
      const on=h.on,fields=['x','y','w','h','bx','by'];
      const index=obj(on)&&finite(on,fields)?w.platforms.findIndex(p=>obj(p)&&fields.every(k=>p[k]===on[k])):-1;
      if((on==null&&(!h.ground||h.dead>0))||index>=0){
        const hero={...h,onIndex:index};delete hero.on;
        const migrated={...w,hero};
        if(validWorld(migrated,d.level))return {...v,save:{...d,world:migrated},legacyPosition:true};
        // A historic boss could be defeated before its required power (0.6.5).
        // Verify all other fields and recover durable progress from that state.
        if(bossLevels.includes(d.level)&&w.mode==='play'&&w.boss?.hp===0&&validWorld({...migrated,mode:'next'},d.level))return {...v,save:{...d,world:null},legacyPosition:true};
      }
    }
    throw Error('État du monde invalide.');
  }
  return v;
}

function profileKey(id){return id==='legacy'?'academy-game04':'academy-game04-'+id}
// Older saves may omit fields, but malformed fields must not mask a valid backup.
// Historic boss rewards use numeric level IDs. Keep them unchanged for rollback.
function validRewards(v){return Array.isArray(v)&&v.every(x=>typeof x==='string'||[3,5,9].includes(x))}
function validSave(v){
  return obj(v)&&Number.isFinite(v.money)&&v.money>=0&&Number.isInteger(v.level)&&v.level>=0&&v.level<10
    &&['forged','owned','credited'].every(p=>v[p]==null||(Array.isArray(v[p])&&v[p].every(x=>typeof x==='string')))
    &&(v.rewards==null||validRewards(v.rewards))
    &&['ore','art'].every(p=>v[p]==null||obj(v[p])&&Object.values(v[p]).every(x=>Number.isFinite(x)&&x>=0))
    &&(v.history==null||obj(v.history)&&Object.values(v.history).every(h=>obj(h)&&typeof h.ok==='boolean'&&Number.isFinite(h.tries)));
}
function readSave(storage,key){for(const k of [key,key+'-backup']){try{const v=JSON.parse(storage.getItem(k)||'null');if(validSave(v))return v}catch(e){}}return null}
// Do not rotate a corrupt primary into the only good backup. Write backup first;
// if either write fails, let the caller report that the save was unsuccessful.
function writeSave(storage,key,raw,decorate){
  const next=JSON.parse(raw);
  if(!validSave(next))throw Error('Sauvegarde invalide.');
  const worldSaved=next.world==null||validWorld(next.world,next.level);
  if(!worldSaved){next.world=null;raw=JSON.stringify(next)}
  const previous=storage.getItem(key);
  // D51: the new primary contains the metadata of this exact successful
  // write. No second metadata key can advance if primary setItem fails.
  // Backup remains the previous byte-exact snapshot. Its rotation happens
  // first (legacy behavior); if primary fails, the old primary is unchanged.
  if(decorate!==undefined){
    if(typeof decorate!=='function'||!root.AcademySaveMeta51)throw Error('Métadonnées indisponibles.');
    const backupRaw=storage.getItem(key+'-backup');let rotate=false,old=null;
    try{old=JSON.parse(previous);if(!validSave(old)||old.world!=null&&!validWorld(old.world,old.level))old=null}catch(e){}
    if(old){let fullBackup=false;try{const b=JSON.parse(backupRaw);fullBackup=validSave(b)&&b.world!=null&&validWorld(b.world,b.level)}catch(e){}rotate=old.world!=null||!fullBackup}
    const meta=decorate({previousRaw:previous,backupRaw,rotate});
    if(!root.AcademySaveMeta51.validate(meta))throw Error('Métadonnées de sauvegarde invalides.');
    next.saveMeta51=meta;raw=JSON.stringify(next);
    if(rotate)storage.setItem(key+'-backup',previous);
    storage.setItem(key,raw);return worldSaved;
  }
  if(previous&&previous!==raw){let valid=false;try{const old=JSON.parse(previous);valid=validSave(old)&&(old.world==null||validWorld(old.world,old.level))}catch(e){}if(valid){const old=JSON.parse(previous);let fullBackup=false;try{const backup=JSON.parse(storage.getItem(key+'-backup')||'null');fullBackup=validSave(backup)&&backup.world!=null&&validWorld(backup.world,backup.level)}catch(e){}if(old.world!=null||!fullBackup)storage.setItem(key+'-backup',previous);}}
  storage.setItem(key,raw);
  return worldSaved;
}
root.AcademySaves=Object.freeze({validateTransfer,validWorld,profileKey,readSave,writeSave});
})(typeof window==='undefined'?globalThis:window);
