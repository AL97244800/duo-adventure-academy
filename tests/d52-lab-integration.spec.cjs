const {test,expect}=require('@playwright/test');
const {renderHost,renderGame}=require('../tools/build-lab52.cjs');
const host=renderHost(),game=renderGame();
for(const [width,height,touch] of [[1365,632,false],[390,844,true],[932,393,true]])test('D52 actual opaque Lab game, adaptive activity and viewport '+width+'×'+height,async({browser},info)=>{
 test.setTimeout(90000);
 const ctx=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:1});
 try{
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await ctx.route('**/*',r=>{const path=new URL(r.request().url()).pathname;return ['/lab52/','/lab52/jeu-test.html','/actor52/'].includes(path)?r.fulfill({contentType:'text/html; charset=utf-8',body:path.endsWith('jeu-test.html')?game:path==='/actor52/'?'<h1>Acteur fictif</h1>':host}):r.abort()});
 const actor=await ctx.newPage();await actor.goto('/actor52/');await actor.evaluate(()=>localStorage.setItem('academy-game04','SENTINEL52'));
 await p.goto('/lab52/');const s=p.frameLocator('#laboratoire');await expect(s.locator('#homePlay')).toBeVisible();
 const f=p.frames().find(x=>x.url().endsWith('jeu-test.html'));
 expect(await f.evaluate(()=>({gate:window.__ACADEMY_MICROCYCLE52__,opaque:self.origin==='null',prohibited:(()=>{try{window.localStorage.getItem('academy-game04');return false}catch(e){return e.name==='SecurityError'}})()}))).toEqual({gate:true,opaque:true,prohibited:true});
 await s.locator('#homePlay').click();await p.waitForTimeout(300);
 const canvas=await s.locator('#duo11>canvas').evaluate(c=>{const r=c.getBoundingClientRect(),scale=Math.min(r.width/c.width,r.height/c.height);return {ratio:c.width*c.height*scale*scale/(innerWidth*innerHeight),h:c.height,gate:document.getElementById('duo11').dataset.viewport51}});
 expect(canvas.h).toBe(460);expect(canvas.gate).toBe('true');expect(canvas.ratio).toBeGreaterThan(width>height?.92:.4);
 const canary=await f.evaluate(async()=>{const c=document.querySelector('#duo11>canvas'),g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='rgb(1,254,3)';g.fillRect(0,0,c.width,c.height);g.beginPath();g.rect(0,0,30,30);g.clip();g.translate(19,31);g.globalAlpha=.2;g.globalCompositeOperation='xor';await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const d=g.getImageData(0,0,c.width,c.height).data;let residue=0,transparent=0;for(let i=0;i<d.length;i+=4){if(d[i]===1&&d[i+1]===254&&d[i+2]===3)residue++;if(d[i+3]!==255)transparent++}return {residue,transparent,alpha:g.globalAlpha,composite:g.globalCompositeOperation}});expect(canary).toEqual({residue:0,transparent:0,alpha:1,composite:'source-over'});
 await s.locator('#noki').click();await expect(s.locator('#schoolPanel')).toBeVisible();
 if(await s.locator('#study39DirectPractice').isVisible())await s.locator('#study39DirectPractice').click();await expect(s.locator('#schoolQuestion')).toBeVisible();
 const id=await s.locator('#schoolQuestion').getAttribute('data-card-id');expect(id).toBeTruthy();
 const answer=await f.evaluate(x=>AcademySchool.cards.find(c=>c.id===x).a,id);
 await s.locator('#schoolAnswer').fill('ERREUR FICTIVE D52');await s.locator('#schoolValidate').click();
 await s.locator('#micro52Guide').click();await expect(s.locator('#micro52GuidePanel')).toBeVisible();await expect(s.locator('#micro52ReturnAnswer')).toBeInViewport();await s.locator('#micro52ReturnAnswer').click();await expect(s.locator('#schoolAnswer')).toBeFocused();
 await s.locator('#schoolAnswer').fill(answer);await s.locator('#schoolValidate').click();
 await expect(s.locator('#schoolFeedback')).not.toContainText('+10 points');
 await p.screenshot({path:info.outputPath('micro52.png')});
 await s.locator('#workspace49Back').click();await s.locator('#schoolClose').click();
 expect(await actor.evaluate(()=>localStorage.getItem('academy-game04'))).toBe('SENTINEL52');
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
