const {test,expect,chromium}=require('@playwright/test');const fs=require('node:fs');const path=require('node:path');
const old=require(path.join(process.env.D51_BASE_SOURCE,'tools/build-lab49.cjs')),current=require('../tools/build-lab51.cjs');
const views=[['pc1365',1365,632,false],['phone932',932,393,true],['portrait390',390,844,true],['portrait320',320,568,true]];
test('D51 contact sheet captures from actual opaque baseline and candidate',async()=>{
 test.setTimeout(180000);const browser=await chromium.launch({channel:'chrome',headless:true}),dir='test-results/d51-comparison';fs.mkdirSync(dir,{recursive:true});const metrics=[];
 try{for(const [id,w,h,touch] of views)for(const [version,builder] of [['avant',old],['apres',current]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:touch,isMobile:touch});const page=await ctx.newPage();
 try{const host=builder.renderHost(),game=builder.renderGame();await ctx.route('**/*',r=>{const p=new URL(r.request().url()).pathname;return ['/laboratoire/','/laboratoire/jeu-test.html'].includes(p)?r.fulfill({contentType:'text/html; charset=utf-8',body:p.endsWith('jeu-test.html')?game:host}):r.abort()});
 await page.goto('http://127.0.0.1:8080/laboratoire/');await expect(page.frameLocator('#laboratoire').locator('#homeNewGame')).toBeVisible();const frame=page.frames().find(f=>f.url().includes('jeu-test.html'));
 await frame.locator('#homeLabNav').click({timeout:5000});await frame.locator('#lab43All').click({timeout:5000});await frame.locator('#home44Back').click({timeout:5000});await frame.locator('#homePlay').click({timeout:5000});await page.waitForTimeout(400);
 const scene=await frame.evaluate(()=>{const c=document.querySelector('#duo11>canvas'),r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height);return {w:c.width*s,h:c.height*s,logical:[c.width,c.height]}});const outer=await page.evaluate(()=>({w:innerWidth,h:innerHeight,header:document.querySelector('header').getBoundingClientRect().height}));const filename=id+'-'+version+'.png';await page.screenshot({path:path.join(dir,filename),scale:'css'});
 const row={id,version,filename,screen:[w,h],scene:[Math.round(scene.w),Math.round(scene.h)],widthPct:scene.w/outer.w*100,areaPct:scene.w*scene.h/(outer.w*outer.h)*100,header:outer.header,logical:scene.logical};metrics.push(row);console.log('D51_CONTACT '+JSON.stringify(row));
 }finally{await ctx.close()}}
 fs.writeFileSync(path.join(dir,'metrics.json'),JSON.stringify(metrics,null,2));expect(metrics.length).toBe(8);
 }finally{await browser.close()}
});
