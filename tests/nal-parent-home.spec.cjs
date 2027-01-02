const {test,expect}=require('@playwright/test');
test('accueil Parent : guide et cycle fictif sans JSON, objectifs puis bilan séparé',async({browser,baseURL})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 try{
 const page=await ctx.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(baseURL))external.push(r.url())});
 const tap=id=>page.locator('#'+id).tap();
 await page.goto(baseURL);await tap('nalParentButton');
 for(const [id,title] of [['nalParentAdd','Ajouter un travail scolaire'],['nalParentUnderstand','Comprendre les difficultés de mon enfant'],['nalParentPersonalize','Personnaliser son aventure'],['nalParentProgress','Suivre ses progrès']])await expect(page.locator('#'+id)).toContainText(title);
 await expect(page.locator('#nalImport')).toHaveCount(0);await expect(page.locator('#nalVault')).toHaveCount(0);
 await tap('nalParentHelp');for(let i=1;i<=6;i++){await expect(page.locator('#nalParentScreen')).toContainText(i+' / 6');await tap('nalGuideNext')}
 await page.locator('#nalExampleSource').selectOption('dictation');await tap('nalAnalyzeExample');await expect(page.locator('#nalParentScreen')).toContainText('Dictée');await expect(page.locator('#nalParentScreen')).toContainText('Le mage va à la forge');
 await tap('nalReviewExample');await expect(page.locator('#nalReview')).toContainText('Revue parentale');await expect(page.locator('#nalReview')).toContainText('Exemple préparé localement · Dictée');await expect(page.locator('#nalImport')).toHaveCount(0);
 await page.locator('#nalReview input[type=number]').nth(2).fill('1');await tap('nalApprove');await expect(page.locator('#nalDemoStatus')).toContainText('Confirmation parentale explicite');await expect(page.locator('#nalApproved')).toContainText('Aucune synthèse approuvée');
 await page.locator('#nalConfirm').check();await tap('nalApprove');await expect(page.locator('#nalApproved')).toContainText('Mission a / à proposée');await expect(page.locator('#nalApproved')).toContainText('Mission et / est proposée');await expect(page.locator('#nalEvidence')).toHaveCount(0);
 await tap('nalParentPlay');await tap('homePlay');await tap('noki');await tap('nalMissionButton');
 for(let i=0;i<3;i++){let q=await page.locator('#nalQuestion').innerText();let choice=q.includes('cartographe')?'A':q.includes('renard')?'Accent':q.includes('lanterne')?'Est':'Et';if(i===0)await tap('nalHint');await tap('nalChoice'+choice);await expect(page.locator('#nalMissionFeedback')).toContainText('Bien joué');await tap('nalNext')}
 await expect(page.locator('#nalMissionResult')).toContainText('Mission terminée');await tap('nalDemoClose');await tap('schoolClose');await tap('gameMenu');await tap('nalParentButton');await expect(page.locator('#nalParentHelp')).toContainText('Revoir');await tap('nalParentProgress');
 await expect(page.locator('#nalEvidence')).toContainText('Pas de maîtrise démontrée');await expect(page.locator('#nalEvidenceDetail li')).toHaveCount(3);await expect(page.locator('#nalEvidenceDetail li').first()).toContainText('Réussite avec indice');await expect(page.locator('#nalEvidenceDetail li').last()).toContainText('Réussite autonome');
 const downloadPending=page.waitForEvent('download');await tap('nalExportSession');const download=await downloadPending;
 expect(download.suggestedFilename()).toBe('bilan-noki-demonstration-fictive.txt');
 let report='';for await(const chunk of await download.createReadStream())report+=chunk;
 expect(report).toContain('Bilan de démonstration fictive');
 const total=label=>[...report.matchAll(new RegExp(label+' : (\\d+)','g'))].reduce((sum,m)=>sum+Number(m[1]),0);
 expect(total('Réussites autonomes')).toBe(2);expect(total('Réussites avec indice')).toBe(1);
 expect(total('Réponses à retravailler')).toBe(0);expect(total('Exercices non évalués')).toBe(0);
 expect(report).toContain('Pas de maîtrise démontrée');
 for(const forbidden of ['Le mage','renard','cartographe','boussole','lanterne','academy-','demo-','ciphertext','orthographe.','noki.parent-proposal'])expect(report).not.toContain(forbidden);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('academy-game04')));expect(saved.money).toBe(10);expect(saved.owned).toEqual([]);expect(await page.evaluate(()=>Object.keys(localStorage).some(k=>/nal|parent-journal/i.test(k)))).toBe(false);expect(errors).toEqual([]);expect(external).toEqual([]);
 }finally{await ctx.close()}
});
