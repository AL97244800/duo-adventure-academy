const {test,expect}=require('@playwright/test');
const save=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));
const card=page=>page.evaluate(()=>{
 const q=document.querySelector('#schoolQuestion');
 return AcademySchool.cards.find(c=>{const [v,t,p]=c.prompt.split(' · ');return v===q.querySelector('.cueVerb strong')?.textContent&&t===q.querySelector('.cueTense strong')?.textContent&&p?.replace(/\s*\(.*\)$/,'')===q.querySelector('.cuePerson strong')?.textContent});
});
test('Académie : mission incarnée, aide explicite, Plume et coût inchangés',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('#homePlay').click();await page.locator('#noki').click();
 await expect(page.locator('#schoolRem')).toBeVisible();await page.locator('#schoolPlume').click();
 await expect(page.locator('#plumeStory')).toContainText('falaise');await expect(page.locator('#plumeStory')).toContainText(/être et avoir au présent/i);
 await expect(page.locator('#schoolRem')).toBeHidden();
 await page.locator('#schoolBackGrimoire').click();await expect(page.locator('#schoolRem')).toBeVisible();await page.locator('#schoolPlume').click();
 const first=await card(page);expect(first).toBeTruthy();await page.locator('#plumeLessonButton').click();await expect(page.locator('#plumeLesson')).toBeVisible();
 await page.locator('#schoolAnswer').fill(first.a);await page.locator('#schoolValidate').click();
 await expect(page.locator('#schoolFeedback')).toContainText('Réussite avec aide');await expect(page.locator('#masteryPoints')).toContainText('0/16');
 expect((await save(page)).history[first.id].independent).not.toBe(true);
 await page.locator('#schoolValidate').click();await expect(page.locator('#plumeLesson')).toBeHidden();
 for(let i=0;i<13;i++){
  const q=await card(page);expect(q).toBeTruthy();
  await page.locator('#schoolAnswer').fill(q.a);await page.locator('#schoolValidate').click();
  if(await page.locator('#plumeGoMerchant').isVisible())break;
  await page.locator('#schoolValidate').click();
 }
 await expect(page.locator('#masteryStatus')).toContainText('Objectif d’entraînement atteint');await expect(page.locator('#plumeGoMerchant')).toBeVisible();
 const before=(await save(page)).money;expect(before).toBeGreaterThanOrEqual(20);
 await page.locator('#plumeGoMerchant').click();await expect(page.locator('[data-buy="jump"]')).toBeEnabled();await page.locator('[data-buy="jump"]').click();
 await expect(page.locator('#plumeAcquiredNotice')).toContainText('en plein vol');await page.locator('#leave').click();
 await expect.poll(async()=>{const s=await save(page);return [s.money,s.owned.includes('jump')]}).toEqual([before-20,true]);expect(errors).toEqual([]);
});
