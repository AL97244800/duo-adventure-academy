const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {webkit,chromium}=require('playwright');
const engine=process.env.ACADEMY_BROWSER||'webkit';
const {expect}=require('@playwright/test');
const origin=process.env.ACADEMY_URL||'http://127.0.0.1:8114',ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'foret-adulte-15';
const key='academy-preview:'+ns+':play:academy-game04';
const sentinels=['academy-game04','academy-preview:foret-adulte-13:play:academy-game04','academy-preview:foret-adulte-13:play:academy-graphics-v1','academy-preview:foret-adulte-14:play:academy-game04','academy-preview:'+ns+':dev:academy-game04'];
const sizes=engine==='webkit'?[{width:390,height:844},{width:844,height:390}]:[{width:1366,height:768}];
const cards=['#nalParentAdd','#nalParentUnderstand','#nalParentPersonalize','#nalParentProgress'];
const terms=['Ajouter un travail scolaire','Comprendre les difficultés','Personnaliser son aventure','Suivre ses progrès'];
const answers={cartographe:'A',renard:'Accent',lanterne:'Est',gardienne:'Et'};
(async()=>{const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{executablePath:process.env.ACADEMY_WEBKIT_EXECUTABLE}:{});
try{for(let i=0;i<sizes.length;i++){const viewport=sizes[i], touch=engine==='webkit';
const ctx=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,acceptDownloads:true,deviceScaleFactor:touch?2:1});
try{
 const page=await ctx.newPage(),errs=[],external=[];
 page.on('pageerror',e=>errs.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():(external.push(r.request().url()),r.abort()));
 await page.addInitScript(keys=>{for(const k of keys)if(localStorage.getItem(k)===null)localStorage.setItem(k,'FAUX')},sentinels);
 const click=async selector=>{const el=page.locator(selector);await expect(el).toBeVisible();await el[touch?'tap':'click']()};
 const measure=async selector=>{const el=page.locator(selector);await el.scrollIntoViewIfNeeded();const r=await el.boundingBox();assert.ok(r);assert.ok(r.x>=-1&&r.x+r.width<=viewport.width+1,selector+' horizontal overflow '+JSON.stringify(r));assert.ok(r.height>=(touch?44:32),selector+' unusable height');return Math.round(r.height*10)/10};
 await page.goto(origin+'/');await click('#homeProfiles');await page.locator('#profileName').fill('MARQUEURSYNTHETIQUE');await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame()}),click('#profileCreate button')]);await click('#nalParentButton');
 // First-use guide must be present or a replay affordance must be immediately visible.
 if(await page.locator('#nalGuideNext').isVisible()){for(let n=0;n<12&&await page.locator('#nalGuideNext').isVisible();n++){await click('#nalGuideNext')}}
 if(!await page.locator(cards[0]).isVisible() && await page.locator('#nalParentHome').isVisible())await click('#nalParentHome');
 const shot=async label=>{if(i<=2)await page.screenshot({path:'/tmp/parent31-review-'+i+'-'+label+'.png'})};
 const heights=[];
 for(let c=0;c<cards.length;c++){await expect(page.locator(cards[c])).toContainText(terms[c]);heights.push(await measure(cards[c]))}
 await shot('01-home');
 await expect(page.locator('#nalImport')).toBeHidden();
 await expect(page.locator('#nalParentHelp')).toBeVisible();
 await expect(page.locator('#nalDemoPanel')).toContainText(/ficti/i);
 if(i<=2){await click('#nalParentHelp');await shot('02-guide');for(let n=0;n<12&&await page.locator('#nalGuideNext').isVisible();n++)await click('#nalGuideNext');if(!await page.locator(cards[0]).isVisible() && await page.locator('#nalParentHome').isVisible())await click('#nalParentHome')}
 await click(cards[3]);await expect(page.locator('#nalExportSession')).toBeDisabled();await click('#nalParentHome');
 if(!touch){const btn=page.locator(cards[0]);await btn.focus();await expect(btn).toBeFocused();await page.keyboard.press('Enter')}else await click(cards[0]);
 await expect(page.locator('#nalExampleSource')).toBeVisible();
 const sources=await page.locator('#nalExampleSource option').allTextContents();
 assert.ok(sources.length>=5,sources.join(','));
 assert.equal(await page.locator('#nalDemoPanel input[type=file]:visible:not([disabled])').count(),0);
 await shot('03-work');await click('#nalAnalyzeExample');await shot('04-difficulties');await click('#nalReviewExample');
 await expect(page.locator('#nalReview')).toBeVisible();await shot('05-review');
 await click('#nalApprove');
 await expect(page.locator('#nalDemoStatus')).toContainText(/confirmation/i);
 await page.locator('#nalConfirm').check();await click('#nalApprove');
 await expect(page.locator('#nalApproved')).toContainText(/Mission.*Noki/);await shot('06-approved');
 await click('#nalDemoClose');await click('#homePlay');await click('#noki');await click('#nalMissionButton');await shot('07-mission');
 const seen=[],results=[];
 for(let j=0;j<4;j++){
   if(await page.locator('#nalMissionResult').isVisible())break;
   const q=await page.locator('#nalQuestion').innerText();assert.ok(!seen.includes(q));seen.push(q);
   const answer=Object.entries(answers).find(([s])=>q.includes(s))?.[1];assert.ok(answer,q);
   if(j===0)await click('#nalHint');
   await click('#nalChoice'+answer);
   await expect(page.locator('#nalMissionFeedback')).toContainText(/Bien joué/);results.push(await page.locator('#nalMissionFeedback').innerText());
   await click('#nalNext');
 }
 assert.ok(seen.length>=2,'not enough scenarios '+seen);
 await expect(page.locator('#nalMissionResult')).toContainText(/Mission terminée/);
 await click('#nalDemoClose');await click('#schoolClose');await click('#gameMenu');await click('#nalParentButton');
 if(await page.locator('#nalParentHome').isVisible())await click('#nalParentHome');
 await click('#nalParentProgress');await expect(page.locator('#nalEvidence')).toContainText(/autonome/);await expect(page.locator('#nalEvidence')).toContainText(/aidée/);await expect(page.locator('#nalEvidence')).toContainText(/Pas de maîtrise démontrée/);
 await expect(page.locator('#nalApproved')).toContainText(/séance volatile.*aucun rappel/i);
 const save=await page.evaluate(key=>JSON.parse(localStorage.getItem(key+'-'+localStorage.getItem(key.replace('academy-game04','academy-active-v1')))),key);
 assert.equal(save.money,10);assert.deepEqual(save.owned,[]);assert.ok(!(JSON.stringify(save).includes('demo-')));
 assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('nal-fiction'))),false);
 assert.deepEqual(await page.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),sentinels),sentinels.map(()=> 'FAUX'));
 await shot('08-dashboard');
 const downloads=[];page.on('download',d=>downloads.push(d));
 assert.equal(downloads.length,0);
 const download=await Promise.all([page.waitForEvent('download'),click('#nalExportSession')]).then(x=>x[0]);
 assert.equal(download.suggestedFilename(),'bilan-noki-demonstration-fictive.txt');
 const content=await fs.readFile(await download.path(),'utf8');
 assert.match(content,/Cette séance uniquement. Aucun résultat scolaire réel./);
 assert.match(content,/Pas de maîtrise démontrée ni de révision espacée mesurée./);
 assert.equal([...content.matchAll(/Réussites autonomes : (\d+)/g)].reduce((a,b)=>a+Number(b[1]),0),3);
 assert.equal([...content.matchAll(/Réussites avec indice : (\d+)/g)].reduce((a,b)=>a+Number(b[1]),0),1);
 assert.doesNotMatch(content,/MARQUEURSYNTHETIQUE|cartographe|renard|lanterne|gardienne|forge|demo-|academy-|nonce|password|http|<html>|\{/i);
 assert.ok(content.length<1000);
 // No persistent export side effects. Add a contradiction at click time to exercise fail-closed behavior.
 assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('nal-fiction'))),false);
 const k=await page.evaluate(ns=>'academy-preview:'+ns+':play:academy-nal-fiction-v1:'+(localStorage.getItem('academy-preview:'+ns+':play:academy-active-v1')||'legacy'),ns);
 await page.evaluate(k=>localStorage.setItem(k,'FAUX'),k);
 await click('#nalExportSession');await expect(page.locator('#nalExportStatus')).toContainText('aucune donnée téléchargée');
 assert.equal(downloads.length,1);
 await page.evaluate(k=>localStorage.removeItem(k),k);
 page.once('dialog',d=>d.accept());await click('#nalErase');await expect(page.locator('#nalExportSession')).toBeDisabled();assert.equal(downloads.length,1);
 await page.reload();await click('#nalParentButton');
 if(await page.locator('#nalGuideNext').isVisible()){for(let n=0;n<12&&await page.locator('#nalGuideNext').isVisible();n++)await click('#nalGuideNext')}
 if(await page.locator('#nalParentHome').isVisible())await click('#nalParentHome');
 await click('#nalParentProgress');
 await expect(page.locator('#nalExportSession')).toBeDisabled();await expect(page.locator('#nalEvidence')).not.toContainText(/1 réussite\(s\) autonome|1 réussite\(s\) aidée/);
 assert.deepEqual(errs,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({viewport,touch,heights,sources,played:seen.length,afterReload:true,exportBytes:content.length,counts:'3 autonomes 1 aidée',failClosed:true,errors:errs,external}));
 }finally{await ctx.close()}}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
