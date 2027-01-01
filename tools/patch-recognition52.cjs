'use strict';
function patchIndex(s){
 const a=" if(card){renderSchoolQuestion(card);if(!janSeen.includes(card.id)){janSeen.push(card.id);const saved=saveAcademy();if(exam&&!saved){janExam=null;schoolCard=null;$('#schoolAnswer').disabled=true;$('#schoolValidate').disabled=true;$('#schoolFeedback').textContent='Évaluation interrompue : sauvegarde indisponible.';schoolStats();janExamChrome(false);return}}}";
 const b=` if(card&&micro52&&!exam&&!janExam&&!context42Queue&&study35Mode==='practice'&&card.id?.split('|')[1]==='infinitif présent'){
  // Recognition is not autonomous conjugation. The cue is another genuine
  // form, and both its exposure and the assisted target must be durable
  // BEFORE presentation. The historical records and exams are untouched.
  const cue=AcademySchool.cards.find(x=>x.id===card.verb+'|indicatif présent|2');
  const ids=[...new Set([card.id,...(cue&&study35.hasCard(cue.id)?[cue.id]:[])])];
  if(!correction47PersistExposure(ids,card.id,'hint')){
   schoolCard=null;delete $('#schoolQuestion').dataset.cardId;$('#schoolQuestion').textContent='Défi guidé non affiché : sauvegarde indisponible.';
   $('#schoolAnswer').value='';$('#schoolAnswer').disabled=true;$('#schoolValidate').disabled=true;$('#schoolFeedback').textContent='Aucune réponse attendue. Tu peux reprendre plus tard sans perte d’acquis.';schoolStats();janExamChrome(false);return;
  }
  schoolMistake=true;
 }
 if(card){renderSchoolQuestion(card);if(micro52&&!exam&&!janExam&&study35Mode==='practice'&&card.id?.split('|')[1]==='infinitif présent'){
  const label=document.createElement('p');label.id='micro52Recognition';label.textContent='Reconnaissance guidée : retrouve l’infinitif à partir de la forme donnée. Ce défi ne compte pas comme réussite autonome pour la Plume.';$('#schoolQuestion').append(label);
 }
 if(!janSeen.includes(card.id)){janSeen.push(card.id);const saved=saveAcademy();if(exam&&!saved){janExam=null;schoolCard=null;$('#schoolAnswer').disabled=true;$('#schoolValidate').disabled=true;$('#schoolFeedback').textContent='Évaluation interrompue : sauvegarde indisponible.';schoolStats();janExamChrome(false);return}}}`;
 if(s.split(a).length!==2)throw Error('D52 reconnaissance : ancre inattendue');return s.replace(a,()=>b);
}
module.exports={patchIndex};