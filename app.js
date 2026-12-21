import {INTRO,INVENTORY,PUZZLES,MORSE,accepts,BRANCHES,CHAINS,NEXT,branchComplete,branchFiles} from './puzzles.js?v=2';
const KEY='weihnachtsarchiv-v2';
let state={solved:{},hidden:false,selected:'readme'};
try {const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&typeof saved.solved==='object')state={...state,...saved};}catch{}
const $=id=>document.getElementById(id);
const doc=$('doc'); const fileList=$('files'); let soundContext=null; let soundPlaying=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}};
const done=id=>Boolean(state.solved[id]);
const branchFromHash=()=>{const id=location.hash.match(/^#akte-([abcd])$/)?.[1];return BRANCHES.includes(id)?id:null;};
let sharedBranch=branchFromHash();
if(sharedBranch)state.selected=branchComplete(sharedBranch,state.solved)?sharedBranch+'2':branchFiles(sharedBranch,state.solved).at(-1);
const listed=()=>[
 {id:'readme',name:'README.txt',icon:'▤'}, {id:'inventory',name:'inventar.txt',icon:'▤'},
 ...(state.hidden?[{id:'hidden',name:'.hinweis.txt',icon:'◌'}]:[]),
 {id:'sum',name:PUZZLES.sum.file,icon:'▣',locked:!done('sum')},
 ...(done('sum')?[{id:'kaprekar',name:PUZZLES.kaprekar.file,icon:'▣',locked:!done('kaprekar')}]:[]),
 ...(done('kaprekar')?[{id:'calendar',name:PUZZLES.calendar.file,icon:'▤',locked:!done('calendar')}]:[]),
 ...(done('calendar')?[{id:'akten',name:'akten/',icon:'▱'},...BRANCHES.flatMap(id=>branchFiles(id,state.solved).map(file=>({id:file,name:PUZZLES[file].file,icon:file==='d'?'♪':'▤'}))),{id:'combine',name:PUZZLES.combine.file,icon:'▣',locked:!done('combine')}]:[]),
 ...(done('combine')?[{id:'last',name:PUZZLES.last.file,icon:'▤',locked:!done('last')}]:[]),
 ...(done('last')?[{id:'finale',name:PUZZLES.finale.file,icon:'▤',locked:!done('finale')}]:[]),
 ...(done('finale')?[{id:'final',name:'botschaft.txt',icon:'✳'}]:[])
];
function select(id){stopSound();if(sharedBranch&&!CHAINS[sharedBranch].includes(id)){history.replaceState(null,'',location.pathname+location.search);sharedBranch=null;}state.selected=id;save();render();if(matchMedia('(max-width:700px)').matches)doc.scrollIntoView({block:'start'});}
function head(name,type='Datei'){return `<div class="doc-top"><small>${type}</small><h2>${name}</h2></div>`;}
function render(){
 let files=sharedBranch?branchFiles(sharedBranch,state.solved).map(id=>({id,name:PUZZLES[id].file,icon:id==='d'?'♪':'▤'})):listed();
 if(sharedBranch&&!files.some(f=>f.id===state.selected))state.selected=files.at(-1).id;
 if(!files.some(f=>f.id===state.selected))state.selected='readme';
 $('count').textContent=`${files.length} Elemente`;fileList.replaceChildren();
 for(const f of files){let b=document.createElement('button');b.type='button';b.className=f.locked?'locked':'';b.setAttribute('aria-current',String(f.id===state.selected));let i=document.createElement('span');i.className='ico';i.textContent=f.icon;i.setAttribute('aria-hidden','true');let label=document.createElement('span');label.textContent=f.name;b.append(i,label);if(f.locked||done(f.id)){let status=document.createElement('span');status.className='status';status.textContent=f.locked?'🔒':'✓';status.setAttribute('aria-label',f.locked?'verschlossen':'gelöst');b.append(status);}b.onclick=()=>select(f.id);fileList.append(b);}
 const id=state.selected;
 if(id==='readme')doc.innerHTML=head('README.txt')+INTRO;
 else if(id==='inventory')doc.innerHTML=head('inventar.txt')+INVENTORY;
 else if(id==='hidden')doc.innerHTML=head('.hinweis.txt')+`<p>Bildet die Quersumme aus <strong>allen Ziffern</strong> in der Datei <code>inventar.txt</code>. Die Summe ist das Passwort für das erste Archiv.</p>`;
 else if(id==='akten'){doc.innerHTML=head('Akten','Ordner')+`<p>Vier Akten mit jeweils zwei Aufgaben wurden freigegeben. Ihr könnt sie gemeinsam auf diesem Gerät bearbeiten oder die Links einzeln an eure Handys schicken. Notiert euch die Ergebnisse.</p><div class="task-grid">${BRANCHES.map((x,i)=>`<div class="task-card"><h3>${PUZZLES[x].title}</h3><p>${branchComplete(x,state.solved)?'Gelöst · '+PUZZLES[x+'2'].fragment:done(x)?'1 von 2 Aufgaben gelöst':'Noch offen auf diesem Gerät'}</p><button data-open="${x}">Öffnen</button><button class="copy" data-share="${x}">Link teilen</button></div>`).join('')}</div><button id="open-combine">Zum nächsten Archiv</button>`;doc.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>select(branchFiles(b.dataset.open,state.solved).at(-1)));doc.querySelectorAll('[data-share]').forEach(b=>b.onclick=()=>share(b.dataset.share,b));$('open-combine').onclick=()=>select('combine');}
 else if(id==='final')doc.innerHTML=`<div class="final"><div class="ornament" aria-hidden="true">✦ ✧ ✦</div><p>Ihr habt es geschafft!</p><h2>Ein Abend, der nachklingt.</h2><p>Ich schenke euch vier einen gemeinsamen Konzertabend!</p><p>Ob ein großes Orchester, die Musik eines Films oder eines Videospiels: Welches Konzert es wird, entscheiden wir gemeinsam. Ich freue mich darauf, diesen Abend mit euch zu erleben.</p><div class="fine">Frohe Weihnachten!</div></div>`;
 else if(PUZZLES[id])renderPuzzle(id);
}
function renderPuzzle(id){const p=PUZZLES[id];doc.innerHTML=head(p.title,p.file.endsWith('.zip')?'Archiv': 'Datei')+p.text;
 if(p.audio){doc.insertAdjacentHTML('beforeend',`<div class="audio-controls"><button id="play-signal">▶ Signal abspielen</button><button id="show-signal" class="quiet">Strichfolge anzeigen</button></div><div id="signal-text" hidden><pre>${MORSE.join(' / ')}</pre></div><p id="sound-status" role="status"></p>`);$('play-signal').onclick=()=>playSignal();$('show-signal').onclick=()=>{$('signal-text').hidden=!$('signal-text').hidden;};}
 if(done(id)){doc.insertAdjacentHTML('beforeend',`<div class="notice success"><strong>Richtig!</strong>${p.fragment?`<div class="fragment">${p.fragment}</div><p>Gebt dieses Ergebnis an die Gruppe weiter.</p>`:''}</div>`);const stored=state.solved[id];if(typeof stored==='string'){const entered=document.createElement('p');entered.textContent='Eingegebene Lösung: '+stored;const success=doc.querySelector('.notice.success');success.insertBefore(entered,success.children[1]??null);}const next=NEXT[id];if(next||!sharedBranch){let b=document.createElement('button');b.textContent=next?'Weiter':'Zurück zu den Akten';b.onclick=()=>select(next||'akten');doc.append(b);}else{let b=document.createElement('button');b.textContent='Ergebnis kopieren';b.onclick=async()=>{try{await navigator.clipboard.writeText(p.fragment);b.textContent='Kopiert';}catch{b.textContent='Ergebnis bitte notieren';}};doc.append(b);}return;}
 doc.insertAdjacentHTML('beforeend',`<form id="answer-form"><label for="answer">${p.prompt}</label><div class="answer-row"><input id="answer" autocomplete="off" autocapitalize="characters" spellcheck="false" required><button type="submit">${p.file.endsWith('.zip')?'Entsperren':'Prüfen'}</button></div><p class="message" id="answer-message" role="status"></p></form>`);
 $('answer-form').onsubmit=e=>{e.preventDefault();if(!accepts(id,$('answer').value)){$('answer-message').textContent='Das ist noch nicht richtig.';$('answer').select();return;}state.solved[id]=$('answer').value.trim();save();render();};
}
async function share(id,button){const url=new URL(location.href);url.hash=`akte-${id}`;try{if(navigator.share){await navigator.share({title:PUZZLES[id].title,url:url.href});return;}await navigator.clipboard.writeText(url.href);button.textContent='Link kopiert';}catch(err){if(err?.name==='AbortError')return; const existing=button.parentElement.querySelector('.share-url');if(existing)existing.remove();let input=document.createElement('input');input.className='share-url';input.value=url.href;input.readOnly=true;input.style.width='100%';button.after(input);input.select();}}
function stopSound(){if(soundContext){soundContext.close().catch(()=>{});soundContext=null;}soundPlaying=false;}
async function playSignal(){if(soundPlaying)return;const status=$('sound-status');const button=$('play-signal');try{let AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('audio');soundContext=new AC();await soundContext.resume();const ctx=soundContext;soundPlaying=true;button.disabled=true;status.textContent='Signal läuft …';let time=ctx.currentTime+.1;const unit=.16;for(const letter of MORSE){for(const char of letter){const dur=unit*(char==='.'?1:3);let osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=600;gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(.14,time+.008);gain.gain.setValueAtTime(.14,time+dur-.008);gain.gain.linearRampToValueAtTime(0,time+dur);osc.connect(gain);gain.connect(ctx.destination);osc.start(time);osc.stop(time+dur);time+=dur+unit;}time+=2*unit;}setTimeout(()=>{if(soundContext!==ctx)return;stopSound();button.disabled=false;status.textContent='Signal beendet.';},(time-ctx.currentTime)*1000);}catch{stopSound();button.disabled=false;status.textContent='Wiedergabe nicht verfügbar. Nutzt die Strichfolge.';}}
$('settings').onclick=()=>{const panel=$('setting-panel');panel.hidden=!panel.hidden;$('settings').setAttribute('aria-expanded',String(!panel.hidden));};
$('hidden-files').checked=state.hidden;$('hidden-files').onchange=e=>{state.hidden=e.target.checked;save();render();};
$('reset').onclick=()=>{if(confirm('Den Spielstand auf diesem Gerät wirklich zurücksetzen?')){stopSound();state={solved:{},hidden:false,selected:'readme'};sharedBranch=null;history.replaceState(null,'',location.pathname+location.search);$('hidden-files').checked=false;save();render();}};
window.addEventListener('hashchange',()=>{stopSound();sharedBranch=branchFromHash();if(sharedBranch)state.selected=branchFiles(sharedBranch,state.solved).at(-1);render();});
render();
