const {test,expect}=require('@playwright/test');
const url='/tools/pedagogie36-lab.html';
async function open(page){
 const errors=[],remote=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:'))remote.push(r.url())});
 await page.goto(url);
 await page.evaluate(()=>localStorage.setItem('test-sentinel-d36','intact'));
 await expect(page.locator('#sim-day')).toContainText('2027-01-01');
 return async()=>{expect(errors).toEqual([]);expect(remote).toEqual([]);expect(await page.evaluate(()=>[localStorage.getItem('test-sentinel-d36'),Object.keys(localStorage),sessionStorage.length])).toEqual(['intact',['test-sentinel-d36'],0]);};
}
async function autoAnswer(page,section,correct=true){
 const id=await page.locator('#'+section+'-question').getAttribute('data-variant-id');
 const answer=correct?await page.evaluate(id=>id.startsWith('base:')?AcademySchool.cards.find(c=>c.id===id.slice(5)).a:transfer.correction(id),id):'erreur volontaire';
 await page.locator('#'+section+'-answer').fill(answer);
 await page.locator('#'+section+'-form button[type=submit]').click();
 return id;
}
test('contrôle inédit, correction finale, répétition explicite, abandon et poursuite',async({page})=>{
 const audit=await open(page);
 await page.locator('#repeat').click();
 await expect(page.locator('#eval-status')).toContainText('Aucune formulation');
 await page.locator('#novel').click();
 let ids=[];
 for(let i=0;i<3;i++){
  await expect(page.locator('#eval-result')).toBeHidden();
  await expect(page.locator('#corrections')).toBeEmpty();
  await expect(page.locator('#economy')).toBeHidden();
  await page.locator('#confidence').selectOption({label:'Très sûr'});
  ids.push(await autoAnswer(page,'eval',i!==1));
 }
 expect(new Set(ids).size).toBe(3);
 await expect(page.locator('#score')).toContainText('2 / 3');
 await expect(page.locator('#score')).toContainText('Aucun gain');
 await expect(page.locator('#corrections li')).toHaveCount(3);
 await page.locator('#repeat').click();
 const repeatIds=[];
 for(let i=0;i<3;i++)repeatIds.push(await autoAnswer(page,'eval'));
 expect(repeatIds.every(id=>ids.includes(id))).toBe(true);
 await expect(page.locator('#score')).toContainText('déjà rencontrées');
 await page.locator('#novel').click();
 const abandoned=await page.locator('#eval-question').getAttribute('data-variant-id');
 expect(ids).not.toContain(abandoned);
 await page.locator('#abandon').click();
 await page.locator('#novel').click();
 expect(await page.locator('#eval-question').getAttribute('data-variant-id')).not.toBe(abandoned);
 await page.locator('#abandon').click();
 await expect(page.locator('#wallet')).toContainText('0 pièce');
 await audit();
});
test('horloge simulée : ancrage puis 24 h et 72 h, répétitions et évaluation sans gain',async({page})=>{
 const audit=await open(page);
 await page.locator('#base').click();await autoAnswer(page,'economy');await expect(page.locator('#ledger')).toContainText('Ancrage initial');
 await expect(page.locator('#wallet')).toContainText('0 pièce');
 await page.locator('#again').click();await autoAnswer(page,'economy');await expect(page.locator('#wallet')).toContainText('0 pièce');
 await page.locator('#plus1').click();
 await page.locator('#review').click();const a=await autoAnswer(page,'economy');
 await expect(page.locator('#wallet')).toContainText('1 pièce');
 await page.locator('#again').click();await autoAnswer(page,'economy');await expect(page.locator('#wallet')).toContainText('1 pièce');
 await page.locator('#plus3').click();
 await page.locator('#review').click();const b=await autoAnswer(page,'economy');expect(a).not.toBe(b);
 await expect(page.locator('#wallet')).toContainText('2 pièce');
 await page.locator('#probe').click();await autoAnswer(page,'economy');
 await expect(page.locator('#wallet')).toContainText('2 pièce');
 await expect(page.locator('#ledger li').last()).toContainText('+0 bonus');
 await page.locator('#review').click();await expect(page.locator('#economy-status')).toContainText('Aucune autre formulation');
 await audit();
 await page.reload();await expect(page.locator('#wallet')).toContainText('0 pièce');
});
test('mobile paysage/portrait sans débordement et parcours clavier',async({page})=>{
 const audit=await open(page);
 for(const viewport of [{width:390,height:844},{width:844,height:390}]){
  await page.setViewportSize(viewport);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
  for(const button of await page.locator('button:visible').all())expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
 }
 await page.locator('#novel').focus();await page.keyboard.press('Enter');
 await expect(page.locator('#eval-answer')).toBeFocused();
 const id=await page.locator('#eval-question').getAttribute('data-variant-id');
 const answer=await page.evaluate(id=>transfer.correction(id),id);
 await page.keyboard.type(answer);await page.keyboard.press('Enter');
 await expect(page.locator('#eval-number')).toContainText('2 / 3');
 await page.locator('#abandon').focus();await page.keyboard.press('Enter');
 await expect(page.locator('#novel')).toBeFocused();
 await audit();
});
test('une nouvelle formulation présentée trop tôt ne gagne rien, erreur non récompensée',async({page})=>{
 const audit=await open(page);
 await page.locator('#base').click();await autoAnswer(page,'economy');
 await page.locator('#review').click();const tooEarly=await autoAnswer(page,'economy');
 await expect(page.locator('#wallet')).toContainText('0 pièce');
 await expect(page.locator('#ledger li').last()).toContainText('Délai insuffisant');
 await page.locator('#plus1').click();
 await page.locator('#again').click();expect(await autoAnswer(page,'economy')).toBe(tooEarly);
 await expect(page.locator('#wallet')).toContainText('0 pièce');
 await page.locator('#review').click();await autoAnswer(page,'economy',false);
 await expect(page.locator('#wallet')).toContainText('0 pièce');
 await expect(page.locator('#ledger li').last()).toContainText('À revoir');
 await audit();
});
