const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=require('../modules/ui/comparison47.js'),Jan15=require('../modules/lumea/adaptive/jan15.js');
const School={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../modules/lumea/school.js'),'utf8'),School);
const evaluator=Jan15.buildAcademy(School.window.AcademySchool);
const compare=(response,expected,extra={})=>api.compare({response,expected,accepted:false,...extra});
const diff=r=>r.columns.filter(c=>!['same','equivalent'].includes(c.kind));
function rebuilt(r,response,expected){assert.equal(r.columns.map(c=>c.response??'').join(''),response);assert.equal(r.columns.map(c=>c.expected??'').join(''),expected)}
test('D47 : pas de comparaison pour une réponse acceptée ni un verdict absent',()=>{
 for(const [id,response] of [['pouvoir|indicatif présent|0','je puis'],['aller|passé composé|0','je suis allée'],['tenir|indicatif présent|0','  JE TIENS  ']]){
  const verdict=evaluator.classify(id,response);assert.equal(verdict.ok,true);
  const out=api.compare({response,expected:School.window.AcademySchool.cards.find(c=>c.id===id).a,accepted:verdict.ok});assert.equal(out.status,'accepted');assert.equal(Object.hasOwn(out,'expected'),false);assert.equal(Object.hasOwn(out,'response'),false);assert.deepEqual(out.columns,[])
 }
 assert.equal(api.compare({response:'je tins',expected:'je tiens'}).status,'unavailable');
});
test('D47 : écarts simples, radical, terminaison, accent et cédille',()=>{
 for(const [r,e,kind,a,b] of [['je cueillirai','je cueillerai','substitution','i','e'],['je tient','je tiens','substitution','t','s'],['nous tinmes','nous tînmes','accent','i','î'],['recu','reçu','accent','c','ç']]){
  const out=compare(r,e);assert.equal(out.status,'different');rebuilt(out,r,e);assert.deepEqual(diff(out),[{response:a,expected:b,kind}]);assert.equal(out.counts[kind],1)
 }
});
test('D47 : omissions, lettres superflues et plusieurs écarts',()=>{
 let out=compare('tiens','je tiens');rebuilt(out,'tiens','je tiens');assert.equal(out.counts.missing,3);assert.equal(out.counts.extra,0);
 out=compare('je tiiens','je tiens');rebuilt(out,'je tiiens','je tiens');assert.equal(out.counts.extra,1);
 out=compare('je suis reçu','j’ai reçu');rebuilt(out,'je suis reçu','j’ai reçu');assert.ok(diff(out).length>2);assert.ok(diff(out).every(c=>c.kind!=='accent'));
 out=compare('nous voons','nous voyions');rebuilt(out,'nous voons','nous voyions');assert.equal(out.counts.missing,2);
});
test('D47 : exactitude de la saisie et normalisations déjà acceptées par Jan15',()=>{
 const r="  J'AI   recu ",e='j’ai reçu',out=compare(r,e);rebuilt(out,r,e);assert.deepEqual(diff(out),[{response:'c',expected:'ç',kind:'accent'}]);
 const same=compare(" J'AI  reçu ",'j’ai reçu');assert.equal(same.status,'identical');rebuilt(same," J'AI  reçu ",'j’ai reçu');assert.equal(diff(same).length,0);
 const strict=compare("J'AI reçu",'j’ai reçu',{policy:'exact'});rebuilt(strict,"J'AI reçu",'j’ai reçu');assert.ok(diff(strict).length>0);
});
test('D47 : graphèmes NFC/NFD, cédille décomposée, emoji non-BMP/ZWJ',()=>{
 const a='re\u0063\u0327ux',b='reçuy',out=compare(a,b);rebuilt(out,a,b);assert.deepEqual(diff(out),[{response:'x',expected:'y',kind:'substitution'}]);assert.ok(out.columns.some(c=>c.response==='c\u0327'&&c.expected==='ç'&&c.kind==='equivalent'));
 const emoji='👨‍👩‍👧‍👦',r='a'+emoji+'b',e='a'+emoji+'c';const em=compare(r,e);rebuilt(em,r,e);assert.ok(em.columns.some(c=>c.response===emoji&&c.expected===emoji&&c.kind==='same'));assert.deepEqual(diff(em),[{response:'b',expected:'c',kind:'substitution'}]);
});
test('D47 : repli sans Intl.Segmenter, aucun faux marquage complexe',()=>{
 const code=fs.readFileSync(require.resolve('../modules/ui/comparison47.js'),'utf8'),ctx={module:{exports:{}},Intl:{}};vm.runInNewContext(code,ctx);
 const local=ctx.module.exports;const out=local.compare({response:'nous tinmes',expected:'nous tînmes',accepted:false});assert.equal(out.status,'different');assert.equal(out.counts.accent,1);
 const em=local.compare({response:'a👨‍👩‍👧‍👦b',expected:'abc',accepted:false});assert.equal(em.status,'plain');assert.equal(em.response,'a👨‍👩‍👧‍👦b');assert.equal(em.columns.length,0);
});
test('D47 : bornes et caractères non affichables, repli sans faux écarts',()=>{
 let out=compare('x'.repeat(api.MAX_ALIGN+1),'je tiens');assert.equal(out.status,'plain');assert.equal(out.response.length,api.MAX_ALIGN+1);assert.equal(out.columns.length,0);
 out=compare('x'.repeat(api.MAX_DISPLAY+1),'je tiens');assert.equal(out.status,'plain');assert.equal(out.response,null);assert.equal(out.columns.length,0);
 for(const r of ['je\u202etiens','\ud800', 'je\u0000tiens']){out=compare(r,'je tiens');assert.equal(out.status,'plain');assert.equal(out.response,null)}
 out=compare('a','');assert.equal(out.status,'unavailable');assert.equal(Object.hasOwn(out,'response'),false);
});
test('D47 : invariants de reconstruction et décompte sur 140 alignements mixtes',()=>{
 const chars=['a','b','c',' ','  ','é','e\u0301','’',"'",'😀','👨‍👩‍👧‍👦','!',';'];let seed=47;
 const rand=n=>{seed=(seed*1664525+1013904223)>>>0;return seed%n},word=()=>Array.from({length:rand(17)},()=>chars[rand(chars.length)]).join('');
 for(let i=0;i<140;i++){const a=word(),b=word()||'tins',out=compare(a,b);if(out.status==='plain'){assert.equal(out.columns.length,0);continue}rebuilt(out,a,b);for(const k of Object.keys(out.counts))assert.equal(out.counts[k],out.columns.filter(x=>x.kind===k).length)}
});
