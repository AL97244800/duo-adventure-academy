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
       if(t==='🔒 Plume requise'){window.signMeasurements.double=point;joined='';lines=[]}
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
for(const [room,x,y,phrases] of [
 ['R',797,298,['Bas · Grottes des racines','Bas sur la plaque : Noki active le cristal']],
 ['S',9175,388,['Bas · Falaise','Pousse la caisse sur la plaque','Bas · plaque de Noki','F · Frappe le cristal']],
 ['G',7574,843,['Bas · Sortie de secours']]
]){
 test(`panneaux de ${room} : portes et mécanismes visibles sans masquer les personnages`,async({page},info)=>{
  await page.setViewportSize({width:1024,height:768});await page.goto('/?autoplay=1');
  const save=await page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
  Object.assign(save.world.hero,{x,y,checkpoint:[x,y],ground:false,onIndex:-1,vx:0,vy:0,portalCD:0,safe:120,hp:100});save.world.roomId=room;
  await page.evaluate(s=>sessionStorage.setItem('test-fixture-labels',JSON.stringify(s)),save);
  await page.addInitScript(()=>{
   const raw=sessionStorage.getItem('test-fixture-labels');
   if(raw){sessionStorage.removeItem('test-fixture-labels');localStorage.setItem('academy-game04',raw)}
   const old=CanvasRenderingContext2D.prototype.fillText;let frame=[];
   window.worldLabelFrame=[];
   CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...args){
    if(this.canvas.width===800&&this.canvas.height===460&&typeof t==='string'){
     const m=this.getTransform(),w=this.measureText(t).width,cx=m.a*x+m.c*y+m.e,cy=m.b*x+m.d*y+m.f;
     frame.push({t,x:cx,y:cy,left:cx-w/2,right:cx+w/2});
     if(['Clairière','Ruines centrales','Sanctuaire oublié','Grottes des racines'].includes(t)&&cy===20){window.worldLabelFrame=frame;frame=[]}
    }
    return old.call(this,t,x,y,...args)
   };
  });
  await page.reload();
  const statements=async()=>page.evaluate(phrases=>{
   const frame=window.worldLabelFrame;
   return phrases.map(phrase=>{
    const words=phrase.split(' ');const matches=[];
    for(let i=0;i<frame.length;i++){let joined='';const group=[];for(let j=i;j<frame.length&&j<i+words.length;j++){const row=frame[j];joined+=(joined?' ':'')+row.t;group.push(row);if(joined===phrase){matches.push(group);break}if(!phrase.startsWith(joined+' '))break}}
    return matches[0]||null;
   })
  },phrases);
  await expect.poll(async()=>{const result=await statements();return result.every(Boolean)}).toBe(true);
  const results=await statements(),frame=await page.evaluate(()=>window.worldLabelFrame);
  for(const rows of results){for(const row of rows){expect(row.left).toBeGreaterThanOrEqual(8);expect(row.right).toBeLessThanOrEqual(792);expect(row.y).toBeGreaterThan(32);expect(row.y).toBeLessThan(444)}}
  const actors=frame.filter(r=>r.t==='J1'||r.t==='Noki');
  expect(actors.length).toBeGreaterThanOrEqual(2);
  for(const rows of results)for(const row of rows)for(const actor of actors){
   const area=actor.t==='Noki'?{left:actor.x-33,right:actor.x+33,top:actor.y-60,bottom:actor.y+8}:{left:actor.x-29,right:actor.x+29,top:actor.y-9,bottom:actor.y+59};
   expect(row.right<=area.left||row.left>=area.right||row.y<=area.top||row.y-13>=area.bottom).toBe(true);
  }
  await page.locator('#duo11>canvas').screenshot({path:info.outputPath(room+'.png')});
 });
}
