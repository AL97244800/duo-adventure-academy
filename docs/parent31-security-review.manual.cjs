const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {expect}=require('@playwright/test');
const base=process.env.ACADEMY_URL||'http://127.0.0.1:8112',ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'foret-adulte-15',prefix='academy-preview:'+ns+':play:';
const pass='phrase fictive longue uniquement pour démonstration';
(async()=>{const browser=await chromium.launch();
try{const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
try{const p=await ctx.newPage(),errors=[],outside=[];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():(outside.push(r.request().url()),r.abort()));
 const tap=async sel=>{await expect(p.locator(sel)).toBeVisible();await p.locator(sel).tap()};
 const guide=async()=>{if(await p.locator('#nalGuideNext').isVisible()){for(let n=0;n<12&&await p.locator('#nalGuideNext').isVisible();n++)await tap('#nalGuideNext')}if(!await p.locator('#nalParentAdvanced').isVisible() && await p.locator('#nalParentHome').isVisible())await tap('#nalParentHome')};
 const sentinels=['academy-game04','academy-preview:foret-adulte-13:play:academy-game04','academy-preview:foret-adulte-14:play:academy-game04','academy-preview:'+ns+':dev:academy-game04'];
 await p.addInitScript(keys=>keys.forEach(k=>{if(localStorage.getItem(k)===null)localStorage.setItem(k,'FAUX')}),sentinels);
 await p.goto(base+'/');
 await tap('#homeProfiles');await p.locator('#profileName').fill('Profil expérimental fictif');await Promise.all([p.waitForEvent('framenavigated',{predicate:f=>f===p.mainFrame()}),tap('#profileCreate button')]);await expect(p.locator('#nalParentButton')).toBeVisible();
 const uuid=await p.evaluate(prefix=>localStorage.getItem(prefix+'academy-active-v1'),prefix),key=prefix+'academy-nal-fiction-v1:'+uuid,vault=prefix+'academy-nal-vault-fiction-v1:'+uuid;
 const read=k=>p.evaluate(k=>localStorage.getItem(k),k);
 await tap('#nalParentButton');await guide();await tap('#nalParentAdvanced');
 // Extra field must be rejected; no data text may persist.
 await p.locator('#nalManualGuide').tap();const prompt=await p.locator('#nalManualPrompt').inputValue(),valid=JSON.parse(prompt.slice(prompt.indexOf('{')));
 await p.locator('#nalImport').fill(JSON.stringify({...valid,texteSource:'phrase fictive non autorisée'}));await tap('#nalReviewButton');await expect(p.locator('#nalDemoStatus')).toContainText('refusée');assert.equal(await read(key),null);
 // Cryptographic evidence must not be constructed by a click without agreement.
 await tap('#nalSecureAction');await expect(p.locator('#nalSecureStatus')).toContainText('accord explicite');assert.equal(await read(key),null);
 await p.locator('#nalVaultPassword').fill(pass);await p.locator('#nalVaultRepeat').fill(pass);await p.locator('#nalVaultConfirm').check();await tap('#nalVaultAction');await expect(p.locator('#nalVaultStatus')).toContainText('créé et verrouillé');
 const raw=await read(vault);assert.equal(JSON.parse(raw).schema,'noki.vault-envelope');assert.ok(!raw.includes('forge')&&!raw.includes(pass));
 await p.locator('#nalVaultPassword').fill(pass);await tap('#nalVaultAction');await expect(p.locator('#nalVaultWriting')).toHaveText('Le mage va a la forge.');
 await tap('#nalParentHome');assert.equal(await p.locator('#nalVaultWriting').count(),0,'plaintext retained outside advanced');await tap('#nalParentProgress');assert.equal(await p.locator('#nalExportSession').count(),0);await tap('#nalParentHome');
 await tap('#nalParentAdvanced');await expect(p.locator('#nalVaultStatus')).toContainText('verrouillé');await p.locator('#nalVaultPassword').fill('mauvaise phrase fictive longue');await tap('#nalVaultAction');await expect(p.locator('#nalVaultStatus')).toContainText('Opération refusée');assert.equal(await read(vault),raw);
 // Replicate old journal consent and encrypted activation through explicit advanced entry.
 await p.locator('#nalSecurePassword').fill(pass);await p.locator('#nalSecureRepeat').fill(pass);await p.locator('#nalSecureConsent').check();await tap('#nalSecureAction');await expect(p.locator('#nalSecureStatus')).toContainText('ouvert pour cette séance');
 const encrypted=await read(key);assert.ok(encrypted&&!encrypted.includes(pass));assert.equal(JSON.parse(encrypted).schema,'noki.journal-envelope');await tap('#nalParentHome');await tap('#nalParentProgress');assert.equal(await p.locator('#nalExportSession').count(),0);await tap('#nalParentHome');await tap('#nalParentAdvanced');
 await tap('#nalDemoClose');await p.reload();await tap('#nalParentButton');await guide();
 assert.equal(await p.locator('#nalEvidenceDetail').count(),0);assert.equal(await p.locator('#nalVaultWriting').count(),0);assert.equal(await read(key),encrypted);assert.equal(await read(vault),raw);
 if(await p.locator('#nalParentProgress').isVisible()){await tap('#nalParentProgress');assert.equal(await p.locator('#nalEvidenceDetail').count(),0);assert.equal(await p.locator('#nalExportSession').count(),0);await tap('#nalParentHome')}
 if(await p.locator('#nalParentAdvanced').isVisible())await tap('#nalParentAdvanced');await expect(p.locator('#nalSecureStatus')).toContainText('verrouillé');
 p.once('dialog',d=>d.accept());await tap('#nalSecureErase');assert.equal(await read(key),null);assert.equal(await read(vault),raw);
 assert.deepEqual(await p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),sentinels),sentinels.map(()=> 'FAUX'));assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
 console.log(JSON.stringify({profile:'fictif',extraFieldRejected:true,consentRequired:true,vaultNoHiddenPlaintext:true,wrongPasswordNoWrite:true,journalEncrypted:true,reloadLocked:true,purgeJournal:true,exportArchiveOff:true,sentinels:sentinels.length,errors,outside}));
 }finally{await ctx.close()}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
