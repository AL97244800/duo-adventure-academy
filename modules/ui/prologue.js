/* Prologue original. Illustrations vectorielles internes, aucun fichier externe,
   ambiance WebAudio originale facultative, aucune donnée personnelle ni écriture de progression. */
(function(global){
 'use strict';
 const scenes=Object.freeze([
  {title:'La Bibliothèque des anciens',text:'Il y a longtemps, les peuples conservaient leurs connaissances dans une grande bibliothèque. Chaque découverte éclairait le monde.'},
  {title:'La nuit de l’encre',text:'Le Gardien de l’encre a fragmenté cette mémoire. Les pages se sont dispersées dans les royaumes et des passages ont perdu leur lumière.'},
  {title:'L’apprenti des anciens',text:'Dans la Forêt des ruines, un jeune aventurier retrouve une trace de ces pages. Il devra observer, comprendre et agir pour les rassembler.'},
  {title:'Une rencontre : Noki',text:'Une petite lueur s’approche. « Je suis Noki, ton compagnon. J’ai connu la bibliothèque. Si tu hésites, demande-moi un indice. Le journal garde nos découvertes. »'},
  {title:'Le pouvoir des connaissances',text:'« Les savoirs réveillent la magie ! Entraîne-toi avec moi sur être et avoir au présent. Merlin pourra ensuite te proposer la Plume magique, pour sauter une seconde fois en l’air. »'},
  {title:'Le premier pas',text:'Explore la forêt, retrouve la mémoire des racines et rassemble les pages perdues. Prends ton temps : les erreurs sont des occasions d’apprendre. L’aventure commence ici.'}
 ]);
 const DURATION=10000,TOTAL=scenes.length*DURATION;
 // Six miniatures originales, composées ici pour les tableaux (MIDI → Hz).
 // La note la plus aiguë et le bourdon restent doux; aucun fichier sonore,
 // aucune imitation de thème existant et aucune connexion réseau.
 const score=[
  {pad:[50,57,64,69],bells:[74,76,81,69]},
  {pad:[46,53,60,63],bells:[65,60,63,58]},
  {pad:[48,55,62,67],bells:[72,67,74,79]},
  {pad:[53,60,67,69],bells:[77,81,79,72]},
  {pad:[55,62,66,71],bells:[78,83,86,81]},
  {pad:[50,57,62,66],bells:[69,74,76,78]}
 ];
 function makeScore(getAudio){
  let bus=null,voices=[],epoch=0;
  function stop(){
   ++epoch;
   // Disconnect first, including notes not yet started; no residual tail.
   if(bus){try{bus.disconnect()}catch(_){}bus=null}
   for(const {osc,gain} of voices){try{osc.stop()}catch(_){}try{osc.disconnect();gain.disconnect()}catch(_){}}
   voices=[];
  }
  function start(index,offset){
   stop();
   const audio=getAudio(),version=epoch;
   if(!audio||audio.state==='closed')return;
   const begin=()=>{
    if(version!==epoch||audio.state!=='running')return;
    try{
     const cursor=Math.min(10,Math.max(0,offset())),origin=audio.currentTime;
     if(cursor>=10)return;
     bus=audio.createGain();bus.gain.value=.5;bus.connect(audio.destination);
     function tone(midi,at,len,amp,type='sine'){
      const end=Math.min(at+len,10);
      if(end<=cursor+.04)return;
      const t=origin+Math.max(0,at-cursor),e=origin+end-cursor;
      const o=audio.createOscillator(),gain=audio.createGain();
      voices.push({osc:o,gain});
      o.type=type;o.frequency.value=440*2**((midi-69)/12);
      const rise=Math.min(.35,(e-t)*.24),fall=Math.min(.8,(e-t)*.36);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(amp,t+rise);
      gain.gain.setValueAtTime(amp,e-fall);
      gain.gain.linearRampToValueAtTime(0,e);
      o.connect(gain);gain.connect(bus);o.start(t);o.stop(e);
     }
     const cue=score[index];
     cue.pad.forEach((m,j)=>tone(m,j*.34,9.6-j*.34,.019));
     cue.bells.forEach((m,j)=>tone(m,.7+j*2.13,1.65,.026,'triangle'));
    }catch(_){stop()} // l'audio ne bloque jamais le prologue
   };
   if(audio.state==='running')begin();
   else try{Promise.resolve(audio.resume()).then(begin,()=>{})}catch(_){}
  }
  return {start,stop};
 }
 const defs=`<defs>
 <linearGradient id="prSky" x2="0" y2="1"><stop stop-color="#142d42"/><stop offset="1" stop-color="#536c57"/></linearGradient>
 <radialGradient id="prLight"><stop stop-color="#fff3ba" stop-opacity=".85"/><stop offset="1" stop-color="#ffe4a0" stop-opacity="0"/></radialGradient>
 <linearGradient id="prEarth" x2="0" y2="1"><stop stop-color="#3e675b"/><stop offset="1" stop-color="#172d36"/></linearGradient>
 <linearGradient id="prInk" x2=".8" y2="1"><stop stop-color="#4f496a"/><stop offset="1" stop-color="#111b31"/></linearGradient>
 <linearGradient id="prGold" x2="1" y2="1"><stop stop-color="#fff4b6"/><stop offset=".5" stop-color="#d0a259"/><stop offset="1" stop-color="#f8dfa2"/></linearGradient>
 <linearGradient id="prRobe" x2="0" y2="1"><stop stop-color="#36657b"/><stop offset="1" stop-color="#17394c"/></linearGradient>
 </defs>`;
 const star=(x,y,r=5,color='#ffe3a2')=>`<path d="M${x} ${y-r} Q${x+2} ${y-2} ${x+r} ${y} Q${x+2} ${y+2} ${x} ${y+r} Q${x-2} ${y+2} ${x-r} ${y} Q${x-2} ${y-2} ${x} ${y-r}" fill="${color}"/>`;
 const stars=(count=24)=>Array.from({length:count},(_,i)=>star(34+(i*137)%725,25+(i*79)%290,1+i%3,'#e1ddac')).join('');
 const hero=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#1b3140" stroke-linejoin="round" stroke-width="2.3">
 <path d="M-21 7 L-29 31 -15 32 -9 16 6 16 13 32 28 31 21 5" fill="#79533b"/><path d="M-35 33V24H-11V34 Q-22 41 -36 38Z M10 34V24H30V35Q20 42 10 34" fill="#593e32"/>
 <path d="M-26 -34 Q0 -42 27 -32 L32 7 9 18 -10 18 -31 7Z" fill="url(#prRobe)"/>
 <path d="M-25 -26 L-37 -7 -28 0 -18 -14 M25 -26L37 -9 27 -2 17 -16" fill="#7793a2"/>
 <path d="M-24 0H25V7H-24Z" fill="#c69a55"/><rect x="-5" y="-1" width="10" height="9" rx="2" fill="#f3d396"/>
 <path d="M-22 -37 Q-8 -47 16 -41 L25 -52 L-25 -56 -28 -42Z" fill="#d1974d"/>
 <path d="M-22 -45 Q-41 -42 -49 -24 L-32 -28 -42 -15 Q-20 -20 -10 -40" fill="#c98e46"/>
 <path d="M-21 -82 Q-32 -70 -22 -50 Q-3 -38 17 -50 28 -62 20 -79Q0 -93 -21 -82" fill="#dfb17c"/>
 <path d="M-24 -66 Q-38 -83 -16 -92 Q-3 -102 24 -85 L28 -72 17 -76 12 -84 5 -72 -1 -83 -11 -74Z" fill="#483b36"/>
 <path d="M8 -61h2 M-9 -61h2" stroke="#2b3441" stroke-width="4" stroke-linecap="round"/>
 <path d="M36 -10L64 -42 68 -47 67 -34 44 -1Z" fill="#b5dce1"/><path d="M34 -15l12 10" stroke="#e9b65f" stroke-width="5"/><path d="M39 -6l-9 10" stroke="#75543e" stroke-width="4"/>
 <path d="M0 -26l6 10-6 10-6 -10Z" fill="#9cf6dd" stroke="#72c8bf"/>
 </g>`;
 const noki=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle r="73" fill="url(#prLight)" opacity=".55"/>
 <g class="prHover"><path d="M0 -37 Q16 -40 26 -20 Q46 -5 26 18 L14 29 0 42 -14 29 -26 18 Q-45 -5 -26 -20 Q-16 -40 0 -37" fill="#9eead8" stroke="#ecffe6" stroke-width="3"/><path d="M-22 -14Q0 -40 22 -14L18 17 0 29 -18 17Z" fill="#346474"/><path d="M-12 -4q5 -8 10 0M3 -4q5 -8 10 0" fill="none" stroke="#eaffce" stroke-width="5" stroke-linecap="round"/><path d="M-6 12q6 5 12 0" fill="none" stroke="#efffc8" stroke-width="3" stroke-linecap="round"/>${star(0,-39,8)}</g></g>`;
 const book=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -23Q-32 -44 -69 -31L-69 27Q-36 14 0 36Q35 14 69 27V-31Q34 -44 0 -23Z" fill="#8a6146" stroke="#edc989" stroke-width="2"/><path d="M0 -28Q-30 -54 -64 -36V20Q-34 7 0 29Q34 7 64 20V-36Q34 -54 0 -28Z" fill="#f4e3ba"/><path d="M0 -28V25M-52 -26Q-26 -35 -10 -15M-52 -13Q-26 -22 -10 -3M-52 2Q-26 -7 -10 10M13 -15Q33 -34 52 -26M13 -3Q33 -20 52 -13" stroke="#ae9668" stroke-width="2.5" fill="none"/>${star(33,8,7,'#b3894c')}</g>`;
 const forest=(light=true)=>`<g><path fill="url(#prSky)" d="M0 0H800V360H0Z"/><circle cx="560" cy="72" r="220" fill="url(#prLight)" opacity="${light ? .63 : .22}"/><path d="M0 238 Q110 155 206 244 Q301 146 389 240 Q500 153 614 233 Q725 137 800 223V360H0Z" fill="#385a5c"/>
 ${Array.from({length:15},(_,i)=>{const x=i*58-20,w=8+(i*7)%18;return `<path d="M${x} 310Q${x+11} 160 ${x+5} -4H${x+w+5}Q${x+w-5} 175 ${x+w+14} 310Z" fill="#2b4952" opacity=".8"/><path d="M${x+5} 132Q${x+30} 95 ${x+37} 55M${x+w} 95Q${x-18} 62 ${x-24} 12" fill="none" stroke="#2b4952" stroke-width="8" opacity=".75"/>`}).join('')}
 <path d="M0 285 Q124 273 195 291 T396 280 T608 285 T800 275L800 360H0Z" fill="url(#prEarth)"/>
 <path d="M0 315 Q132 297 226 322T500 312T800 313V360H0Z" fill="#203c40"/>
 <g fill="#4a7362">${Array.from({length:15},(_,i)=>`<path d="M${i*58} 330q22 -20 30 -8q-8 9 -30 8m4 -4q-3 -21 -16 -24q2 16 16 24m8 0q13 -20 25 -15q-6 14 -25 15"/>`).join('')}</g>
 <path d="M3 -5H63Q50 112 83 180Q42 219 80 350H0V0Z M728 0H800V360H742Q777 220 732 157Q766 123 728 0Z" fill="#1a3039"/>
 <path d="M52 105Q112 79 144 33M749 120Q665 73 654 27" stroke="#1a3039" stroke-width="22" fill="none" stroke-linecap="round"/>
 </g>`;
 function library(){
  const columns=[100,246,554,700].map(x=>`<g transform="translate(${x} 0)"><path d="M-22 352V92H22V352Z" fill="#41606a"/><path d="M-29 91H29V105H-29Z M-28 333H28V350H-28Z" fill="#65847e"/><path d="M-12 108V330 M12 108V330" stroke="#6e9185" stroke-width="4"/></g>`).join('');
  const shelves=[132,272,528,668].map(x=>`<g transform="translate(${x-35} 0)"><path d="M0 310V135Q35 95 70 135V310Z" fill="#182f42"/>${[160,206,252].map((y,j)=>`<rect y="${y+24}" width="70" height="4" fill="#917458"/>${Array.from({length:7},(_,i)=>`<rect x="${4+i*9}" y="${y+(i+j)%4}" width="7" height="${24-(i+j)%4}" rx="1" fill="${['#a97f59','#698b87','#79738f','#bba16b'][i%4]}"/>`).join('')}`).join('')}</g>`).join('');
  return `<path fill="url(#prSky)" d="M0 0H800V360H0Z"/><circle cx="400" cy="127" r="193" fill="url(#prLight)"/><path d="M276 272V150Q276 44 400 12Q524 44 524 150V272" fill="#142d42" stroke="#9ab2a0" stroke-width="9"/><path d="M330 242V132Q330 68 400 37Q470 68 470 132V242Z" fill="#88a59a"/><path d="M400 48V248M332 145H468" stroke="#294c58" stroke-width="8"/><path d="M0 280H800L800 360H0Z" fill="#263e4d"/><path d="M0 360L400 281 800 360M130 360L400 281 670 360M0 324H800" stroke="#496367" stroke-width="2"/>${shelves}${columns}${book(400,218,1.3)}<path d="M354 272L375 245H425L447 272L429 292H370Z" fill="#977549" stroke="#d4b775" stroke-width="3"/>`;
 }
 const page=(x,y,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-19 -27L11 -31 20 -16 17 29 -20 31Z" fill="#faf0c8" stroke="#d6b776" stroke-width="2"/><path d="M11 -31V-16H20M-10 -12H8M-10 -4H10M-10 5H3" stroke="#bb9d76" stroke-width="2" fill="none"/></g>`;
 function art(i){
  let image='';
  if(i===0)image=library()+`<g class="prShimmer">${stars(19)}</g>`;
  if(i===1)image=library()+`<path d="M0 0H800V360H0Z" fill="#151c32" opacity=".55"/><g transform="translate(400 144)" fill="url(#prInk)" stroke="#24243d" stroke-width="3"><path d="M-115 127Q-66 63 -66 -4L-88 -64 -24 -54 0 -97 24 -54 88 -64 66 -4Q66 64 115 127L45 105 0 133 -45 105Z"/><path d="M-37 -47L0 -61 37 -47 25 8 0 31 -25 8Z" fill="#141b32"/><path d="M-21 -24L-7 -21 M7 -21L21 -24" stroke="#d9bce6" stroke-width="5"/></g><g class="prDrift">${page(192,134,-24)}${page(267,75,15)}${page(549,92,-20)}${page(636,175,27)}${page(509,233,12)}</g>`;
  if(i===2)image=forest(false)+`<path d="M510 286L527 226 581 224 593 287Z" fill="#57726c" stroke="#2e4a4b" stroke-width="4"/><path d="M548 241L569 241 565 268H550Z" fill="#a0ddd3"/>${page(552,210,-6)}${hero(295,269,1.47)}`;
  if(i===3)image=forest(true)+hero(314,268,1.4)+noki(477,148,1.25)+`<g class="prShimmer">${star(530,82,6)}${star(413,98,4)}${star(520,191,4)}</g>`;
  if(i===4)image=forest(true)+`<g transform="translate(400 160)"><circle r="128" fill="url(#prLight)"/><circle r="104" fill="none" stroke="#d9b66d" stroke-width="1"/><circle r="85" fill="none" stroke="#a9e7d8" stroke-width="2" stroke-dasharray="5 11"/><g class="prHover" transform="rotate(-20)"><path d="M-48 83Q-38 -25 54 -80Q75 -20 26 35Q-5 75 -48 83Z" fill="#8ce5d2" stroke="#e8ffde" stroke-width="3"/><path d="M-51 93Q-5 23 54 -80M-21 51l-9 -39M1 22l39 -7M21 -11l-8 -29M36 -39l23 -4" stroke="#286b6a" stroke-width="3.6" fill="none" stroke-linecap="round"/></g></g>${book(160,226,.6)}${hero(635,271,1.1)}${noki(690,145,.65)}`;
  if(i===5)image=forest(true)+`<g transform="translate(400 40)"><path d="M-105 255V115Q-105 32 0 0Q105 32 105 115V255H67V121Q67 65 0 40Q-67 65 -67 121V255Z" fill="#6e8580" stroke="#314e53" stroke-width="4"/><path d="M-66 253V123Q-66 67 0 40Q66 67 66 123V253Z" fill="#213f47"/><path d="M-107 173H-68M-100 87L-68 108M105 173H68M100 87L68 108" stroke="#405e5e" stroke-width="5"/><circle cy="25" r="53" fill="url(#prLight)"/>${star(0,27,13)}</g>${hero(280,273,1.3)}${noki(338,130,.85)}<g class="prShimmer">${star(457,117,6)}${star(481,149,4)}${star(311,83,4)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" aria-hidden="true">${defs}<g class="prCamera">${image}</g></svg>`;
 }
 function mount({host,onOpen,onClose,getReducedMotion=()=>false,getAudio=()=>null}){
  const style=document.createElement('style');style.textContent=`
 #prologuePanel{position:fixed;inset:0;z-index:113;background:#0d202b;color:#f8edd6;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));overflow:auto;box-sizing:border-box;place-items:center}
 #prologuePanel:not([hidden]){display:grid}#prologuePanel[hidden]{display:none}
 #prologuePanel .prBox{width:min(920px,100%);box-sizing:border-box;display:grid;grid-template-columns:1fr;gap:8px;align-content:center;margin:auto}
 #prologuePanel .prArt{aspect-ratio:20/9;width:100%;margin:auto;background:#20384a;overflow:hidden;border:1px solid #6c907d;border-radius:12px}
 #prologuePanel .prArt svg{display:block;width:100%;height:100%;overflow:hidden}
 #prologuePanel .prHeading{font-size:clamp(20px,3vw,30px);margin:0;color:#ffe4a5;line-height:1.15}
 #prologuePanel .prCopy{min-height:3em;font-size:clamp(15px,2.4vw,20px);line-height:1.4;margin:0}
 #prologuePanel .prControls{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
 #prologuePanel .prControls button{min-height:44px;min-width:44px;padding:7px 12px;color:#f8edd6;border:1px solid #8eae98;border-radius:7px;background:#243e4d;font:inherit;cursor:pointer}
 #prologuePanel .prControls button:disabled{opacity:.5;cursor:default}
 #prologuePanel .prControls button:focus-visible{outline:3px solid #fff0a5;outline-offset:2px}
 #prologuePanel .prMeter{height:5px;background:#334e57;border-radius:4px;overflow:hidden}
 #prologuePanel .prMeter>span{display:block;height:100%;background:#c9e6bb}
 #prologuePanel .prCount{font-size:12px;color:#bad7cb}
 #prologuePanel .prCamera{transform-origin:50% 50%;animation:prCamera 10s ease-out both}
 #prologuePanel .prShimmer{animation:prShimmer 4s ease-in-out infinite}
 #prologuePanel .prHover{animation:prHover 4s ease-in-out infinite}
 #prologuePanel .prDrift{animation:prDrift 10s ease-in-out both}
 #prologuePanel[data-paused="true"] svg *{animation-play-state:paused!important}
 #prologuePanel[data-reduced="true"] svg *{animation:none!important}
 @media(prefers-reduced-motion:reduce){#prologuePanel svg *{animation:none!important}}
 @keyframes prCamera{from{transform:scale(1)}to{transform:scale(1.055)}}
 @keyframes prShimmer{0%,100%{opacity:.65}50%{opacity:1}}
 @keyframes prHover{0%,100%{translate:0 0}50%{translate:0 -7px}}
 @keyframes prDrift{from{translate:0 8px;opacity:.7}to{translate:0 -14px;opacity:1}}
 @media(max-height:500px) and (min-width:580px){#prologuePanel .prBox{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:8px 15px;align-items:center}#prologuePanel .prArt{grid-column:1;grid-row:1/5}#prologuePanel .prHeading,#prologuePanel .prCopy,#prologuePanel .prMeter,#prologuePanel .prCount{grid-column:2}#prologuePanel .prControls{grid-column:1/-1;justify-content:center}#prologuePanel .prCopy{font-size:clamp(14px,2.2vw,17px)}}
 `;host.append(style);
  const panel=document.createElement('div');panel.id='prologuePanel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','prTitle');panel.innerHTML='<section class="prBox"><div class="prArt"></div><h2 class="prHeading" id="prTitle"></h2><p class="prCopy" aria-live="polite"></p><div class="prMeter" aria-hidden="true"><span></span></div><div class="prCount"></div><div class="prControls"><button type="button" id="prSkip">Passer / retour</button><button type="button" id="prPlay">Pause</button><button type="button" id="prPrev">Précédent</button><button type="button" id="prNext">Suivant</button></div></section>';host.append(panel);
  const $=q=>panel.querySelector(q),artBox=$('.prArt'),title=$('.prHeading'),copy=$('.prCopy'),meter=$('.prMeter>span'),count=$('.prCount'),play=$('#prPlay'),prev=$('#prPrev'),next=$('#prNext'),skip=$('#prSkip');
  let elapsed=0,base=0,index=-1,running=false,timer=null,scoreIndex=-1;
  const soundtrack=makeScore(getAudio);
  function silence(){soundtrack.stop();scoreIndex=-1}
  function current(){return Math.min(TOTAL,elapsed+(running?Math.max(0,performance.now()-base):0))}
  function render(){
   const t=current(),i=Math.min(scenes.length-1,Math.floor(t/DURATION));
   if(i!==index){index=i;title.textContent=scenes[i].title;copy.textContent=scenes[i].text;artBox.innerHTML=art(i)}
   if(running&&t<TOTAL&&scoreIndex!==i){scoreIndex=i;soundtrack.start(i,()=>current()/1000-i*10)}
   meter.style.width=(100*t/TOTAL)+'%';count.textContent='Tableau '+(i+1)+' / '+scenes.length+' · '+Math.floor(t/1000)+' / '+TOTAL/1000+' s';
   prev.disabled=i===0;next.disabled=i===scenes.length-1;
   if(t>=TOTAL&&running){elapsed=TOTAL;running=false;stopTimer();silence();panel.dataset.paused='true';play.textContent='Revoir depuis le début'}
  }
  function stopTimer(){if(timer!==null){clearInterval(timer);timer=null}}
  function pause(){elapsed=current();running=false;stopTimer();silence();panel.dataset.paused='true';play.textContent=elapsed>=TOTAL?'Revoir depuis le début':'Reprendre';render()}
  function resume(){if(elapsed>=TOTAL){elapsed=0;index=-1}base=performance.now();running=true;stopTimer();timer=setInterval(render,200);panel.dataset.paused='false';play.textContent='Pause';render()}
  function seek(i){elapsed=Math.max(0,Math.min(scenes.length-1,i))*DURATION;base=performance.now();index=-1;silence();render()}
  function open(){if(!panel.hidden)return false;if(onOpen()===false)return false;panel.hidden=false;panel.dataset.reduced=String(!!getReducedMotion());elapsed=0;index=-1;resume();skip.focus({preventScroll:true});return true}
  function close(){if(panel.hidden)return;stopTimer();running=false;silence();panel.hidden=true;artBox.replaceChildren();onClose()}
  play.addEventListener('click',()=>running?pause():resume());prev.addEventListener('click',()=>seek(index-1));next.addEventListener('click',()=>seek(index+1));skip.addEventListener('click',close);
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}else if(e.key==='Tab'){const controls=[skip,play,prev,next].filter(b=>!b.disabled),first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first||!e.shiftKey&&document.activeElement===last){e.preventDefault();(e.shiftKey?last:first).focus()}}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!panel.hidden&&running)pause()});
  global.addEventListener('pagehide',()=>{if(!panel.hidden&&running)pause()});
  return Object.freeze({open,close,isOpen:()=>!panel.hidden});
 }
 global.AcademyPrologue=Object.freeze({mount});
})(window);
