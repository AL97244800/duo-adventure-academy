const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;const Meta=require('../modules/saves/save-meta51.js');global.AcademySaveMeta51=Meta;require('../modules/saves/storage.js');
const S=AcademySaves,key='academy-game04',binding={profileId:'legacy',sourceKind:'play',edition:'aventurier51'};
const day=Date.parse('2027-01-01T14:00:00Z'),oldPayload={schema:2,difficulty:'expert',world:null,level:0,money:23,ore:{Fer:4},art:{},forged:['iron'],owned:['jump'],weapon:'iron',climb:false,credited:['0:5'],rewards:['visited:0'],history:{'tenir|infinitif passé|0':{ok:true,tries:1,independent:true}},jan15State:{events:[{cardId:'tenir|infinitif passé|0',day:'2026-12-31',outcome:'autonomous',mode:'practice',rule:null}],seen:[]}};
const raw=JSON.stringify(oldPayload),parseMeta=raw=>JSON.parse(raw).saveMeta51;
let ids=0;const uuid=()=>('00000000-0000-4000-8000-'+String(++ids).padStart(12,'0'));
function clock(w=day,previous=null,newAdventure=true,b=binding,previousFromBackup=false){let wall=w,mono=0;const session=Meta.createSession({binding:b,previous,previousFromBackup,newAdventure,wallNow:()=>wall,monoNow:()=>mono,randomUUID:uuid});return {session,wall(t){wall=t},frame(t,on=true){mono=t;return session.sample(on)},interrupt:session.interrupt};}
function fake(primary=null,backup=null){const map=new Map([['legacy-other','SOURCE FICTIVE']]);if(primary!==null)map.set(key,primary);if(backup!==null)map.set(key+'-backup',backup);let bad=null;const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(k===bad)throw new Error('Quota fictif');map.set(k,String(v));},removeItem:k=>map.delete(k)};return {map,storage,fail(k){bad=k}};}
function save(c,f,kind='automatic',payload=raw){let ticket;try{const ok=S.writeSave(f.storage,key,payload,args=>{ticket=c.session.prepare({...args,kind});return ticket.metadata});c.session.commit(ticket);return ok}catch(e){c.session.abort(ticket);throw e}}
const meta=f=>parseMeta(f.map.get(key));
test('D51 nouveau profil : première sauvegarde réelle seule, date/session, durée, identité et rotation exacte',()=>{
 const c=clock(),f=fake();c.frame(0);c.frame(350);c.wall(day+1000);
 assert.equal(c.session.current(),null);assert.equal(save(c,f),true);
 const a=meta(f),before=f.map.get(key);assert.equal(a.origin,'new');assert.equal(a.createdAt,'2027-01-01T14:00:01.000Z');assert.equal(a.lastSessionStartedAt,'2027-01-01T14:00:00.000Z');assert.equal(a.lastSavedAt,a.createdAt);assert.equal(a.observedPlayMs,350);assert.equal(a.playTimeComplete,true);assert.equal(a.sequence,1);assert.equal(a.backup,null);assert.equal(c.session.pending(),0);
 c.frame(450);c.wall(day+2000);save(c,f,'manual');const b=meta(f);assert.equal(b.adventureId,a.adventureId);assert.equal(b.sessionId,a.sessionId);assert.equal(b.createdAt,a.createdAt);assert.equal(b.sequence,2);assert.equal(b.observedPlayMs,450);assert.equal(b.saveKind,'manual');assert.equal(f.map.get(key+'-backup'),before);assert.deepEqual(b.backup,{snapshotId:Meta.snapshotId(a),savedAt:a.lastSavedAt,copiedAt:b.lastSavedAt});assert.equal(f.map.get('legacy-other'),'SOURCE FICTIVE');
 const d=Meta.display(b,binding);assert.ok(d.lastSavedAt&&d.createdAt&&d.lastSessionStartedAt);assert.match(d.playTime,/depuis la création/);
});
test('D51 durée par frames consécutives uniquement : interruption focus/visibilité/menu brève, veille et recul exclus',()=>{
 const c=clock();assert.equal(c.frame(0),0);assert.equal(c.frame(200),200);c.interrupt();assert.equal(c.frame(300),200);assert.equal(c.frame(450),350);
 assert.equal(c.frame(500,false),350);assert.equal(c.frame(650,true),350);assert.equal(c.frame(700),400);assert.equal(c.frame(2000),400);
 assert.equal(c.frame(1900),400);assert.equal(c.frame(2000),500);assert.equal(c.frame(-10),500);assert.equal(c.frame(2300),500);assert.equal(c.frame(2400),600);
 const f=fake();save(c,f);assert.equal(meta(f).observedPlayMs,600);
});
test('D51 ancien historique : date de création et durée antérieure inconnues, jamais date de l’exercice ou copie du secours',()=>{
 const f=fake(raw),c=clock(day,null,false);c.frame(0);c.frame(100);save(c,f);const a=meta(f);
 assert.equal(a.origin,'legacy');assert.equal(a.createdAt,null);assert.equal(a.playTimeComplete,false);assert.equal(a.observedPlayMs,100);assert.equal(a.lastSavedAt,'2027-01-01T14:00:00.000Z');assert.equal(a.backup.snapshotId,null);assert.equal(a.backup.savedAt,null);assert.equal(a.backup.copiedAt,a.lastSavedAt);assert.equal(f.map.get(key+'-backup'),raw);
 assert.equal(JSON.stringify(JSON.parse(f.map.get(key)).jan15State),JSON.stringify(oldPayload.jan15State));assert.match(Meta.display(a,binding).playTime,/durée antérieure inconnue/);assert.equal(Meta.display(a,binding).backupSavedAt,null);assert.equal(Meta.display(null,binding).lastSavedAt,null);
});
test('D51 échec rotation/écriture primaire : ancienne sauvegarde/date intactes et temps en attente récupérable',()=>{
 const f=fake(),c=clock();c.frame(0);c.frame(100);save(c,f);const first=f.map.get(key);c.wall(day+1000);c.frame(200);save(c,f);const prior=f.map.get(key),priorMeta=meta(f);c.wall(day+2000);c.frame(350);
 f.fail(key+'-backup');assert.throws(()=>save(c,f),/Quota/);assert.equal(f.map.get(key),prior);assert.equal(f.map.get(key+'-backup'),first);assert.equal(c.session.pending(),150);assert.deepEqual(c.session.current(),priorMeta);
 f.fail(key);assert.throws(()=>save(c,f),/Quota/);assert.equal(f.map.get(key),prior);assert.equal(f.map.get(key+'-backup'),prior);assert.equal(c.session.pending(),150);assert.deepEqual(c.session.current(),priorMeta);
 // Failed primary after successful backup rotation: old primary metadata
 // refers to older backup; exact backup snapshot now differs. Never claim
 // old pointer's copy date for this new backup. Retry saves only once.
 assert.notEqual(meta(f).backup.snapshotId,Meta.snapshotId(parseMeta(f.map.get(key+'-backup'))));
 f.fail(null);save(c,f);assert.equal(meta(f).sequence,priorMeta.sequence+1);assert.equal(meta(f).observedPlayMs,350);assert.equal(meta(f).backup.snapshotId,Meta.snapshotId(priorMeta));assert.equal(c.session.pending(),0);
});
test('D51 fermeture/rechargement : nouveau sessionId, identité et durée cumulée, horloge reculée sans fausse date',()=>{
 const f=fake(),c=clock();c.frame(0);c.frame(400);save(c,f);const a=meta(f);
 const reopen=clock(day+60000,a,false);reopen.frame(0);reopen.frame(300);reopen.wall(day+61000);save(reopen,f);const b=meta(f);assert.equal(b.adventureId,a.adventureId);assert.notEqual(b.sessionId,a.sessionId);assert.equal(b.createdAt,a.createdAt);assert.equal(b.lastSessionStartedAt,'2027-01-01T14:01:00.000Z');assert.equal(b.observedPlayMs,700);
 reopen.wall(day-1000);reopen.frame(400);save(reopen,f);const bad=meta(f);assert.equal(bad.lastSavedAt,null);assert.equal(bad.lastSessionStartedAt,null);assert.equal(bad.clockFloorMs,b.clockFloorMs);assert.equal(bad.observedPlayMs,800);assert.equal(bad.backup.savedAt,b.lastSavedAt);assert.equal(bad.backup.copiedAt,null);
 reopen.wall(day+62000);save(reopen,f);const good=meta(f);assert.equal(good.lastSavedAt,'2027-01-01T14:01:02.000Z');assert.equal(good.createdAt,a.createdAt);assert.equal(good.observedPlayMs,800);
});
test('D51 conflit avant écriture : ancien état dans secours ne peut justifier réécrire une primaire plus récente',()=>{
 const f=fake(),c=clock();save(c,f);const a=meta(f);const first=clock(day+1000,a,false),stale=clock(day+2000,a,false);
 save(first,f);const before=[...f.map];const uninitialized=clock(day+3000,null,true);assert.throws(()=>save(uninitialized,f),/périmées/);assert.deepEqual([...f.map],before);stale.frame(0);stale.frame(100);assert.throws(()=>save(stale,f),/périmées/);assert.deepEqual([...f.map],before);assert.equal(stale.session.pending(),100);assert.equal(stale.session.current().sequence,a.sequence);
});
test('D51 secours explicitement choisi lors restauration : primaire corrompue ne remplace jamais le secours',()=>{
 const f0=fake(),c=clock();save(c,f0);const previous=f0.map.get(key),a=meta(f0);
 const f=fake('CORROMPUE',previous),recover=clock(day+1000,a,false,binding,true);save(recover,f);const b=meta(f);assert.equal(b.adventureId,a.adventureId);assert.equal(b.sequence,a.sequence+1);assert.equal(f.map.get(key+'-backup'),previous);assert.equal(b.backup.savedAt,a.lastSavedAt);assert.equal(b.backup.copiedAt,null);
});
test('D51 validation stricte, portée liée au profil/édition et migration explicite play→play seulement',()=>{
 const f=fake(),c=clock();c.frame(0);c.frame(320);save(c,f);const a=meta(f),orig=f.map.get(key);
 for(const mutate of [x=>x.schema=2,x=>x.origin='legacy',x=>x.profileId='wrong',x=>x.sourceKind='test',x=>x.edition='another',x=>x.sequence=0,x=>x.observedPlayMs=-1,x=>x.lastSavedAt='2027-01-01',x=>x.createdAt='2027-01-02T00:00:00.000Z',x=>x.adventureId={},x=>x.extra='raw fictif',x=>x.backup={snapshotId:null,savedAt:a.createdAt,copiedAt:a.createdAt},x=>x.backup={snapshotId:Meta.snapshotId(a),savedAt:a.lastSavedAt,copiedAt:a.lastSavedAt},x=>x.backup={snapshotId:'99999999-9999-4999-8999-999999999999:1',savedAt:null,copiedAt:null}]){let v=JSON.parse(JSON.stringify(a));mutate(v);assert.equal(Meta.validate(v,binding),null);}
 const destination={profileId:'22222222-2222-4222-8222-222222222222',sourceKind:'play',edition:'aventurier51'};
 const rebound=Meta.rebind(a,binding,destination);assert.equal(rebound.adventureId,a.adventureId);assert.equal(rebound.createdAt,a.createdAt);assert.equal(rebound.lastSavedAt,a.lastSavedAt);assert.equal(rebound.observedPlayMs,a.observedPlayMs);assert.equal(rebound.sequence,a.sequence);assert.equal(rebound.profileId,destination.profileId);
 assert.equal(Meta.validate(rebound,binding),null);assert.equal(Meta.validate(a,destination),null);assert.equal(Meta.fromRaw(orig,binding).adventureId,a.adventureId);assert.equal(f.map.get(key),orig);
 const freshDest=JSON.stringify({...oldPayload,saveMeta51:rebound}),dest=fake(freshDest),next=clock(day+2000,rebound,false,destination);save(next,dest);assert.equal(meta(dest).observedPlayMs,a.observedPlayMs);assert.equal(meta(dest).adventureId,a.adventureId);assert.equal(meta(dest).createdAt,a.createdAt);assert.equal(f.map.get(key),orig);
 const lab={...binding,sourceKind:'test'},t=clock(day,null,true,lab),labSave=fake();save(t,labSave);assert.equal(Meta.validate(meta(labSave),binding),null);assert.throws(()=>Meta.rebind(meta(labSave),lab,destination),/non autorisées/);
});
test('D51 métadonnées présentes mais inconnues ou étrangères : refuser, ne jamais les écraser',()=>{for(const bad of [null,{}, {schema:99}]){const original=JSON.stringify({...oldPayload,saveMeta51:bad}),f=fake(original),c=clock(day,null,false);const before=[...f.map];assert.throws(()=>save(c,f),/périmées/);assert.deepEqual([...f.map],before);assert.equal(c.session.current(),null);}});