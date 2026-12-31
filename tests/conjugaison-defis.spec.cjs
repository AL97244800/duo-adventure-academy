const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const ns='conjugaison-defis-ci';
const key='academy-preview:'+ns+':play:academy-game04';
const sentinels=['academy-game04','academy-school02','academy-preview:conjugaison-15-jan-01:play:academy-game04','academy-preview:foret-adulte-14:play:academy-game04','academy-preview:'+ns+':dev:academy-game04'];
let html;test.beforeAll(()=>{html=renderPreview({namespace:ns})});
async function open(page,{day='2027-01-02',save=null}={}){
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().endsWith('/defis-ci.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,sentinels,save})=>{for(const k of sentinels)if(!localStorage.getItem(k))localStorage.setItem(k,'FAUX');if(save&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},{key,sentinels,save});
 await page.clock.install({time:new Date(day+'T12:00:00Z')});await page.goto('/defis-ci.html');await expect(page.locator('#homePlay')).toBeVisible();return {errors,external};
}
const read=page=>page.evaluate(key=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(key))},key);
const card=page=>page.evaluate(()=>{let v=document.querySelector('.cueVerb strong')?.textContent,t=document.querySelector('.cueTense strong')?.textContent,person=document.querySelector('.cuePerson strong')?.textContent;const c=AcademySchool.cards.find(c=>{let [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&(d?.replace(/\s*\(.*\)$/,'')||undefined)===(person||undefined)});if(!c)throw Error('Question inconnue');return c});
const answer=async(page,v)=>{await page.locator('#schoolAnswer').fill(v);await page.locator('#schoolValidate').click()};
const next=page=>page.locator('#schoolValidate').click();
const isolation=async(page,proof)=>{expect(await page.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FAUX'),sentinels)).toBe(true);expect(proof.errors).toEqual([]);expect(proof.external).toEqual([])};
async function choose(page,verbs,tenses,{deadline=null,objective='targeted'}={}){
 const details=page.locator('#janProgramDetails');if(!await details.evaluate(e=>e.open))await details.locator(':scope > summary').click();
 // Actual labels/checkboxes; no program injection.
 for(const [id,keys] of [['janProgramVerbs',verbs],['janProgramTenses',tenses]]){
  const fieldset=page.locator('#'+id);if(!await fieldset.isVisible())await fieldset.locator('..').locator(':scope > summary').click();
  for(const input of await fieldset.locator('input').all()){const wanted=keys.includes(await input.getAttribute('value'));if(wanted)await input.check();else await input.uncheck()}
 }
 if(deadline)await page.locator('#janProgramDeadline').fill(deadline);else await page.locator('#janProgramNoDeadline').click();
 await page.locator('#janProgramObjective').selectOption(objective);
}
test('parent et aventurier : programme permanent, historique, récompense non répétée, grimoire',async({page})=>{
 test.setTimeout(80000);const proof=await open(page);
 await page.locator('#nalParentButton').click();await expect(page.locator('#janParentDirect')).toBeVisible();await page.locator('#janParentDirect').click();
 await expect(page.locator('#janProgramDetails')).toHaveJSProperty('open',true);await expect(page.locator('#janProgramPreview')).toContainText('196 formes disponibles');
 let initial=await read(page);expect(initial.jan15State.seen).toEqual([]);expect(initial.jan15State.events).toEqual([]);
 await choose(page,['pouvoir'],['impératif présent']);await expect(page.locator('#janProgramSave')).toBeDisabled();
 await choose(page,['aller'],['infinitif passé']);await expect(page.locator('#janProgramPreview')).toContainText('1 formes disponibles');
 await page.locator('#janProgramSave').click();await expect(page.locator('#janProgramSaved')).toContainText('Programme enregistré');await expect(page.locator('#schoolAnswer')).toBeDisabled();
 initial=await read(page);expect(initial.jan15State.program).toEqual({verbs:['aller'],tenses:['infinitif passé'],deadline:null,objective:'targeted'});
 await page.locator('#janStartPractice').click();await expect(page.locator('#schoolAnswer')).toBeEnabled();let c=await card(page);expect(c.id).toBe('aller|infinitif passé|0');
 await answer(page,c.a);const first=await read(page);expect(first.jan15State.events).toHaveLength(1);expect(first.money).toBe(initial.money+3);await next(page);
 await expect(page.locator('#schoolAnswer')).toBeEnabled();c=await card(page);expect(c.id).toBe('aller|infinitif passé|0');await answer(page,c.a);const second=await read(page);expect(second.money).toBe(first.money);expect(second.jan15State.events).toHaveLength(2);
 await choose(page,['voir','tenir'],['indicatif présent','passé composé'],{deadline:'2027-02-01',objective:'revision'});await page.locator('#janProgramSave').click();const changed=await read(page);expect(changed.jan15State.events).toEqual(second.jan15State.events);expect(changed.history).toEqual(second.history);expect(changed.money).toBe(second.money);
 await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();c=await card(page);expect(changed.jan15State.program.verbs).toContain(c.verb);expect(changed.jan15State.program.tenses).toContain(c.id.split('|')[1]);await answer(page,c.a);
 await page.locator('#schoolClose').click();await page.locator('#inventory').click();await page.locator('#grimoireTabs [data-grimoire-tab=school]').click();await expect(page.locator('#grimoireJanChallenge')).toBeVisible();await page.locator('#grimoireJanChallenge').click();await expect(page.locator('#janProgramDetails')).toHaveJSProperty('open',true);await expect(page.locator('#janProgramPreview')).toContainText('24 formes disponibles');
 await page.locator('#jan15Bilan > summary').click();await expect(page.locator('#jan15BilanContent')).toContainText('Historique de tous les programmes : 3 autonomes');
 await isolation(page,proof);
});
test.describe('écran tactile simulé',()=>{test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
test('mobile après échéance : programme partagé, contrôle inédit et aucune mutation du jeu',async({page})=>{
 test.setTimeout(80000);await page.setViewportSize({width:390,height:844});
 const save={schema:2,world:null,level:0,money:83,ore:{Fer:4},art:{},forged:['iron'],owned:['jump'],weapon:'iron',climb:false,credited:['0:5'],rewards:['puzzle:forest'],history:{fictif:{ok:true,tries:2,independent:true}}};
 const proof=await open(page,{day:'2027-01-16',save});await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#plumeStoryText')).toContainText('acquise');
 await choose(page,['naître','voir'],['passé composé'],{objective:'balanced'});await page.locator('#janProgramSave').click();await expect(page.locator('#janProgramSaved')).toContainText('Programme enregistré');const before=await read(page);
 await page.locator('#jan15ExamStart').click();await expect(page.locator('#janProgramDetails')).toBeHidden();await expect(page.locator('#plumeLessonButton')).toBeHidden();
 let count=0;while(await page.locator('#schoolValidate').isEnabled()&&count<24){const c=await card(page);expect(['naître','voir']).toContain(c.verb);expect(c.id.split('|')[1]).toBe('passé composé');await answer(page,c.a);count++}
 expect(count).toBeGreaterThan(0);await expect(page.locator('#schoolQuestion')).toContainText('Évaluation blanche terminée');const after=await read(page);expect(after.owned).toEqual(save.owned);expect(after.money).toBe(before.money);expect(after.history).toEqual(before.history);expect(after.jan15State.events.filter(e=>e.mode==='exam')).toHaveLength(count);
 await page.setViewportSize({width:844,height:390});await page.locator('#janStartPractice').click();let c=await card(page);await answer(page,c.a);const final=await read(page);expect(final.history.fictif).toEqual(save.history.fictif);expect(final.owned).toEqual(save.owned);expect(final.jan15State.events).toHaveLength(count+1);
 await isolation(page,proof);
});
});
test('Parent copie explicitement D32 sans lecture au démarrage ni écriture source',async({page})=>{
 test.setTimeout(80000);
 const sourcePrefix='academy-preview:conjugaison-15-jan-01:play:',targetPrefix='academy-preview:conjugaison-defis-01:play:',id='11111111-1111-4111-8111-111111111111',cardId='cueillir|indicatif présent|0',event={cardId,day:'2027-01-02',outcome:'autonomous',mode:'practice',rule:null},save={schema:2,difficulty:'expert',world:null,money:23,ore:{Fer:4},art:{},forged:['iron'],owned:['jump'],weapon:'iron',climb:false,credited:['0:5'],rewards:['puzzle:forest'],level:0,history:{[cardId]:{ok:true,tries:2,errors:1,independent:true,jan15Practice:true,jan15Autonomous:true,masteryDue:1799200000000}},jan15State:{events:[event],seen:[cardId]}};
 const source={['academy-profiles-v1']:JSON.stringify([{id:'legacy',name:'Mon aventure',avatar:'⚔️'},{id,name:'Fictif',avatar:'🌿'}]),['academy-active-v1']:id,['academy-game04-'+id]:JSON.stringify(save),['academy-game04-'+id+'-backup']:'sauvegarde fictive historique'};
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));const html=renderPreview({namespace:'conjugaison-defis-01'});
 await page.route('**/*',r=>r.request().url().endsWith('/defis-transfer-ci.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.request().url().startsWith('http://127.0.0.1:8080/')?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(({sourcePrefix,source})=>{for(const [k,v] of Object.entries(source))if(localStorage.getItem(sourcePrefix+k)===null)localStorage.setItem(sourcePrefix+k,v);const reads=[],writes=[];window.d32Reads=reads;window.d32Writes=writes;for(const m of ['getItem','setItem','removeItem']){const native=Storage.prototype[m];Storage.prototype[m]=function(k,...args){if(typeof k==='string'&&k.startsWith(sourcePrefix))(m==='getItem'?reads:writes).push(k);return native.call(this,k,...args)}}},{sourcePrefix,source});
 await page.clock.install({time:new Date('2027-01-03T12:00:00Z')});await page.goto('/defis-transfer-ci.html');await expect(page.locator('#homePlay')).toBeVisible();expect(await page.evaluate(()=>d32Reads)).toEqual([]);
 await page.locator('#nalParentButton').click();await expect(page.locator('#janParentTransfer')).toBeVisible();expect(await page.evaluate(()=>d32Reads)).toEqual([]);await page.locator('#janParentTransfer > summary').click();expect(await page.evaluate(()=>d32Reads)).toEqual([]);await page.locator('#janTransferScan').click();await page.locator('#janTransferSource').selectOption(id);
 expect((await page.evaluate(()=>d32Reads)).length).toBeGreaterThan(0);expect((await page.evaluate(()=>d32Reads)).every(k=>k===sourcePrefix+'academy-profiles-v1')).toBe(true);page.once('dialog',d=>d.dismiss());await page.locator('#janTransferCopy').click();expect(await page.evaluate(p=>JSON.parse(localStorage.getItem(p+'academy-profiles-v1')).length,targetPrefix)).toBe(1);
 page.once('dialog',d=>d.accept());await page.locator('#janTransferCopy').click();await expect(page.locator('#janTransferStatus')).toContainText('Copie créée');
 const dest=await page.evaluate(p=>{const profiles=JSON.parse(localStorage.getItem(p+'academy-profiles-v1'));const copied=profiles.find(r=>r.id!=='legacy');return {copied,save:JSON.parse(localStorage.getItem(p+'academy-game04-'+copied.id)),active:localStorage.getItem(p+'academy-active-v1')}},targetPrefix);expect(dest.save).toEqual(save);expect(dest.copied.name).toBe('Copie du 15 janvier');expect(dest.active===null||dest.active==='legacy').toBe(true);
 expect(await page.evaluate(({sourcePrefix,source})=>Object.entries(source).every(([k,v])=>localStorage.getItem(sourcePrefix+k)===v),{sourcePrefix,source})).toBe(true);expect(await page.evaluate(()=>d32Writes)).toEqual([]);
 await page.locator('#nalDemoClose').click();await page.locator('#homeProfiles').click();await page.getByRole('button',{name:/Copie du 15 janvier.*Reprendre/}).click();await expect(page.locator('#homeProfile')).toContainText('Copie du 15 janvier');await page.locator('#homePlay').click();await page.locator('#noki').click();await expect(page.locator('#plumeStoryText')).toContainText('acquise');
 expect(await page.evaluate(({targetPrefix,dest})=>JSON.parse(localStorage.getItem(targetPrefix+'academy-game04-'+dest)).jan15State.events,{targetPrefix,dest:dest.copied.id})).toEqual(save.jan15State.events);expect(errors).toEqual([]);expect(external).toEqual([]);expect(await page.evaluate(()=>d32Writes)).toEqual([]);
});
