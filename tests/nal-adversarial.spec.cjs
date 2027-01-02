const {test,expect}=require('@playwright/test');
const PASS='phrase inventée uniquement pour ce test';
async function profile(page,name='Journal A'){await page.goto('/');await page.locator('#homeProfiles').click();await page.locator('#profileName').fill(name);await page.locator('#profileCreate button').click();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();return 'academy-nal-fiction-v1:'+await page.evaluate(()=>localStorage.getItem('academy-active-v1'))}
async function create(page){await page.locator('#nalSecurePassword').fill(PASS);await page.locator('#nalSecureRepeat').fill(PASS);await page.locator('#nalSecureConsent').check();await page.locator('#nalSecureAction').click();await expect(page.locator('#nalSecureStatus')).toContainText('ouvert pour cette séance')}
async function mission(page){await page.locator('#nalDemoClose').click();await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#nalMissionButton').click()}
test('fermeture pendant activation et verrouillage pendant réservation ne créent aucune preuve',async({page})=>{
 const key=await profile(page);
 await page.evaluate(()=>{let original=crypto.subtle.deriveKey.bind(crypto.subtle);crypto.subtle.deriveKey= (...args)=>new Promise(resolve=>{window.releaseDerive=()=>resolve(original(...args))});});
 await page.locator('#nalSecurePassword').fill(PASS);await page.locator('#nalSecureRepeat').fill(PASS);await page.locator('#nalSecureConsent').check();await page.locator('#nalSecureAction').click();
 await expect.poll(()=>page.evaluate(()=>!!window.releaseDerive)).toBe(true);
 await page.locator('#nalDemoClose').click();
 await page.evaluate(()=>window.releaseDerive());await page.waitForTimeout(600);expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
 await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();await create(page);
 const raw=await page.evaluate(k=>localStorage.getItem(k),key);
 await page.evaluate(()=>{let original=crypto.subtle.encrypt.bind(crypto.subtle);crypto.subtle.encrypt= (...args)=>new Promise(resolve=>{window.releaseEncrypt=()=>resolve(original(...args))});});
 await mission(page);
 await expect.poll(()=>page.evaluate(()=>!!window.releaseEncrypt)).toBe(true);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{value:false,configurable:true});});
 await page.evaluate(()=>window.releaseEncrypt());await expect(page.locator('#nalMissionResult')).toContainText('verrouillé');await page.waitForTimeout(300);
 expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);await expect(page.locator('#nalQuestion')).toHaveCount(0);
});
test('copie enveloppe entre deux UUID rejetée sans écriture',async({page})=>{
 const key=await profile(page);await create(page);const raw=await page.evaluate(k=>localStorage.getItem(k),key);
 await page.locator('#nalDemoClose').click();const other=await profile(page,'Journal B');
 expect(other).not.toBe(key);await page.evaluate(({other,raw})=>localStorage.setItem(other,raw),{other,raw});await page.reload();await page.locator('#nalParentButton').click();await page.locator('#nalParentAdvanced').click();
 await page.locator('#nalSecurePassword').fill(PASS);await page.locator('#nalSecureAction').click();await expect(page.locator('#nalSecureStatus')).toContainText('Opération refusée');expect(await page.evaluate(k=>localStorage.getItem(k),other)).toBe(raw);await expect(page.locator('#nalEvidence')).toHaveCount(0);
});
