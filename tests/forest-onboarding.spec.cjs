const {test,expect}=require('@playwright/test');
// First real menu entry, no dev/injected state. The user may learn in several visits.
test('forêt : mission Plume accessible depuis Noki, pause et reprise sans perte',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await page.locator('#homePlay').click();
 await expect(page.locator('#journalPanel')).toBeHidden();
 await page.locator('#journal').click();
 await expect(page.locator('#questText')).toContainText('20 pièces');
 await expect(page.locator('#questText')).toContainText('Portefeuille : 10 pièces');
 await expect(page.locator('#questText')).toContainText('fractionner');
 await page.locator('#journalClose').click();
 await page.locator('#noki').click();
 await expect(page.locator('#schoolPlume')).toBeVisible();
 await page.locator('#schoolPlume').click();
 await expect(page.locator('#masteryTitle')).toContainText('Plume magique');
 await expect(page.locator('#schoolPlume')).toBeHidden();
 const answer=await page.evaluate(()=>{
  const verb=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent;
  const tense=document.querySelector('#schoolQuestion .cueTense strong')?.textContent;
  const person=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent;
  return AcademySchool.cards.find(c=>{const [v,t,p]=c.prompt.split(' · ');return v===verb&&t===tense&&p?.replace(/\s*\(.*\)$/,'')===person})?.a;
 });
 expect(answer).toBeTruthy();await page.locator('#schoolAnswer').fill(answer);await page.locator('#schoolValidate').click();
 await expect(page.locator('#masteryPoints')).toContainText('2/16');
 await page.locator('#schoolClose').click();
 await expect(page.locator('#schoolPanel')).toBeHidden();
 await page.reload();await page.locator('#homePlay').click();await page.locator('#journal').click();
 await expect(page.locator('#questText')).toContainText('2/16');
 await expect(page.locator('#questText')).toContainText('Portefeuille : 13 pièces');
 await page.locator('#questAction').click();await expect(page.locator('#masteryPoints')).toContainText('2/16');expect(errors).toEqual([]);
});
