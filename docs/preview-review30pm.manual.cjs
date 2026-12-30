const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const origin=process.env.ACADEMY_URL||'http://127.0.0.1:8102',ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'foret-adulte-13';
const prefix='academy-preview:'+ns+':play:', key=prefix+'academy-game04';
const sentinels=['academy-game04','academy-preview:foret-adulte-12:play:academy-game04','academy-graphics-v1','academy-preview:foret-adulte-12:play:academy-graphics-v1','academy-preview:'+ns+':dev:academy-game04'];
(async()=>{const browser=await chromium.launch();try{
 const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const p=await ctx.newPage(),errs=[],external=[];
 p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();external.push(r.request().url());return r.abort()});
 await p.addInitScript(({key,sentinels})=>{for(const k of sentinels)if(localStorage.getItem(k)===null)localStorage.setItem(k,'FAUX');const f=sessionStorage.getItem('review-fixture');if(f){localStorage.setItem(key,f);sessionStorage.removeItem('review-fixture')}},{key,sentinels});
 await p.clock.install({time:new Date('2026-12-30T12:00:00Z')});await p.clock.pauseAt(new Date('2026-12-30T12:00:01Z'));await p.goto(origin+'/?autoplay=1');await p.clock.runFor(250);
 const state=()=>p.evaluate(key=>{dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(key))},key);
 const f=await state();f.owned=['jump'];f.money=71;f.rewards.push('forest:gate:opened','puzzle:forest');f.history={'fake':{ok:true,tries:2,independent:true}};
 Object.assign(f.world.hero,{x:4925,y:388,checkpoint:[4925,388],ground:false,onIndex:-1,vx:0,vy:0,portalCD:0,safe:0,hp:0,dead:90,forestBossHP:2});
 f.world.roomId='D';await p.evaluate(f=>sessionStorage.setItem('review-fixture',JSON.stringify(f)),f);await p.reload();await p.clock.runFor(1700);
 const revived=await state();assert.equal(revived.world.hero.x,4667);assert.equal(revived.world.hero.y,388);assert.equal(revived.world.hero.dead,0);assert.deepEqual(revived.world.hero.checkpoint,[4667,388]);assert.equal(revived.world.hero.forestBossHP,0);assert.equal(revived.money,71);assert.deepEqual(revived.owned,['jump']);assert.deepEqual(revived.history,f.history);assert.ok(revived.rewards.includes('forest:gate:opened'));console.log('old-death',revived.world.hero.x,revived.world.hero.checkpoint,revived.money);
 await p.clock.resume();await p.locator('#gameMenu').tap();await p.locator('#nalParentButton').tap();if(await p.locator('#nalParentAdvanced').isVisible())await p.locator('#nalParentAdvanced').tap();await p.locator('#nalManualGuide').tap();const prompt=await p.locator('#nalManualPrompt').inputValue();assert.ok(prompt.includes('strictement fictif'));assert.ok(prompt.includes('aucun texte source'));
 const valid=JSON.parse(prompt.slice(prompt.indexOf('{')));assert.ok(await p.evaluate(v=>AcademyParentProposal.validate(JSON.stringify(v)).ok,valid));
 // Adversarial unknown extra field must not become an approved proposal.
 await p.locator('#nalImport').fill(JSON.stringify({...valid,texteSource:'phrase fictive'}));await p.locator('#nalReviewButton').tap();assert.match(await p.locator('#nalDemoStatus').innerText(),/refusée/);assert.match(await p.locator('#nalApproved').innerText(),/Aucune synthèse approuvée/);
 await p.locator('#nalExampleMixed').tap();await p.locator('#nalReviewButton').tap();await p.locator('#nalApprove').tap();assert.match(await p.locator('#nalDemoStatus').innerText(),/Confirmation parentale explicite/);
 await p.locator('#nalConfirm').check();await p.locator('#nalApprove').tap();assert.match(await p.locator('#nalApproved').innerText(),/Mission et \/ est/);assert.match(await p.locator('#nalApproved').innerText(),/Mission a \/ à/);
 await p.locator('#nalDemoClose').tap();await p.locator('#homePlay').tap();await p.locator('#noki').tap();await p.locator('#nalMissionButton').tap();
 for(let i=0;i<4;i++){const q=await p.locator('#nalQuestion').innerText(),choice=q.includes('cartographe')?'A':q.includes('renard')?'Accent':q.includes('lanterne')?'Est':q.includes('gardienne')?'Et':null;assert.ok(choice,q);await p.locator('#nalChoice'+choice).tap();assert.match(await p.locator('#nalMissionFeedback').innerText(),/Bien joué.*[.!?].+/);await p.locator('#nalNext').tap()}
 assert.match(await p.locator('#nalMissionResult').innerText(),/Mission terminée/);
 const post=await state();assert.equal(post.money,71);assert.deepEqual(post.owned,['jump']);assert.deepEqual(post.history,f.history);assert.deepEqual(await p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),sentinels),sentinels.map(()=> 'FAUX'));assert.equal(await p.evaluate(()=>Object.keys(localStorage).some(k=>k.includes('nal-fiction'))),false);assert.deepEqual(errs,[]);assert.deepEqual(external,[]);console.log('NAL 4 inédites mixtes, rejet extra field, consentement parent et explications, 5 sentinelles, 0 JS/réseau');await ctx.close()
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
