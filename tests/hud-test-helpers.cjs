// The context remains actionable via the remappable control even when
// the redundant Examiner is not painted. These use actual user taps.
const {expect}=require('@playwright/test');
const available=page=>page.locator('#runeInteract:not([hidden])');
async function tapExamine(page){
 await expect(available(page)).toHaveCount(1);
 const button=available(page);
 if(await button.isVisible())await button.tap();else{
  const action=page.locator('#controls .pad.action [data-k=r]');
  await expect(action).toBeVisible();await expect(action).toHaveAttribute('data-context-ready','true');await action.tap();
 }
}
async function tapMap(page){
 const direct=page.locator('#worldMap');
 if(await direct.isVisible())await direct.tap();else{await page.locator('#inventory').tap();await page.locator('[data-grimoire-tab=map]').tap()}
}
async function tapStandaloneJournal(page){
 const direct=page.locator('#journal');
 if(await direct.isVisible())await direct.tap();else{await page.locator('#gameMenu').tap();await page.getByRole('button',{name:'📖 Journal des quêtes',exact:true}).tap()}
}
module.exports={available,tapExamine,tapMap,tapStandaloneJournal};
