const {test,expect}=require('@playwright/test');
async function geometry(p){return p.evaluate(()=>{
 const root=document.querySelector('#duo11'), c=root.querySelector(':scope>canvas'),r=c.getBoundingClientRect(),s=Math.min(r.width/800,r.height/460);
 const box=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}};
 const items=[...root.querySelectorAll('#controls button')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(el=>{const b=box(el),hit=document.elementFromPoint(b.x+b.w/2,b.y+b.h/2);return {id:el.id||el.dataset.k,b,hit:el===hit||el.contains(hit),opacity:Number(getComputedStyle(el).opacity)}});
 return {canvas:box(c),real:[800*s,460*s],items,panels:[...root.querySelectorAll('#controls .pad')].map(box),cue:root.querySelector(':is(#keyboardHint,#message)[data-context-visible="true"]')?.getBoundingClientRect().height||0,viewport:[innerWidth,innerHeight]};
})}
for(const [width,height] of [[844,390],[667,375],[390,844],[320,568],[1024,768],[568,320]])test('console tactile et zones stables '+width+'×'+height,async({browser})=>{
 const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2});try{
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('/?autoplay=1');
 const compare=m=>{expect(m.items.length).toBe(5);for(const item of m.items){const {x,y,w,h,right,bottom}=item.b;expect(w,item.id).toBeGreaterThanOrEqual(44);expect(h,item.id).toBeGreaterThanOrEqual(44);expect(x).toBeGreaterThanOrEqual(0);expect(y).toBeGreaterThanOrEqual(0);expect(right).toBeLessThanOrEqual(width+.01);expect(bottom).toBeLessThanOrEqual(height+.01);expect(item.hit,item.id).toBe(true)}expect(m.panels[0].right).toBeLessThanOrEqual(m.panels[1].x+.02);if(width>height){expect(m.canvas.w).toBe(width);expect(m.canvas.h).toBe(height);expect(m.cue).toBeLessThanOrEqual(50)}else expect(m.panels[0].y).toBeGreaterThanOrEqual(m.canvas.bottom);};
 const before=await geometry(p);compare(before);expect(before.items.every(x=>Math.abs(x.opacity-.3)<.01)).toBe(true);
 const byId=id=>before.items.find(x=>x.id===id).b;
 expect(byId('g').y).toBeLessThan(byId('r').y);expect(byId('r').x).toBeGreaterThan(byId('g').x);expect(byId('w').y).toBeGreaterThan(byId('r').y);expect(byId('f').x).toBeLessThan(byId('g').x);
 // Isolated CSS extremes; actual UI preference and persistence separately tested.
 await p.evaluate(()=>{const root=document.querySelector('#duo11');root.style.setProperty('--touch-joystick-opacity','1');root.style.setProperty('--touch-actions-opacity','.1')});
 await expect.poll(async()=>{const m=await geometry(p);return m.items.every(x=>Math.abs(x.opacity-(x.id==='virtualJoystick'?1:.1))<.01)}).toBe(true);
 const transparent=await geometry(p);compare(transparent);expect(transparent.canvas).toEqual(before.canvas);expect(transparent.items.map(x=>x.b)).toEqual(before.items.map(x=>x.b));
 await p.evaluate(()=>{const root=document.querySelector('#duo11');root.style.setProperty('--touch-size','1.2');for(const name of ['left','right','bottom'])root.style.setProperty('--touch-'+name+'-offset','24px')});
 const adjusted=await geometry(p);compare(adjusted);if(width>height)expect(adjusted.canvas).toEqual(before.canvas);
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
});
