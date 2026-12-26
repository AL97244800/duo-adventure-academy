// Smoke test WebKit Linux simulé (pas Safari ni iPhone physique).
// Servir le jeu sur 8091, installer WebKit Playwright si disponible gratuitement.
const {webkit}=require('playwright');const {expect}=require('@playwright/test');
(async()=>{const browser=await webkit.launch();try{
 for(const viewport of [{width:390,height:844},{width:844,height:390}]){
  const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
  try{const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.ACADEMY_URL||'http://127.0.0.1:8091')+'/');await p.locator('#homePlay').tap();
   const items=await p.evaluate(()=>[...document.querySelectorAll('#gameToolbar button,#controls button')].filter(el=>el.getClientRects().length&&!el.hidden).map(el=>{const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {id:el.id||el.dataset.k,width:r.width,height:r.height,within:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:at===el||el.contains(at)}}));
   expect(items).toHaveLength(12);for(const i of items){expect(i.width,i.id).toBeGreaterThanOrEqual(44);expect(i.height,i.id).toBeGreaterThanOrEqual(44);expect(i.within,i.id).toBe(true);expect(i.hit,i.id).toBe(true)}
   await p.locator('#journal').tap();await expect(p.locator('#questText')).toContainText('20 pièces');await p.locator('#journalClose').tap();
   await p.locator('#noki').tap();await p.locator('#schoolPlume').tap();
   const answer=await p.evaluate(()=>{const v=document.querySelector('#schoolQuestion .cueVerb strong')?.textContent,t=document.querySelector('#schoolQuestion .cueTense strong')?.textContent,person=document.querySelector('#schoolQuestion .cuePerson strong')?.textContent;return AcademySchool.cards.find(c=>{const [a,b,d]=c.prompt.split(' · ');return a===v&&b===t&&d?.replace(/\s*\(.*\)$/,'')===person})?.a});
   expect(answer).toBeTruthy();await p.locator('#schoolAnswer').fill(answer);await p.locator('#schoolValidate').tap();await expect(p.locator('#masteryPoints')).toContainText('2/16');await p.locator('#schoolClose').tap();
   await p.reload();await p.locator('#homePlay').tap();await p.locator('#journal').tap();await expect(p.locator('#questText')).toContainText('2/16');await expect(p.locator('#questText')).toContainText('Portefeuille : 13 pièces');await p.locator('#journalClose').tap();
   await p.locator('#worldMap').tap();await expect(p.locator('#collectionTitle')).toBeVisible();await p.locator('#collectionClose').tap();expect(errors).toEqual([]);
   console.log(JSON.stringify({viewport,controls:items.length,minimum:Math.min(...items.flatMap(i=>[i.width,i.height])),journal:true,plumePartial:true,reload:true,errors}));
  }finally{await context.close()}
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
