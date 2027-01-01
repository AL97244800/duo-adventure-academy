const {test,expect}=require('@playwright/test');
test('D43 maquette Testeur en iframe opaque : presets, édition, restaurer, refus hors catalogue',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:390,height:844});await page.goto('/tools/lab43-ui-demo.html');
 const f=page.frameLocator('iframe'),out=f.locator('#result');await expect(out).toContainText('0 pouvoirs, 10 pièces');
 await f.getByRole('button',{name:'Tous pouvoirs'}).click();await f.getByRole('button',{name:'Appliquer les réglages'}).click();await expect(out).toContainText('4 pouvoirs, 500 pièces');
 await f.getByLabel('Pièces',{exact:true}).fill('321');await f.getByLabel('Jours simulés',{exact:false}).fill('3');await f.getByRole('button',{name:'Mémoriser la configuration'}).click();
 await f.getByRole('button',{name:'Débutant'}).click();await f.getByRole('button',{name:'Appliquer les réglages'}).click();await expect(out).toContainText('0 pouvoirs, 10 pièces');
 await f.getByRole('button',{name:'Restaurer les réglages'}).click();await f.getByRole('button',{name:'Appliquer les réglages'}).click();await expect(out).toContainText('4 pouvoirs, 321 pièces');await expect(out).toContainText('J+3');
 const frame=page.frames().find(x=>x.url().endsWith('lab43-ui-fixture.html'));expect(await frame.evaluate(()=>origin)).toBe('null');expect(await frame.evaluate(()=>{try{localStorage.getItem('academy-game04');return false}catch(e){return e.name==='SecurityError'}})).toBe(true);
 await f.getByRole('button',{name:'Effacer les configurations de cette session'}).click();await expect(f.getByLabel('Configurations de test')).toHaveValue('');expect(errors).toEqual([]);
});
