// Comparatif technique des silhouettes en situation, profils fictifs et mouvement réduit.
// Servir le répertoire du jeu : python3 -m http.server 8185 --bind 127.0.0.1
// PLAYWRIGHT_BROWSERS_PATH=... node docs/forest-signs.manual.cjs avant|apres
const {chromium}=require('playwright');
const mode=process.argv[2];if(!['avant','apres'].includes(mode))throw Error('Indiquer avant ou apres');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:780},reducedMotion:'reduce'});await p.goto((process.env.ACADEMY_URL||'http://127.0.0.1:8185')+'/?autoplay=1');await p.locator('#saveStatus').waitFor();
await p.waitForTimeout(1000);
const seed=await p.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem('academy-game04'))});
await p.addInitScript(()=>{const raw=sessionStorage.getItem('atlas');if(raw){sessionStorage.removeItem('atlas');localStorage.setItem('academy-game04',raw)}});
for(const [id,x,y,owned,rewards] of [['porte-ouverte',745,330,[],[]],['porte-fermee',2553,100,[],[]],['porte-liberee',2553,100,['jump'],[]],['mecanismes',9415,420,['jump'],[]],['mecanismes-actifs',9415,420,['jump'],['branch:0:2:weight','branch:0:2:plate','forest:gate:opened']],['donjon-ferme',3690,185,['jump'],[]],['donjon-ouvert',3690,185,['jump'],['forest:gate:opened']]]){
const fixture=structuredClone(seed);fixture.owned=owned;fixture.rewards=[...new Set([...seed.rewards,...rewards])];Object.assign(fixture.world.hero,{x:x-13,y:y-32,checkpoint:[x-13,y-32],ground:false,onIndex:-1,vx:0,vy:0,portalCD:0,safe:120,hp:100});await p.evaluate(f=>sessionStorage.setItem('atlas',JSON.stringify(f)),fixture);await p.reload();await p.waitForTimeout(400);await p.locator('canvas').first().screenshot({path:'/tmp/world-'+mode+'-'+id+'.png'});}
await b.close()})().catch(e=>{console.error(e);process.exitCode=1});
