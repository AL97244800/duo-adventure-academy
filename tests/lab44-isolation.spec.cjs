const {test,expect}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab44.cjs');
const actorKey='academy-preview:conjugaison-defis-academie-03:play:academy-game04',
 sentinelNames=['academy-game04','academy-profiles-v1','academy-school02','academy-aventurier-v1',actorKey,
' academy-preview:conjugaison-defis-academie-02:play:academy-game04'.trim(),
'academy-preview:conjugaison-defis-academie-03:dev:academy-game04'];
let host,game;
test.beforeAll(()=>{host=renderHost();game=renderGame()});
async function routes(context){
 await context.route('**/*',r=>{const p=new URL(r.request().url()).pathname;
 return ['/laboratoire/','/laboratoire/jeu-test.html','/acteur/'].includes(p)?r.fulfill({contentType:'text/html; charset=utf-8',body:p.endsWith('jeu-test.html')?game:p==='/acteur/'?'<h1>Sentinelle fictive</h1>':host}):r.abort()})
}
test('D44 origine opaque, jeu D42 réel, profils fictifs, erreurs, pouvoirs, reset, deux fenêtres',async({context,page})=>{
 test.setTimeout(180000);await routes(context);
 const actor=await context.newPage();await actor.goto('/acteur/');
 await actor.evaluate(keys=>{for(const k of keys)localStorage.setItem(k,JSON.stringify({name:'SENTINELLE FICTIVE',money:42,powers:['jump'],events:[{outcome:'autonomous'}]}))},sentinelNames);
 const before=await actor.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
 await page.addInitScript(()=>{if(window===top&&location.pathname==='/laboratoire/'){window.__hostOps=[];for(const name of ['getItem','setItem','removeItem','clear','key']){const fn=Storage.prototype[name];Storage.prototype[name]=function(...args){window.__hostOps.push(name);return fn.apply(this,args)}}}});await page.goto('/laboratoire/');await expect(page.locator('header')).toContainText('TESTEUR');
 const find=()=>page.frames().find(f=>f.url().includes('jeu-test.html'));
 await expect(page.frameLocator('#laboratoire').locator('#homeNewGame')).toBeVisible();await page.frameLocator('#laboratoire').locator('#homeLabNav').click();await expect(page.frameLocator('#laboratoire').locator('#lab43All')).toBeVisible();
 const f=find();expect(await f.evaluate(async()=>{const denied=fn=>{try{fn();return false}catch(e){return e.name==='SecurityError'}};
 const csp=new Promise(resolve=>{const timer=setTimeout(()=>resolve('absent'),2000);document.addEventListener('securitypolicyviolation',e=>{clearTimeout(timer);resolve(e.effectiveDirective)},{once:true})});let network=false;try{await fetch('/acteur/')}catch{network=true}
 return {origin:self.origin,storage:denied(()=>window.localStorage.getItem('academy-game04')),parent:denied(()=>parent.localStorage.getItem('academy-game04')),dom:denied(()=>parent.document.body),session:denied(()=>window.sessionStorage.getItem('x')),indexedDB:denied(()=>window.indexedDB.open('academy-test')),network,csp:await csp}})).toEqual({origin:'null',storage:true,parent:true,dom:true,session:true,indexedDB:true,network:true,csp:'connect-src'});
 await f.locator('#lab43All').click();await expect(f.locator('#lab43Status')).toContainText('Scénario fictif chargé');
 await f.locator('#lab43Stats').click();let info=JSON.parse(await f.locator('#lab43Status').innerText());expect(info.powers).toBe(info.expected);expect(info.expected).toBeGreaterThan(8);expect(info.coins).toBe(999);expect(info.transferDisabled).toBe(true);expect(info.importDisabled).toBe(true);
 await f.locator('#home44Back').click();await f.locator('#homePlay').click();await f.locator('#noki').click();await f.locator('#study35Activities [data-study35=practice]').click();
 for(let i=0;i<100;i++){await f.locator('#schoolAnswer').fill('incorrecte fictive');await f.locator('#schoolValidate').click()}
 await f.locator('#schoolClose').click();await f.locator('#gameMenu').click();await f.locator('#homeLabNav').click();await f.locator('#lab43Stats').click();info=JSON.parse(await f.locator('#lab43Status').innerText());expect(info.errors).toBe(100);

 // A new fictive adventure survives the deliberate opaque-frame replacement;
 // the original fictive profile, its 100 errors and powers remain intact.
 await f.locator('#home44Back').click();
 await f.locator('#homeNewGame').click();
 await f.locator('#profileName').fill('Nouveau profil fictif');
 const oldFrame=f;await f.locator('#profileCreate [type=submit]').click();
 await expect(page.frameLocator('#laboratoire').locator('#homeProfile')).toContainText('Nouveau profil fictif',{timeout:15000});
 expect(oldFrame.isDetached()).toBe(true);
 const newProfile=find();await newProfile.locator('#homeLabNav').click();await newProfile.locator('#lab43Stats').click();
 let freshInfo=JSON.parse(await newProfile.locator('#lab43Status').innerText());
 expect(freshInfo.errors).toBe(0);expect(freshInfo.powers).toBeLessThan(info.expected);
 await newProfile.locator('#home44Back').click();await newProfile.locator('#homeProfiles').click();
 await newProfile.locator('#profile44Manage').click();await expect(newProfile.locator('#profile44Intro')).toContainText('non disponible dans le Laboratoire');await expect(newProfile.locator('#profile44Intro')).toContainText('Réinitialiser le test');
 await expect(newProfile.getByRole('button',{name:'Renommer',exact:true})).toHaveCount(2);for(const button of await newProfile.getByRole('button',{name:'Renommer',exact:true}).all())await expect(button).toBeDisabled();
 await newProfile.locator('#profile44BackChoose').click();await newProfile.locator('#profileList button').filter({hasText:'Mon aventure'}).click();
 await expect(page.frameLocator('#laboratoire').locator('#homeProfile')).toContainText('Mon aventure',{timeout:15000});
 expect(newProfile.isDetached()).toBe(true);
 const returned=find();await returned.locator('#homeProfiles').click();await returned.locator('#profile44Manage').click();await expect(returned.getByRole('button',{name:'Supprimer',exact:true})).toBeDisabled();await returned.locator('#profileClose').click();await returned.locator('#homeLabNav').click();await returned.locator('#lab43Stats').click();freshInfo=JSON.parse(await returned.locator('#lab43Status').innerText());
 expect(freshInfo.errors).toBe(100);expect(freshInfo.powers).toBe(info.expected);expect(freshInfo.coins).toBe(999);

 expect(await actor.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))).toEqual(before);
 // L'autre fenêtre écrit sa propre progression fictive ; aucune écriture du jeu test.
 await actor.evaluate(k=>localStorage.setItem(k,'ACTEUR_CONTINUE'),actorKey);
 page.once('dialog',async dialog=>{expect(dialog.message()).toContain('parties fictives');await dialog.dismiss()});await page.locator('#reset').click();expect(returned.isDetached()).toBe(false);await returned.locator('#lab43Stats').click();expect(JSON.parse(await returned.locator('#lab43Status').innerText()).errors).toBe(100);
 page.once('dialog',async dialog=>{expect(dialog.message()).toContain('Aventurier restent intactes');await dialog.accept()});await page.locator('#reset').click();await expect(page.frameLocator('#laboratoire').locator('#homeNewGame')).toBeVisible();await page.frameLocator('#laboratoire').locator('#homeLabNav').click();await expect(page.frameLocator('#laboratoire').locator('#lab43Stats')).toBeVisible();const fresh=find();await fresh.locator('#lab43Stats').click();info=JSON.parse(await fresh.locator('#lab43Status').innerText());expect(info.errors).toBe(0);expect(info.powers).toBeLessThan(info.expected);
 const after=await actor.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));expect(after).toEqual({...before,[actorKey]:'ACTEUR_CONTINUE'});expect(await page.evaluate(()=>window.__hostOps)).toEqual([]);
});
test('D44 accès direct au jeu : refus avant boot',async({context,page})=>{
 await routes(context);const actor=await context.newPage();await actor.goto('/acteur/');await actor.evaluate(keys=>{for(const k of keys)localStorage.setItem(k,'FICTIF_DIRECT')},sentinelNames);await page.addInitScript(()=>{window.__directOps=[];for(const name of ['getItem','setItem','removeItem','clear','key']){const fn=Storage.prototype[name];Storage.prototype[name]=function(...args){window.__directOps.push(name);return fn.apply(this,args)}}});await page.goto('/laboratoire/jeu-test.html');await expect(page.locator('body')).toContainText('cadre de test protégé');await expect(page.locator('#academyHome')).toHaveCount(0);expect(await page.evaluate(()=>window.__directOps)).toEqual([]);expect(await actor.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FICTIF_DIRECT')&&localStorage.length===keys.length,sentinelNames)).toBe(true);
});

test('D44 redémarrage : validation négative, erreur de démarrage et profil précédent préservé',async({context,page})=>{
 test.setTimeout(80000);let failNext=false;
 await context.route('**/*',r=>{const p=new URL(r.request().url()).pathname;
 if(p==='/laboratoire/jeu-test.html'&&failNext){failNext=false;return r.fulfill({contentType:'text/html; charset=utf-8',body:'<script>addEventListener("message",e=>{if(e.data?.type==="lab44-init"&&e.ports[0])e.ports[0].postMessage({type:"lab44-failed"})});parent.postMessage({type:"lab44-ready"},new URL(location.href).origin)<\/script>'})}
 return ['/laboratoire/','/laboratoire/jeu-test.html','/acteur/'].includes(p)?r.fulfill({contentType:'text/html; charset=utf-8',body:p.endsWith('jeu-test.html')?game:p==='/acteur/'?'<h1>Acteur fictif</h1>':host}):r.abort()});
 await page.addInitScript(()=>{addEventListener('message',e=>{if(e.data?.type==='lab44-init'&&e.ports[0])window.__d44TestPort=e.ports[0]})});
 const actor=await context.newPage();await actor.goto('/acteur/');await actor.evaluate(keys=>keys.forEach(k=>localStorage.setItem(k,'FICTIF D44')),sentinelNames);
 await page.goto('/laboratoire/');
 const scope=page.frameLocator('#laboratoire');await expect(scope.locator('#homeNewGame')).toBeVisible();const f=page.frames().find(x=>x.url().endsWith('jeu-test.html'));
 // Ordinary forged message and duplicate ready cannot establish/replace a port.
 await f.evaluate(()=>{parent.postMessage({type:'lab44-restart',snapshot:[]},'*');parent.postMessage({type:'lab44-ready'},'*')});
 await expect(scope.locator('#homeProfile')).toContainText('Mon aventure');
 const invalids=[ [['academy-preview:secret','fake']], [['academy-game04','fake'],['academy-game04','duplicate']], [['academy-active-v1','outside']],[['academy-active-v1','']], [['academy-game04','é'.repeat(1000001)]], [['academy-game04',42]] ];
 for(const bad of invalids){
  const result=await f.evaluate(snapshot=>new Promise((resolve,reject)=>{const port=window.__d44TestPort,fn=e=>{if(e.data?.type==='lab44-refused'){clearTimeout(timer);port.removeEventListener('message',fn);resolve(e.data.type)}};const timer=setTimeout(()=>reject(Error('refus absent')),3000);port.addEventListener('message',fn);port.start();port.postMessage({type:'lab44-restart',snapshot})}),bad);
  expect(result).toBe('lab44-refused');expect(f.isDetached()).toBe(false);await expect(page.locator('#laboratoire-pending')).toHaveCount(0)
 }
 // A structurally valid but unreadable selected save must fail staged boot,
 // never replace a running test frame with a recovery-required adventure.
 const corrupt=[['academy-profiles-v1',JSON.stringify([{id:'legacy',name:'Fictif',avatar:'⚔️'}])],['academy-active-v1','legacy'],['academy-game04','{"schema":999}']];
 const refused=await f.evaluate(snapshot=>new Promise((resolve,reject)=>{const port=window.__d44TestPort,fn=e=>{if(e.data?.type==='lab44-refused'){clearTimeout(timer);port.removeEventListener('message',fn);resolve(e.data.type)}};const timer=setTimeout(()=>reject(Error('refus absent')),12000);port.addEventListener('message',fn);port.start();port.postMessage({type:'lab44-restart',snapshot})}),corrupt);
 expect(refused).toBe('lab44-refused');expect(f.isDetached()).toBe(false);await expect(page.locator('#laboratoire-pending')).toHaveCount(0);
 await f.locator('#homeLabNav').click();await f.locator('#lab43All').click();await f.locator('#lab43Stats').click();
 const before=JSON.parse(await f.locator('#lab43Status').innerText());expect(before.coins).toBe(999);
 await f.locator('#home44Back').click();await f.locator('#homeNewGame').click();await f.locator('#profileName').fill('Profil de panne fictif');
 failNext=true;await f.locator('#profileCreate [type=submit]').click();
 await expect(page.locator('#lab44HostNote')).toContainText('Redémarrage refusé');
 await expect(f.locator('#lab44RestartNotice')).toContainText('reste en mémoire');
 expect(f.isDetached()).toBe(false);await expect(page.locator('#laboratoire-pending')).toHaveCount(0);
 await f.locator('#profileClose').click();await expect(f.locator('#homeProfile')).toContainText('Mon aventure');
 await f.locator('#homeLabNav').click();await f.locator('#lab43Stats').click();expect(JSON.parse(await f.locator('#lab43Status').innerText())).toEqual(before);
 expect(await actor.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FICTIF D44')&&localStorage.length===keys.length,sentinelNames)).toBe(true)
});
for(const [width,height,touch] of [[1365,632,false],[390,844,true],[320,568,true],[844,390,true],[667,375,true],[568,320,true]])test('D44 entrée réelle du Laboratoire '+width+'×'+height,async({browser})=>{
 const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{
  await routes(context);const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('/laboratoire/');
  const s=p.frameLocator('#laboratoire');await expect(s.locator('#homeNewGame')).toBeVisible();await expect(s.locator('#homePlay')).toBeVisible();
  for(const id of ['homeNewGame','homePlay','homeAcademy','homeProfiles']){
   const rect=await s.locator('#'+id).evaluate(e=>{const r=e.getBoundingClientRect();return {w:r.width,h:r.height,visible:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}});
   expect(rect.w,id).toBeGreaterThanOrEqual(44);expect(rect.h,id).toBeGreaterThanOrEqual(44);expect(rect.visible,id).toBe(true);expect(rect.hit,id).toBe(true)
  }
  await s.locator('#homeSettings').click();await expect(s.locator('#settings44List')).toBeVisible();await expect(s.locator('#touchPreferences')).toBeHidden();
  await s.locator('[data-settings44-category=touch]').click();await expect(s.locator('#touchPreferences')).toBeVisible();await s.locator('#settings44-touch [data-settings44-back]').click();await s.locator('#home44Back').click();
  await s.locator('#homePlay').click();await expect(s.locator('#academyHome')).toBeHidden();await expect(s.locator('#gameToolbar')).toBeVisible();expect(errors).toEqual([])
 }finally{await context.close()}
});
