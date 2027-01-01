/* D52 - Séquence de référence, un seul verbe et un seul temps.
 * Ce module présente des exercices. Il n'enregistre aucun résultat, n'autorise
 * aucune preuve autonome et ne mesure aucune mémorisation. */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyRecevoirFutur52=api})(globalThis,()=>{
'use strict';
const RADICAL='recevr';
const persons=['1re personne du singulier','2e personne du singulier','3e personne du singulier','1re personne du pluriel','2e personne du pluriel','3e personne du pluriel'];
const pronouns=['je','tu','il','nous','vous','ils'],endings=['ai','as','a','ons','ez','ont'];
const IDS=pronouns.map((_,i)=>'recevoir|futur simple|'+i);
const immediate=['Demain, … une carte du village.','Au prochain refuge, … un message.','À la fin de la quête, … une clé.'];
const later=['La semaine prochaine, … des provisions.','Au prochain marché, … une lettre.','Quand le voyage commencera, … un badge.'];
const label=i=>pronouns[i]+' · '+persons[i];
const answer=i=>pronouns[i]+' '+RADICAL+endings[i];
const contrast=Object.freeze({je:answer(0),nous:answer(3)});
const frozen=x=>Object.freeze(x);
const distinct=ids=>frozen([...new Set(ids)]);
const stageNames=frozen(['recognize','assembly','transform','immediate','nextDay']);
function build(school,jan){
 if(!Array.isArray(school?.cards)||typeof jan?.classify!=='function')throw Error('Catalogue de référence indisponible');
 const available=school.cards.filter(c=>c.verb==='recevoir'&&c.id.startsWith('recevoir|futur simple|'));
 if(available.length!==6||new Set(available.map(c=>c.id)).size!==6)throw Error('Les six formes sont attendues');
 for(let i=0;i<6;i++)if(available.find(c=>c.id===IDS[i])?.a!==answer(i)||!jan.classify(IDS[i],answer(i)).ok)throw Error('Forme de recevoir non vérifiée');
 const cardList=frozen(IDS.map((id,i)=>frozen({id,person:persons[i],pronoun:pronouns[i],ending:endings[i]})));
 const locate=id=>IDS.indexOf(id);
 function lesson(id){
  const i=locate(id);if(i<0)return null;
  let rule='Pour le futur simple de recevoir, garde le radical recevr- sans cédille. Ajoute la terminaison du sujet.';
  return frozen({cardId:id,radical:RADICAL,ending:endings[i],pronoun:pronouns[i],answer:answer(i),example:'Demain, '+answer(i)+' un cristal.',rule,contrast,assisted:true,exposedCardIds:distinct([id,IDS[0],IDS[3]])});
 }
 function alternative(id){
  const i=locate(id);if(i<0)return null;
  return frozen({cardId:id,radical:RADICAL,ending:endings[i],pronoun:pronouns[i],answer:answer(i),example:'Demain, '+answer(i)+' une carte.',rule:'Lis '+pronouns[i]+'. Pose le morceau recevr- puis la terminaison -'+endings[i]+'. Réunis-les sans espace entre le radical et la terminaison.',assisted:true,exposedCardIds:distinct([id])});
 }
 function activity(id,stage,options={}){
  const i=locate(id);if(i<0||!stageNames.includes(stage)||!options||typeof options!=='object'||Array.isArray(options))return null;
  const {variant=0}=options;if(!Number.isInteger(variant)||variant<0||variant>1000)return null;
  const base={cardId:id,stage,person:persons[i],pronoun:pronouns[i],expectedFormat:'form',assisted:stage!=='nextDay',exposedCardIds:distinct(stage==='nextDay'?[]:[id])};
  if(stage==='recognize'){
   // The alternatives are deliberately incorrect for this person; no fake
   // conjugation is taught as a solved example. They are labeled propositions.
   const offset=variant%5+1,idx=[i,(i+offset)%6,(i+offset+1)%6===i?(i+offset+2)%6:(i+offset+1)%6];
   let choices=idx.map(j=>pronouns[i]+' '+RADICAL+endings[j]);const shift=(i+variant)%3;choices=[...choices.slice(shift),...choices.slice(0,shift)];
   if(new Set(choices).size!==3||choices.filter(x=>jan.classify(id,x).ok).length!==1)throw Error('Choix D52 ambigu');
   return frozen({...base,prompt:'Quel futur simple convient à « '+pronouns[i]+' » ?',consigne:'Choisis la bonne proposition. Les deux autres sont des pièges de terminaison.',options:frozen(choices)});
  }
  if(stage==='assembly'){
   const pieces=[pronouns[i]+' ',RADICAL,endings[i]],tiles=variant%2?[pieces[1],pieces[2],pieces[0]]:[pieces[2],pieces[0],pieces[1]];
   return frozen({...base,prompt:'Fabrique la forme avec « '+pronouns[i]+' ».',consigne:'Remets le sujet, le radical et la terminaison dans l’ordre.',tiles:frozen(tiles)});
  }
  if(stage==='transform'){
   const source=(i+1+(variant%5))%6;
   return frozen({...base,prompt:'Change le sujet pour « '+pronouns[i]+' ».',consigne:'Garde recevr- et change la terminaison. Écris le sujet et le verbe.',example:frozen({cardId:IDS[source],label:label(source),answer:answer(source)}),exposedCardIds:distinct([id,IDS[source]])});
  }
  const next=stage==='nextDay', context=(next?later:immediate)[variant%3];
  return frozen({...base,prompt:context,consigne:'Complète au futur simple avec « '+pronouns[i]+' ». Écris le sujet et le verbe.',laterOnly:next,assisted:!next});
 }
 function evaluate(id,response){return locate(id)>=0?jan.classify(id,response):null;}
 return Object.freeze({cards:cardList,lesson,activity,alternative,evaluate,stages:stageNames});
}
return frozen({build});
});
