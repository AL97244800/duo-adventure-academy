const {test,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
test('lancement et profils isolés',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.locator('canvas').first()).toBeVisible();
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 await page.locator('#profiles').click();
 await page.locator('#profileName').pressSequentially('Test local');
 await expect(page.locator('#profileName')).toHaveValue('Test local');
 await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),page.locator('#profileCreate button[type=submit]').click()]);
 await page.waitForLoadState('load');
 await page.locator('#profiles').click();
 await expect(page.locator('#profileList')).toContainText('Test local · En cours');
 await expect(page.locator('#profileList')).toContainText('Mon aventure');
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const keys=await page.evaluate(()=>({id:localStorage.getItem('academy-active-v1'),legacy:localStorage.getItem('academy-game04'),current:localStorage.getItem('academy-game04-'+localStorage.getItem('academy-active-v1'))}));
 expect(keys.id).not.toBe('legacy');expect(keys.legacy).toBeTruthy();expect(keys.current).toBeTruthy();expect(errors).toEqual([]);
});
test('export fichier et refus import invalide',async({page})=>{
 await page.goto('/');await page.locator('#profiles').click();
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:10000}),page.locator('#profileExport').click()]);
 expect(download.suggestedFilename()).toMatch(/\.academy\.json$/);
 const data=JSON.parse(await fs.readFile(await download.path(),'utf8'));expect(data.format).toBe('duo-adventure-academy');expect(data.save.schema).toBe(2);
 await page.locator('#profileFile').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await expect(page.locator('#transferStatus')).toContainText('Import impossible');
});
