const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window={};
require('../modules/lumea/school.js');
require('../modules/lumea/remediation.js');
const {build}=require('../modules/lumea/adaptive/assessment.js');
const school=window.AcademySchool, rem=window.AcademyRemediation, assessment=build(school,rem);
const check=(id,response,status,rule)=>{const x=assessment.assess(id,response);assert.equal(x.status,status,id);assert.equal(x.rule,rule,id);assert.ok(Object.isFrozen(x));};
test('tous les corrigés exacts du corpus sont reconnus sans score',()=>{
 const cards=[...school.cards,...rem.cards];assert.equal(cards.length,1517);
 for(const c of cards)check(c.id,c.a,'match',null);
});
test('les choix explicitement proposés classent tous les homophones et terminaisons',()=>{
 for(const c of rem.cards.filter(c=>['homophones','ending'].includes(c.topic))){
  const choices=c.prompt.match(/\(([^()]+)\)/)[1].split(/\s*\/\s*/u);
  const wrong=choices.find(v=>v.toLowerCase()!==c.a.toLowerCase());
  check(c.id,wrong,'observed',c.topic==='homophones'?'homophones':'infinitif-participe');
 }
 check('rem|homophones|0','rien','review','a-revoir');
 check('rem|ending|0','explorés','review','a-revoir');
});
test('variantes réelles d’accord et aucun classement arbitraire',()=>{
 for(const [id,wrong] of [['rem|nominal|0','petit'],['rem|nominal|1','étroite'],['rem|nominal|2','vert'],['rem|nominal|3','ancienne'],['rem|nominal|4','grands'],['rem|nominal|5','lumineux'],['rem|nominal|extra0','beau'],['rem|nominal|extra1','épaisse'],['rem|nominal|extra2','blancs']])check(id,wrong,'observed','accord-nominal');
 for(const [id,wrong] of [['rem|subject|0','surveille'],['rem|subject|1','choisit'],['rem|subject|2','résonnent'],['rem|subject|3','avance'],['rem|subject|4','prennent'],['rem|subject|5','brille'],['rem|subject|extra0','arrivent'],['rem|subject|extra1','fait'],['rem|subject|extra2','part']])check(id,wrong,'observed','accord-sujet-verbe');
 check('rem|nominal|0','gigantesque','review','a-revoir');check('rem|subject|1','choisir','review','a-revoir');
});
test('conjugaison : preuves de forme complète, ambiguïtés et variantes non reconnues',()=>{
 check('être|indicatif présent|0','tu es','observed','personne');
 check('être|indicatif présent|0','je serai','observed','temps');
 check('être|indicatif présent|0','tu seras','review','a-revoir');
 check('finir|futur simple|0','je finis','observed','temps'); // plusieurs temps mais tous distincts de futur, même personne.
 check('finir|indicatif présent|0','je finis','match',null);
 check('être|indicatif présent|2','elle est','review','a-revoir');
 check('être|indicatif présent|0','suis','review','a-revoir');
});
test('normalisation typographique, accents et prudence sur dictée',()=>{
 check('être|imparfait|0'," J'e\u0301tais ",'match',null);
 check('rem|nominal|extra1','epais','observed','accent');
 check('rem|nominal|extra1','epaisses','review','a-revoir');
 const c=rem.cards.find(x=>x.topic==='dictation'&&x.a[0]!==x.a[0].toLowerCase());
 check(c.id,c.a.toLowerCase(),'review','a-revoir');
});
test('entrée stricte et résultats dépourvus de texte de réponse',()=>{
 for(const value of [null,42,'','   ','x'.repeat(1025),'\u0000','\ud800','\u202e'])check('rem|nominal|0',value,'unassessed','a-revoir');
 check('__proto__','abc','unassessed','a-revoir');
 const secret='texte-fictif-unique';const r=assessment.assess('rem|nominal|0',secret);
 assert.deepEqual(Object.keys(r).sort(),['hint','rule','status']);assert.ok(!JSON.stringify(r).includes(secret));
 assert.throws(()=>build({cards:[school.cards[0],school.cards[0]]},rem),/Carte NAL invalide/);
 assert.throws(()=>build({cards:[{...school.cards[0],a:null}]},rem),/Corrigé NAL invalide/);
});
