const {test,expect}=require('@playwright/test');
const PASS='essai fictif uniquement 2026';
async function profile(page){
 await page.goto('/');await page.locator('#homeProfiles').click();await page.locator('#profileName').fill('Coffre fictif');await page.locator('#profileCreate button').click();
 await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();return 'academy-nal-vault-fiction-v1:'+await page.evaluate(()=>localStorage.getItem('academy-active-v1'));
}
async function create(page){
 await page.locator('#nalVaultPassword').fill(PASS);await page.locator('#nalVaultRepeat').fill(PASS);await page.locator('#nalVaultConfirm').check();await page.locator('#nalVaultAction').click();await expect(page.locator('#nalVaultStatus')).toContainText('créé et verrouillé');
}
async function unlock(page,pass=PASS){await page.locator('#nalVaultPassword').fill(pass);await page.locator('#nalVaultAction').click()}
test('coffre fictif créé explicitement, chiffré et verrouillé, absent des exports et supprimé avec le profil',async({page})=>{
 const errors=[],outside=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:'))outside.push(r.url())});
 const key=await profile(page);
 await page.locator('#nalVaultAction').click();await expect(page.locator('#nalVaultStatus')).toContainText('accord explicite');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await create(page);const raw=await page.evaluate(k=>localStorage.getItem(k),key),v=JSON.parse(raw);
 expect(Object.keys(v).sort()).toEqual(['ciphertext','iv','salt','schema','version']);expect(raw).not.toContain(PASS);expect(raw).not.toContain('forge');expect(v.salt).toMatch(/^[a-f0-9]{32}$/);expect(v.iv).toMatch(/^[a-f0-9]{24}$/);
 // Independent WebCrypto decryption of the actual stored envelope, with the documented parameters.
 const decrypted=await page.evaluate(async({v,key,PASS})=>{const b=h=>Uint8Array.from(h.match(/../g),p=>parseInt(p,16)),e=s=>new TextEncoder().encode(s);const k=await crypto.subtle.importKey('raw',e(PASS),'PBKDF2',false,['deriveKey']);const aes=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b(v.salt),iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt']);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b(v.iv),additionalData:e('noki.vault-fiction/v1|'+key+'|PBKDF2-SHA256/600000|AES-GCM-256'),tagLength:128},aes,b(v.ciphertext)))},{v,key,PASS});
 expect(JSON.parse(decrypted).writing).toBe('Le mage va a la forge.');
 await unlock(page,'mauvaise phrase fictive');await expect(page.locator('#nalVaultStatus')).toContainText('Opération refusée');await expect(page.locator('#nalVaultWriting')).toHaveCount(0);expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);
 await unlock(page);await expect(page.locator('#nalVaultWriting')).toHaveText('Le mage va a la forge.');await page.locator('#nalVaultLock').click();await expect(page.locator('#nalVaultWriting')).toHaveCount(0);
 await unlock(page);await expect(page.locator('#nalVaultWriting')).toBeVisible();await page.locator('#nalDemoClose').click();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalVaultStatus')).toHaveText('Coffre verrouillé.');await expect(page.locator('#nalVaultWriting')).toHaveCount(0);
 await unlock(page);await expect(page.locator('#nalVaultWriting')).toBeVisible();await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalVaultStatus')).toHaveText('Coffre verrouillé.');
 await page.locator('#nalDemoClose').click();await page.locator('#homeProfiles').click();const downloaded=page.waitForEvent('download');await page.locator('#profileExport').click();const file=await downloaded;const stream=await file.createReadStream();let exported='';for await(const data of stream)exported+=data;
 expect(exported).not.toContain('noki.vault');expect(exported).not.toContain(v.ciphertext);expect(exported).not.toContain(PASS);await page.locator('#profileList button').filter({hasText:'Mon aventure'}).click();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalVaultAction')).toHaveCount(0);await page.locator('#nalDemoClose').click();await page.locator('#homeProfiles').click();page.once('dialog',d=>d.accept());await page.locator('#profileList button').filter({hasText:'Supprimer'}).click();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 expect(errors).toEqual([]);expect(outside).toEqual([]);
});
test('authentification du coffre : modification, copie vers autre UUID, et effacement explicite',async({page})=>{
 const key=await profile(page);await create(page);const raw=await page.evaluate(k=>localStorage.getItem(k),key);await page.evaluate(k=>{const v=JSON.parse(localStorage.getItem(k));v.ciphertext=(v.ciphertext[0]==='0'?'1':'0')+v.ciphertext.slice(1);localStorage.setItem(k,JSON.stringify(v))},key);
 await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await unlock(page);await expect(page.locator('#nalVaultStatus')).toContainText('Opération refusée');await expect(page.locator('#nalVaultWriting')).toHaveCount(0);
 page.once('dialog',d=>d.accept());await page.locator('#nalVaultErase').click();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.locator('#nalDemoClose').click();await page.locator('#homeProfiles').click();await page.locator('#profileName').fill('Autre fictif');await page.locator('#profileCreate button').click();const other='academy-nal-vault-fiction-v1:'+await page.evaluate(()=>localStorage.getItem('academy-active-v1'));expect(other).not.toBe(key);await page.evaluate(([k,v])=>localStorage.setItem(k,v),[other,raw]);await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await unlock(page);await expect(page.locator('#nalVaultStatus')).toContainText('Opération refusée');await expect(page.locator('#nalVaultWriting')).toHaveCount(0);
});
test('quota coffre refusé sans journal en clair ni blocage de la forêt',async({page})=>{
 const key=await profile(page);await page.evaluate(()=>{const old=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith('academy-nal-vault-fiction-v1:'))throw new DOMException('quota fictif','QuotaExceededError');return old.call(this,k,v)}});
 await page.locator('#nalVaultPassword').fill(PASS);await page.locator('#nalVaultRepeat').fill(PASS);await page.locator('#nalVaultConfirm').check();await page.locator('#nalVaultAction').click();await expect(page.locator('#nalVaultStatus')).toContainText('Opération refusée');expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.locator('#nalDemoClose').click();await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#schoolClose')).toBeVisible();await expect(page.locator('#nalMissionButton')).toBeHidden();
});
test('WebCrypto indisponible : aucune archive en clair, jeu disponible',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'isSecureContext',{value:false}));const key=await profile(page);await expect(page.locator('#nalVaultStatus')).toContainText('WebCrypto indisponible');await expect(page.locator('#nalVaultAction')).toHaveCount(0);expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.locator('#nalDemoClose').click();await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#schoolClose')).toBeVisible();
});
test('fermer pendant dérivation interdit une création tardive',async({page})=>{
 const key=await profile(page);await page.evaluate(()=>{const old=SubtleCrypto.prototype.deriveKey;SubtleCrypto.prototype.deriveKey=async function(...args){await new Promise(r=>setTimeout(r,700));return old.apply(this,args)}});
 await page.locator('#nalVaultPassword').fill(PASS);await page.locator('#nalVaultRepeat').fill(PASS);await page.locator('#nalVaultConfirm').check();await page.locator('#nalVaultAction').click();await expect(page.locator('#nalVaultStatus')).toContainText('en cours');await page.locator('#nalDemoClose').click();await page.waitForTimeout(1200);expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalVaultStatus')).toContainText('Aucune archive');
});
test('bundle aperçu autonome : coffre isolé de la racine, QR désactivé et sentinelles intactes',async({page})=>{
 const {renderPreview}=require('../tools/build-preview.cjs');
 const bundle=renderPreview({namespace:'vault-fiction-test'}),prefix='academy-preview:vault-fiction-test:play:';
 await page.route('**/vault-test.html',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:bundle}));
 const requests=[];page.on('request',r=>requests.push(r.url()));
 await page.goto('/vault-test.html');
 const stable=['academy-game04','academy-nal-fiction-v1:00000000-0000-4000-8000-000000000001','academy-nal-vault-fiction-v1:00000000-0000-4000-8000-000000000001','academy-preview:vault-fiction-test:dev:academy-game04'];
 await page.evaluate(keys=>keys.forEach(k=>localStorage.setItem(k,'sentinelle fictive')),stable);
 await page.locator('#homeProfiles').click();await expect(page.locator('#qrSend')).toBeDisabled();await expect(page.locator('#qrReceive')).toBeDisabled();await page.locator('#profileName').fill('Coffre aperçu fictif');await page.locator('#profileCreate button').click();
 await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();const key=prefix+'academy-nal-vault-fiction-v1:'+await page.evaluate(p=>localStorage.getItem(p+'academy-active-v1'),prefix);
 await create(page);await unlock(page);await expect(page.locator('#nalVaultWriting')).toBeVisible();expect(await page.evaluate(k=>localStorage.getItem(k),key)).toContain('ciphertext');expect(await page.evaluate(k=>localStorage.getItem(k),key.slice(prefix.length))).toBeNull();
 await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await expect(page.locator('#nalVaultStatus')).toHaveText('Coffre verrouillé.');
 expect(await page.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),stable)).toEqual(stable.map(()=> 'sentinelle fictive'));
 expect(requests.every(url=>url.endsWith('/vault-test.html'))).toBe(true);
});
