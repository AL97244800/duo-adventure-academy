'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../modules/lumea/school.js'),'utf8'),ctx);
const {cards,calendar}=ctx.window.AcademySchool;
const forms=Array.from(cards).filter(x=>x.verb);
// S'assurer que le catalogue annoncé correspond au corpus scolaire réel et non à
// un produit cartésien artificiel. Le calendrier demeure le référentiel d'origine.
const dates={
 '2026-09-25':['être','avoir'],'2026-10-09':['placer','envoyer'],'2026-11-06':['jeter','appeler'],
 '2026-11-20':['finir','aller'],'2026-12-04':['sentir','courir'],'2026-12-17':['cueillir','tenir'],
 '2027-01-15':['voir','recevoir'],'2027-01-29':['savoir','devoir'],'2027-02-12':['pouvoir','valoir'],
 '2027-03-12':['vouloir','faire'],'2027-04-01':['croire','dire'],'2027-04-16':['prendre','mettre'],
 '2027-05-14':['craindre','résoudre'],'2027-05-28':['naître','vivre']
};
const counts={'indicatif présent':6,'imparfait':6,'futur simple':6,'conditionnel présent':6,'passé simple':6,'passé composé':6,'plus-que-parfait':6,'infinitif présent':1,'infinitif passé':1,'participe présent':1,'participe passé':1,'impératif présent':3};
const split=(id)=>id.split('|');
const pronoun=['je','tu','il','nous','vous','ils'];
const labels=['1re personne du singulier','2e personne du singulier','3e personne du singulier','1re personne du pluriel','2e personne du pluriel','3e personne du pluriel'];
test('Catalogue D33 : 28 verbes, 1297 IDs de conjugaison et aucun doublon',()=>{
 assert.equal(cards.length,1453); assert.equal(forms.length,1297);
 assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
 assert.deepEqual([...new Set(forms.map(c=>c.verb))],Object.values(dates).flat());
 assert.deepEqual(JSON.parse(JSON.stringify(calendar)),Object.entries(dates).map(([d,v])=>[d,...v]));
});
test('Les familles absentes sont explicites, aucun trou ni forme inventée',()=>{
 for(const [date,verbs] of Object.entries(dates))for(const verb of verbs){
  const actual=forms.filter(c=>c.verb===verb);const expected=[];
  for(const [tense,count] of Object.entries(counts)){
   if(date<'2026-11-20'&&['passé simple','plus-que-parfait'].includes(tense))continue;
   if(verb==='pouvoir'&&tense==='impératif présent')continue;
   for(let i=0;i<count;i++)expected.push(verb+'|'+tense+'|'+i);
  }
  assert.deepEqual(actual.map(c=>c.id).sort(),expected.sort(),verb);
  for(const c of actual)assert.equal(c.date,date,c.id);
 }
});
test('Consignes et réponses : pronom, personne et genre cohérents par ID',()=>{
 for(const c of forms){
  const [v,t,n]=split(c.id),i=Number(n);assert.equal(c.verb,v);assert.ok(Object.hasOwn(counts,t));assert.match(c.a,/^[\p{L}’]+(?: [\p{L}’]+)*$/u,c.id);
  assert.equal(c.a,c.a.normalize('NFC'));
  if(t==='impératif présent'){
   assert.equal(c.prompt,`${v} · ${t} · ${labels[[1,3,4][i]]} (sans pronom)`,c.id);
   assert.ok(!/^(?:je |tu |il |nous |vous |ils |j’)/.test(c.a),c.id);
  }else if(!/^(infinitif|participe)/.test(t)){
   assert.equal(c.prompt,`${v} · ${t} · ${labels[i]} (avec le pronom${[2,5].includes(i)?', masculin':''})`,c.id);
   assert.ok(c.a.startsWith(pronoun[i]+' ')||i===0&&c.a.startsWith('j’'),c.id);
  }else if(t==='participe passé')assert.match(c.prompt,/masculin singulier$/,c.id);
 }
});
test('Cas orthographiques sensibles, auxiliaires et accents canoniques',()=>{
 const byId=new Map(forms.map(c=>[c.id,c.a]));
 const examples={
  'être|indicatif présent|4':'vous êtes','avoir|indicatif présent|0':'j’ai','placer|imparfait|0':'je plaçais','placer|imparfait|3':'nous placions',
  'envoyer|imparfait|3':'nous envoyions','envoyer|futur simple|0':'j’enverrai','jeter|indicatif présent|0':'je jette','appeler|indicatif présent|0':'j’appelle','appeler|futur simple|0':'j’appellerai',
  'finir|passé simple|4':'vous finîtes','aller|infinitif passé|0':'être allé','aller|passé composé|0':'je suis allé','aller|plus-que-parfait|5':'ils étaient allés',
  'savoir|impératif présent|0':'sache','devoir|participe passé|0':'dû','pouvoir|indicatif présent|0':'je peux','valoir|futur simple|0':'je vaudrai','vouloir|impératif présent|0':'veuille','faire|indicatif présent|4':'vous faites','faire|passé simple|4':'vous fîtes',
  'croire|imparfait|3':'nous croyions','dire|impératif présent|2':'dites','dire|passé simple|4':'vous dîtes','prendre|participe passé|0':'pris','mettre|indicatif présent|5':'ils mettent','craindre|imparfait|0':'je craignais','résoudre|participe passé|0':'résolu',
  'naître|indicatif présent|2':'il naît','naître|passé composé|0':'je suis né','naître|plus-que-parfait|4':'vous étiez nés','vivre|passé simple|3':'nous vécûmes'
 };
 for(const [id,a] of Object.entries(examples))assert.equal(byId.get(id),a,id);
});
