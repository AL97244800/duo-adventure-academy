'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../modules/lumea/school.js'),'utf8'),ctx);
const school=ctx.window.AcademySchool,J=require('../modules/lumea/adaptive/jan15.js'),T=require('../modules/lumea/adaptive/study-content.js'),M=require('../modules/lumea/adaptive/micro-content52.js');
const jan=J.buildAcademy(school),study=T.build(school),m=M.build(school,study,jan),cards=school.cards.filter(c=>J.VERBS.includes(c.verb));
const body=s=>s.toLowerCase().replace(/’/g,"'").replace(/^(?:je |tu |il |nous |vous |ils |j')/u,'');
const words=s=>s.toLowerCase().match(/[\p{L}\p{M}]+/gu)||[];
const has=(text,target)=>{const a=words(text),b=words(target);return b.length>0&&a.some((_,i)=>b.every((v,j)=>a[i+j]===v));};
test('D52: 196 verified forms, six methods, no generated correct answers or non-priority forms',()=>{
 assert.equal(cards.length,196);let counts={};
 for(const c of cards){for(const method of m.methods(c.id)){counts[method]=(counts[method]||0)+1;for(let variant=0;variant<6;variant++){
 const a=m.activity(c.id,method,{variant});assert.ok(a,c.id+' '+method);
 assert.equal(a.cardId,c.id);assert.equal(a.expectedFormat,'form');assert.ok(a.prompt&&a.consigne);assert.ok(Object.isFrozen(a));assert.equal(m.evaluate(c.id,c.a).ok,true);
 assert.equal(a.assisted, !['write','context'].includes(method)||c.id.includes('|infinitif présent|'));assert.ok(a.exposedCardIds.every(id=>jan.hasCard(id)));
 if(a.example){assert.ok(a.exposedCardIds.includes(a.example.cardId));assert.notEqual(a.example.cardId,c.id);assert.equal(jan.classify(a.example.cardId,a.example.answer).ok,true);assert.ok(!has(a.example.answer,body(c.a)));assert.ok(!has(a.example.label,body(c.a)));assert.ok(!has(a.example.operation,body(c.a)));}
 if(a.fault){assert.equal(jan.classify(c.id,a.fault).ok,false);assert.ok(!has(a.fault,body(c.a)));}
 if(a.tiles){assert.ok(a.exposedCardIds.includes(c.id));assert.notEqual(a.tiles.join(''),c.a);let remaining=a.tiles.slice();for(const t of a.tiles){const n=remaining.indexOf(t);assert.ok(n>=0);remaining.splice(n,1)}assert.deepEqual([...a.tiles.join('')].sort(),[...c.a].sort());}
 if(method==='context'){assert.equal(a.prompt.match(/…/gu).length,1);assert.ok(!has(a.prompt,body(c.a)));assert.notEqual(m.activity(c.id,method,{variant:0}).prompt,m.activity(c.id,method,{variant:1}).prompt);}
 if(!a.assisted)assert.equal(a.exposedCardIds.length,0);
 }}}
 assert.deepEqual(counts,{worked:196,assembly:196,transform:192,correction:196,context:196,write:196});
});
test('D52: same evaluator retains accents, subject, and imperative format, no proof created',()=>{
 assert.equal(m.evaluate('recevoir|indicatif présent|0','je recois').ok,false);
 assert.equal(m.evaluate('recevoir|passé composé|0',"j'ai reçu").ok,true);
 assert.equal(m.evaluate('tenir|passé simple|3','nous tinmes').ok,false);
 assert.equal(m.evaluate('voir|impératif présent|0','tu vois').ok,false);
 assert.equal(m.activity('aller|indicatif présent|0','worked'),null);
 assert.equal(m.activity(cards[0].id,'missing'),null);
 assert.equal(m.activity(cards[0].id,'write',null),null);
 assert.equal(m.activity(cards[0].id,'write',{variant:-1}),null);
 assert.equal(m.evaluate('unknown','test'),null);
 assert.ok(!('record' in m)&&!('reward' in m));
});
