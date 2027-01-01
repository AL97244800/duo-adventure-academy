const {test,expect}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab43.cjs');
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
test('D43 origine opaque, jeu D42 réellement manipulé : erreurs, pouvoirs, reset, deux fenêtres, import/export bloqués',async({context,page})=>{
 test.setTimeout(180000);await routes(context);
 const actor=await context.newPage();await actor.goto('/acteur/');
 await actor.evaluate(keys=>{for(const k of keys)localStorage.setItem(k,JSON.stringify({name:'SENTINELLE FICTIVE',money:42,powers:['jump'],events:[{outcome:'autonomous'}]}))},sentinelNames);
 const before=await actor.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
 await page.addInitScript(()=>{if(window===top&&location.pathname==='/laboratoire/'){window.__hostOps=[];for(const name of ['getItem','setItem','removeItem','clear','key']){const fn=Storage.prototype[name];Storage.prototype[name]=function(...args){window.__hostOps.push(name);return fn.apply(this,args)}}}});await page.goto('/laboratoire/');await expect(page.locator('header')).toContainText('TESTEUR');
 const find=()=>page.frames().find(f=>f.url().includes('jeu-test.html'));
 await page.frameLocator('#laboratoire').locator('#gameMenu').click();await expect(page.frameLocator('#laboratoire').locator('#lab43All')).toBeVisible();
 const f=find();expect(await f.evaluate(async()=>{const denied=fn=>{try{fn();return false}catch(e){return e.name==='SecurityError'}};
 const csp=new Promise(resolve=>{const timer=setTimeout(()=>resolve('absent'),2000);document.addEventListener('securitypolicyviolation',e=>{clearTimeout(timer);resolve(e.effectiveDirective)},{once:true})});let network=false;try{await fetch('/acteur/')}catch{network=true}
 return {origin:self.origin,storage:denied(()=>window.localStorage.getItem('academy-game04')),parent:denied(()=>parent.localStorage.getItem('academy-game04')),dom:denied(()=>parent.document.body),session:denied(()=>window.sessionStorage.getItem('x')),indexedDB:denied(()=>window.indexedDB.open('academy-test')),network,csp:await csp}})).toEqual({origin:'null',storage:true,parent:true,dom:true,session:true,indexedDB:true,network:true,csp:'connect-src'});
 await f.locator('#lab43All').click();await expect(f.locator('#lab43Status')).toContainText('Scénario fictif chargé');
 await f.locator('#lab43Stats').click();let info=JSON.parse(await f.locator('#lab43Status').innerText());expect(info.powers).toBe(info.expected);expect(info.expected).toBeGreaterThan(8);expect(info.coins).toBe(999);expect(info.transferDisabled).toBe(true);expect(info.importDisabled).toBe(true);
 await f.locator('#homePlay').click();await f.locator('#noki').click();await f.locator('#study35Activities [data-study35=practice]').click();
 for(let i=0;i<100;i++){await f.locator('#schoolAnswer').fill('incorrecte fictive');await f.locator('#schoolValidate').click()}
 await f.locator('#schoolClose').click();await f.locator('#gameMenu').click();await f.locator('#lab43Stats').click();info=JSON.parse(await f.locator('#lab43Status').innerText());expect(info.errors).toBe(100);
 expect(await actor.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))).toEqual(before);
 // L'autre fenêtre écrit sa propre progression fictive ; aucune écriture du jeu test.
 await actor.evaluate(k=>localStorage.setItem(k,'ACTEUR_CONTINUE'),actorKey);
 await page.locator('#reset').click();await page.frameLocator('#laboratoire').locator('#gameMenu').click();await expect(page.frameLocator('#laboratoire').locator('#lab43Stats')).toBeVisible();const fresh=find();await fresh.locator('#lab43Stats').click();info=JSON.parse(await fresh.locator('#lab43Status').innerText());expect(info.errors).toBe(0);expect(info.powers).toBeLessThan(info.expected);
 const after=await actor.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));expect(after).toEqual({...before,[actorKey]:'ACTEUR_CONTINUE'});expect(await page.evaluate(()=>window.__hostOps)).toEqual([]);
});
test('D43 accès direct au jeu : refus avant boot',async({context,page})=>{
 await routes(context);const actor=await context.newPage();await actor.goto('/acteur/');await actor.evaluate(keys=>{for(const k of keys)localStorage.setItem(k,'FICTIF_DIRECT')},sentinelNames);await page.addInitScript(()=>{window.__directOps=[];for(const name of ['getItem','setItem','removeItem','clear','key']){const fn=Storage.prototype[name];Storage.prototype[name]=function(...args){window.__directOps.push(name);return fn.apply(this,args)}}});await page.goto('/laboratoire/jeu-test.html');await expect(page.locator('body')).toContainText('cadre de test protégé');await expect(page.locator('#academyHome')).toHaveCount(0);expect(await page.evaluate(()=>window.__directOps)).toEqual([]);expect(await actor.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FICTIF_DIRECT')&&localStorage.length===keys.length,sentinelNames)).toBe(true);
});
