const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');test('scripts compilables',()=>{const html=fs.readFileSync('index.html','utf8');for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);new vm.Script(fs.readFileSync('modules/lumea/school.js','utf8'));});test('contenu scolaire disponible',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/lumea/school.js','utf8'),context);assert.ok(context.window.AcademySchool.cards.length>100);assert.equal(context.window.AcademySchool.calendar.length,14);});
test('module sauvegardes : clés historiques, secours et validation',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/saves/storage.js','utf8'),context);const m=context.window.AcademySaves;assert.equal(m.profileKey('legacy'),'academy-game04');assert.equal(m.profileKey('abc'),'academy-game04-abc');const valid={money:10,level:0,history:{},ore:{},art:{},forged:[],owned:[],credited:[],rewards:[]};const map=new Map([['k',JSON.stringify({...valid,owned:42})],['k-backup',JSON.stringify(valid)]]);assert.equal(m.readSave({getItem:k=>map.get(k)},'k').money,10);assert.throws(()=>m.validateTransfer({}));assert.equal(m.validateTransfer({format:'duo-adventure-academy',version:1,profile:{name:'Test'},save:valid}).save.money,10);});

test('catalogues niveaux, ennemis et progression',()=>{const context={window:{}};for(const p of ['modules/worlds/levels.js','modules/combat/enemies.js','modules/progression/catalog.js'])vm.runInNewContext(fs.readFileSync(p,'utf8'),context);const {AcademyWorlds:w,AcademyEnemies:e,AcademyProgression:p}=context.window;assert.equal(w.levels.length,12);for(const l of w.levels){assert.ok(l.w>0);assert.ok(l.p.every(a=>a.length===4&&a.every(Number.isFinite)));}assert.ok(Object.values(e.pools).flat().every(k=>e.types[k]));assert.equal(p.items.find(x=>x[0]==='jump')[2],20);});

test('remédiation : corpus et échéances',()=>{const context={window:{}};vm.runInNewContext(fs.readFileSync('modules/lumea/remediation.js','utf8'),context);const m=context.window.AcademyRemediation;assert.equal(m.cards.length,64);assert.equal(new Set(m.cards.map(c=>c.id)).size,64);const h=m.record({},true,true,0);assert.equal(h.due,86400000);assert.equal(m.record(h,true,true,0).due,3*86400000);assert.equal(m.record(h,false,false,0).stage,0);});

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
