const {test,expect}=require('@playwright/test');
const {renderPreview}=require('../tools/build-preview.cjs');
const id='tenir|infinitif passé|0',target='avoir tenu',wrong='être tenu',day='2027-01-01';
const keyFor=ns=>'academy-preview:'+ns+':play:academy-game04',ns='conjugaison-defis-academie-03';
const sentinels=['academy-game04',...['conjugaison-defis-academie-01','conjugaison-defis-academie-02','conjugaison-defis-01','conjugaison-15-jan-01'].map(keyFor)];
async function open(page,namespace=ns){
 const html=renderPreview({namespace}),key=keyFor(namespace),errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));
 const save={schema:2,world:null,level:0,money:15,ore:{},art:{},forged:[],owned:['jump'],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
 await page.route('**/*',r=>r.request().url().endsWith('/d42diagnostic.html')?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):(external.push(r.request().url()),r.abort()));
 await page.addInitScript(({key,save,sentinels})=>{for(const k of sentinels)if(k!==key&&!localStorage.getItem(k))localStorage.setItem(k,'FAUX D42');if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},{key,save,sentinels});
 await page.clock.install({time:new Date(day+'T12:00:00Z')});
 await page.goto('/d42diagnostic.html');await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=practice]').click();
 await expect(page.locator('#schoolQuestion')).toHaveAttribute('data-card-id',id);return {errors,external,key};
}
const read=(page,key)=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const answer=async(page,v)=>{await page.locator('#schoolAnswer').fill(v);await page.locator('#schoolValidate').click()};
const check=async(page,p)=>{expect(p.errors).toEqual([]);expect(p.external).toEqual([]);expect(await page.evaluate(({sentinels,key})=>sentinels.every(k=>k===key||localStorage.getItem(k)==='FAUX D42'),{sentinels,key:p.key})).toBe(true)};
test('D42 : observation sans indice, 2e essai valorisé, aucun texte brut persisté, bilan après rechargement',async({page})=>{
 const p=await open(page),before=await read(page,p.key);
 await answer(page,wrong);await expect(page.locator('#schoolFeedback')).toContainText('Pas encore');await expect(page.locator('#schoolFeedback')).not.toContainText(target);await expect(page.locator('#reward34Hint')).toHaveText('Comprendre mon erreur');
 let s=await read(page,p.key);expect(s.history[id].reward34).toMatchObject({misses:1,help:'none'});expect(s.diagnostic42State.forms[id].auxiliaire).toEqual({days:1,lastDay:day});expect(JSON.stringify(s)).not.toContain(wrong);
 await answer(page,target);await expect(page.locator('#schoolFeedback')).toContainText('+6 points');await expect(page.locator('#schoolFeedback')).toContainText('+2 pièces');
 s=await read(page,p.key);expect(s.money-before.money).toBe(2);expect(s.jan15State.events.at(-1).outcome).toBe('assisted');expect(s.history[id].independent).not.toBe(true);
 await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();await page.locator('#study35Activities [data-study35=program]').click();await page.locator('#jan15Bilan summary').click();await expect(page.locator('#jan15BilanContent')).toContainText('Auxiliaire — tenir / infinitif passé (1 jour distinct)');await expect(page.locator('#jan15BilanContent')).toContainText('pas les difficultés durables ni la maîtrise');
 expect((await read(page,p.key)).diagnostic42State).toEqual(s.diagnostic42State);await check(page,p);
});
test('D42 : indice explicite ne révèle pas la réponse et baisse seulement le crédit effort',async({page})=>{
 const p=await open(page);
 await answer(page,wrong);await page.locator('#reward34Hint').click();
 await expect(page.locator('#schoolFeedback')).toContainText('avec avoir au temps indiqué');await expect(page.locator('#schoolFeedback')).not.toContainText(target);
 expect((await read(page,p.key)).history[id].reward34.help).toBe('hint');
 await answer(page,target);await expect(page.locator('#schoolFeedback')).toContainText('+3 points');await expect(page.locator('#schoolFeedback')).toContainText('+1 pièce');await check(page,p);
});
test('D42 : trois erreurs sans correction forcée, correction explicite récompensée',async({page})=>{
 const p=await open(page);
 for(let i=0;i<3;i++){await answer(page,wrong);await expect(page.locator('#schoolFeedback')).not.toContainText(target)}
 const s=await read(page,p.key);expect(s.history[id].reward34).toMatchObject({misses:3,help:'none'});expect(s.diagnostic42State.forms[id].auxiliaire.days).toBe(1);
 await page.locator('#reward34Correction').click();await expect(page.locator('#schoolFeedback')).toContainText(target);
 expect((await read(page,p.key)).history[id].reward34.help).toBe('explanation');await answer(page,target);await expect(page.locator('#schoolFeedback')).toContainText('+2 points');await expect(page.locator('#schoolFeedback')).toContainText('+1 pièce');await check(page,p);
});
test('D42 : réussite exacte immédiate ; D39 garde présentation, absence de nouveau stockage',async({page})=>{
 const p=await open(page);await answer(page,target);await expect(page.locator('#schoolFeedback')).toContainText('+10 points');expect((await read(page,p.key)).history[id].independent).toBe(true);await check(page,p);
});
test('D39 : ancienne aide et ancien corrigé automatique après trois erreurs inchangés',async({page})=>{
 const p=await open(page,'conjugaison-defis-academie-02');
 for(let i=0;i<3;i++)await answer(page,wrong);
 await expect(page.locator('#schoolFeedback')).toContainText(target);await expect(page.locator('#reward34Hint')).toContainText('Demander un indice');const s=await read(page,p.key);expect(s).not.toHaveProperty('diagnostic42State');expect(s.history[id].reward34.help).toBe('explanation');await check(page,p);
});
test('D42 : diagnostic et contrôle contextualisé coexistent sans récompense ni mélange des preuves',async({page})=>{
 const p=await open(page);
 await answer(page,wrong);await answer(page,target);
 const first=await read(page,p.key);
 expect(first.diagnostic42State.forms[id].auxiliaire.days).toBe(1);
 await page.locator('#study35Activities [data-study35=exam]').click();
 await page.locator('#context42Start').click();
 await expect(page.locator('#reward34Hint')).toBeHidden();
 await expect(page.locator('#reward34Correction')).toBeHidden();
 await page.locator('#context42Answer').fill('incorrecte volontaire');
 await page.locator('#context42Validate').click();
 await expect(page.locator('#context42Panel')).toContainText('0 justes sur 1');
 const second=await read(page,p.key);
 for (const field of ['diagnostic42State','history','money','owned','credited']) expect(second[field]).toEqual(first[field]);
 expect(second.jan15State.events).toEqual(first.jan15State.events);
 expect(second.jan15State.program).toEqual(first.jan15State.program);
 expect(second.jan15State.seen).toEqual([...new Set([...first.jan15State.seen,id])]);
 expect(second.study35State.cards[id]).toMatchObject({memoryAttempts:0,memoryCorrect:0,lastMemoryOutcome:null});
 expect(Object.keys(second.study35State.cards)).toEqual([...new Set([...Object.keys(first.study35State.cards),id])]);
 expect(second.context42State.totals.novel).toEqual({correct:0,incorrect:1});
 await page.reload();await page.locator('#homePlay').click();await page.locator('#noki').click();
 await page.locator('#study35Activities [data-study35=exam]').click();
 await expect(page.locator('#context42Summary')).toContainText('0 justes sur 1');
 const third=await read(page,p.key);
 expect(third.diagnostic42State).toEqual(first.diagnostic42State);
 expect(third.context42State).toEqual(second.context42State);
 await check(page,p);
});
