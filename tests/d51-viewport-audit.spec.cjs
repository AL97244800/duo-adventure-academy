const {test,expect,chromium,webkit}=require('@playwright/test');
const crypto=require('node:crypto'),zlib=require('node:zlib');
const {renderPreview}=require('../tools/build-preview.cjs');
const {renderHost,renderGame}=require('../tools/build-lab49.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',browserKind=process.env.D51_BROWSER||'chrome';
const fixture={schema:2,difficulty:'expert',world:null,level:0,money:57,owned:['jump'],ore:{},art:{},forged:[],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
const views=[['pc1365',1365,632,false],['pc1366',1366,768,false],['pc1920',1920,1080,false],['pc2560',2560,1440,false],['phone844',844,390,true],['phone932',932,393,true],['phone932short',932,343,true],['phone667',667,375,true],['phone568short',568,270,true],['phonePortrait',390,844,true],['phone320',320,568,true],['tablet',1180,820,true]];
let browser,old,host,game;
test.beforeAll(async()=>{old=renderPreview({namespace:ns,sourceRoot:process.env.D51_D42_SOURCE});expect(crypto.createHash('sha256').update(old).digest('hex')).toBe('d8a061380f56a787b34b351f2ddd37f1096ed124a34b51506dd25a925788a6c7');host=renderHost();game=renderGame();browser=await (browserKind==='webkit'?webkit:chromium).launch({headless:true,...(browserKind==='chrome'?{channel:'chrome'}:{})})});
test.afterAll(async()=>{await browser?.close()});
function pixels(png){
 let pos=8,w,h,depth,type,data=[];while(pos<png.length){const n=png.readUInt32BE(pos),name=png.toString('ascii',pos+4,pos+8),b=png.subarray(pos+8,pos+8+n);if(name==='IHDR'){w=b.readUInt32BE(0);h=b.readUInt32BE(4);depth=b[8];type=b[9]}if(name==='IDAT')data.push(b);pos+=n+12}
 if(depth!==8||![2,6].includes(type))return null;
 const bpp=type===6?4:3,stride=w*bpp,raw=zlib.inflateSync(Buffer.concat(data)),out=Buffer.alloc(stride*h);
 const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c};
 for(let y=0;y<h;y++){const f=raw[y*(stride+1)];for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=bpp?out[i-bpp]:0,b=y?out[i-stride]:0,c=y&&x>=bpp?out[i-stride-bpp]:0;out[i]=raw[y*(stride+1)+1+x]+(f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c))}}
 return {w,h,at:(x,y)=>[...out.subarray((Math.min(h-1,Math.max(0,Math.round(y)))*w+Math.min(w-1,Math.max(0,Math.round(x))))*bpp, (Math.min(h-1,Math.max(0,Math.round(y)))*w+Math.min(w-1,Math.max(0,Math.round(x))))*bpp+3)]}
}
async function measure(page,frame,edition,view){
 const [id,w,h,touch]=view,outer=await page.evaluate(()=>{const i=document.querySelector('#laboratoire'),r=i?.getBoundingClientRect(),head=document.querySelector('header')?.getBoundingClientRect();return {cw:innerWidth,ch:innerHeight,frame:r&&{x:r.x,y:r.y,w:r.width,h:r.height},header:head?.height||0,fullscreen:document.fullscreenEnabled}});
 const inner=await frame.evaluate(()=>{const c=document.querySelector('#duo11>canvas'),r=c.getBoundingClientRect(),root=document.querySelector('#duo11'),q=root.getBoundingClientRect(),cs=getComputedStyle(c),vis=e=>e&&e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none',box=e=>{if(!vis(e))return null;const t=e.getBoundingClientRect();return{x:t.x,y:t.y,w:t.width,h:t.height}};
 const probe=document.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(probe);const pad=getComputedStyle(probe),safe=[pad.paddingTop,pad.paddingRight,pad.paddingBottom,pad.paddingLeft];probe.remove();
 return {cw:innerWidth,ch:innerHeight,vv:window.visualViewport&&{w:visualViewport.width,h:visualViewport.height,scale:visualViewport.scale},dpr:devicePixelRatio,canvas:{x:r.x,y:r.y,w:r.width,h:r.height},intrinsic:{w:c.width,h:c.height},root:{x:q.x,y:q.y,w:q.width,h:q.height},fit:cs.objectFit,position:cs.objectPosition,safe,fullscreen:document.fullscreenEnabled,controls:root.dataset.touchControls||null,left:box(document.querySelector('#controls .pad.move')),right:box(document.querySelector('#controls .pad.action')),buttons:[...document.querySelectorAll('#controls button')].map(e=>({label:e.textContent,box:box(e)})),background:getComputedStyle(root).backgroundColor,origin:self.origin}});
 const scale=Math.min(inner.canvas.w/inner.intrinsic.w,inner.canvas.h/inner.intrinsic.h),fit=inner.fit==='contain'?scale:inner.fit==='cover'?Math.max(inner.canvas.w/inner.intrinsic.w,inner.canvas.h/inner.intrinsic.h):null,paintW=fit?Math.min(inner.canvas.w,inner.intrinsic.w*fit):inner.canvas.w,paintH=fit?Math.min(inner.canvas.h,inner.intrinsic.h*fit):inner.canvas.h;
 const x=(outer.frame?.x||0)+inner.canvas.x+(inner.canvas.w-paintW)/2,y=(outer.frame?.y||0)+inner.canvas.y+(inner.canvas.h-paintH)/2,occ=paintW*paintH/(outer.cw*outer.ch),pctWidth=paintW/outer.cw;
 const shot=await page.screenshot({path:test.info().outputPath(edition+'-'+id+'.png'),scale:'css'}),p=pixels(shot);const sample=p?{left:p.at(x-5,y+paintH*.42),scene:p.at(x+8,y+paintH*.42),right:p.at(x+paintW+5,y+paintH*.42),bottom:p.at(x+paintW*.5,y+paintH+5),rgbRoot:inner.background}:null;
 const m={edition,id,touch,outer,inner,paint:{x,y,w:paintW,h:paintH,widthPct:pctWidth*100,areaPct:occ*100},pixel:sample};
 console.log('D51_METRIC '+JSON.stringify(m));
 expect(occ).toBeGreaterThan(0);expect(occ).toBeLessThanOrEqual(1.001);expect(inner.intrinsic.w).toBeGreaterThan(0);expect(inner.intrinsic.h).toBeGreaterThan(0);return m
}
for(const edition of ['A03','Lab'])test('D51 viewport actual '+edition+' '+browserKind,async()=>{
 test.setTimeout(240000);
 for(const view of views){
 const [id,w,h,touch]=view,ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:touch,isMobile:touch});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 try{
 await page.addInitScript(({key,fixture,edition})=>{if(edition==='A03'&&self===top&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(fixture))},{key,fixture,edition});
 await ctx.route('**/*',r=>{let p=new URL(r.request().url()).pathname;return ['/a03/','/laboratoire/','/laboratoire/jeu-test.html'].includes(p)?r.fulfill({contentType:'text/html; charset=utf-8',body:p==='/a03/'?old:p.endsWith('jeu-test.html')?game:host}):r.abort()});
 await page.goto(edition==='A03'?'http://127.0.0.1:8080/a03/?autoplay=1':'http://127.0.0.1:8080/laboratoire/');
 let frame=page;
 if(edition==='Lab'){
 await expect(page.frameLocator('#laboratoire').locator('#homeNewGame')).toBeVisible({timeout:15000});frame=page.frames().find(f=>f.url().includes('jeu-test.html'));
 await frame.locator('#homeLabNav').click({timeout:5000});await frame.locator('#lab43All').click({timeout:5000});await frame.locator('#home44Back').click({timeout:5000});await frame.locator('#homePlay').click({timeout:5000});
 }
 await frame.locator('#duo11>canvas').waitFor({state:'visible'});await page.waitForTimeout(300);
 const m=await measure(page,frame,edition,view);
 if(touch&&id==='phone844'){await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);const rot=await measure(page,frame,edition,['rotation',390,844,true]);expect(rot.inner.intrinsic.h).toBeGreaterThan(0);await page.setViewportSize({width:w,height:h});await page.waitForTimeout(200);await measure(page,frame,edition,['rotationBack',w,h,true]);}
 expect(errors).toEqual([])
 }finally{await ctx.close()}
 }
});
