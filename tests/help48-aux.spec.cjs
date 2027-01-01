const { test, expect } = require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab44.cjs');
// Audit D48: expectations describe the exact historical defects, not acceptance
// criteria for the repair. No runtime edits, no real data, actual opaque Lab.
const base='http://127.0.0.1:8080/audit48/',sentinel='academy-game04',fake='TEMOIN_ADULTE_FICTIF';
const host=renderHost(),game=renderGame();
async function open(page,{pad=false,withoutVoice=false,voiceMode=null}={}){
 const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const url=r.request().url();if(url===base)return r.fulfill({contentType:'text/html; charset=utf-8',body:host});if(url===base+'jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:game});network.push(url);return r.abort()});
 await page.addInitScript(({pad,withoutVoice,voiceMode,sentinel,fake})=>{
  window.__ACADEMY_HELP48_AUX__=true;
  if(window.top===window)localStorage.setItem(sentinel,fake);
  if(pad){window.pad48=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{id:'Manette fictive D48',mapping:'standard',buttons:window.pad48,axes:[0,0]}]})}
  if(withoutVoice)Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});
  else if(voiceMode){Object.defineProperty(window,'SpeechSynthesisUtterance',{value:function(text){this.text=text},configurable:true});Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},speak(u){if(voiceMode==='throw')throw Error('lecteur fictif indisponible');if(voiceMode==='error')setTimeout(()=>u.onerror?.({error:'synthesis-failed'}),30);if(voiceMode==='late')setTimeout(()=>u.onerror?.({error:'synthesis-failed'}),1200);if(voiceMode==='ok'){u.onstart?.();u.onend?.()}}},configurable:true})}
 },{pad,withoutVoice,voiceMode,sentinel,fake});
 await page.goto(base);const loc=page.frameLocator('#laboratoire');
 await expect(loc.locator('#homeAcademy')).toBeVisible();
 const child=page.frames().find(f=>f.url()===base+'jeu-test.html');expect(child).toBeTruthy();expect(await child.evaluate(()=>self.origin)).toBe('null');
 await loc.locator('#homeAcademy').click();await expect(loc.locator('#schoolPanel')).toBeVisible();
 return {loc,child,errors,network};
}
async function check(page,p){expect(p.errors).toEqual([]);expect(p.network).toEqual([]);expect(await page.evaluate(k=>localStorage.getItem(k),sentinel)).toBe(fake);expect(await p.child.evaluate(()=>{try{window.localStorage.getItem('academy-game04');return false}catch(e){return e.name==='SecurityError'}})).toBe(true)}
async function chooseOnly(p,verb,tense){
 const l=p.loc;
 await l.locator('#study35Activities [data-study35=program]').click();await l.locator('#janProgramDetails > details').nth(0).locator('summary').click();await l.locator('#janProgramDetails > details').nth(1).locator('summary').click();
 for(const x of await l.locator('#janProgramVerbs input').all()){const value=await x.getAttribute('value');if(value===verb)await x.check();else if(await x.isChecked())await x.uncheck()}
 for(const x of await l.locator('#janProgramTenses input').all()){const value=await x.getAttribute('value');if(value===tense)await x.check();else if(await x.isChecked())await x.uncheck()}
 await l.locator('#janProgramSave').click();
 await l.locator('#study35Activities [data-study35=practice]').click();
}
test('D48 auxiliaire : une validation manette = un changement de case, sans écrit réel',async({page})=>{
 const p=await open(page,{pad:true}),l=p.loc;
 await l.locator('#study35Activities [data-study35=program]').click();await l.locator('#janProgramDetails > details').nth(0).locator('summary').click();const field=l.locator('#janProgramVerbs input[value=tenir]');
 await expect(field).toBeChecked();
 await p.child.evaluate(()=>{window.changes48=0;document.querySelector('#janProgramVerbs input[value=tenir]').addEventListener('change',()=>window.changes48++)});
 await page.bringToFront();await field.focus();
 async function press(i){await p.child.evaluate(i=>window.pad48[i].pressed=true,i);await page.waitForTimeout(160);await p.child.evaluate(i=>window.pad48[i].pressed=false,i);await page.waitForTimeout(160)}
 await press(1);await expect(field).not.toBeChecked();expect(await p.child.evaluate(()=>window.changes48)).toBe(1);
 await press(1);await expect(field).toBeChecked();expect(await p.child.evaluate(()=>window.changes48)).toBe(2);
 await page.keyboard.press('Space');await expect(field).not.toBeChecked();expect(await p.child.evaluate(()=>window.changes48)).toBe(3);
 // A disabled visible field is never toggled by confirm (pad may move to another control).
 await p.child.evaluate(()=>document.querySelector('#janProgramVerbs input[value=tenir]').disabled=true);
 await press(1);expect(await p.child.evaluate(()=>window.changes48)).toBe(3);
 await check(page,p);
});
test('D48 auxiliaire : remédiation, exemple dans correction explicite uniquement',async({page})=>{
 const p=await open(page),l=p.loc;await l.locator('#schoolBackGrimoire').click();await l.locator('#schoolRem').click();await l.locator('#remTopic').selectOption('homophones');
 const id=await l.locator('#schoolQuestion').getAttribute('data-card-id');expect(id).toMatch(/^rem\|homophones\|/);
 const row=await p.child.evaluate(id=>{const c=AcademyRemediation.cards.find(c=>c.id===id);return {answer:c.a,...AcademyRemediation.explain(c)}},id);
 await l.locator('#schoolAnswer').fill('réponse fictive fausse');await l.locator('#schoolValidate').click();
 await l.locator('#reward34Hint').click();await expect(l.locator('#schoolFeedback')).toContainText(row.rule);await expect(l.locator('#schoolFeedback')).not.toContainText(row.application);
 await l.locator('#reward34Correction').click();await expect(l.locator('#schoolFeedback')).toContainText('Dans cet exercice');await expect(l.locator('#schoolFeedback')).toContainText(row.application);await expect(l.locator('#schoolFeedback')).toContainText(row.answer);
 await l.locator('#schoolAnswer').fill(row.answer);await l.locator('#schoolValidate').click();await expect(l.locator('#schoolFeedback')).toContainText('accompagnée');
 await check(page,p);
});
async function dictation(l){await l.locator('#schoolBackGrimoire').click();await l.locator('#schoolDict').click();await expect(l.locator('#schoolQuestion')).toContainText('Écris le mot entendu')}
for(const mode of ['absent','throw','error','hang'])test('D48 auxiliaire : dictée indisponible '+mode+' sans validation aveugle ou récompense',async({page})=>{
 const p=await open(page,{withoutVoice:mode==='absent',voiceMode:mode==='absent'?null:mode}),l=p.loc;await dictation(l);
 const id=await l.locator('#schoolQuestion').getAttribute('data-card-id'),money=await l.locator('#schoolBalance').textContent(),stats=await l.locator('#schoolStats').textContent();
 if(mode!=='absent'){await expect(l.locator('#schoolListen')).toBeEnabled();await l.locator('#schoolListen').click()}
 await expect(l.locator('#schoolAudio48Status')).toContainText('indisponible',{timeout:8500});await expect(l.locator('#schoolListen')).toBeDisabled();await expect(l.locator('#schoolAnswer')).toBeDisabled();await expect(l.locator('#schoolValidate')).toBeDisabled();await expect(l.locator('#reward34Help')).toBeHidden();
 await expect(l.locator('#schoolNext')).toHaveText('Passer cette dictée (sans résultat)');await l.locator('#schoolNext').click();
 expect(await l.locator('#schoolQuestion').getAttribute('data-card-id')).not.toBe(id);expect(await l.locator('#schoolBalance').textContent()).toBe(money);expect(await l.locator('#schoolStats').textContent()).toBe(stats);
 // Leaving the dictation restores a working written activity.
 await l.locator('#schoolVerb').click();await expect(l.locator('#schoolAudio48Status')).toBeHidden();await expect(l.locator('#schoolAnswer')).toBeEnabled();await expect(l.locator('#schoolValidate')).toBeEnabled();
 await check(page,p);
});
test('D48 auxiliaire : lecture simulée réussie reste fonctionnelle ; erreur tardive ignorée',async({page})=>{
 const p=await open(page,{voiceMode:'ok'}),l=p.loc;await dictation(l);await l.locator('#schoolListen').click();await expect(l.locator('#schoolAudio48Status')).toContainText('réécouter');await expect(l.locator('#schoolAnswer')).toBeEnabled();
 await check(page,p);
});
test('D48 auxiliaire : erreur de lecture d’une question précédente ne bloque pas la suivante',async({page})=>{
 const p=await open(page,{voiceMode:'late'}),l=p.loc;await dictation(l);await l.locator('#schoolListen').click();await l.locator('#schoolVerb').click();await page.waitForTimeout(1500);
 await expect(l.locator('#schoolAudio48Status')).toBeHidden();await expect(l.locator('#schoolAnswer')).toBeEnabled();await expect(l.locator('#schoolValidate')).toBeEnabled();await check(page,p);
});