// Servir un bundle expérimental local ; profil fictif uniquement.
const {chromium}=require('playwright');const {expect}=require('@playwright/test');
const base=process.env.ACADEMY_URL||'http://127.0.0.1:8133',ns=process.env.ACADEMY_BUNDLE_NAMESPACE||'foret-hud25-proof';
(async()=>{const browser=await chromium.launch();try{const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});try{
 const p=await ctx.newPage(),errors=[],external=[],keys=['academy-game04','academy-preview:foret-adulte-08:play:academy-game04','academy-preview:foret-adulte-09:play:academy-game04','academy-preview:'+ns+':dev:academy-game04','academy-nal-fiction-v1:legacy'];
 p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();external.push(r.request().url());return r.abort()});await p.addInitScript(keys=>{for(const k of keys)if(localStorage.getItem(k)===null)localStorage.setItem(k,'FAUX')},keys);
 await p.goto(base+'/');await p.locator('#homePlay').tap();await expect(p.locator('#duo11')).toHaveAttribute('data-compact-controls','true');
 await p.locator('#inventory').tap();await p.locator('[data-grimoire-tab=settings]').tap();const parent=p.getByRole('button',{name:'Espace Parent · démonstration',exact:true});await parent.tap();await expect(p.locator('#nalDemoPanel')).toBeVisible();await p.locator('#nalDemoClose').tap();await expect(p.locator('#academyHome')).toBeVisible();
 await p.locator('#homeProfiles').tap();await expect(p.locator('#qrSend')).toBeDisabled();await expect(p.locator('#qrReceive')).toBeDisabled();await p.locator('#profileClose').tap();await p.locator('#homePlay').tap();await expect(p.locator('#duo11')).toHaveAttribute('data-compact-controls','true');
 expect(await p.evaluate(keys=>keys.every(k=>localStorage.getItem(k)==='FAUX'),keys)).toBe(true);expect(errors).toEqual([]);expect(external).toEqual([]);
 console.log('PASS aperçu local : Grimoire → Paramètres → Parent démonstration, QR off, retour jeu, 5 sentinelles, 0 JS/réseau.');
}finally{await ctx.close()}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
