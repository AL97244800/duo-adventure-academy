const {test,expect,chromium,webkit}=require('@playwright/test');
const crypto=require('node:crypto'),zlib=require('node:zlib');
const {renderPreview}=require('../tools/build-preview.cjs');
const {renderHost,renderGame}=require('../tools/build-lab51.cjs');
const ns='conjugaison-defis-academie-03',key='academy-preview:'+ns+':play:academy-game04',browserKind=process.env.D51_BROWSER||'chrome';
const fixture={schema:2,difficulty:'expert',world:null,level:0,money:57,owned:['jump'],ore:{},art:{},forged:[],weapon:null,climb:false,credited:[],rewards:[],history:{},jan15State:{events:[],seen:[],program:{verbs:['tenir'],tenses:['infinitif passé'],deadline:null,objective:'balanced'}}};
const views=[['pc1365',1365,632,false],['pc1366',1366,768,false],['pc1920',1920,1080,false],['pc2560',2560,1440,false],['phone844',844,390,true],['phone932',932,393,true],['phone932short',932,343,true],['phone667',667,375,true],['phone568short',568,270,true],['phonePortrait',390,844,true],['phone320',320,568,true],['tablet',1180,820,true]];
let browser,old,host,game;
test.beforeAll(async()=>{old=renderPreview({namespace:ns,sourceRoot:process.env.D51_D42_SOURCE});expect(crypto.createHash('sha256').update(old).digest('hex')).toBe('d8a061380f56a787b34b351f2ddd37f1096ed124a34b51506dd25a925788a6c7');host=renderHost();game=instrument(renderGame());browser=await (browserKind==='webkit'?webkit:chromium).launch({headless:true,...(browserKind==='chrome'?{channel:'chrome'}:{})})});
test.afterAll(async()=>{await browser?.close()});
function instrument(html){
const probe=`<script>window.__d51Sample=false;window.__d51Frame=null;
const nativeRAF=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=function(cb){return nativeRAF(t=>{if(cb.name!=='frame'||!window.__d51Sample)return cb(t);window.__d51Sample=false;const c=document.querySelector('#duo11>canvas'),g=c.getContext('2d'),v=g.createImageData(c.width,c.height);for(let i=0;i<v.data.length;i+=4){v.data[i]=253;v.data[i+1]=7;v.data[i+2]=251;v.data[i+3]=255}g.putImageData(v,0,0);const result=cb(t),a=g.getImageData(0,0,c.width,c.height).data;let prior=0,alpha=0;for(let i=0;i<a.length;i+=4){if(a[i]===253&&a[i+1]===7&&a[i+2]===251&&a[i+3]===255)prior++;if(a[i+3]!==255)alpha++}const m=g.getTransform();window.__d51Frame={prior,alpha,transform:[m.a,m.b,m.c,m.d,m.e,m.f],opacity:g.globalAlpha,composite:g.globalCompositeOperation,w:c.width,h:c.height};return result})};</script>`;
 html=html.replace('<head>','<head>'+probe);
 const marker='requestAnimationFrame(frame);\\nconst lab43Scenario='.replace('\\n','\n');
 if(html.split(marker).length!==2)throw Error('D51 read-only instrument anchor');
 return html.replace(marker,()=>`window.__d51Read=()=>({x:P[0].x,y:P[0].y,hp:P[0].hp,dead:P[0].dead,ground:P[0].ground,cam,camY,n,sceneWidth,sceneOffset,sceneLeft,sceneRight,lane:sampleTouchLane(),tick,owned:[...accounts[0].owned],coins:team.money,events:janEvents.length,homeOpen,schoolOpen});\n`+marker);
}
async function sample(page,frame,label){
 await frame.evaluate(()=>{window.__d51Frame=null;window.__d51Sample=true});await expect.poll(async()=>await frame.evaluate(()=>!!window.__d51Frame),{timeout:5000}).toBe(true);
 const m=await frame.evaluate(()=>window.__d51Frame);expect(m.prior,label).toBe(0);expect(m.alpha,label).toBe(0);expect(m.transform,label).toEqual([1,0,0,1,0,0]);expect(m.opacity,label).toBe(1);expect(m.composite,label).toBe('source-over');console.log('D51_FRAME '+JSON.stringify({label,...m}));return m
}
async function gameplay(page,frame,m,view){
 const [id,w,h,touch]=view;if(!['pc1365','phone844','phone932','phone568short','phonePortrait'].includes(id))return;
 const initial=await frame.evaluate(()=>window.__d51Read());await sample(page,frame,id+'-initial');
 if(w>h){expect(initial.sceneWidth).toBe(m.inner.intrinsic.w);expect(m.inner.intrinsic.h).toBe(460);expect(m.paint.widthPct).toBeGreaterThan(97);expect(m.paint.areaPct).toBeGreaterThanOrEqual(id==='phone568short'?80:85);}
 const orig=await frame.evaluate(()=>({origin:self.origin,blocked:(()=>{try{window.localStorage.getItem('test');return false}catch(e){return e.name==='SecurityError'}})(),parent:(()=>{try{parent.document.body;return false}catch(e){return e.name==='SecurityError'}})()}));expect(orig).toEqual({origin:'null',blocked:true,parent:true});
 function heroScreen(cur,metric){return metric.inner.canvas.x+(metric.inner.canvas.w-metric.paint.w)/2+(cur.x+13-cur.cam+cur.sceneOffset)*(metric.paint.w/cur.sceneWidth)}
 if(touch&&w>h){const right=m.inner.right,left=m.inner.left;expect(left).toBeTruthy();expect(right).toBeTruthy();const x=heroScreen(initial,m);expect(x).toBeGreaterThan(left.x+left.w);expect(x).toBeLessThan(right.x);for(const b of m.inner.buttons.filter(b=>b.label&&b.box)){expect(b.box.w).toBeGreaterThanOrEqual(44);expect(b.box.h).toBeGreaterThanOrEqual(44);expect(b.box.x).toBeGreaterThanOrEqual(0);expect(b.box.x+b.box.w).toBeLessThanOrEqual(m.inner.cw+1)}}
 if(touch&&w>h){await frame.evaluate(()=>{const e=document.querySelector('#virtualJoystick'),r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',pointerId:517,clientX:r.left+r.width*.9,clientY:r.top+r.height*.5}))});await page.waitForTimeout(300);await frame.evaluate(()=>document.querySelector('#virtualJoystick').dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch',pointerId:517})));}else{await frame.locator('#duo11>canvas').focus();await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d')}const moved=await frame.evaluate(()=>window.__d51Read());expect(moved.x).toBeGreaterThan(initial.x);expect(moved.sceneWidth).toBe(initial.sceneWidth);await sample(page,frame,id+'-movement');
 if(touch&&w>h){const x=heroScreen(moved,m);expect(x).toBeGreaterThan(m.inner.left.x+m.inner.left.w);expect(x).toBeLessThan(m.inner.right.x);const y=moved.y;await frame.locator('#controls .touch-action-b').tap();await page.waitForTimeout(150);const jump=await frame.evaluate(()=>window.__d51Read());expect(jump.y).toBeLessThan(y);await sample(page,frame,id+'-touchJump')}
 await frame.locator('#noki').click({timeout:5000});await expect(frame.locator('#schoolPanel')).toBeVisible();const modal=await frame.evaluate(()=>window.__d51Read());await page.waitForTimeout(300);expect((await frame.evaluate(()=>window.__d51Read())).tick).toBe(modal.tick);expect(modal.sceneWidth).toBe(initial.sceneWidth);await sample(page,frame,id+'-academy');await frame.locator('#schoolClose').click();
 if(id==='phone932'){
 for(const [level,name] of [[1,'Désert des temples'],[8,'Labyrinthe des ombres'],[0,'Forêt des ruines']]){
 await frame.locator('#worldMap').click({timeout:5000});await frame.locator('#collectionContent button').filter({hasText:name}).click({timeout:5000});await page.waitForTimeout(300);
 const st=await frame.evaluate(()=>window.__d51Read());expect(st.n).toBe(level);await sample(page,frame,id+'-level-'+level);console.log('D51_REGION '+JSON.stringify({id,level,x:st.x,y:st.y,w:st.sceneWidth,h:460,cam:st.cam,sceneLeft:st.sceneLeft,sceneRight:st.sceneRight}));
 await page.screenshot({path:test.info().outputPath('Lab-'+id+'-level-'+level+'.png'),scale:'css'});
 }
 }
 if(id==='pc1365'||id==='phone932'){const before=await frame.evaluate(()=>window.__d51Read());await page.locator('#fullscreen51').click({timeout:5000});await page.waitForTimeout(200);const full=await page.evaluate(()=>document.fullscreenElement?.tagName||null);console.log('D51_FULL '+JSON.stringify({id,browser:browserKind,full,note:await page.locator('#lab44HostNote').innerText()}));await expect(page.locator('header')).toContainText('TESTEUR');await expect(page.locator('#reset')).toBeVisible();expect(await page.locator('#laboratoire').getAttribute('sandbox')).toBe('allow-scripts allow-forms');expect(await page.locator('#laboratoire').getAttribute('allowfullscreen')).toBe(null);if(full){expect(full).toBe('BODY');await sample(page,frame,id+'-fullscreen');await page.locator('#fullscreen51').click();await page.waitForTimeout(150);expect(await page.evaluate(()=>document.fullscreenElement===null)).toBe(true)}const after=await frame.evaluate(()=>window.__d51Read());expect(after.owned).toEqual(before.owned);expect(after.events).toBe(before.events)}
}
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
 return {cw:innerWidth,ch:innerHeight,vv:window.visualViewport&&{w:visualViewport.width,h:visualViewport.height,scale:visualViewport.scale},dpr:devicePixelRatio,canvas:{x:r.x,y:r.y,w:r.width,h:r.height},intrinsic:{w:c.width,h:c.height},root:{x:q.x,y:q.y,w:q.width,h:q.height},fit:cs.objectFit,position:cs.objectPosition,safe,fullscreen:null,controls:root.dataset.touchControls||null,left:box(document.querySelector('#controls .pad.move')),right:box(document.querySelector('#controls .pad.action')),buttons:[...document.querySelectorAll('#controls button')].map(e=>({label:e.textContent,box:box(e)})),background:getComputedStyle(root).backgroundColor,origin:self.origin}});
 const scale=Math.min(inner.canvas.w/inner.intrinsic.w,inner.canvas.h/inner.intrinsic.h),fit=inner.fit==='contain'?scale:inner.fit==='cover'?Math.max(inner.canvas.w/inner.intrinsic.w,inner.canvas.h/inner.intrinsic.h):null,paintW=fit?Math.min(inner.canvas.w,inner.intrinsic.w*fit):inner.canvas.w,paintH=fit?Math.min(inner.canvas.h,inner.intrinsic.h*fit):inner.canvas.h;
 const x=(outer.frame?.x||0)+inner.canvas.x+(inner.canvas.w-paintW)/2,y=(outer.frame?.y||0)+inner.canvas.y+(inner.canvas.h-paintH)/2,occ=paintW*paintH/(outer.cw*outer.ch),pctWidth=paintW/outer.cw;
 const shot=await page.screenshot({path:test.info().outputPath(edition+'-'+id+'.png'),scale:'css'}),p=pixels(shot);const sample=p?{left:p.at(x-5,y+paintH*.42),scene:p.at(x+8,y+paintH*.42),right:p.at(x+paintW+5,y+paintH*.42),bottom:p.at(x+paintW*.5,y+paintH+5),rgbRoot:inner.background}:null;
 const m={edition,id,touch,outer,inner,paint:{x,y,w:paintW,h:paintH,widthPct:pctWidth*100,areaPct:occ*100},pixel:sample};
 console.log('D51_METRIC '+JSON.stringify(m));
 expect(occ).toBeGreaterThan(0);expect(occ).toBeLessThanOrEqual(1.001);expect(inner.intrinsic.w).toBeGreaterThan(0);expect(inner.intrinsic.h).toBeGreaterThan(0);return m
}
for(const edition of ['Lab'])test('D51 viewport actual '+edition+' '+browserKind,async()=>{
 test.setTimeout(240000);
 for(const view of views.filter(v=>['pc1365','phone932','phonePortrait','phone320'].includes(v[0]))){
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
 if(edition==='Lab'&&w>h){expect(m.paint.widthPct,id).toBeGreaterThan(97);expect(m.paint.areaPct,id).toBeGreaterThanOrEqual(h<300?80:85);expect(m.inner.intrinsic.h).toBe(460);expect(Math.abs(m.paint.w-m.inner.canvas.w)).toBeLessThan(2);expect(Math.abs(m.paint.h-m.inner.canvas.h)).toBeLessThan(2)}
 if(edition==='Lab')await gameplay(page,frame,m,view);
 if(id==='phone320'){expect(m.outer.header).toBeLessThanOrEqual(63);expect(m.paint.areaPct).toBeGreaterThanOrEqual(25.7);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(await frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await expect(page.locator('header')).toContainText('TESTEUR');for(const selector of ['#fullscreen51','#reset']){const b=await page.locator(selector).boundingBox();expect(b.height).toBeGreaterThanOrEqual(44);expect(b.width).toBeGreaterThanOrEqual(44);expect(b.x+b.width).toBeLessThanOrEqual(w+1)}}

 if(edition==='Lab'&&id==='phone932'&&browserKind==='chrome'){
  const cdp=await ctx.newCDPSession(page);
  try{await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:0,right:48,bottom:21,left:48}});await page.waitForTimeout(300);
  const hostSafe=await page.evaluate(()=>{const screen=document.querySelector('#screen'),r=screen.getBoundingClientRect(),cs=getComputedStyle(screen);return {x:r.x,w:r.width,y:r.y,h:r.height,margin:[cs.marginLeft,cs.marginRight,cs.marginBottom],header:getComputedStyle(document.querySelector('header')).paddingLeft}});
  console.log('D51_SAFE_SIM '+JSON.stringify(hostSafe));if(hostSafe.margin[0]==='48px'){expect(hostSafe.margin).toEqual(['48px','48px','21px']);expect(hostSafe.x).toBe(48);expect(hostSafe.w).toBe(w-96);await measure(page,frame,edition,['safeAreaSim932',w,h,true]);}
  await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:0,right:0,bottom:0,left:0}});await page.waitForTimeout(200);
  }catch(e){if(String(e).includes('expect('))throw e;console.log('D51_SAFE_SIM unavailable '+String(e).slice(0,200))}
  await cdp.detach();
 }
 if(touch&&id==='phone844'){await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);const rot=await measure(page,frame,edition,['rotation',390,844,true]);expect(rot.inner.intrinsic.h).toBeGreaterThan(0);await page.setViewportSize({width:w,height:h});await page.waitForTimeout(200);await measure(page,frame,edition,['rotationBack',w,h,true]);}
 expect(errors).toEqual([])
 }finally{await ctx.close()}
 }
});
