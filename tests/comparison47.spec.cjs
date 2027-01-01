const {test,expect}=require('@playwright/test'),fs=require('node:fs');
const moduleSource=fs.readFileSync(require.resolve('../modules/ui/comparison47.js'),'utf8');
const URL='http://127.0.0.1:8080/comparison47-fixture.html';
const raw="  J'AI   recu ",expected='j’ai reçu';
const fixture='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#101827;color:white;font:16px system-ui}#schoolPanel{padding:10px;box-sizing:border-box}#schoolPanel section{width:min(560px,100%);box-sizing:border-box;border:2px solid #79988a;margin:auto;padding:8px}#comparison47Panel{min-width:0;max-width:100%}button{min-height:44px}</style></head><body><div id="schoolPanel"><section><button id="reveal">Voir la correction</button><button id="mask">Masquer</button><div id="comparison47Panel"></div></section></div><script>'+moduleSource+'</script><script>const target=document.getElementById("comparison47Panel");document.getElementById("reveal").onclick=()=>AcademyComparison47.render(target,{response:'+JSON.stringify(raw)+',expected:'+JSON.stringify(expected)+',accepted:false,diagnostic:{category:"accent",feedback:"Observe la cédille de reçu."},segments:[{kind:"prefix",text:"j’"},{kind:"auxiliary",text:"ai"},{kind:"whole",text:" "},{kind:"participle",text:"reçu"}]});document.getElementById("mask").onclick=()=>AcademyComparison47.clear(target);</script></body></html>';
async function boot(page){const errors=[],network=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>r.request().url()===URL?r.fulfill({contentType:'text/html; charset=utf-8',body:fixture}):(network.push(r.request().url()),r.abort()));await page.addInitScript(()=>{localStorage.setItem('test47-sentinel','fictive');window.audit47=[];for(const op of ['getItem','setItem','removeItem','clear']){const fn=Storage.prototype[op];Storage.prototype[op]=function(...args){window.audit47.push([op,args[0]]);return fn.apply(this,args)}}});await page.goto(URL);return {errors,network}}
async function prove(page,proof){expect(await page.evaluate(()=>window.audit47)).toEqual([]);expect(proof.errors).toEqual([]);expect(proof.network).toEqual([])}
for(const [width,height,touch] of [[1365,632,false],[768,1024,true],[390,844,true],[844,300,true],[320,568,true]]){
 test('D47 : comparaison visible, mêmes caractères 18px+, sans débordement '+width+'×'+height,async({browser})=>{
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});const page=await ctx.newPage();const proof=await boot(page);
  await expect(page.locator('#comparison47Panel')).toBeEmpty();await page.locator('#reveal').click();
  const panel=page.locator('.d47-comparison');await expect(panel).toBeVisible();await expect(panel.locator('.d47-caption')).toContainText('En haut : ta réponse');await expect(panel.locator('.d47-caption')).toContainText('En bas : forme attendue');
  expect(await panel.locator('.d47-sr-only p').first().textContent()).toBe('Ta réponse exacte : '+raw);
  expect(await panel.locator('.d47-sr-only p').last().textContent()).toBe('Forme attendue : '+expected);
  await expect(panel.locator('.d47-pair[data-kind=accent]')).toHaveCount(1);await expect(panel.locator('.d47-pair[data-kind=substitution]')).toHaveCount(0);await expect(panel.locator('.d47-pair[data-kind=missing],.d47-pair[data-kind=extra]')).toHaveCount(0);
  await expect(panel.locator('.d47-summary')).toContainText('accent');await expect(panel.locator('.d47-changes li')).toHaveText('Saisie n°12 : « c » → attendu n°8 : « ç » (accent ou signe).');await expect(panel.locator('.d47-segments')).toContainText('Auxiliaire');await expect(panel.locator('.d47-segments')).toContainText('Participe passé');await expect(panel).toContainText('Piste d’explication — Accents et graphie');
  const metrics=await page.locator('.d47-cell').evaluateAll(nodes=>nodes.map(el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return {size:parseFloat(s.fontSize),font:s.fontFamily,left:r.left,right:r.right}}));
  expect(metrics.length).toBeGreaterThan(0);expect(new Set(metrics.map(m=>m.font)).size).toBe(1);expect(metrics.every(m=>m.size>=18&&m.left>=0&&m.right<=width+1)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  await page.locator('#mask').click();await expect(page.locator('#comparison47Panel')).toBeEmpty();await prove(page,proof);await ctx.close()
 });
}
test('D47 : texte malveillant littéral, réponse acceptée et repli long sans stockage',async({page})=>{
 await page.setViewportSize({width:320,height:568});const proof=await boot(page);
 const x='<img src=x onerror=alert(1)> 👨‍👩‍👧‍👦 '+ 'é'.repeat(60);
 await page.evaluate(x=>AcademyComparison47.render(document.getElementById('comparison47Panel'),{response:x,expected:'je tiens',accepted:false}),x);
 expect(await page.locator('.d47-sr-only p').first().textContent()).toBe('Ta réponse exacte : '+x);
 await expect(page.locator('#comparison47Panel img')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(await page.locator('.d47-changes li').count()).toBeLessThanOrEqual(9);await expect(page.locator('.d47-changes li').last()).toContainText('autre(s) écart(s)');
 await page.evaluate(()=>AcademyComparison47.render(document.getElementById('comparison47Panel'),{response:'tiens',expected:'je tiens',accepted:false}));await expect(page.locator('.d47-changes li').first()).toHaveText('Attendu n°1 : « j » manquant dans ta réponse.');
 await page.evaluate(()=>AcademyComparison47.render(document.getElementById('comparison47Panel'),{response:'je tiiens',expected:'je tiens',accepted:false}));await expect(page.locator('.d47-changes li')).toContainText('« i » en trop.');
 await page.evaluate(()=>AcademyComparison47.render(document.getElementById('comparison47Panel'),{response:'je puis',expected:'je peux',accepted:true}));await expect(page.locator('#comparison47Panel')).toBeEmpty();
 await page.evaluate(()=>AcademyComparison47.render(document.getElementById('comparison47Panel'),{response:'x'.repeat(600),expected:'je tiens',accepted:false}));
 await expect(page.locator('.d47-pairs')).toHaveCount(0);await expect(page.locator('.d47-lines')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.locator('#mask').click();await expect(page.locator('#comparison47Panel')).toBeEmpty();await prove(page,proof);
});
