const {test,expect}=require('@playwright/test');
const path='/tools/grimoire-prototype.html';
test('grimoire : six onglets accessibles au clavier, Plume et retour',async({page})=>{
 await page.goto(path);await expect(page.getByRole('tab')).toHaveCount(6);
 await expect(page.getByRole('heading',{name:'Plume magique'})).toBeVisible();
 await page.keyboard.press('e');await expect(page.getByRole('tab',{name:'Savoirs'})).toHaveAttribute('aria-selected','true');
 await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');
 await expect(page.locator('#detail')).toContainText('Espace Parent');await expect(page.locator('#detail')).toContainText('Aucun écrit réel');
 await page.keyboard.press('q');await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
 await expect(page.locator('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('dialog')).toBeHidden();
 await page.keyboard.press('Escape');await expect(page.getByRole('tab',{name:'Inventaire'})).toHaveAttribute('aria-selected','true');
 await expect(page.locator('#detail')).toContainText('Cristal des racines');
 expect(await page.evaluate(()=>localStorage.length)).toBe(0);
});
test('portrait tactile : onglets, détail et aucune largeur excédentaire',async({browser})=>{const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});try{const p=await c.newPage();await p.goto(path);await p.getByRole('tab',{name:'Carte'}).tap();await expect(p.locator('#detail')).toContainText('Forêt des ruines');await p.getByRole('button',{name:'Point de reprise'}).tap();await expect(p.locator('#detail')).toContainText('Aucune sauvegarde générée');expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);}finally{await c.close()}});
test('manette mapping standard : épaules, direction, sélection et retour',async({page})=>{
 await page.addInitScript(()=>{window.axes=[0,0];window.b=Array.from({length:17},()=>({pressed:false}));Object.defineProperty(navigator,'getGamepads',{value:()=>[{mapping:'standard',buttons:window.b,axes:window.axes}]})});
 await page.goto(path);const edge=async(i)=>{await page.evaluate(i=>window.b[i].pressed=true,i);await page.waitForTimeout(80);await page.evaluate(i=>window.b[i].pressed=false,i);await page.waitForTimeout(80)};
 await edge(5);await expect(page.getByRole('tab',{name:'Savoirs'})).toHaveAttribute('aria-selected','true');await page.evaluate(()=>window.axes[1]=.9);await expect(page.locator('#detail')).toContainText('Entraînement avec Noki');await page.evaluate(()=>window.axes[1]=0);await page.waitForTimeout(100);await edge(13);await expect(page.locator('#detail')).toContainText('Espace Parent');await edge(4);await expect(page.getByRole('tab',{name:'Pouvoirs'})).toHaveAttribute('aria-selected','true');await edge(0);await edge(0);await expect(page.locator('dialog')).toBeVisible();await edge(1);await expect(page.locator('dialog')).toBeHidden();await edge(1);await expect(page.getByRole('tab',{name:'Inventaire'})).toHaveAttribute('aria-selected','true');
});
