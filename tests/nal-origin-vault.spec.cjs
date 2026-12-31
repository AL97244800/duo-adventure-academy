const {test,expect}=require('@playwright/test');
const {start}=require('../tools/nal-origin-lab/server.cjs');
const id='fixture-00000000000000000000000000000030',pass='FICTIF uniquement phrase exemple 123';
const read=p=>p.evaluate(id=>NokiFixtureStore.read(id),id);
async function action(p,name,secret=pass){
 await p.locator('#pass').fill(secret);await p.locator('#confirm').check();await p.locator('#'+name).click();
}
test('coffre fictif chiffré, phrase erronée, frontière minimale et purge',async({page,context})=>{
 const lab=await start();try{
 await page.goto(lab.parentUrl+'/vault');
 await action(page,'create');await expect(page.locator('#status')).toHaveText('Coffre créé et verrouillé.');
 const h=await read(page);expect(h.ok).toBe(true);expect(h.head.envelope.ciphertext).toMatch(/^[a-f0-9]+$/);
 expect(JSON.stringify(h)).not.toContain('orthographe');expect(JSON.stringify(h)).not.toContain(pass);
 await page.reload();await action(page,'open','FICTIF phrase incorrecte 123');
 await expect(page.locator('#status')).toContainText('refusé');expect(await read(page)).toEqual(h);
 await expect(page.locator('#descriptor')).toHaveValue('');
 await action(page,'open');await expect(page.locator('#descriptor')).toHaveValue('{"schema":"noki.fixture-mission","version":1,"skillId":"orthographe.homophones.a-a","templateId":"homophone-in-context"}');
 const code=await page.locator('#descriptor').inputValue(),updated=await read(page);
 expect(updated.head.envelope.iv).not.toBe(h.head.envelope.iv);
 expect(updated.head.envelope.salt).toBe(h.head.envelope.salt);
 await expect(page.locator('#pass')).toHaveValue('');
 const a=await context.newPage();await a.goto(lab.adventurerUrl);await a.locator('#mission-input').fill(code);await a.locator('#accept').click();await expect(a.locator('#mission-status')).toContainText('Distinguer a et à');
 await page.bringToFront();await page.locator('#lock').click();await expect(page.locator('#descriptor')).toHaveValue('');
 await action(page,'purge');await expect(page.locator('#status')).toHaveText('Coffre supprimé.');expect((await read(page)).head.envelope).toBeNull();
 await action(page,'open');await expect(page.locator('#status')).toHaveText('Aucun coffre.');
 }finally{await lab.close()}
});
test('expiration au prochain accès, recul de l’horloge et interruption',async({page})=>{
 const lab=await start();try{
 await page.clock.install({time:new Date('2026-01-01T10:00:00Z')});
 await page.goto(lab.parentUrl+'/vault');await page.locator('#days').selectOption('30');
 await action(page,'create');await expect(page.locator('#status')).toContainText('créé');
 const initial=await read(page);
 await page.clock.setSystemTime(new Date('2025-12-31T10:00:00Z'));
 await action(page,'open');await expect(page.locator('#status')).toContainText('Horloge');expect(await read(page)).toEqual(initial);
 await page.clock.setSystemTime(new Date('2026-01-31T10:00:00Z'));
 await action(page,'open');await expect(page.locator('#status')).toContainText('expirée');expect(await read(page)).not.toEqual(initial);
 await expect(page.locator('#descriptor')).toHaveValue('');
 // Lock during a deliberately delayed key derivation; no late UI or mutation.
 await page.evaluate(()=>{const original=crypto.subtle.deriveKey.bind(crypto.subtle);crypto.subtle.deriveKey=async(...args)=>{await new Promise(r=>setTimeout(r,500));return original(...args)}});
 const previous=await read(page);await action(page,'open');await page.locator('#lock').click();await page.clock.runFor(1200);
 await expect(page.locator('#status')).toHaveText('Coffre verrouillé.');expect(await read(page)).toEqual(previous);
 }finally{await lab.close()}
});
test('écriture refusée sans exposition ; notification inter-onglet invalide l’affichage',async({page,context})=>{
 const lab=await start();try{
 await page.goto(lab.parentUrl+'/vault');await action(page,'create');await expect(page.locator('#status')).toContainText('créé');
 const initial=await read(page);
 await page.evaluate(()=>{window.originalPut=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(){throw new DOMException('fictif','QuotaExceededError')}});
 await action(page,'open');await expect(page.locator('#status')).toContainText('Écriture refusée');await expect(page.locator('#descriptor')).toHaveValue('');expect(await read(page)).toEqual(initial);
 await page.evaluate(()=>{IDBObjectStore.prototype.put=window.originalPut});
 const second=await context.newPage();await second.goto(lab.parentUrl+'/vault');await page.bringToFront();
 await action(page,'open');await expect(page.locator('#descriptor')).not.toHaveValue('');
 await second.evaluate(()=>{const channel=new BroadcastChannel('noki-fixture-vault-change');channel.postMessage('changed');channel.close()});
 await expect(page.locator('#descriptor')).toHaveValue('');await expect(page.locator('#status')).toHaveText('Coffre verrouillé.');
 // Only the two local entry pages were fetched; no URL contains a secret or descriptor.
 expect(lab.parentRequests.every(x=>x.method==='GET'&&x.url==='/vault')).toBe(true);
 expect(lab.adventurerRequests).toEqual([]);
 expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length])).toEqual([0,0]);
 }finally{await lab.close()}
});
