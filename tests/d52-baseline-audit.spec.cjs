const {test,expect}=require('@playwright/test');const fs=require('node:fs');const {renderGame,renderHost}=require('../tools/build-lab51.cjs');
const base='http://127.0.0.1:8080',a03=fs.readFileSync('/tmp/d52-a03.html','utf8');
for(const kind of ['A03 exact','Lab D51 exact'])test(kind+' : répétitions après 4 erreurs, méthode et accès au défi',async({browser},info)=>{
 const ctx=await browser.newContext({viewport:{width:1365,height:632}}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const url=r.request().url();if(url===base+'/a03.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:a03});if(url===base+'/lab/')return r.fulfill({contentType:'text/html; charset=utf-8',body:renderHost()});if(url===base+'/lab/jeu-test.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:renderGame()});return r.abort()});
 await page.goto(base+(kind.startsWith('A03')?'/a03.html':'/lab/'));const f=kind.startsWith('A03')?page:page.frameLocator('#laboratoire');await f.locator('#homePlay').click();await f.locator('#noki').click();await f.locator('#study39DirectPractice').click();
 const q=f.locator('#schoolQuestion'),card=await q.getAttribute('data-card-id');expect(card).toMatch(/^(cueillir|tenir|voir|recevoir)\|/);let observations=[];
 for(let i=0;i<4;i++){await f.locator('#schoolAnswer').fill('FICTIF');await f.locator('#schoolValidate').click();await expect(f.locator('#schoolFeedback')).toContainText('Pas encore');observations.push({card:await q.getAttribute('data-card-id'),feedback:await f.locator('#schoolFeedback').innerText(),validate:await f.locator('#schoolValidate').innerText(),defer:await f.getByRole('button',{name:'Je ne sais pas encore'}).count()});}
 expect(observations.every(x=>x.card===card)).toBe(true);expect(new Set(observations.map(x=>x.feedback)).size).toBe(1);expect(observations.every(x=>x.validate==='Réessayer'&&x.defer===0)).toBe(true);
 await f.locator('#reward34Hint').click();let hint=await f.locator('#schoolPanel').innerText();console.log(JSON.stringify({kind,observations,hint:hint.slice(-1800)}));await page.screenshot({path:info.outputPath('baseline.png')});
 await f.locator('#schoolClose').click();await expect(f.locator('#schoolPanel')).toBeHidden();expect(errors).toEqual([]);await ctx.close();
});
