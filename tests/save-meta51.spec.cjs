const {test,expect}=require('@playwright/test');const {renderPreview}=require('../tools/build-preview.cjs');const lab=require('../tools/build-lab49.cjs');
const ns='conjugaison-defis-academie-03',prefix='academy-preview:'+ns+':play:',key=prefix+'academy-game04',backup=key+'-backup',sentinel='academy-game04';
const html=renderPreview({namespace:ns}),fakeOld={schema:2,difficulty:'expert',world:null,level:0,money:23,ore:{Fer:4},art:{},forged:['iron'],owned:['jump'],weapon:'iron',climb:false,credited:[],rewards:['visited:0','cleared:0'],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
test.use({timezoneId:'Europe/Paris',locale:'fr-FR'});
async function boot(page,{seed=null,inject=null}={}){
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().endsWith('/d51.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(external.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,seed,sentinel,inject})=>{
  window.__ACADEMY_MENU44__=true;window.__ACADEMY_SAVE_META51__=true;
  if(!localStorage.getItem(sentinel))localStorage.setItem(sentinel,'SOURCE FICTIVE INTACTE');
  if(seed&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));
  const old=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__d51FailPrimary&&k===key)throw new DOMException('Quota fictif','QuotaExceededError');return old.call(this,k,v)};
  if(inject)window.__ACADEMY_PERMANENT51_EDITION__=inject;
 },{key,seed,sentinel,inject});
 await page.clock.install({time:new Date('2027-01-01T14:00:00Z')});await page.goto('/d51.html');await page.bringToFront();
 return {errors,external};
}
const raw=page=>page.evaluate(k=>localStorage.getItem(k),key);
const read=async page=>JSON.parse(await raw(page));
const pause=async page=>{await page.locator('#gameMenu').click();await page.locator('#homePauseActions').click();};
const manual=async page=>{await page.locator('#saveMeta51Manual').click();return read(page)};
const closePause=async page=>{await page.locator('#home44Back').click();await page.locator('#homePlay').click();};
const check=async(page,proof)=>{expect(proof.errors).toEqual([]);expect(proof.external).toEqual([]);expect(await page.evaluate(k=>localStorage.getItem(k),sentinel)).toBe('SOURCE FICTIVE INTACTE')};
test('D51 runtime réel : nouveau profil, date locale, durée active, pause/masquage, Académie, refresh et fermeture',async({browser,page})=>{
 test.setTimeout(90000);const proof=await boot(page);await page.locator('#homePlay').click();const first=await read(page);
 expect(first.saveMeta51).toMatchObject({schema:1,profileId:'legacy',sourceKind:'play',edition:ns,writer:'daa-d51-v1',origin:'new',playTimeComplete:true,saveKind:'automatic'});expect(first.saveMeta51.createdAt).toBe(first.saveMeta51.lastSavedAt);expect(first.saveMeta51.lastSessionStartedAt).not.toBeNull();expect(first.saveMeta51.observedPlayMs).toBeLessThan(500);
 await page.clock.runFor(2500);await pause(page);const active=await manual(page);expect(active.saveMeta51.observedPlayMs).toBeGreaterThan(500);expect(active.saveMeta51.observedPlayMs).toBeLessThan(3500);
 await page.clock.runFor(5000);await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));const oldRaw=await raw(page),preManual=JSON.parse(oldRaw);expect(preManual.saveMeta51.sequence).toBeGreaterThan(active.saveMeta51.sequence);expect(preManual.saveMeta51.observedPlayMs).toBe(active.saveMeta51.observedPlayMs);const paused=await manual(page);expect(paused.saveMeta51.observedPlayMs).toBe(active.saveMeta51.observedPlayMs);expect(paused.saveMeta51.sequence).toBe(preManual.saveMeta51.sequence+1);expect(paused.saveMeta51.lastSavedAt>=preManual.saveMeta51.lastSavedAt).toBe(true);
 expect(await page.evaluate(k=>localStorage.getItem(k),backup)).toBe(oldRaw);expect(paused.saveMeta51.backup.savedAt).toBe(preManual.saveMeta51.lastSavedAt);expect(paused.saveMeta51.backup.copiedAt).toBe(paused.saveMeta51.lastSavedAt);expect(paused.saveMeta51.saveKind).toBe('manual');
 await page.locator('#home44PauseView details summary').last().click();await expect(page.locator('#saveMeta51Details')).toContainText('Première sauvegarde de l’aventure');await expect(page.locator('#saveMeta51Details')).toContainText('1 janv. 2027');
 await closePause(page);await page.clock.runFor(300);
 // Synthetic hidden event, actual runtime visibility handler. Frames still
 // execute in Playwright; metadata must exclude hidden interval.
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
 const hiddenStart=await read(page);await page.clock.runFor(2200);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
 await page.clock.runFor(200);await pause(page);const afterHidden=await manual(page);expect(afterHidden.saveMeta51.observedPlayMs-hiddenStart.saveMeta51.observedPlayMs).toBeLessThan(600);
 await closePause(page);await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=practice]').click();
 const answer=await page.evaluate(()=>AcademySchool.cards.find(c=>c.id===document.querySelector('#schoolQuestion').dataset.cardId).a);
 await page.clock.runFor(3000);await page.locator('#schoolAnswer').fill(answer);await page.locator('#schoolValidate').click();await expect(page.locator('#schoolFeedback')).toContainText('Bravo');const school=await read(page);
 expect(school.saveMeta51.observedPlayMs-afterHidden.saveMeta51.observedPlayMs).toBeLessThan(600);expect(school.jan15State.events.at(-1).day).toBe('2027-01-01');expect(school.jan15State.events.at(-1).outcome).toBe('autonomous');
 await page.locator('#schoolClose').click();await page.locator('#gameMenu').click();await page.reload();
 await expect(page.locator('#home44Save')).toContainText('Dernière sauvegarde');await expect(page.locator('#home44Save')).not.toContainText('date antérieure inconnue');await expect(page.locator('#home44Save')).toContainText('heure de l’appareil');
 await page.locator('#homePlay').click();const reopened=await read(page);expect(reopened.saveMeta51.adventureId).toBe(first.saveMeta51.adventureId);expect(reopened.saveMeta51.sessionId).not.toBe(first.saveMeta51.sessionId);expect(reopened.saveMeta51.createdAt).toBe(first.saveMeta51.createdAt);expect(reopened.saveMeta51.observedPlayMs).toBeGreaterThanOrEqual(school.saveMeta51.observedPlayMs);expect(reopened.jan15State.events).toEqual(school.jan15State.events);
 const state=await page.context().storageState();await check(page,proof);await page.close();
 // New browser context with the byte-preserved persistent storage snapshot,
 // distinct from a DOM reload; no claim of OS shutdown durability.
 const ctx=await browser.newContext({storageState:state,timezoneId:'Europe/Paris',locale:'fr-FR'}),next=await ctx.newPage(),nextProof=await boot(next);
 await expect(next.locator('#home44Save')).toContainText('Dernière sauvegarde');await next.locator('#homePlay').click();const closed=await read(next);
 expect(closed.saveMeta51.adventureId).toBe(first.saveMeta51.adventureId);expect(closed.saveMeta51.sessionId).not.toBe(reopened.saveMeta51.sessionId);expect(closed.saveMeta51.createdAt).toBe(first.saveMeta51.createdAt);expect(closed.jan15State.events).toEqual(school.jan15State.events);await check(next,nextProof);await ctx.close();
});
test('D51 ancienne aventure réelle : historique et date antérieure inconnus, changement niveau, quota primaire sans avance ni perte',async({page})=>{
 test.setTimeout(60000);const proof=await boot(page,{seed:fakeOld});await expect(page.locator('#home44Save')).toContainText('date antérieure inconnue');
 await page.locator('#homePlay').click();const old=await read(page);expect(old.saveMeta51.origin).toBe('legacy');expect(old.saveMeta51.createdAt).toBeNull();expect(old.saveMeta51.playTimeComplete).toBe(false);expect(old.saveMeta51.backup.savedAt).toBeNull();expect(await page.evaluate(k=>localStorage.getItem(k),backup)).toBe(JSON.stringify(fakeOld));
 // Normal level selection handler on fictitious unlocked level.
 await page.locator('#level').evaluate(el=>{el.value='1';el.dispatchEvent(new Event('change',{bubbles:true}))});await page.clock.runFor(2500);await pause(page);const before=await manual(page),beforeRaw=await raw(page);
 expect(before.level).toBe(1);expect(before.saveMeta51.adventureId).toBe(old.saveMeta51.adventureId);expect(before.saveMeta51.createdAt).toBeNull();expect(before.owned).toEqual(fakeOld.owned);expect(before.ore).toEqual(fakeOld.ore);
 await page.evaluate(()=>window.__d51FailPrimary=true);await page.clock.runFor(1500);await page.locator('#saveMeta51Manual').click();await expect(page.locator('#saveMeta51ManualStatus')).toContainText('non enregistrée');expect(await raw(page)).toBe(beforeRaw);
 // Existing backup-first policy may have rotated the previous primary.
 expect(await page.evaluate(k=>localStorage.getItem(k),backup)).toBe(beforeRaw);
 await page.evaluate(()=>window.__d51FailPrimary=false);const success=await manual(page);expect(success.saveMeta51.sequence).toBe(before.saveMeta51.sequence+1);expect(success.saveMeta51.lastSavedAt>before.saveMeta51.lastSavedAt).toBe(true);expect(success.saveMeta51.observedPlayMs).toBe(before.saveMeta51.observedPlayMs);expect(success.history).toEqual(before.history);expect(success.saveMeta51.backup.snapshotId).toBe(before.saveMeta51.adventureId+':'+before.saveMeta51.sequence);await check(page,proof);
});
test('D51 métadonnées étrangères présentées comme ancien enregistrement : données protégées sans réécriture',async({page})=>{
 const seed={...fakeOld,saveMeta51:{schema:99}},proof=await boot(page,{seed});await expect(page.locator('#homePlay')).toBeDisabled();await expect(page.locator('#home44Save')).toContainText('protégée');expect(await raw(page)).toBe(JSON.stringify(seed));expect(await page.evaluate(k=>localStorage.getItem(k),backup)).toBeNull();await check(page,proof);
});
test('D51 cadre Laboratoire opaque : vraie sauvegarde fictive RAM identifiée test, pas de lecture ou écriture de source',async({page})=>{
 const host=lab.renderHost(),rawGame=lab.renderGame();const anchor='window.__ACADEMY_WORKSPACE49__=true;',tail='function saveAcademy(intent){';
 if(rawGame.split(anchor).length!==2||rawGame.split(tail).length!==2)throw Error('Ancre de fixture D51 ambiguë');
 const game=rawGame.replace(anchor,anchor+'\nwindow.__ACADEMY_SAVE_META51__=true;').replace(tail,"window.__fixtureMeta51=()=>JSON.parse(localStorage.getItem('academy-game04')||'null')?.saveMeta51;\n"+tail);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url().endsWith('/d51lab/index.html')?r.fulfill({contentType:'text/html',body:host}):r.request().url().endsWith('/d51lab/jeu-test.html')?r.fulfill({contentType:'text/html',body:game}):r.abort());
 await page.addInitScript(k=>{if(window.top===window)localStorage.setItem(k,'HISTORIQUE FICTIF');},sentinel);
 await page.goto('/d51lab/index.html');const frame=page.frameLocator('iframe');await frame.locator('#homePlay').click();
 const child=page.frames().find(f=>f.url().endsWith('/jeu-test.html'));const result=await child.evaluate(()=>({meta:window.__fixtureMeta51(),origin:self.origin,blocked:(()=>{try{window.localStorage;return false}catch{return true}})()}));
 expect(result.origin).toBe('null');expect(result.blocked).toBe(true);expect(result.meta.sourceKind).toBe('test');expect(result.meta.origin).toBe('new');expect(await page.evaluate(k=>localStorage.getItem(k),sentinel)).toBe('HISTORIQUE FICTIF');expect(errors).toEqual([]);
});
test('D51 nouvelle partie réelle via formulaire malgré ancienne métadonnée incompatible : nouvel UUID et original intact',async({page})=>{
 const seed={...fakeOld,saveMeta51:{schema:99}},proof=await boot(page,{seed});await expect(page.locator('#homePlay')).toBeDisabled();await expect(page.locator('#homeNewGame')).toBeEnabled();
 await page.locator('#homeNewGame').click();await page.locator('#profileName').fill('Aventurier fictif D51');await page.locator('#profileCreate [type=submit]').click();
 await expect(page.locator('#homeProfile')).toContainText('Aventurier fictif D51');await expect(page.locator('#homePlay')).toBeEnabled();
 const id=await page.evaluate(k=>localStorage.getItem(k),prefix+'academy-active-v1');expect(id).toMatch(/^[a-f0-9-]{36}$/);const newKey=key+'-'+id;
 await page.locator('#homePlay').click();const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),newKey);
 expect(saved.saveMeta51).toMatchObject({profileId:id,sourceKind:'play',origin:'new',playTimeComplete:true});expect(saved.saveMeta51.sequence).toBeGreaterThanOrEqual(1);expect(saved.saveMeta51.createdAt<=saved.saveMeta51.lastSavedAt).toBe(true);expect(saved.saveMeta51.createdAt).not.toBeNull();expect(await raw(page)).toBe(JSON.stringify(seed));await check(page,proof);
});
test('D51 fermeture normale de page : observer le véritable pagehide avant de relire le stockage',async({page})=>{
 const proof=await boot(page);await page.locator('#homePlay').click();await page.clock.runFor(400);const before=await read(page),ctx=page.context();
 await check(page,proof);const closed=page.waitForEvent('close');await page.close({runBeforeUnload:true});await closed;
 const state=await ctx.storageState(),entry=state.origins.flatMap(origin=>origin.localStorage).find(x=>x.name===key);expect(entry).toBeTruthy();
 const after=JSON.parse(entry.value);expect(after.saveMeta51.adventureId).toBe(before.saveMeta51.adventureId);expect(after.saveMeta51.sequence).toBeGreaterThan(before.saveMeta51.sequence);expect(after.saveMeta51.lastSavedAt>=before.saveMeta51.lastSavedAt).toBe(true);expect(after.saveMeta51.observedPlayMs).toBeGreaterThanOrEqual(before.saveMeta51.observedPlayMs);expect(after.history).toEqual(before.history);
});
test('D51 fermeture et relance du navigateur Chromium sur le meme disque sans export ni reimport',async({baseURL,playwright})=>{
 test.setTimeout(90000);
 const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'daa51-fictive-'));
 let ctx;
 try{
  ctx=await playwright.chromium.launchPersistentContext(dir,{headless:true,baseURL,timezoneId:'Europe/Paris',locale:'fr-FR'});
  const p=ctx.pages()[0],proof=await boot(p);
  await p.locator('#homePlay').click();await p.clock.runFor(600);
  await p.locator('#noki').click();await p.locator('#study35Activities [data-study35=practice]').click();
  const answer=await p.evaluate(()=>AcademySchool.cards.find(c=>c.id===document.querySelector('#schoolQuestion').dataset.cardId).a);
  await p.locator('#schoolAnswer').fill(answer);await p.locator('#schoolValidate').click();await expect(p.locator('#schoolFeedback')).toContainText('Bravo');
  await p.locator('#schoolClose').click();await pause(p);const before=await manual(p);
  expect(before.saveMeta51.observedPlayMs).toBeGreaterThan(0);expect(before.jan15State.events.at(-1).outcome).toBe('autonomous');
  await check(p,proof);await ctx.close();ctx=null;
  ctx=await playwright.chromium.launchPersistentContext(dir,{headless:true,baseURL,timezoneId:'Europe/Paris',locale:'fr-FR'});
  const q=ctx.pages()[0],proof2=await boot(q);
  const reopened=await read(q);
  expect(reopened.saveMeta51.adventureId).toBe(before.saveMeta51.adventureId);expect(reopened.saveMeta51.createdAt).toBe(before.saveMeta51.createdAt);
  expect(reopened.saveMeta51.sequence).toBeGreaterThanOrEqual(before.saveMeta51.sequence);expect(reopened.saveMeta51.lastSavedAt>=before.saveMeta51.lastSavedAt).toBe(true);
  expect(reopened.saveMeta51.observedPlayMs).toBe(before.saveMeta51.observedPlayMs);
  expect(reopened.jan15State).toEqual(before.jan15State);expect(reopened.history).toEqual(before.history);expect(reopened.owned).toEqual(before.owned);expect(reopened.money).toBe(before.money);
  await expect(q.locator('#home44Save')).toContainText('Dernière sauvegarde');
  await q.locator('#homePlay').click();const after=await read(q);
  expect(after.saveMeta51.sessionId).not.toBe(before.saveMeta51.sessionId);expect(after.jan15State.events).toEqual(before.jan15State.events);
  await check(q,proof2);
 }finally{if(ctx)await ctx.close();await fs.rm(dir,{recursive:true,force:true})}
});
