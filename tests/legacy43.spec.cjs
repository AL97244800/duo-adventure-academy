const {test,expect}=require('@playwright/test');const fs=require('node:fs');const path=require('node:path');
const {renderPreview}=require('../tools/build-preview.cjs');const {files,makeDeps}=require('./legacy43-fixture.cjs');
const ns='conjugaison-defis-academie-03',P='academy-preview:'+ns+':play:',key=P+'academy-game04',id='22222222-2222-4222-8222-222222222222',program={verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'};
test('D43 actual live game produces source, strict read-only adoption and immutable archive : D42 history, preferences, contextual state',async({page,browser})=>{
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
 const html=renderPreview({namespace:ns});
 await page.route('**/*',r=>{const url=r.request().url();if(url.endsWith('/legacy43-source.html'))return r.fulfill({contentType:'text/html',body:html});if(url.endsWith('/legacy43-adopt.html'))return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Fixture migration</title>'});external.push(url);return r.abort()});
 const seed={schema:2,difficulty:'expert',world:null,level:0,money:57,ore:{Fer:4},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program}};
 const touch={version:1,layout:'dpad',size:110,left:8,right:12,bottom:9,joystickOpacity:55,actionsOpacity:65,boost:false,actionMap:{X:'g',A:'w',B:'r',Y:'f'}};
 await page.addInitScript(({key,P,seed,touch})=>{if(location.pathname.endsWith('/legacy43-source.html')&&!localStorage.getItem(key)){
  localStorage.setItem(key,JSON.stringify(seed));localStorage.setItem(P+'academy-motion-v1','reduce');localStorage.setItem(P+'academy-graphics-v1','light');localStorage.setItem(P+'pad-rumble','off');localStorage.setItem(P+'academy-touch-preferences-v1:legacy',JSON.stringify(touch));localStorage.setItem('academy-game04','STABLE FICTIF');localStorage.setItem(P.replace(':play:',':dev:')+'academy-game04','DEV FICTIF');localStorage.setItem(P+'nal-parent-journal','NAL FICTIF');
 }},{key,P,seed,touch});
 await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
 await page.goto('/legacy43-source.html');await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=practice]').click();
 await page.locator('#schoolAnswer').fill('être tenu');await page.locator('#schoolValidate').click();
 await page.locator('#schoolAnswer').fill('avoir tenu');await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('+6 points');
 await page.locator('#study35Activities [data-study35=exam]').click();await page.locator('#context42Start').click();await expect(page.locator('#context42Answer')).toBeVisible();await page.locator('#context42Answer').fill('avoir tenu');await page.locator('#context42Validate').click();
 // Leave the actual game; normal pagehide saves current physical state.
 await page.goto('/legacy43-adopt.html');
 for(const f of files)await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'..',f),'utf8')});
 const proof=await page.evaluate(async({key,P,id,depSource})=>{
  const deps=(new Function('return ('+depSource+')'))()(window),api=AcademyLegacy43.build(deps);
  const bytes=()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).sort().map(k=>[k,localStorage.getItem(k)]));
  const before=bytes(),payload=JSON.parse(before[key]);
  const reads=[];let writes=0;const reader={getItem:k=>{reads.push(k);return localStorage.getItem(k)},setItem:()=>{writes++;throw Error('ÉCRITURE INTERDITE')},removeItem:()=>{writes++;throw Error('ÉCRITURE INTERDITE')}};
  let denied=false;try{api.list(reader,false)}catch{denied=true}const preReads=reads.length;
  const list=api.list(reader,true);const choose=dest=>api.stage({storage:reader,consent:true,sourceId:'legacy',indexRaw:list.indexRaw,destinationId:dest});
  let invalidGeometry=0;for(const mutate of [v=>v.world.revision=999,v=>v.world.graphRev=999,v=>v.world.roomId='FAUSSE_ZONE']){const v=JSON.parse(before[key]);mutate(v);try{api.validate(JSON.stringify(v))}catch{invalidGeometry++;}}
  const first=choose(id),second=choose(id);
  const db=await new Promise((ok,ko)=>{const q=indexedDB.open(AcademyLegacy43.DB_NAME,1);q.onupgradeneeded=()=>q.result.createObjectStore('continuity');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
  const race=await Promise.allSettled([api.adopt(db,first),api.adopt(db,second)]);
  const read=()=>new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),s=t.objectStore('continuity'),p=s.get(AcademyContinuity43.key(id)),a=s.get(AcademyContinuity43.backupKey(id,1));t.oncomplete=()=>ok([p.result,a.result]);t.onabort=()=>ko(t.error)});
  const after=await read(),current=AcademyContinuity43.decode(after[0],id,api.validate),archive=AcademyContinuity43.decode(after[1],id,api.validate);
  const third=choose('33333333-3333-4333-8333-333333333333');localStorage.setItem(P+'academy-motion-v1','standard');let stale=false;try{await api.adopt(db,third)}catch{stale=true}localStorage.setItem(P+'academy-motion-v1',before[P+'academy-motion-v1']);
  const thirdAbsent=await new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),s=t.objectStore('continuity'),p=s.get(AcademyContinuity43.key(third.id)),a=s.get(AcademyContinuity43.backupKey(third.id,1));t.oncomplete=()=>ok(p.result===undefined&&a.result===undefined);t.onabort=()=>ko(t.error)});
  const fourth=choose('44444444-4444-4444-8444-444444444444');let interrupted=false;const originalAdd=IDBObjectStore.prototype.add;IDBObjectStore.prototype.add=function(value,k){if(k===AcademyContinuity43.key(fourth.id))throw new DOMException('Quota simulé après préparation archive','QuotaExceededError');return originalAdd.call(this,value,k)};try{await api.adopt(db,fourth)}catch{interrupted=true}finally{IDBObjectStore.prototype.add=originalAdd};
  const fourthAbsent=await new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),s=t.objectStore('continuity'),p=s.get(AcademyContinuity43.key(fourth.id)),a=s.get(AcademyContinuity43.backupKey(fourth.id,1));t.oncomplete=()=>ok(p.result===undefined&&a.result===undefined);t.onabort=()=>ko(t.error)});
  db.close();return {denied,preReads,reads,writes,before,afterSource:bytes(),payload,first,stale,thirdAbsent,invalidGeometry,interrupted,fourthAbsent,race:race.map(x=>x.status),result:race.find(x=>x.status==='fulfilled').value,
    migratedPayload:current.payload,samePayload:current.payload===before[key]&&archive.payload===before[key],samePreferences:current.preferences===archive.preferences,current:current.schema,archive:archive.schema,preferences:JSON.parse(current.preferences)};
 },{key,P,id,depSource:makeDeps.toString()});
 expect(proof.denied).toBe(true);expect(proof.preReads).toBe(0);expect(proof.writes).toBe(0);
 expect(proof.reads.every(k=>k.startsWith(P)&&!k.includes('nal-'))).toBe(true);expect(proof.afterSource).toEqual(proof.before);
 expect(proof.payload.world).not.toBeNull();expect(proof.payload.money).toBe(59);expect(proof.payload.owned).toContain('jump');expect(proof.payload.jan15State.events.at(-1).outcome).toBe('assisted');expect(proof.payload.diagnostic42State.forms['tenir|infinitif passé|0'].auxiliaire.days).toBe(1);expect(proof.payload.context42State.seen.length).toBeGreaterThan(0);
 expect(proof.first.worldAvailable).toBe(true);expect(proof.race.sort()).toEqual(['fulfilled','rejected']);expect(proof.result).toMatchObject({sourceUnchanged:true,activate:false,status:'adopted-local-snapshot'});expect(proof.stale).toBe(true);expect(proof.thirdAbsent).toBe(true);expect(proof.invalidGeometry).toBe(3);expect(proof.interrupted).toBe(true);expect(proof.fourthAbsent).toBe(true);
 expect(proof.samePayload).toBe(true);expect(proof.samePreferences).toBe(true);expect([proof.current,proof.archive]).toEqual([2,1]);
 expect(proof.preferences.values[P+'academy-motion-v1']).toBeUndefined();expect(proof.preferences.values['academy-motion-v1']).toBe('reduce');expect(JSON.parse(proof.preferences.values['academy-touch-preferences-v1:legacy'])).toEqual(touch);
 // Test a reconstructed fictive target profile in a completely separate
 // browser context. Same D42 engine (not the future Aventurier runtime).
 const target=await browser.newContext({viewport:{width:1366,height:768}});
 const p=await target.newPage();const targetErrors=[];p.on('pageerror',e=>targetErrors.push(e.message));
 await p.route('**/*',r=>r.request().url().endsWith('/legacy43-roundtrip.html')?r.fulfill({contentType:'text/html',body:html}):r.abort());
 const targetKey=P+'academy-game04-'+id;
 await p.addInitScript(({P,id,targetKey,proof})=>{if(localStorage.getItem(targetKey)!==null)return;localStorage.setItem(P+'academy-profiles-v1',JSON.stringify([{...proof.preferences.profile,id}]));localStorage.setItem(P+'academy-active-v1',id);localStorage.setItem(targetKey,proof.migratedPayload);
 for(const [k,v] of Object.entries(proof.preferences.values))if(v!==null)localStorage.setItem(P+(k==='academy-touch-preferences-v1:legacy'?'academy-touch-preferences-v1:'+id:k),v);
 },{P,id,targetKey,proof:{preferences:proof.preferences,migratedPayload:proof.migratedPayload}});
 await p.clock.install({time:new Date('2027-01-01T12:05:00Z')});
 await p.goto('/legacy43-roundtrip.html');await expect(p.locator('#homeProfile')).toContainText('Mon aventure');
 const restored=await p.evaluate(({key,P,id})=>{document.dispatchEvent(new Event('visibilitychange'));return {raw:localStorage.getItem(key),motion:document.querySelector('#duo11').dataset.motion,graphics:document.querySelector('#duo11').dataset.graphics,touch:document.querySelector('#duo11').dataset.touchLayout,key:localStorage.getItem(P+'academy-active-v1')}},{key:targetKey,P,id});
 // Use ordinary resume action to force a real save; capture immediately before
 // clock progression (the world has remained paused on home).
 await p.locator('#homePlay').click();const resumed=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),targetKey);
 const durable=s=>Object.fromEntries(['schema','difficulty','money','ore','art','forged','owned','weapon','climb','credited','rewards','level','history','jan15State','study35State','diagnostic42State'].map(k=>[k,s[k]]));
 expect(durable(resumed)).toEqual(durable(proof.payload));expect(resumed.context42State.seen).toEqual(proof.payload.context42State.seen);expect(resumed.context42State.totals).toEqual(proof.payload.context42State.totals);
 expect(resumed.world.revision).toBe(proof.payload.world.revision);expect(resumed.world.roomId).toBe(proof.payload.world.roomId);expect(resumed.world.hero.x).toBe(proof.payload.world.hero.x);expect(resumed.world.hero.y).toBe(proof.payload.world.hero.y);expect(resumed.world.hero.checkpoint).toEqual(proof.payload.world.hero.checkpoint);expect(resumed.world.hero.hp).toBe(proof.payload.world.hero.hp);
 expect(restored).toMatchObject({motion:'reduce',graphics:'light',touch:'dpad',key:id});expect(targetErrors).toEqual([]);await target.close();
 expect(await page.evaluate(()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).sort().map(k=>[k,localStorage.getItem(k)])))).toEqual(proof.before);
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
