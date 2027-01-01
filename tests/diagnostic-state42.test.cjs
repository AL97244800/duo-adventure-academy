const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;require('../modules/lumea/school.js');
const Jan=require('../modules/lumea/adaptive/jan15'),State=require('../modules/lumea/adaptive/diagnostic-state42').build(AcademySchool,Jan),Rewards=require('../modules/lumea/adaptive/reward-policy');
const id='tenir|infinitif passé|0',day='2027-01-01',tomorrow='2027-01-02';
test('D42 : agrégat borné par forme/catégorie et jours civils distincts, aucune réponse libre',()=>{
 let s=State.observe(null,id,'auxiliaire',day);
 s=State.observe(s,id,'auxiliaire',day);
 s=State.observe(s,id,'auxiliaire','2026-12-31');
 assert.equal(s.forms[id].auxiliaire.days,1);s=State.observe(s,id,'auxiliaire',tomorrow);
 assert.equal(s.forms[id].auxiliaire.days,2);assert.equal(s.forms[id].auxiliaire.lastDay,tomorrow);
 s=State.observe(s,id,'accent',tomorrow);
 assert.deepEqual(State.summarize(s).map(x=>[x.category,x.days]),[['auxiliaire',2],['accent',1]]);
 assert.deepEqual(State.summarize(s,{verbs:['voir'],tenses:['infinitif passé']}),[]);
 assert.deepEqual(State.clean(JSON.parse(JSON.stringify(s))),s);
 const injected={version:1,forms:{[id]:{auxiliaire:{days:99,lastDay:day},accent:{days:1,lastDay:day,answer:'FICTIF-SENTINEL'},unknown:{days:2,lastDay:day}},unknown:{accent:{days:2,lastDay:day}}}};
 const clean=State.observe(injected,id,'auxiliaire',tomorrow);
 assert.equal(clean.forms[id].auxiliaire.days,99);
 assert.deepEqual(Object.keys(clean.forms[id]),['auxiliaire']);assert.deepEqual(Object.keys(clean.forms),[id]);
 assert.equal(JSON.stringify(clean).includes('FICTIF-SENTINEL'),false);
 assert.deepEqual(State.clean({version:2,forms:injected.forms}).forms,Object.create(null));
 for(const bad of ['2027-02-31','2027-13-01','2100-01-01',null])assert.deepEqual(State.observe(clean,id,'accent',bad),clean);
});
test('D42 seulement : aucun corrigé forcé après trois erreurs, effort valorisé sans autonomie',()=>{
 let h={};
 for(let i=0;i<3;i++){const r=Rewards.answer({history:h,day,correct:false,autoExplain:false});assert.equal(r.state.help,'none');h={reward34:r.state};}
 const correct=Rewards.answer({history:h,day,correct:true,assisted:true,autoExplain:false});assert.equal(correct.points,2);assert.equal(correct.coins,1);assert.equal(correct.autonomous,false);assert.equal(correct.state.help,'none');
 const help=Rewards.help(h,day,'explanation');assert.equal(help.help,'explanation');
 assert.equal(Rewards.answer({history:{reward34:help},day,correct:true,autoExplain:false}).tier,'correction');
 let old={};for(let i=0;i<3;i++)old={reward34:Rewards.answer({history:old,day,correct:false}).state};assert.equal(old.reward34.help,'explanation');
});
