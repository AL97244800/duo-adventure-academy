'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;require('../modules/lumea/school.js');
const Jan=require('../modules/lumea/adaptive/jan15'),Study=require('../modules/lumea/adaptive/study-content'),Diagnostic=require('../modules/lumea/adaptive/diagnostic37'),Remediation=require('../modules/lumea/adaptive/remediation47'),Comparison=require('../modules/ui/comparison47');
const oracle=require('./fixtures/conjugaison-reference-38.json'),forms=Object.entries(oracle.forms).filter(([id])=>Jan.VERBS.includes(id.split('|')[0]));
const m=Remediation.build(AcademySchool,Jan,Study,Diagnostic),examples=new Set(Object.values(oracle.forms));
const tokens=t=>t.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").match(/[\p{L}\p{M}]+/gu)||[];
const contains=(t,v)=>{const a=tokens(t),b=tokens(v);return b.length>0&&a.some((_,i)=>b.every((v,j)=>a[i+j]===v))};
const body=v=>v.replace(/^(?:je |tu |il |nous |vous |ils |j[’'])/iu,'');
test('D47 independent: 619 controlled oracle edits preserve exact strings and mark only the edited grapheme',()=>{
 let count=0;
 for(const [id,t] of forms){const ix=[...t].findIndex(x=>/^\p{L}$/u.test(x)),a=[...t];for(const k of ['insert','remove','accent','nfd']){let x=a.slice(),kind;
 if(k==='insert'){x.splice(ix+1,0,'x');kind='extra'}else if(k==='remove'){x.splice(ix,1);kind='missing'}else if(k==='accent'){let j=a.findIndex(v=>v.normalize('NFD').replace(/\p{M}/gu,'')!==v);if(j<0)continue;x[j]=a[j].normalize('NFD').replace(/\p{M}/gu,'');kind='accent'}else{x=t.toUpperCase().replace(/’/g,"'").normalize('NFD').split('');x.push('x');kind='extra'}
 const s=x.join(''),r=Comparison.compare({response:s,expected:t,accepted:false});count++;
 assert.equal(r.status,'different',id+' '+k);assert.equal(r.counts[kind],1);assert.equal(Object.values(r.counts).reduce((a,b)=>a+b,0),1);assert.equal(r.columns.map(c=>c.response??'').join(''),s);assert.equal(r.columns.map(c=>c.expected??'').join(''),t)
 }}
 assert.equal(count,619)
});
test('D48 independent: all 196 forms × 2 methods, no target leakage or raw data, examples anchored in D38',()=>{
 const raw='ZZFAUXD47AUDIT';let count=0;
 for(const [id,target] of forms){let first;for(const strategy of [1,2]){const d=m.hint(id,raw,strategy);assert.ok(d,id);const pub=[d.where,d.why,d.rule,d.how,d.example?.label,d.example?.answer,d.example?.operation,...d.miniTable.flatMap(x=>[x.label,x.answer,x.operation])];assert.ok(pub.every(x=>typeof x==='string'&&x.trim()),id);assert.ok(pub.every(t=>!contains(t,target)&&!contains(t,body(target))),id);assert.equal(JSON.stringify(d).includes(raw),false);assert.equal(d.persistentDifficulty,null);assert.equal(d.assisted,true);assert.ok(examples.has(d.example.answer));assert.ok(d.miniTable.every(x=>examples.has(x.answer)));assert.deepEqual(d.exposedCardIds,[d.example.cardId,...d.miniTable.map(x=>x.cardId)]);for(const ex of [d.example,...d.miniTable])assert.equal(oracle.forms[ex.cardId],ex.answer);if(strategy===1)first=d;else{assert.notEqual(first.how,d.how,id);assert.ok(d.miniTable.length>=2,id)}count++}}
 assert.equal(count,392)
});
