const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');test('scripts compilables',()=>{const html=fs.readFileSync('index.html','utf8');for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);new vm.Script(fs.readFileSync('modules/lumea/school.js','utf8'));});test('contenu scolaire disponible',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/lumea/school.js','utf8'),context);assert.ok(context.window.AcademySchool.cards.length>100);assert.equal(context.window.AcademySchool.calendar.length,14);});
test('module sauvegardes : clés historiques, secours et validation',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/saves/storage.js','utf8'),context);const m=context.window.AcademySaves;assert.equal(m.profileKey('legacy'),'academy-game04');assert.equal(m.profileKey('abc'),'academy-game04-abc');const valid={money:10,level:0,history:{},ore:{},art:{},forged:[],owned:[],credited:[],rewards:[]};const map=new Map([['k',JSON.stringify({...valid,owned:42})],['k-backup',JSON.stringify(valid)]]);assert.equal(m.readSave({getItem:k=>map.get(k)},'k').money,10);assert.throws(()=>m.validateTransfer({}));assert.equal(m.validateTransfer({format:'duo-adventure-academy',version:1,profile:{name:'Test'},save:valid}).save.money,10);});

test('catalogues niveaux, ennemis et progression',()=>{const context={window:{}};for(const p of ['modules/worlds/levels.js','modules/combat/enemies.js','modules/progression/catalog.js'])vm.runInNewContext(fs.readFileSync(p,'utf8'),context);const {AcademyWorlds:w,AcademyEnemies:e,AcademyProgression:p}=context.window;assert.equal(w.levels.length,12);for(const l of w.levels){assert.ok(l.w>0);assert.ok(l.p.every(a=>a.length===4&&a.every(Number.isFinite)));}assert.ok(Object.values(e.pools).flat().every(k=>e.types[k]));assert.equal(p.items.find(x=>x[0]==='jump')[2],20);});

test('remédiation : corpus et échéances',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/lumea/remediation.js','utf8'),context);const m=context.window.AcademyRemediation;assert.equal(m.cards.length,64);assert.equal(new Set(m.cards.map(c=>c.id)).size,64);const h=m.record({},true,true,0);assert.equal(h.due,86400000);assert.equal(m.record(h,true,true,0).due,86400000);assert.equal(m.record(h,true,true,86400000).due,4*86400000);assert.equal(m.record(h,false,false,0).stage,0);});

test('runes : ordre, erreur et remise à zéro',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/puzzles/runes.js','utf8'),context);const p=context.window.AcademyPuzzles;assert.equal(p.step([],'soleil').wrong,true);assert.equal(p.step(['lune','feuille'],'soleil').solved,true);assert.equal(p.step(['lune'],'feuille').solved,false);});

test('21 branches : entrées, connexions et reliques sur plateformes',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/worlds/levels.js','utf8'),context);let count=0;for(const l of context.window.AcademyWorlds.levels){if(!l.branches?.length)continue;assert.equal(l.branches.length,3);for(const b of l.branches){count++;assert.ok(l.branches[b.next]);for(const [x,y] of [b.entry,b.link,b.relic,b.challenge])assert.ok(l.p.some(([px,py,w])=>x>=px&&x<=px+w&&y===py),l.name+' '+b.name+' '+x+','+y);}}assert.equal(count,21);});

test('sauvegarde : secours conservé si version principale corrompue, même en cas de stockage saturé',()=>{
 const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/saves/storage.js','utf8'),context);const m=context.window.AcademySaves;
 const good={money:27,level:0,history:{test:{ok:true,tries:1}},ore:{wood:2},owned:['jump'],forged:[],credited:[],rewards:['visited:0']};
 const bad={...good,history:{test:null}};const map=new Map([['k',JSON.stringify(bad)],['k-backup',JSON.stringify(good)]]);
 const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 assert.equal(m.readSave(storage,'k').money,27);
 const next=JSON.stringify({...good,money:30});
 assert.throws(()=>m.writeSave({...storage,setItem:(k,v)=>{if(k==='k')throw Error('quota');map.set(k,v)}},'k',next));
 assert.equal(map.get('k-backup'),JSON.stringify(good));assert.equal(m.readSave(storage,'k').money,27);
 m.writeSave(storage,'k',next);assert.equal(m.readSave(storage,'k').money,30);assert.equal(map.get('k-backup'),JSON.stringify(good));
 m.writeSave(storage,'k',JSON.stringify({...good,money:33}));assert.equal(JSON.parse(map.get('k-backup')).money,30);
 assert.equal(m.readSave({getItem:()=>JSON.stringify({money:5,level:0})},'legacy').money,5);
});

test('récompenses de boss historiques : conserver les identifiants numériques à l’import et à la sauvegarde',()=>{
 const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/saves/storage.js','utf8'),context);const m=context.window.AcademySaves;
 const save={money:40,level:0,history:{},ore:{},art:{ice:2},owned:[],forged:[],credited:[],rewards:[3,'visited:0']};
 const transfer={format:'duo-adventure-academy',version:1,profile:{name:'Test'},save};
 assert.equal(m.validateTransfer(transfer).save.rewards[0],3);
 assert.equal(m.readSave({getItem:()=>JSON.stringify(save)},'k').rewards[0],3);
 assert.throws(()=>m.validateTransfer({...transfer,save:{...save,rewards:[null]}}));
});

test('snapshot : contrôles imbriqués et conservation de la progression',()=>{
 const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/saves/storage.js','utf8'),context);const m=context.window.AcademySaves;
 const world={level:0,revision:6,hero:{x:25,y:388,vx:0,vy:0,hp:100,dead:0,safe:90,regen:0,face:1,cd:0,dash:0,slash:0,ac:0,jumps:0,shield:0,anim:0,ground:true,checkpoint:[25,388],onIndex:0},platforms:[{x:0,y:420,w:100,h:40,bx:0,by:420,dx:0,dy:0}],enemies:[],gems:[],loot:[],boss:null,shots:[]};
 const progress={level:0,money:41,history:{test:{ok:true,tries:1}},ore:{},art:{},forged:[],owned:['jump'],credited:['0:1'],rewards:[3,'visited:0']};const primary={...progress,world},bad={...primary,money:53,world:{...world,platforms:[null]}};
 const transfer=save=>({format:'duo-adventure-academy',version:1,profile:{name:'Fictif'},save});
 assert.ok(m.validWorld(world,0));assert.equal(m.validateTransfer(transfer(primary)).save.money,41);
 const historical={...world,hero:{...world.hero,col:'#58cfff',left:'a',right:'d',up:'w',down:'s',attack:'f',rush:'g',on:world.platforms[0]}};delete historical.hero.onIndex;
 const migrated=m.validateTransfer(transfer({...primary,schema:2,world:historical}));assert.equal(migrated.legacyPosition,true);assert.equal(migrated.save.world.hero.onIndex,0);assert.equal(migrated.save.money,41);
 const deadLegacy={...historical,hero:{...historical.hero,hp:0,dead:120,on:null}};assert.equal(m.validateTransfer(transfer({...primary,schema:2,world:deadLegacy})).save.world.hero.onIndex,-1);
 assert.equal(m.validWorld({...world,mode:'victory'},0),false);
 for(const damaged of [{...world,hero:{...world.hero,checkpoint:null}},{...world,hero:{...world.hero,onIndex:8}},bad.world,{...world,loot:[{x:1,y:2,j:1,kind:'ore',got:'non'}]},{...world,shots:[null]},{...world,boss:{hp:30}}])assert.throws(()=>m.validateTransfer(transfer({...primary,world:damaged})),/État du monde/);
 const map=new Map([['k',JSON.stringify(bad)],['k-backup',JSON.stringify(primary)]]),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 assert.equal(m.readSave(storage,'k').money,53,'la progression principale plus récente reste récupérable');
 assert.equal(m.writeSave(storage,'k',JSON.stringify(bad)),false);assert.equal(JSON.parse(map.get('k')).world,null);assert.equal(JSON.parse(map.get('k')).money,53);assert.equal(map.get('k-backup'),JSON.stringify(primary),'le secours valide reste intact');
 assert.equal(m.writeSave(storage,'k',JSON.stringify({...bad,money:61})),false);assert.equal(JSON.parse(map.get('k')).money,61);assert.equal(map.get('k-backup'),JSON.stringify(primary),'deux écritures dégradées ne remplacent pas le secours précis');
});

test('gardien forêt : télégraphie, récupération et zone au sol',()=>{
 const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/combat/enemies.js','utf8'),context);const q=context.window.AcademyEnemies.forestGuardian;
 assert.ok(q.warning>=36);assert.ok(q.cycle-q.warning-q.impact>=60);
 assert.equal(q.phase(0),'warning');assert.equal(q.phase(q.warning-1),'warning');assert.equal(q.phase(q.warning),'impact');assert.equal(q.phase(q.warning+q.impact),'recovery');
 assert.equal(q.hitsGround({x:q.x-13,y:388}),true);assert.equal(q.hitsGround({x:q.x-13,y:325}),false);assert.equal(q.hitsGround({x:q.x-200,y:388}),false);assert.equal(q.max(1.35),8);
});

test('gardien forêt : alternance phase 2, ronces hautes et fenêtre sûre',()=>{
 const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/combat/enemies.js','utf8'),context);const q=context.window.AcademyEnemies.forestGuardian;
 assert.equal(q.period(5,8),156);assert.equal(q.period(4,8),312);assert.equal(q.pattern(155,4,8),'ground');assert.equal(q.pattern(156,4,8),'canopy');assert.equal(q.pattern(156,5,8),'ground');
 assert.equal(q.phase(156+53),'warning');assert.equal(q.phase(156+54),'impact');assert.equal(q.phase(156+67),'impact');assert.equal(q.phase(156+68),'recovery');assert.equal(q.phase(311),'recovery');
 assert.equal(q.hitsCanopy({x:q.x-13,y:388}),false);assert.equal(q.hitsCanopy({x:q.x-13,y:320}),true);assert.equal(q.hitsCanopy({x:q.x-200,y:320}),false);assert.equal(q.hitsCanopy({x:q.x-13,y:348}),false);assert.equal(q.hitsCanopy({x:q.x-13,y:208}),false);
});
