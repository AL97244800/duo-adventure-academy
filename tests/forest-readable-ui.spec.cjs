const {test,expect}=require('@playwright/test');
async function ruins(page){
 await page.goto('/?autoplay=1');
 await expect(page.locator('#saveStatus')).toContainText('Sauvegardé');
 const save=await page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
 Object.assign(save.world.hero,{x:1817,y:388,checkpoint:[1817,388],ground:false,onIndex:-1,vx:0,vy:0,portalCD:0,safe:120,hp:100});save.world.roomId='R';
 await page.evaluate(s=>sessionStorage.setItem('test-fixture-ruins',JSON.stringify(s)),save);
 await page.addInitScript(()=>{
   const raw=sessionStorage.getItem('test-fixture-ruins');
   if(raw){sessionStorage.removeItem('test-fixture-ruins');localStorage.setItem('academy-game04',raw)}
   // The engine measures real text: system-ui font widths depend on the machine,
   // so the line break itself is not a requirement. Capture the complete phrase
   // and the measured bounds of each actually drawn line, in one draw sequence.
   const phrase='Dernière clairière avant la falaise';let lines=[],joined='';
   window.signMeasurements={};
   const old=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){
     if(this.canvas.width===800&&this.canvas.height===460&&typeof t==='string'){
       const m=this.getTransform(),w=this.measureText(t).width,point={left:m.a*x+m.c*y+m.e-w/2,right:m.a*x+m.c*y+m.e+w/2,y:m.b*x+m.d*y+m.f,text:t};
       if(t==='↑ Double saut'){window.signMeasurements.double=point;joined='';lines=[]}
       if(t.startsWith('Dernière ')){joined='';lines=[]}
       const candidate=joined?joined+' '+t:t;
       if(phrase===candidate||phrase.startsWith(candidate+' ')){
         joined=candidate;lines.push(point);
         if(joined===phrase){window.signMeasurements.last=lines;joined='';lines=[]}
       }
     }
     return old.call(this,t,x,y,...args)
   };
 });
 await page.reload();
 await expect.poll(()=>page.evaluate(()=>Object.keys(window.signMeasurements))).toContain('double');
}
test('Ruines : panneaux directionnels aux bords du canevas et centrage bureau',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await ruins(page);
 await expect.poll(()=>page.evaluate(()=>Object.keys(window.signMeasurements))).toContain('last');
 const m=await page.evaluate(()=>window.signMeasurements);
 expect(m.last.map(v=>v.text).join(' ')).toBe('Dernière clairière avant la falaise');
 for(const v of [m.double,...m.last]){expect(v.left).toBeGreaterThanOrEqual(8);expect(v.right).toBeLessThanOrEqual(792);expect(v.y).toBeGreaterThan(32);expect(v.y).toBeLessThan(460)}
 for(const size of [{width:1440,height:900},{width:1024,height:768}]){await page.setViewportSize(size);const box=await page.locator('#duo11').boundingBox();expect(Math.abs(box.x+box.width/2-size.width/2)).toBeLessThan(2);expect(box.y).toBeGreaterThanOrEqual(0);expect(box.y+box.height).toBeLessThanOrEqual(size.height)}
 await page.locator('#gameMenu').click();await expect(page.locator('#homePlay')).toBeVisible();await page.locator('#homePlay').click();await expect(page.locator('#academyHome')).toBeHidden();
});
test('paysage mobile : un message long reste visible et intégral',async({browser})=>{
 const ctx=await browser.newContext({viewport:{width:667,height:375},isMobile:true,hasTouch:true});try{const page=await ctx.newPage();await page.goto('/?autoplay=1');await page.locator('#message').evaluate(el=>{el.textContent='Noki · Une ancienne porte scellée protège encore les savoirs oubliés. Explore le chemin, observe les mécanismes et ouvre le journal pour retrouver les indications importantes.';});const m=await page.locator('#message').evaluate(el=>({visible:getComputedStyle(el).overflow,client:el.clientHeight,scroll:el.scrollHeight,bottom:el.getBoundingClientRect().bottom}));expect(m.visible).toBe('visible');expect(m.client).toBeGreaterThanOrEqual(m.scroll);expect(m.bottom).toBeLessThan(375)}finally{await ctx.close()}
});
