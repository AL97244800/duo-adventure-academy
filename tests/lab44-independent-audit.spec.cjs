const {test,expect}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab44.cjs');
const actorKeys=['academy-game04','academy-profiles-v1','academy-school02','academy-aventurier-v1','academy-preview:conjugaison-defis-academie-03:play:academy-game04','academy-preview:conjugaison-defis-academie-02:play:academy-game04','academy-preview:conjugaison-defis-academie-03:dev:academy-game04'];
let host,game;
test.beforeAll(()=>{host=renderHost();game=renderGame()});
async function open(page,context){
 const network=[];
 await context.route('**/*',r=>{const p=new URL(r.request().url()).pathname;
 const content=p==='/laboratoire/'?host:p==='/laboratoire/jeu-test.html'?game:p==='/acteur/'?'<h1>Acteur fictif</h1>':p==='/faux.html'?'<script>window.received=0;addEventListener("message",e=>{window.received++});parent.postMessage({type:"lab44-ready"},"*");parent.postMessage({type:"lab44-restart",snapshot:[]},"*");<\/script>':null;
 return content===null?(network.push(r.request().url()),r.abort()):r.fulfill({contentType:'text/html; charset=utf-8',body:content})});
 const actor=await context.newPage();await actor.goto('/acteur/');await actor.evaluate(ks=>ks.forEach(k=>localStorage.setItem(k,'ACTEUR_FICTIF_INTACT')),actorKeys);
 await page.addInitScript(()=>{
   if(window===top&&location.pathname==='/laboratoire/'){
     window.__auditPorts=[];window.__auditStorage=[];
     const Native=window.MessageChannel;window.MessageChannel=function(){const channel=new Native();window.__auditPorts.push(channel.port1);return channel};
     for(const name of ['getItem','setItem','removeItem','clear','key']){const fn=Storage.prototype[name];Storage.prototype[name]=function(...args){window.__auditStorage.push('Storage:'+name);return fn.apply(this,args)}}
     for(const name of ['open','deleteDatabase','databases']){const fn=IDBFactory.prototype[name];if(typeof fn==='function')IDBFactory.prototype[name]=function(...args){window.__auditStorage.push('IDB:'+name);return fn.apply(this,args)}}
   }else if(window!==top&&location.pathname.endsWith('/jeu-test.html')){
     addEventListener('message',e=>{if(e.data?.type==='lab44-init'&&e.ports.length===1)window.__auditPort=e.ports[0]});
   }
 });
 await page.goto('/laboratoire/');await expect(page.frameLocator('#laboratoire').locator('#homeNewGame')).toBeVisible();
 return {actor,network,find:()=>page.frames().find(f=>f.url().endsWith('/jeu-test.html')&&!f.isDetached())};
}
async function intact(page,proof){
 expect(await page.evaluate(()=>window.__auditStorage)).toEqual([]);
 expect(await proof.actor.evaluate(ks=>ks.every(k=>localStorage.getItem(k)==='ACTEUR_FICTIF_INTACT')&&localStorage.length===ks.length,actorKeys)).toBe(true);
 expect(proof.network).toEqual([])
}
test('D44 independent: opaque sibling cannot acquire port; stale port closed on switch and reset',async({page,context})=>{
 const proof=await open(page,context);let f=proof.find();expect(await page.evaluate(()=>window.__auditPorts.length)).toBe(1);
 await page.evaluate(()=>{const attacker=document.createElement('iframe');attacker.id='faux';attacker.setAttribute('sandbox','allow-scripts');attacker.src='/faux.html';document.body.append(attacker)});
 const attacker=await page.waitForEvent('framenavigated',{predicate:x=>x.url().endsWith('/faux.html'),timeout:3000}).catch(()=>page.frames().find(x=>x.url().endsWith('/faux.html')));
 expect(await attacker.evaluate(()=>self.origin)).toBe('null');await page.waitForTimeout(100);
 expect(await attacker.evaluate(()=>window.received)).toBe(0);
 expect(await page.evaluate(()=>window.__auditPorts.length)).toBe(1);
 await expect(page.locator('#laboratoire-pending')).toHaveCount(0);
 await page.locator('#faux').evaluate(e=>e.remove());
 await f.locator('#homeNewGame').click();await f.locator('#profileName').fill('Nouveau fictif indépendant');await f.locator('#profileCreate [type=submit]').click();
 await expect(page.frameLocator('#laboratoire').locator('#homeProfile')).toContainText('Nouveau fictif indépendant',{timeout:15000});
 expect(f.isDetached()).toBe(true);f=proof.find();
 expect(await page.evaluate(()=>({count:window.__auditPorts.length,closedCallback:window.__auditPorts[0].onmessage===null}))).toEqual({count:2,closedCallback:true});
 // Synthetic late delivery on the *old* host-side port. In real usage the
 // detached frame cannot send; this exercises the revoked callback invariant.
 await page.evaluate(()=>window.__auditPorts[0].dispatchEvent(new MessageEvent('message',{data:{type:'lab44-restart',snapshot:[]}})));
 await page.waitForTimeout(100);await expect(page.locator('#laboratoire-pending')).toHaveCount(0);await expect(f.locator('#homeProfile')).toContainText('Nouveau fictif indépendant');
 await page.locator('#reset').click();await expect(page.frameLocator('#laboratoire').locator('#homeProfile')).toContainText('Mon aventure',{timeout:15000});
 expect(f.isDetached()).toBe(true);f=proof.find();
 expect(await page.evaluate(()=>({count:window.__auditPorts.length,revoked:window.__auditPorts.slice(0,2).every(p=>p.onmessage===null)}))).toEqual({count:3,revoked:true});
 await page.evaluate(()=>window.__auditPorts[1].dispatchEvent(new MessageEvent('message',{data:{type:'lab44-restart',snapshot:[['academy-active-v1','legacy']]}})));
 await page.waitForTimeout(100);await expect(page.locator('#laboratoire-pending')).toHaveCount(0);await expect(f.locator('#homeProfile')).toContainText('Mon aventure');await intact(page,proof)
});
test('D44 independent: structurally valid but unreadable selected save refuses candidate',async({page,context})=>{
 const proof=await open(page,context);const f=proof.find();
 await f.locator('#homeLabNav').click();await f.locator('#lab43All').click();await f.locator('#lab43Stats').click();const before=await f.locator('#lab43Status').innerText();expect(JSON.parse(before).coins).toBe(999);
 // The authorized current child port sends only allowed key names and types,
 // but the active save body is deliberately invalid, not a valid new profile.
 await f.evaluate(()=>window.__auditPort.postMessage({type:'lab44-restart',snapshot:[['academy-game04','{"schema":999}']]}));
 await expect(page.locator('#lab44HostNote')).toContainText('Redémarrage refusé',{timeout:16000});
 expect(f.isDetached()).toBe(false);await expect(page.locator('#laboratoire-pending')).toHaveCount(0);
 await f.locator('#lab43Stats').click();expect(await f.locator('#lab43Status').innerText()).toBe(before);await intact(page,proof)
});
test('D44 independent: explicit empty active marker is invalid (absence alone means legacy)',async({page,context})=>{
 const proof=await open(page,context);const f=proof.find();
 const reply=await f.evaluate(()=>new Promise((resolve,reject)=>{const port=window.__auditPort,timeout=setTimeout(()=>reject(Error('No refusal received')),3500);port.addEventListener('message',e=>{if(e.data?.type==='lab44-refused'){clearTimeout(timeout);resolve(e.data.type)}},{once:true});port.start();port.postMessage({type:'lab44-restart',snapshot:[['academy-active-v1','']]})}));
 expect(reply).toBe('lab44-refused');expect(f.isDetached()).toBe(false);await expect(page.locator('#laboratoire-pending')).toHaveCount(0);await intact(page,proof)
});
