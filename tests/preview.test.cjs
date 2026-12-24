const {test}=require('node:test');const assert=require('node:assert/strict');
const fs=require('node:fs');const os=require('node:os');const path=require('node:path');const vm=require('node:vm');
const {buildPreview,renderPreview,storageCode}=require('../tools/build-preview.cjs');
const root=path.resolve(__dirname,'..');
const temporary=t=>{const p=fs.mkdtempSync(path.join(os.tmpdir(),'academy-preview-test-'));t.after(()=>fs.rmSync(p,{recursive:true,force:true}));return p};

test('aperçu autonome : toutes les sources locales intégrées, script compilable, original inchangé',t=>{
 const dir=temporary(t),dest=path.join(dir,'preview'),source=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const result=buildPreview({destination:dest,namespace:'p0-fictif'}),html=fs.readFileSync(path.join(dest,'index.html'),'utf8');
 const expected=[...source.matchAll(/<script src="(modules\/[^"\n]+)"><\/script>/g)].map(m=>m[1]);
 assert.deepEqual(result.modules,expected);assert.ok(expected.length>0);
 assert.doesNotMatch(html,/<script\b[^>]*\bsrc\s*=/i);assert.match(html,/academy-preview:p0-fictif:/);
 for(const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi))new vm.Script(match[1]);
 assert.equal(fs.readFileSync(path.join(root,'index.html'),'utf8'),source);
 assert.match(fs.readFileSync(path.join(dest,'LIRE-MOI.txt'),'utf8'),/profils fictifs/);
});

test('stockage : préfixes jeu/dev/namespaces distincts, clés stables intactes',()=>{
 const map=new Map([['academy-game04','stable'],['academy-dev:academy-game04','ancien dev'],['academy-profiles-v1','index stable'],['pad-rumble','off']]);
 const window={localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}};
 const adapter=(namespace,devMode)=>vm.runInNewContext(storageCode(namespace)+'\nlocalStorage',{window,devMode});
 const a=adapter('alpha',false),dev=adapter('alpha',true),b=adapter('beta',false);
 assert.equal(a.getItem('academy-game04'),null);a.setItem('academy-game04','aperçu alpha');dev.setItem('academy-game04','aperçu dev');b.setItem('academy-game04','aperçu beta');
 for(const key of ['academy-game04-backup','academy-game04-fictif','academy-profiles-v1','academy-active-v1','academy-school02','pad-rumble'])a.setItem(key,'isolé');
 assert.equal(a.getItem('academy-game04'),'aperçu alpha');assert.equal(dev.getItem('academy-game04'),'aperçu dev');assert.equal(b.getItem('academy-game04'),'aperçu beta');
 assert.equal(map.get('academy-game04'),'stable');assert.equal(map.get('academy-dev:academy-game04'),'ancien dev');assert.equal(map.get('academy-profiles-v1'),'index stable');assert.equal(map.get('pad-rumble'),'off');
 assert.equal(map.get('academy-preview:alpha:play:academy-school02'),'isolé');a.removeItem('academy-game04');assert.equal(a.getItem('academy-game04'),null);assert.equal(dev.getItem('academy-game04'),'aperçu dev');assert.equal(map.get('academy-game04'),'stable');
 // The mode segment is explicit, so even a future key beginning with dev: does not collide.
 a.setItem('dev:foo','play');dev.setItem('foo','dev');assert.equal(a.getItem('dev:foo'),'play');assert.equal(dev.getItem('foo'),'dev');
});

test('destinations dangereuses interdites, aucune réécriture ni suivi de lien symbolique',t=>{
 const dir=temporary(t),existing=path.join(dir,'existing');fs.mkdirSync(existing);fs.writeFileSync(path.join(existing,'index.html'),'intact');
 for(const destination of [root,path.join(root,'index.html'),path.join(dir,'main'),path.join(dir,'.git'),existing,path.join(dir,'fictif.html')])assert.throws(()=>buildPreview({destination,namespace:'fictif'}),/interdite|existante/);
 const link=path.join(dir,'link');fs.symlinkSync(existing,link);assert.throws(()=>buildPreview({destination:link,namespace:'fictif'}),/existante/);
 const denied=path.join(dir,'main');fs.mkdirSync(denied);const alias=path.join(dir,'alias');fs.symlinkSync(denied,alias);assert.throws(()=>buildPreview({destination:path.join(alias,'preview'),namespace:'fictif'}),/interdite/);
 for(const namespace of ['','main:evil','A','../bad','x'.repeat(42)])assert.throws(()=>buildPreview({destination:path.join(dir,'fresh'),namespace}),/Namespace/);
 assert.equal(fs.readFileSync(path.join(existing,'index.html'),'utf8'),'intact');
});

test('nouvel accès brut au stockage ou balise non gérée : échec explicite avant génération',t=>{
 const dir=temporary(t),fixture=path.join(dir,'fixture');fs.mkdirSync(fixture);fs.mkdirSync(path.join(fixture,'modules'));fs.writeFileSync(path.join(fixture,'modules','test.js'),'const fictif=1;');
 const storage="const localStorage=devMode?{getItem:k=>window.localStorage.getItem('academy-dev:'+k),setItem:(k,v)=>window.localStorage.setItem('academy-dev:'+k,v),removeItem:k=>window.localStorage.removeItem('academy-dev:'+k)}:window.localStorage;";
 const html=extra=>`<script src="modules/test.js"></script><script>const devMode=false;${storage}${extra}</script>`;
 for(const extra of ['window.localStorage.setItem("x",1);','globalThis["localStorage"].clear();','localStorage.clear();','sessionStorage.setItem("x",1);']){
  fs.writeFileSync(path.join(fixture,'index.html'),html(extra));assert.throws(()=>renderPreview({sourceRoot:fixture,namespace:'fictif'}),/stockage/);
 }
 fs.writeFileSync(path.join(fixture,'index.html'),html(''));fs.writeFileSync(path.join(fixture,'modules','test.js'),'localStorage.setItem("x",1);');
 assert.throws(()=>renderPreview({sourceRoot:fixture,namespace:'fictif'}),/stockage/);
 fs.writeFileSync(path.join(fixture,'modules','test.js'),'const fictif=1;');
 fs.writeFileSync(path.join(fixture,'index.html'),html('')+'<script src="https://example.test/x.js"></script>');
 assert.throws(()=>renderPreview({sourceRoot:fixture,namespace:'fictif'}),/non pris en charge/);
 const outside=path.join(dir,'outside.js');fs.writeFileSync(outside,'const outside=1;');fs.symlinkSync(outside,path.join(fixture,'modules','outside.js'));
 fs.writeFileSync(path.join(fixture,'index.html'),html('').replace('modules/test.js','modules/outside.js'));
 assert.throws(()=>renderPreview({sourceRoot:fixture,namespace:'fictif'}),/hors du projet/);
});
