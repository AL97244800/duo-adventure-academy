const assert=require('node:assert/strict');
const OLD='academy-preview:conjugaison-15-jan-01:play:',NEW='academy-preview:conjugaison-defis-01:play:';
const origin='http://127.0.0.1:8098';
const sorted=a=>[...a].sort((a,b)=>a.name.localeCompare(b.name));
async function actualCopyFlow(context,{oldHtml,newHtml}){
 const errors=[],external=[];
 await context.route('**/*',r=>r.request().url()===origin+'/old/'?r.fulfill({contentType:'text/html; charset=utf-8',body:oldHtml}):r.request().url()===origin+'/new/'?r.fulfill({contentType:'text/html; charset=utf-8',body:newHtml}):(external.push(r.request().url()),r.abort()));
 const openPage=async()=>{const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));await p.clock.install({time:new Date('2027-01-02T12:00:00Z')});return p};
 const click=async(p,id)=>p.locator(id).click({timeout:15000});
 const state=async()=>((await context.storageState()).origins.find(o=>o.origin===origin)?.localStorage||[]);
 const read=async(key)=>{const entry=(await state()).find(s=>s.name===key);assert.ok(entry,'Clé manquante '+key);return JSON.parse(entry.value)};
 const card=async page=>page.evaluate(()=>{let v=document.querySelector('.cueVerb strong')?.textContent,t=document.querySelector('.cueTense strong')?.textContent,person=document.querySelector('.cuePerson strong')?.textContent;const c=AcademySchool.cards.find(c=>{let [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&(d?.replace(/\s*\(.*\)$/,'')||undefined)===(person||undefined)});if(!c)throw Error('Question inconnue');return c});
 const answer=async(page,v)=>{await page.locator('#schoolAnswer').fill(v);await click(page,'#schoolValidate')};
 let page=await openPage();await page.goto(origin+'/old/');
 // Actual fresh, non-legacy D32 profile through its own form, no injection.
 await click(page,'#homeProfiles');await page.locator('#profileName').fill('Voyageur fictif');await page.locator('#profileAvatar').selectOption('🌿');
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),click(page,'#profileCreate button[type=submit]')]);
 await page.locator('#homePlay').waitFor({state:'visible'});assert.match(await page.locator('#homeProfile').innerText(),/Voyageur fictif/);
 const sourceProfile=(await read(OLD+'academy-profiles-v1')).find(p=>p.name==='Voyageur fictif');assert.ok(sourceProfile.id!=='legacy');
 await click(page,'#homePlay');await click(page,'#noki');
 const first=await card(page);await answer(page,'erreur fictive');await answer(page,first.a);await click(page,'#schoolValidate');
 for(let i=0;i<16&&!await page.locator('#plumeGoMerchant').isVisible();i++){
    const c=await card(page);await answer(page,c.a);if(!await page.locator('#plumeGoMerchant').isVisible())await click(page,'#schoolValidate');
 }
 assert.ok(await page.locator('#plumeGoMerchant').isVisible());await click(page,'#plumeGoMerchant');await click(page,'[data-buy=jump]');
 await click(page,'#jan15Merchant');await answer(page,(await card(page)).a);await page.close();
 const sourceKeys=sorted((await state()).filter(x=>x.name.startsWith(OLD))),sourceKey=OLD+'academy-game04-'+sourceProfile.id;
 const source=await read(sourceKey);assert.ok(source.owned.includes('jump'));assert.ok(source.jan15State.events.some(e=>e.outcome==='error'));
 assert.ok(sourceKeys.some(x=>x.name===sourceKey+'-backup'));
 // Target boot, opening Parent panel and opening copy details must not read D32.
 page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.clock.install({time:new Date('2027-01-02T12:00:00Z')});
 await page.addInitScript(prefix=>{window.sourceReads=[];window.sourceWrites=[];for(const name of ['getItem','setItem','removeItem']){const original=Storage.prototype[name];Storage.prototype[name]=function(key,...v){if(typeof key==='string'&&key.startsWith(prefix))(name==='getItem'?window.sourceReads:window.sourceWrites).push(key);return original.call(this,key,...v)}}},OLD);
 await page.goto(origin+'/new/');await page.locator('#homePlay').waitFor({state:'visible'});
 assert.deepEqual(await page.evaluate(()=>window.sourceReads),[]);assert.ok(!(await page.locator('#janParentTransfer').isVisible()));
 await click(page,'#nalParentButton');await click(page,'#janParentTransfer summary');assert.deepEqual(await page.evaluate(()=>window.sourceReads),[]);
 await click(page,'#janTransferScan');await page.locator('#janTransferSource').waitFor({state:'visible'});
 assert.ok((await page.evaluate(()=>window.sourceReads)).every(k=>k===OLD+'academy-profiles-v1'));
 await page.locator('#janTransferSource').selectOption(sourceProfile.id);
 // A rejected confirm is genuinely no-op, including no new reads.
 const readsBefore=await page.evaluate(()=>window.sourceReads.length);
 page.once('dialog',d=>d.dismiss());await click(page,'#janTransferCopy');
 assert.equal(await page.evaluate(()=>window.sourceReads.length),readsBefore);assert.deepEqual(await page.evaluate(()=>window.sourceWrites),[]);
 assert.equal((await read(NEW+'academy-profiles-v1')).length,1);
 let confirmation='';page.once('dialog',d=>{confirmation=d.message();return d.accept()});await click(page,'#janTransferCopy');
 assert.match(confirmation,/L’édition d’origine ne sera pas modifiée/);assert.match(await page.locator('#janTransferStatus').innerText(),/Copie créée/);
 const targetIndex=await read(NEW+'academy-profiles-v1'),target=targetIndex.find(p=>p.name==='Copie du 15 janvier');assert.ok(target&&target.id!==sourceProfile.id&&target.id!=='legacy');assert.equal(target.avatar,sourceProfile.avatar);
 const directRead=await read(NEW+'academy-game04-'+target.id);assert.deepEqual(directRead,source);
 assert.deepEqual(await page.evaluate(()=>window.sourceWrites),[]);
 const allowedSource=new Set([OLD+'academy-profiles-v1',OLD+'academy-active-v1',sourceKey,sourceKey+'-backup']);
 assert.ok((await page.evaluate(()=>window.sourceReads)).every(k=>allowedSource.has(k)));
 assert.deepEqual(sorted((await state()).filter(x=>x.name.startsWith(OLD))),sourceKeys);
 const sourceReadCount=await page.evaluate(()=>window.sourceReads.length);
 // Copy does not switch; current target adventure still differs.
 assert.match(await page.locator('#homeProfile').innerText(),/Mon aventure/);
 const activeEntry=(await state()).find(x=>x.name===NEW+'academy-active-v1');assert.ok(!activeEntry||activeEntry.value==='legacy');
 await click(page,'#nalDemoClose');await click(page,'#homeProfiles');
 const copyButton=page.locator('#profileList button').filter({hasText:'Copie du 15 janvier'});
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),copyButton.click()]);
 assert.match(await page.locator('#homeProfile').innerText(),/Copie du 15 janvier/);
 assert.equal((await state()).find(x=>x.name===NEW+'academy-active-v1')?.value,target.id);
 assert.deepEqual(await page.evaluate(()=>window.sourceReads),[]);
 // New program from Parent, change after copied data; first challenge uses it.
 await click(page,'#nalParentButton');await click(page,'#janParentDirect');await page.locator('#janProgramDetails[open]').waitFor({state:'visible'});
 assert.match(await page.locator('#plumeStoryText').innerText(),/acquise/);
 await click(page,'#janProgramDetails details:nth-of-type(1) summary');
 await click(page,'#janProgramDetails details:nth-of-type(2) summary');
 while(await page.locator('#janProgramVerbs input:checked').count())await page.locator('#janProgramVerbs input:checked').first().uncheck();
 await page.locator('#janProgramVerbs input[value="être"]').check();
 while(await page.locator('#janProgramTenses input:checked').count())await page.locator('#janProgramTenses input:checked').first().uncheck();
 await page.locator('#janProgramTenses input[value="indicatif présent"]').check();
 await click(page,'#janProgramNoDeadline');await click(page,'#janProgramSave');
 assert.match(await page.locator('#janProgramSaved').innerText(),/Historique conservé/);
 let saved=await read(NEW+'academy-game04-'+target.id);
 assert.deepEqual(saved.jan15State.events,source.jan15State.events);assert.deepEqual(saved.history,source.history);assert.equal(saved.money,source.money);assert.deepEqual(saved.owned,source.owned);
 assert.deepEqual(saved.jan15State.program,{verbs:['être'],tenses:['indicatif présent'],deadline:null,objective:'balanced'});
 await click(page,'#janStartPractice');const newCard=await card(page);assert.equal(newCard.verb,'être');assert.ok(!(newCard.id in source.history));
 await answer(page,newCard.a);
 assert.match(await page.locator('#schoolFeedback').innerText(),/Réussite autonome au premier essai/);
 await page.reload();await click(page,'#homePlay');await click(page,'#noki');
 assert.match(await page.locator('#plumeStoryText').innerText(),/acquise/);
 saved=await read(NEW+'academy-game04-'+target.id);
 assert.deepEqual(saved.jan15State.events.slice(0,source.jan15State.events.length),source.jan15State.events);
 assert.equal(saved.jan15State.events.length,source.jan15State.events.length+1);assert.equal(saved.jan15State.events.at(-1).cardId,newCard.id);
 for(const [id,h] of Object.entries(source.history))assert.deepEqual(saved.history[id],h);
 assert.ok(saved.history[newCard.id]?.independent);assert.equal(saved.money,source.money+3);assert.deepEqual(saved.owned,source.owned);
 assert.deepEqual(saved.jan15State.program,{verbs:['être'],tenses:['indicatif présent'],deadline:null,objective:'balanced'});
 assert.deepEqual(sorted((await state()).filter(x=>x.name.startsWith(OLD))),sourceKeys);assert.deepEqual(await page.evaluate(()=>window.sourceReads),[]);assert.deepEqual(await page.evaluate(()=>window.sourceWrites),[]);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 return {oldCoins:source.money,newCoins:saved.money,owned:saved.owned,oldEvents:source.jan15State.events.length,newEvents:saved.jan15State.events.length,oldHistory:Object.keys(source.history).length,newHistory:Object.keys(saved.history).length,sourceKeys:sourceKeys.length,sourceReadCount,sourceWrites:0,sourceBytesSame:true,copyExact:true,newProgramme:saved.jan15State.program,errors,external};
}
module.exports={actualCopyFlow};
