/* D35 : grimoire de consultation. Les formes sont exclusivement celles du
 * corpus scolaire vérifié ; aucune conjugaison n'est générée à la volée.
 * Les découpages colorés distinguent le radical de la forme et sa
 * terminaison usuelle pour ce temps (le radical du futur inclut r),
 * sans prétendre être une analyse morphologique exhaustive. Les formes irrégulières
 * non analysées restent entières ; dans les composés, l'auxiliaire et
 * le participe sont distingués. Le module n'attribue ni point ni acquis.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyStudyContent=api})(globalThis,()=>{'use strict';
 const PRIORITY=Object.freeze(['cueillir','tenir','voir','recevoir']);
 const TENSES=Object.freeze(['indicatif présent','imparfait','futur simple','conditionnel présent','passé simple','passé composé','plus-que-parfait','infinitif présent','infinitif passé','participe présent','participe passé','impératif présent']);
 const PERSONS=['1re personne du singulier','2e personne du singulier','3e personne du singulier','1re personne du pluriel','2e personne du pluriel','3e personne du pluriel'];
 const endings={
  'imparfait':['ais','ais','ait','ions','iez','aient'],
  'futur simple':['ai','as','a','ons','ez','ont'],
  'conditionnel présent':['ais','ais','ait','ions','iez','aient'],
  'presentE':['e','es','e','ons','ez','ent'],
  'presentS':['s','s','t','ons','ez','ent'],
  'simpleI':['is','is','it','îmes','îtes','irent'],
  'simpleU':['us','us','ut','ûmes','ûtes','urent'],
  'simpleIN':['ins','ins','int','înmes','întes','inrent']
 };
 const specs={
  cueillir:{present:['cueill','cueill','cueill','cueill','cueill','cueill'],presentType:'presentE',imperfect:'cueill',future:'cueiller',simple:'cueill',simpleType:'simpleI',inf:['cueill','ir'],partPresent:'cueill',family:'Accueillir et recueillir suivent le modèle de cueillir.',note:'Cueillir prend deux l dans ces radicaux ; au futur et au conditionnel, retiens cueiller- (avec e devant r).',objects:['une fleur dorée près du refuge','des baies dans la clairière','une feuille argentée au bord du sentier','des herbes pour Merlin','des pétales pour le remède','des fruits dans le verger des ruines'],lessons:{'indicatif présent':'Bien que son infinitif finisse en -ir, cueillir a au singulier les terminaisons e, es, e, comme chanter.','imparfait':'Observe cueill- et les terminaisons de l’imparfait. Nous cueillions et vous cueilliez conservent les deux l.','futur simple':'Le radical est cueiller-, et non cueillir-.','conditionnel présent':'Le radical cueiller- du futur reçoit les terminaisons de l’imparfait.','passé simple':'Le radical cueill- reçoit les terminaisons en i. Attention à î dans cueillîmes et cueillîtes.','impératif présent':'Cueille, cueillons, cueillez : sans pronom sujet, et sans s à cueille.'}},
  tenir:{present:['tien','tien','tien','ten','ten','tienn'],presentType:'presentS',imperfect:'ten',future:'tiendr',simple:'t',simpleType:'simpleIN',inf:['ten','ir'],partPresent:'ten',family:'Maintenir et retenir se conjuguent sur le modèle de tenir. Venir présente aussi la série du passé simple en -in-.',note:'Tenir change de radical : tien-, ten-, tienn-, tiendr-. Le passé simple commence par tin- ou tîn-.',objects:['la corde au-dessus du ravin','la porte ouverte pour Noki','le cristal sans le lâcher','la carte avec soin','la lanterne très haut','les rênes du cheval'],lessons:{'indicatif présent':'Tiens, tient ; tenons, tenez ; tiennent. Repère les trois radicaux tien-, ten-, tienn-.','imparfait':'Le radical est ten-, comme dans tenant ou tenons.','futur simple':'Retiens le radical tiendr- : je tiendrai.','conditionnel présent':'Le radical tiendr- reçoit les terminaisons de l’imparfait.','passé simple':'Tiens appartient au présent ; au passé simple, on écrit tins. La série est ins, ins, int, înmes, întes, inrent. Observe le circonflexe de tînmes et tîntes.','impératif présent':'Tiens, tenons, tenez : conserve le s de tiens, sans écrire de pronom.'}},
  voir:{present:['voi','voi','voi','voy','voy','voi'],presentType:'presentS',imperfect:'voy',future:'verr',simple:'v',simpleType:'simpleI',inf:['v','oir'],partPresent:'voy',family:'Revoir suit le modèle de voir. Recevoir ressemble à voir, mais suit le modèle d’apercevoir : ne confonds pas verrai et recevrai.',note:'Au présent, voi- alterne avec voy- ; à l’imparfait, voy- reste. Au futur et au conditionnel, retiens verr- avec deux r.',objects:['une lumière entre les arbres','des traces près de la grotte','un passage derrière la cascade','les ruines depuis la falaise','la lueur du sanctuaire','une silhouette au bout du tunnel'],lessons:{'indicatif présent':'Voi- dans vois, voit, voient ; voy- dans voyons, voyez.','imparfait':'Le radical voy- reçoit les terminaisons de l’imparfait : nous voyions, vous voyiez. Le groupe yi s’écrit bien ainsi.','futur simple':'Le radical verr- contient deux r ; ne copie pas l’infinitif voir.','conditionnel présent':'Le radical verr- reçoit les terminaisons de l’imparfait.','passé simple':'Le passé simple est vis, vis, vit, vîmes, vîtes, virent. Le circonflexe de vîmes et vîtes est important.','impératif présent':'Vois, voyons, voyez : conserve le s de vois, sans écrire de pronom.'}},
  recevoir:{present:['reçoi','reçoi','reçoi','recev','recev','reçoiv'],presentType:'presentS',imperfect:'recev',future:'recevr',simple:'reç',simpleType:'simpleU',inf:['recev','oir'],partPresent:'recev',family:'Recevoir et apercevoir se conjuguent sur le même modèle. Les radicaux recevr- et verr- de voir sont différents.',note:'La cédille maintient le son /s/ devant o ou u dans reçois, reçoivent, reçus et reçu ; devant e, recev- ne prend pas de cédille.',objects:['une rune de Merlin','un indice de Noki','une clé du gardien','une carte secrète','un message du village','des cristaux du sanctuaire'],lessons:{'indicatif présent':'Reçoi-, recev-, reçoiv- : la cédille conserve le son /s/ devant o.','imparfait':'Le radical est recev-, sans cédille devant e.','futur simple':'Le radical est recevr-, sans cédille ; je recevrai.','conditionnel présent':'Le radical recevr- reçoit les terminaisons de l’imparfait.','passé simple':'Le radical reç- prend la série en u : reçus, reçut, reçûmes, reçûtes, reçurent. Garde la cédille et les deux circonflexes de la série plurielle.','impératif présent':'Reçois, recevons, recevez : garde le s et la cédille de reçois ; sans pronom sujet.'}}
 };
 const general={
  'indicatif présent':'Le présent peut décrire une action actuelle ou habituelle. Repère la personne et la terminaison.',
  'imparfait':'L’imparfait sert notamment à décrire ou à évoquer des habitudes passées ; ses terminaisons sont ais, ais, ait, ions, iez, aient.',
  'futur simple':'Le futur place un événement dans l’avenir. Repère le radical du futur et ses terminaisons.',
  'conditionnel présent':'Le conditionnel sert notamment à exprimer une possibilité sous condition. Il associe le radical du futur et les terminaisons de l’imparfait.',
  'passé simple':'Le passé simple raconte souvent une action achevée dans un récit écrit. Apprends sa série de formes.',
  'passé composé':'Le passé composé associe un auxiliaire au présent et le participe passé du verbe.',
  'plus-que-parfait':'Le plus-que-parfait associe un auxiliaire à l’imparfait et le participe passé. Il peut situer une action avant une autre action passée.',
  'infinitif présent':'L’infinitif présent est une forme non conjuguée en personne. C’est la forme d’entrée du dictionnaire.',
  'infinitif passé':'L’infinitif passé associe l’auxiliaire à l’infinitif et le participe passé. Il peut marquer une action antérieure à une autre.',
  'participe présent':'Le participe présent est une forme en -ant ; il reste invariable lorsqu’il est employé comme verbe.',
  'participe passé':'Le participe passé sert notamment à former les temps composés. Le tableau montre ici sa forme demandée au masculin singulier.',
  'impératif présent':'L’impératif permet d’exprimer une consigne, un conseil ou un ordre. Il ne prend pas de pronom sujet.'
 };
 const segment=(text,kind)=>Object.freeze({text,kind});
 const upper=s=>s[0].toLocaleUpperCase('fr-FR')+s.slice(1);
 const splitPrefix=answer=>{const m=answer.match(/^(?:je |tu |il |nous |vous |ils |j[’'])/u);return m?[m[0],answer.slice(m[0].length)]:['',answer];};
 function split(verb,tense,i,answer){
  const [prefix,form]=splitPrefix(answer),head=prefix?[segment(prefix,'prefix')]:[],s=specs[verb];
  if(['passé composé','plus-que-parfait','infinitif passé'].includes(tense)){
   const n=form.indexOf(' ');if(n<1||form.slice(n+1).includes(' '))return [segment(answer,'whole')];
   return [...head,segment(form.slice(0,n),'auxiliary'),segment(' ','whole'),segment(form.slice(n+1),'participle')];
  }
  if(tense==='participe passé')return [...head,segment(form,'participle')];
  if(!s)return [...head,segment(form,'whole')];
  let stem,end;
  switch(tense){
   case 'indicatif présent':stem=s.present[i];end=endings[s.presentType][i];break;
   case 'impératif présent':{const j=[1,3,4][i];stem=s.present[j];end=endings[s.presentType][j];if(verb==='cueillir'&&i===0)end='e';break;}
   case 'imparfait':stem=s.imperfect;end=endings.imparfait[i];break;
   case 'futur simple':case 'conditionnel présent':stem=s.future;end=endings[tense][i];break;
   case 'passé simple':stem=s.simple;end=endings[s.simpleType][i];break;
   case 'infinitif présent':[stem,end]=s.inf;break;
   case 'participe présent':stem=s.partPresent;end='ant';break;
   default:return [...head,segment(form,'whole')];
  }
  // Une modification du corpus ne doit jamais être colorée avec une
  // analyse devenue fausse : montrer intégralement la forme à la place.
  if(stem+end!==form)return [...head,segment(form,'whole')];
  return [...head,segment(stem,'radical'),segment(end,'termination')];
 }
 function example(verb,tense,i,answer){
  const s=specs[verb];if(!s)return null;
  const obj=s.objects[i]||s.objects[0];
  switch(tense){
   case 'indicatif présent':return 'En ce moment, '+answer+' '+obj+'.';
   case 'imparfait':return 'Chaque matin, '+answer+' '+obj+'.';
   case 'futur simple':return 'Demain, '+answer+' '+obj+'.';
   case 'conditionnel présent':return 'Si le chemin était libre, '+answer+' '+obj+'.';
   case 'passé simple':return 'À cet instant, '+answer+' '+obj+'.';
   case 'passé composé':return 'Ce matin, '+answer+' '+obj+'.';
   case 'plus-que-parfait':return 'Quand la nuit tomba, '+answer+' '+obj+'.';
   case 'infinitif présent':return 'Merlin me demande de '+answer+' '+obj+'.';
   case 'infinitif passé':return 'Après '+answer+' '+obj+', le héros repart vers le refuge.';
   case 'participe présent':return 'Le héros, '+answer+' '+obj+', poursuit sa quête.';
   case 'participe passé':return 'Le héros a '+answer+' '+obj+'.';
   case 'impératif présent':{
    const imperativeObjects={cueillir:['ces baies mûres','des herbes pour Merlin','ces pétales dorés'],tenir:['la corde bien tendue','la carte à l’abri de la pluie','les lanternes très haut'],voir:['comme le cristal brille','ce que cache la cascade','les runes du sanctuaire'],recevoir:['cette rune en récompense','les voyageurs avec joie','ces provisions avant de partir']};
    return 'Merlin propose : « '+upper(answer)+' '+imperativeObjects[verb][i]+' ! »';
   }
   default:return null;
  }
 }
 function rowExplanation(verb,tense,segments){
  const s=specs[verb],stem=segments.find(x=>x.kind==='radical'),end=segments.find(x=>x.kind==='termination'),aux=segments.find(x=>x.kind==='auxiliary'),pp=segments.find(x=>x.kind==='participle');
  if(stem&&end)return 'Observe le radical '+stem.text+'- et la terminaison -'+end.text+'.';
  if(aux&&pp)return 'Sépare l’auxiliaire '+aux.text+' du participe passé '+pp.text+'.';
  if(pp)return 'Mémorise le participe passé '+pp.text+' au masculin singulier.';
  if(s)return 'Mémorise cette forme exacte, sans chercher à deviner sa découpe.';
  return general[tense];
 }
 function build(school){
  if(!school||!Array.isArray(school.cards))throw Error('Catalogue du grimoire invalide');
  const groups=new Map(),rowsById=new Map(),verbs=[];
  for(const raw of school.cards){if(!raw?.verb)continue;
   const parts=typeof raw.id==='string'?raw.id.split('|'):[],[verb,tense,n]=parts,i=Number(n),finite=!/^(infinitif|participe)/u.test(tense||''),limit=finite?(tense==='impératif présent'?3:6):1;
   if(parts.length!==3||raw.verb!==verb||typeof verb!=='string'||!TENSES.includes(tense)||!Number.isInteger(i)||i<0||i>=limit||String(i)!==n||rowsById.has(raw.id)||typeof raw.a!=='string'||!raw.a.trim()||typeof raw.prompt!=='string')throw Error('Forme invalide dans le grimoire');
   if(!verbs.includes(verb))verbs.push(verb);
   const person=finite?PERSONS[tense==='impératif présent'?[1,3,4][i]:i]:tense==='participe passé'?'masculin singulier':'forme impersonnelle';
   const segments=Object.freeze(split(verb,tense,i,raw.a));
   if(segments.map(x=>x.text).join('')!==raw.a)throw Error('Découpage incohérent');
   const row=Object.freeze({cardId:raw.id,verb,tense,person,answer:raw.a,prompt:raw.prompt,segments,example:example(verb,tense,i,raw.a),explanation:rowExplanation(verb,tense,segments)});
   rowsById.set(raw.id,row);const key=verb+'|'+tense;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);
  }
  for(const [key,rows] of groups){const tense=rows[0].tense,limit=/^(infinitif|participe)/u.test(tense)?1:tense==='impératif présent'?3:6;if(rows.length!==limit)throw Error('Tableau incomplet : '+key);
   rows.sort((a,b)=>Number(a.cardId.split('|')[2])-Number(b.cardId.split('|')[2]));Object.freeze(rows);}
  if(PRIORITY.some(v=>TENSES.some(t=>!groups.has(v+'|'+t))))throw Error('Tableaux prioritaires incomplets');
  const catalog=Object.freeze(verbs.slice());
  function table(verb,tense){
   if(!catalog.includes(verb)||!TENSES.includes(tense))return null;
   const rows=groups.get(verb+'|'+tense)||Object.freeze([]),s=specs[verb];
   const available=rows.length>0;
   let lesson=general[tense]+(s?.lessons[tense]?' '+s.lessons[tense]:'');
   if(s&&['passé composé','plus-que-parfait','infinitif passé'].includes(tense))lesson+=' Pour '+verb+', on emploie avoir dans ces formes.';
   if(!available)lesson='Ce temps ou ce mode n’est pas disponible dans le catalogue scolaire actuel. Aucune forme manquante n’est inventée.';
   return Object.freeze({verb,tense,available,rows,lesson,family:s?.family||null,note:s?.note||'Tableau du corpus vérifié. Les radicaux et exemples spécifiques sont en préparation pour ce verbe.'});
  }
  return Object.freeze({verbs:catalog,tenses:TENSES,table,card:id=>rowsById.get(id)||null});
 }
 return Object.freeze({build,PRIORITY,TENSES});
});
