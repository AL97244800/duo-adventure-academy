const {test,expect}=require('@playwright/test');const fs=require('node:fs');const path=require('node:path');
const {renderPreview}=require('../tools/build-preview.cjs');const {files,makeDeps}=require('./legacy43-fixture.cjs');
const ns='conjugaison-defis-academie-03',P='academy-preview:'+ns+':play:',key=P+'academy-game04',id='22222222-2222-4222-8222-222222222222',program={verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'};
test('D45 live D42 source, migration v3 et sauvegarde métadonnées atomiques dans IndexedDB',async({page})=>{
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
 for(const f of [...files,'modules/saves/save-meta45.js'])await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,'..',f),'utf8')});
 const proof=await page.evaluate(async({key,P,id,depSource})=>{
  const deps=(new Function('return ('+depSource+')'))()(window),api=AcademyLegacy43.build(deps);
  const bytes=()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).sort().map(k=>[k,localStorage.getItem(k)]));
  const before=bytes(),payload=JSON.parse(before[key]);
  const reads=[];let writes=0;const reader={getItem:k=>{reads.push(k);return localStorage.getItem(k)},setItem:()=>{writes++;throw Error('ÉCRITURE INTERDITE')},removeItem:()=>{writes++;throw Error('ÉCRITURE INTERDITE')}};
  let denied=false;try{api.list(reader,false)}catch{denied=true}const preReads=reads.length;
  const list=api.list(reader,true);const choose=dest=>api.stage({storage:reader,consent:true,sourceId:'legacy',indexRaw:list.indexRaw,destinationId:dest});
  const first=choose(id),second=choose(id);
  const db=await new Promise((ok,ko)=>{const q=indexedDB.open(AcademyLegacy43.DB_NAME,1);q.onupgradeneeded=()=>q.result.createObjectStore('continuity');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
  const race=await Promise.allSettled([api.adopt(db,first),api.adopt(db,second)]);
  const read=()=>new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),s=t.objectStore('continuity'),p=s.get(AcademyContinuity43.key(id)),a=s.get(AcademyContinuity43.backupKey(id,1));t.oncomplete=()=>ok([p.result,a.result]);t.onabort=()=>ko(t.error)});
  const after=await read(),current=AcademyContinuity43.decode(after[0],id,api.validate),archive=AcademyContinuity43.decode(after[1],id,api.validate);
  const third=choose('33333333-3333-4333-8333-333333333333');localStorage.setItem(P+'academy-motion-v1','standard');let stale=false;try{await api.adopt(db,third)}catch{stale=true}localStorage.setItem(P+'academy-motion-v1',before[P+'academy-motion-v1']);
  const thirdAbsent=await new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),s=t.objectStore('continuity'),p=s.get(AcademyContinuity43.key(third.id)),a=s.get(AcademyContinuity43.backupKey(third.id,1));t.oncomplete=()=>ok(p.result===undefined&&a.result===undefined);t.onabort=()=>ko(t.error)});
  const meta=AcademySaveMeta45.build({continuity:deps.continuity,validate:api.validate,levels:deps.levels,forest:deps.forest,buildId:'8365118cfe1533f3479a3d126252bb36269031b8'});
  const migration=await meta.migrate({id,expectedRaw:after[0],tx:AcademyContinuity43.indexedTransaction(db,id,after[0])});const firstMeta=meta.decode(migration.raw,id),migratedDisplay=meta.display(migration.raw,id);
  let now=0;const tracker=meta.tracker(id,{now:()=>now});const active={playing:true,visible:true,focused:true,suspended:false};tracker.sample(active);now=220;tracker.sample(active);now=250;tracker.sample({...active,visible:false});now=10000;tracker.sample(active);now=10125;tracker.sample(active);
  const beforeFailure=await read(),args={id,expectedRaw:migration.raw,payload:current.payload,kind:'manual',wallNow:()=>Date.parse('2027-01-01T13:00:00Z'),playTracker:tracker};let failed=false;try{await meta.save({...args,tx:fn=>AcademyContinuity43.indexedTransaction(db,id,migration.raw)(t=>{fn(t);throw Error('interruption simulée réelle IDB')})})}catch{failed=true}
  const afterFailure=await read(),pendingAfterFailure=tracker.pending();
  const saved=await meta.save({...args,tx:AcademyContinuity43.indexedTransaction(db,id,migration.raw)});const persisted=await read();const final=meta.decode(persisted[0],id),archive2=await new Promise((ok,ko)=>{const t=db.transaction('continuity','readonly'),p=t.objectStore('continuity').get(AcademyContinuity43.backupKey(id,2));t.oncomplete=()=>ok(p.result);t.onabort=()=>ko(t.error)});
  db.close();return {firstMeta,migratedDisplay,failed,beforeFailure,afterFailure,pendingAfterFailure,final,persistedExact:persisted[0]===saved.raw,archive2Exact:archive2===after[0],currentPair:current.payload===final.payload&&current.preferences===final.preferences,pendingAfterSave:tracker.pending(),denied,preReads,reads,writes,before,afterSource:bytes(),payload,first,stale,thirdAbsent,race:race.map(x=>x.status),result:race.find(x=>x.status==='fulfilled').value,
    samePayload:current.payload===before[key]&&archive.payload===before[key],samePreferences:current.preferences===archive.preferences,current:current.schema,archive:archive.schema,preferences:JSON.parse(current.preferences)};
 },{key,P,id,depSource:makeDeps.toString()});
 expect(proof.denied).toBe(true);expect(proof.preReads).toBe(0);expect(proof.writes).toBe(0);
 expect(proof.reads.every(k=>k.startsWith(P)&&!k.includes('nal-'))).toBe(true);expect(proof.afterSource).toEqual(proof.before);
 expect(proof.payload.world).not.toBeNull();expect(proof.payload.money).toBe(59);expect(proof.payload.owned).toContain('jump');expect(proof.payload.jan15State.events.at(-1).outcome).toBe('assisted');expect(proof.payload.diagnostic42State.forms['tenir|infinitif passé|0'].auxiliaire.days).toBe(1);expect(proof.payload.context42State.seen.length).toBeGreaterThan(0);
 expect(proof.first.worldAvailable).toBe(true);expect(proof.race.sort()).toEqual(['fulfilled','rejected']);expect(proof.result).toMatchObject({sourceUnchanged:true,activate:false,status:'adopted-local-snapshot'});expect(proof.stale).toBe(true);expect(proof.thirdAbsent).toBe(true);
 expect(proof.samePayload).toBe(true);expect(proof.samePreferences).toBe(true);expect([proof.current,proof.archive]).toEqual([2,1]);
 expect(proof.preferences.values[P+'academy-motion-v1']).toBeUndefined();expect(proof.preferences.values['academy-motion-v1']).toBe('reduce');expect(JSON.parse(proof.preferences.values['academy-touch-preferences-v1:legacy'])).toEqual(touch);
 expect(proof.firstMeta.schema).toBe(3);expect(proof.firstMeta.saveMeta45).toMatchObject({lastSavedAt:null,observedPlayMs:0,playTimeComplete:false,level:0,worldRevision:7,progress:{coins:59,owned:['jump'],unlocked:[0]}});expect(proof.migratedDisplay.totalPlayMs).toBeNull();expect(proof.migratedDisplay.location).toMatchObject({id:'forest:A',label:'Clairière'});
 expect(proof.failed).toBe(true);expect(proof.afterFailure).toEqual(proof.beforeFailure);expect(proof.pendingAfterFailure).toBe(345);expect(proof.pendingAfterSave).toBe(0);expect(proof.persistedExact).toBe(true);expect(proof.archive2Exact).toBe(true);expect(proof.currentPair).toBe(true);expect(proof.final.saveMeta45).toMatchObject({lastSavedAt:'2027-01-01T13:00:00.000Z',saveKind:'manual',observedPlayMs:345,playTimeComplete:false,build:'8365118cfe1533f3479a3d126252bb36269031b8'});
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
