/* D47 — comparaison graphique réutilisable, sans jugement grammatical autonome.
 * Le verdict de l'évaluateur doit être faux, et la correction déjà autorisée.
 * Aucun stockage, réseau, journal ou conservation interne des réponses.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AcademyComparison47=api})(globalThis,()=>{
 'use strict';
 const MAX_ALIGN=512,MAX_CLUSTERS=256,MAX_DISPLAY=4096;
 const INVALID=/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u;
 const SPACE=/^\s+$/u,MARK=/^\p{M}$/u,LETTER=/^\p{L}+$/u;
 const KINDS=Object.freeze({same:'Identique',equivalent:'Présentation équivalente',substitution:'Caractère différent',accent:'Accent ou signe diacritique différent',missing:'Caractère manquant',extra:'Caractère en trop'});
 const DIAGNOSTIC=Object.freeze({radical:'Radical',terminaison:'Terminaison',auxiliaire:'Auxiliaire','participe-passe':'Participe passé',accord:'Accord',accent:'Accents et graphie',personne:'Personne',temps:'Temps ou mode',pronom:'Pronom',presentation:'Présentation','a-revoir':'Écart à examiner'});
 const SEGMENTS=Object.freeze({prefix:'Pronom / élision',radical:'Radical',termination:'Terminaison',auxiliary:'Auxiliaire',participle:'Participe passé',whole:'Forme'});
 const displayable=v=>typeof v==='string'&&v.length<=MAX_DISPLAY&&!INVALID.test(v);
 function graphemes(s){
  if(typeof Intl!=='undefined'&&typeof Intl.Segmenter==='function'){
   try{return Array.from(new Intl.Segmenter('fr',{granularity:'grapheme'}).segment(s),x=>x.segment)}catch(e){return null}
  }
  // Repli prudent pour lettres latines et accents décomposés. Ne pas couper
  // arbitrairement un emoji, un graphème d'une autre écriture ou une ligature complexe.
  const out=[];for(const c of s){
   if(MARK.test(c)){if(!out.length||!/^\p{Script=Latin}/u.test(out.at(-1)))return null;out[out.length-1]+=c}
   else if(/^[\p{Script=Latin}\p{N}\p{P}\p{Zs}]$/u.test(c))out.push(c);
   else return null;
  }return out;
 }
 const canonical=(s,policy)=>{
  const n=s.normalize('NFC');
  return policy==='conjugaison-fr'?n.toLowerCase().replace(/[’‘]/g,"'"):n;
 };
 function tokenize(s,policy){
  const g=graphemes(s);if(!g||g.length>MAX_CLUSTERS||g.some(t=>t.length>32))return null;
  const merged=[];
  for(const raw of g){
   if(policy==='conjugaison-fr'&&SPACE.test(raw)&&merged.length&&SPACE.test(merged.at(-1)))merged[merged.length-1]+=raw;
   else merged.push(raw);
  }
  const core=[],optional=[[]];
  for(let i=0;i<merged.length;i++){
   const raw=merged[i],space=policy==='conjugaison-fr'&&SPACE.test(raw);
   // Même normalisation que Jan15 : espaces de tête/fin, répétitions
   // d'espaces et espaces avant ponctuation ne sont pas des fautes en soi.
   if(space&&(i===0||i===merged.length-1||/^[!?,.;:]$/u.test(merged[i+1]))){optional[core.length].push(raw);continue}
   core.push({raw,key:space?' ':canonical(raw,policy)});optional.push([]);
  }
  return {core,optional};
 }
 function accentOnly(a,b){
  const strip=x=>x.normalize('NFD').replace(/\p{M}/gu,'');
  const ar=strip(a),br=strip(b);
  return a!==b&&ar===br&&LETTER.test(ar)&&(/[^\p{L}]/u.test(a.normalize('NFD'))||/[^\p{L}]/u.test(b.normalize('NFD')));
 }
 function alignment(a,b){
  const n=a.length,m=b.length,width=m+1,dp=new Uint16Array((n+1)*width),at=(i,j)=>dp[i*width+j];
  const cost=(x,y)=>x===y?0:LETTER.test(x)!==LETTER.test(y)||SPACE.test(x)!==SPACE.test(y)?2:1;
  for(let i=n;i>=0;i--)for(let j=m;j>=0;j--){
   if(i===n){dp[i*width+j]=m-j;continue}
   if(j===m){dp[i*width+j]=n-i;continue}
   dp[i*width+j]=Math.min(at(i+1,j+1)+cost(a[i].key,b[j].key),at(i+1,j)+1,at(i,j+1)+1);
  }
  const out=[];let i=0,j=0;
  while(i<n||j<m){
   if(i<n&&j<m&&a[i].key===b[j].key&&at(i,j)===at(i+1,j+1)){out.push({i,j,kind:a[i].raw===b[j].raw?'same':'equivalent'});i++;j++;continue}
   // Préférer une substitution à deux lacunes en cas de coût équivalent.
   if(i<n&&j<m&&cost(a[i].key,b[j].key)===1&&at(i,j)===at(i+1,j+1)+1){out.push({i,j,kind:accentOnly(a[i].key,b[j].key)?'accent':'substitution'});i++;j++;continue}
   if(i<n&&at(i,j)===at(i+1,j)+1){out.push({i,j:null,kind:'extra'});i++;continue}
   if(j<m&&at(i,j)===at(i,j+1)+1){out.push({i:null,j,kind:'missing'});j++;continue}
   return null;
  }
  return out;
 }
 const emptyCounts=()=>({substitution:0,accent:0,missing:0,extra:0});
 function compare(input={}){
  // Sans verdict provenant de l'évaluateur ou si une variante est acceptée :
  // aucune forme ni réponse ne sont exposées par ce composant.
  if(input?.accepted!==false)return {status:input?.accepted===true?'accepted':'unavailable',columns:[],counts:emptyCounts()};
  const response=input.response,expected=input.expected,policy=input.policy==='exact'?'exact':'conjugaison-fr';
  if(!displayable(expected)||!expected.length)return {status:'unavailable',columns:[],counts:emptyCounts()};
  if(!displayable(response))return {status:'plain',response:null,expected,columns:[],counts:emptyCounts(),notice:'La réponse contient des caractères non affichables ou dépasse la limite de sécurité. Retrouve ta saisie dans l’exercice.'};
  const plain=()=>({status:'plain',response,expected,columns:[],counts:emptyCounts(),notice:'La comparaison caractère par caractère n’est pas suffisamment fiable ici. Observe les deux formes sans surlignage.'});
  if(response.length>MAX_ALIGN||expected.length>MAX_ALIGN)return plain();
  const a=tokenize(response,policy),b=tokenize(expected,policy);if(!a||!b)return plain();
  const steps=alignment(a.core,b.core);if(!steps)return plain();
  const columns=[],counts=emptyCounts();let ri=0,ei=0;
  function flush(i,j){
   const aa=i===null?[]:a.optional[i],bb=j===null?[]:b.optional[j];
   if(aa.length||bb.length)columns.push({response:aa.length?aa.join(''):null,expected:bb.length?bb.join(''):null,kind:'equivalent'});
  }
  for(const step of steps){
   flush(step.i,step.j);
   columns.push({response:step.i===null?null:a.core[step.i].raw,expected:step.j===null?null:b.core[step.j].raw,kind:step.kind});
   if(Object.hasOwn(counts,step.kind))counts[step.kind]++;
   if(step.i!==null)ri=step.i+1;
   if(step.j!==null)ei=step.j+1;
  }
  flush(ri,ei);
  // Toute divergence de reconstruction (segmentation, fallback, bug) doit
  // empêcher le surlignage ; les chaînes exactes restent lisibles.
  if(columns.map(x=>x.response??'').join('')!==response||columns.map(x=>x.expected??'').join('')!==expected)return plain();
  const total=Object.values(counts).reduce((x,y)=>x+y,0);
  return {status:total?'different':'identical',response,expected,columns,counts,notice:total?null:'Aucun écart graphique identifiable avec cette forme. Vérifie la consigne.'};
 }
 function validSegments(segments,expected){
  if(!Array.isArray(segments)||segments.length<2||segments.length>24||segments.some(s=>!s||!Object.hasOwn(SEGMENTS,s.kind)||!displayable(s.text)))return [];
  if(segments.map(s=>s.text).join('')!==expected)return [];
  // Ne pas reconstruire le radical d'une forme irrégulière non analysée.
  const provided=segments.filter(s=>s.kind!=='whole'&&s.text.trim());
  return provided.length>=2||provided.some(s=>s.kind==='participle')?provided:[];
 }
 // Une synthèse textuelle localise les écarts même sans couleurs, sans
 // support du pointeur et sans accès à la grille visuelle masquée à la lecture.
 function changeDescriptions(columns,limit=8){
  let rp=1,ep=1,total=0;const out=[];
  const span=s=>s===null?0:SPACE.test(s)?Array.from(s).length:1;
  const name=s=>SPACE.test(s)?(span(s)===1?'un espace':span(s)+' espaces'):'« '+s+' »';
  for(const c of columns){
   if(Object.hasOwn(emptyCounts(),c.kind)){
    total++;
    if(out.length<limit){
     if(c.kind==='missing')out.push('Attendu n°'+ep+' : '+name(c.expected)+' manquant dans ta réponse.');
     else if(c.kind==='extra')out.push('Saisie n°'+rp+' : '+name(c.response)+' en trop.');
     else out.push('Saisie n°'+rp+' : '+name(c.response)+' → attendu n°'+ep+' : '+name(c.expected)+(c.kind==='accent'?' (accent ou signe).':'.'));
    }
   }
   rp+=span(c.response);ep+=span(c.expected);
  }
  if(total>out.length)out.push((total-out.length)+' autre(s) écart(s) dans la grille.');
  return out;
 }
 const STYLE=
 '.d47-comparison{box-sizing:border-box;min-width:0;max-width:100%;margin:10px 0;padding:10px;border:1px solid #6f9e96;border-radius:10px;background:#172e37;color:#f7f5e9;line-height:1.35;overflow-wrap:anywhere;touch-action:pan-y}'+
 '.d47-comparison *{box-sizing:border-box;min-width:0;max-width:100%}.d47-comparison h3,.d47-comparison h4{margin:0 0 6px;color:#ffe8b5}.d47-comparison p{margin:5px 0}'+
 '.d47-caption{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;font-weight:650;color:#dbe9df}.d47-pairs{display:flex;flex-wrap:wrap;align-items:start;gap:6px 0;margin:6px 0;padding:5px;border:1px solid #47666a;border-radius:6px;background:#10252c;max-width:100%}'+
 '.d47-pair{flex:0 0 auto;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(30px,auto) minmax(30px,auto);align-items:stretch;max-width:100%}.d47-cell,.d47-raw{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace!important;font-size:clamp(18px,2.6vw,24px)!important;line-height:1.35;white-space:break-spaces;overflow-wrap:anywhere;unicode-bidi:isolate;color:#f7f5e9;font-weight:400}.d47-cell{display:block;min-width:.9ch;padding:1px 1px 2px;text-align:center;border-bottom:2px solid transparent}'+
 '.d47-expected{background:#10252c;border-top:1px solid #31515a}.d47-pair[data-kind=substitution] .d47-cell{background:#423234;border-bottom:3px solid #ffc1af;color:#fff1e9}.d47-pair[data-kind=accent] .d47-cell{background:#423b19;border-bottom:4px double #ffe29a;color:#fff0c1}.d47-pair[data-kind=missing] .d47-cell{background:#2c4235;border-bottom:3px dotted #b8efbb;color:#f0fff2}.d47-pair[data-kind=extra] .d47-cell{background:#473326;border-bottom:3px dashed #ffd0a6;color:#ffefdd}.d47-gap{color:#d8dacd!important;font-weight:350!important}.d47-quiet-gap{visibility:hidden}'+
 '.d47-changes{font-size:13px;line-height:1.35;color:#e0eae4;padding-left:20px;margin:5px 0;overflow-wrap:anywhere}.d47-changes li{margin:2px 0}.d47-summary,.d47-legend,.d47-note{font-size:13px;color:#dbe9df}.d47-summary{font-weight:650}.d47-lines{display:grid;gap:6px}.d47-raw{display:block;padding:7px;background:#10252c;border:1px solid #47666a;border-radius:6px}.d47-raw-label{display:block;color:#dbe9df;font:650 13px system-ui}.d47-segments{display:flex;flex-wrap:wrap;gap:4px 8px;margin:6px 0}.d47-segment{display:grid;gap:2px;max-width:100%;border:1px solid #6f9e96;border-radius:5px;padding:4px 7px}.d47-segment small{font-size:12px;color:#dbe9df}.d47-segment b{font-size:18px;color:#fff0c1;font-weight:650;overflow-wrap:anywhere;white-space:break-spaces}'+
 '.d47-sr-only{position:absolute!important;width:1px;height:1px;padding:0!important;margin:-1px!important;overflow:hidden!important;clip-path:inset(50%);white-space:nowrap!important;border:0!important}';
 function clear(target){if(target&&typeof target.replaceChildren==='function')target.replaceChildren()}
 function render(target,input={}){
  if(!target||typeof target.replaceChildren!=='function'||!target.ownerDocument)return {status:'unavailable',columns:[],counts:emptyCounts()};
  clear(target);const result=compare(input);if(result.status==='accepted'||result.status==='unavailable')return result;
  const doc=target.ownerDocument,el=(tag,cls,txt)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
  const style=el('style','',STYLE),box=el('div','d47-comparison');box.setAttribute('role','region');box.setAttribute('aria-label','Comparaison de la réponse et de la forme attendue');
  box.append(el('h3','','Compare les deux formes'));
  if(result.status==='plain'){
   const lines=el('div','d47-lines');
   for(const [label,value] of [['Ta réponse exacte',result.response],['Forme attendue',result.expected]]){
    const row=el('div','d47-raw');row.append(el('span','d47-raw-label',label),el('span','',value===null?'Saisie non affichable':value||'(réponse vide)'));lines.append(row)
   }box.append(lines);
  }else{
   const caption=el('div','d47-caption');caption.append(el('span','','En haut : ta réponse'),el('span','','En bas : forme attendue'));box.append(caption);
   const screen=el('div','d47-sr-only');screen.append(el('p','','Ta réponse exacte : '+(result.response||'(réponse vide)')),el('p','','Forme attendue : '+result.expected));box.append(screen);
   const pairs=el('div','d47-pairs');pairs.setAttribute('aria-hidden','true');
   for(const col of result.columns){
    const pair=el('span','d47-pair');pair.dataset.kind=col.kind;pair.title=KINDS[col.kind];
    for(const [row,value] of [['response',col.response],['expected',col.expected]]){
     const gap=value===null,cell=el('span','d47-cell d47-'+row+(gap?(col.kind==='equivalent'?' d47-quiet-gap':' d47-gap'):''),gap?'∅':value);
     cell.title=KINDS[col.kind];pair.append(cell)
    }pairs.append(pair)
   }box.append(pairs);
   const counts=result.counts,items=[];
   if(counts.substitution)items.push(counts.substitution+' caractère(s) différent(s)');
   if(counts.accent)items.push(counts.accent+' accent(s) / signe(s) différent(s)');
   if(counts.missing)items.push(counts.missing+' caractère(s) manquant(s)');
   if(counts.extra)items.push(counts.extra+' caractère(s) en trop');
   if(items.length){box.append(el('p','d47-summary',items.join(' · ')));const changes=el('ul','d47-changes');changes.setAttribute('aria-label','Emplacement des écarts');for(const line of changeDescriptions(result.columns))changes.append(el('li','',line));box.append(changes)}
   if(counts.missing||counts.extra)box.append(el('p','d47-legend','∅ = caractère absent, repère de comparaison (non saisi).'));
   if(items.length)box.append(el('p','d47-note','Les marques indiquent les écarts avec cette forme présentée. Elles ne constituent pas à elles seules un diagnostic.'));
  }
  if(result.notice)box.append(el('p','d47-note',result.notice));
  const diagnostic=input.diagnostic;
  if(diagnostic&&Object.hasOwn(DIAGNOSTIC,diagnostic.category)&&typeof diagnostic.feedback==='string'&&diagnostic.feedback.length<=1000&&displayable(diagnostic.feedback)){
   box.append(el('h4','','Piste d’explication — '+DIAGNOSTIC[diagnostic.category]),el('p','',diagnostic.feedback));
  }
  const segments=validSegments(input.segments,result.expected);
  if(segments.length){
   const seg=el('div','d47-segments');for(const s of segments){const item=el('span','d47-segment');item.append(el('small','',SEGMENTS[s.kind]),el('b','',s.text));seg.append(item)}
   box.append(el('h4','','Décomposition de la forme attendue'),seg);
  }
  target.append(style,box);return result;
 }
 return Object.freeze({compare,render,clear,MAX_ALIGN,MAX_CLUSTERS,MAX_DISPLAY});
});
