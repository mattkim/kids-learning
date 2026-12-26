'use strict';
const $=id=>document.getElementById(id);
const KEY='kids-learning-word-review-v1';
const GROUPS=['ab','c','def','ghijkl','mno','pqr','s','tuvwxyz'];
const dictionaries=new Map();
let words=[],showMarks=true,practice=null,loading=false,restoring=false;
const make=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node};
function save(){try{sessionStorage.setItem(KEY,JSON.stringify({words:words.map(({word,selected})=>({word,selected})),showMarks}))}catch(_){}}
function status(text){$('status').textContent=text}
async function find(word){
  const lower=word.toLowerCase().replace(/’/g,"'");
  const group=GROUPS.find(g=>g.includes(lower[0]));
  if(!group)return [];
  if(!dictionaries.has(group)){
    dictionaries.set(group,fetch('dict/'+group+'.txt').then(r=>{if(!r.ok)throw Error('Dictionary unavailable');return r.text()}).then(Phonics.parseDictionary).catch(error=>{dictionaries.delete(group);throw error}));
  }
  const dict=await dictionaries.get(group);
  return Phonics.orderVariants(lower,dict.get(lower)||[]);
}
function normalize(text){return text.trim().replace(/’/g,"'")}
const valid=w=>/^[a-zA-Z]+(?:[-'][a-zA-Z]+)*'?$/.test(w)&&w.length<=48;
function createEntry(word,variants,selected=0){return {word,variants,selected:Math.min(Math.max(selected||0,0),Math.max(0,variants.length-1))}}
function setBusy(b){loading=b;$('add').disabled=b;$('word-input').disabled=b;$('clear').disabled=b||restoring||!words.length;$('start').disabled=b||restoring||!words.length}
function speak(word){
  if(!('speechSynthesis' in window)){status('Speech playback is not available on this device.');return}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(word);u.lang='en-US';u.rate=.78;speechSynthesis.speak(u);
}
const continuous=new Set(['AA','AE','AH','AO','AW','AY','EH','ER','EY','F','HH','IH','IY','L','M','N','NG','OW','OY','R','S','SH','TH','DH','UH','UW','V','W','Y','Z','ZH']);
function lettersNode(text,cls){return make('span',cls,text)}
function visual(entry,target){
  const phones=entry.variants[entry.selected];
  const original=entry.word;
  if(!phones){target.append(make('div','plain-word',original),make('p','note-mini','Not in dictionary. No markings guessed.'));return}
  const a=Phonics.align(original.toLowerCase(),phones);
  if(!a){target.append(make('div','plain-word',original),make('p','note-mini','Unusual spelling — use the sound guide.'));return}
  const spelling=make('div','spelling');
  spelling.setAttribute('aria-label',original+', reading help');
  let i=0;
  const track=showMarks;
  for(const part of a.parts){
    const letters=original.slice(i,i+part.letters.length);i+=part.letters.length;
    const unit=make('span','sound-unit'), l=make('span','letters');
    const t=part.type;
    if(t==='long')l.append(lettersNode(letters,'macron'));
    else if(t==='long-first'){l.append(lettersNode(letters[0],'macron'),lettersNode(letters.slice(1),'mute'));}
    else if(t==='silent'){l.append(lettersNode(letters,'mute'));}
    else if(t==='silent-first'||t==='silent-first-cue'){l.append(lettersNode(letters[0],'mute'),lettersNode(letters.slice(1),t.includes('cue')?'special':''));}
    else if(t==='silent-last'||t==='cue-silent-last'){l.append(lettersNode(letters.slice(0,-1),t.includes('cue')?'special':''),lettersNode(letters.slice(-1),'mute'));}
    else if(t==='joined'){l.append(lettersNode(letters,'joined'));}
    else if(t==='cue'){l.append(lettersNode(letters,'special'));}
    else l.textContent=letters;
    unit.append(l);
    if(track){
      let isStretch=part.phones.length&&part.phones.every(p=>continuous.has(p));
      const marker=make('span','tracker',part.phones.length?(isStretch?'●':'▸'):'');
      marker.setAttribute('aria-hidden','true');unit.append(marker);
    }
    if(t.includes('cue'))unit.append(make('span','cue',Phonics.soundGuide(part.raw)));
    spelling.append(unit);
  }
  target.append(spelling);
  if(track){const line=make('span','blend-line');line.setAttribute('aria-hidden','true');target.append(line)}
}
function guide(entry){
 const p=entry.variants[entry.selected];
 return make('p','sound-guide',p?'Sounds: '+Phonics.soundGuide(p):'Try listening to this word with an adult.');
}
function choices(entry,onchange){
 if(entry.variants.length<2)return null;
 const lbl=make('label','pron-options','Choose pronunciation for your story');
 const select=make('select');
 entry.variants.forEach((p,i)=>{const opt=make('option','',Phonics.soundGuide(p));opt.value=String(i);select.append(opt)});
 select.value=String(entry.selected);
 select.addEventListener('change',()=>{entry.selected=Number(select.value);save();onchange()});
 lbl.append(select);return lbl;
}
function control(label,cls,onclick){const b=make('button',cls,label);b.type='button';b.addEventListener('click',onclick);return b}
function renderList(){
  $('count').textContent=words.length;
  $('empty').hidden=words.length>0;
  $('start').disabled=loading||restoring||words.length===0;$('clear').disabled=loading||restoring||words.length===0;
  $('list').replaceChildren();
  for(const entry of words){
    const row=make('article','word-card'),pair=make('div','pair'),regular=make('div','regular-panel'),assist=make('div','assist-panel');
    regular.append(make('div','panel-label','Regular'),make('div','plain-word',entry.word));
    assist.append(make('div','panel-label','Reading help'));
    const v=make('div');v.style.width='100%';visual(entry,v);assist.append(v);pair.append(regular,assist);
    const s=guide(entry),controls=make('div','row-controls');
    const listen=control('🔊 Listen','secondary',()=>speak(entry.word));listen.setAttribute('aria-label','Listen to '+entry.word);controls.append(listen);
    const choice=choices(entry,()=>{v.replaceChildren();visual(entry,v);s.textContent=guide(entry).textContent});
    if(choice)controls.append(choice);
    const remove=control('Remove','remove',()=>{words=words.filter(x=>x!==entry);save();renderList();status(entry.word+' removed.');});
    remove.setAttribute('aria-label','Remove '+entry.word);controls.append(remove);
    row.append(pair,s,controls);$('list').append(row);
  }
}
$('word-form').addEventListener('submit',async e=>{
  e.preventDefault();
  if(loading||restoring)return;
  const w=normalize($('word-input').value);
  if(!valid(w)){status('Enter one word using letters, apostrophes or hyphens.');return}
  if(words.some(x=>x.word.toLowerCase()===w.toLowerCase())){status(w+' is already on your list.');$('word-input').select();return}
  if(words.length>=150){status('Your list is full. Clear words to add more.');return}
  setBusy(true);status('Looking up '+w+'…');
  try{
    const variants=await find(w);
    words.push(createEntry(w,variants));save();renderList();
    $('word-input').value='';status(variants.length?w+' added.':w+' added, but no dictionary pronunciation was found.');
  }catch(_){status('Could not load the pronunciation dictionary. Please try again.')}
  finally{setBusy(false);$('word-input').focus()}
});
$('clear').addEventListener('click',()=>{if(!words.length||!confirm('Clear all words from this temporary review list?'))return;words=[];save();renderList();status('List cleared.');$('word-input').focus()});
$('marks').addEventListener('change',()=>{showMarks=$('marks').checked;save();renderList()});
function renderFlash(){
  if(!practice)return;const {order,index,round,revealed}=practice,entry=order[index];
  $('position').textContent='Word '+(index+1)+' of '+order.length;$('round').textContent='Round '+round;
  $('fill').style.width=((index+1)/order.length*100)+'%';$('flash-word').textContent=entry.word;$('previous').disabled=index===0;
  $('next').textContent=index===order.length-1?'Next round ↻':'Next →';
  $('reveal').textContent=revealed?'Hide reading help':'Show reading help';$('reveal').setAttribute('aria-expanded',String(revealed));
  $('flash-help').hidden=!revealed;$('flash-help').replaceChildren();
  if(revealed){visual(entry,$('flash-help'));$('flash-help').append(guide(entry));const choice=choices(entry,renderFlash);if(choice)$('flash-help').append(choice)}
}
function goFlash(){
  if(!words.length)return;practice={order:[...words],index:0,round:1,revealed:false};
  document.querySelector('.entry').hidden=true;document.querySelector('.review').hidden=true;$('flash').hidden=false;renderFlash();$('flash').scrollIntoView({block:'start'});
}
$('start').addEventListener('click',goFlash);
$('exit').addEventListener('click',()=>{practice=null;$('flash').hidden=true;document.querySelector('.entry').hidden=false;document.querySelector('.review').hidden=false;renderList();$('start').focus()});
$('reveal').addEventListener('click',()=>{if(practice){practice.revealed=!practice.revealed;renderFlash()}});
$('previous').addEventListener('click',()=>{if(practice&&practice.index){practice.index--;practice.revealed=false;renderFlash()}});
$('next').addEventListener('click',()=>{if(!practice)return;practice.index++;if(practice.index>=practice.order.length){practice.index=0;practice.round++}practice.revealed=false;renderFlash()});
$('shuffle').addEventListener('click',()=>{if(!practice)return;for(let i=practice.order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[practice.order[i],practice.order[j]]=[practice.order[j],practice.order[i]]}practice.index=0;practice.revealed=false;renderFlash()});
$('listen-flash').addEventListener('click',()=>{if(practice)speak(practice.order[practice.index].word)});
(async function restore(){
 let previous;
 try{previous=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(_){}
 if(previous&&typeof previous.showMarks==='boolean'){showMarks=previous.showMarks;$('marks').checked=showMarks}
 if(previous&&Array.isArray(previous.words)&&previous.words.length){
   restoring=true;setBusy(true);status('Restoring your list…');
   try{
     const restored=await Promise.all(previous.words.slice(0,150).filter(x=>x&&typeof x.word==='string'&&valid(x.word)).map(async x=>createEntry(x.word,await find(x.word),x.selected)));
     words=restored;status('Review list restored.');
   }catch(_){status('Could not restore your list. Reload to try again.')}
   finally{restoring=false;setBusy(false)}
 }
 renderList();
})();
