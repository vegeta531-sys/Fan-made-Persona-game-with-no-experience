// All game input and screen changes pass through one controller. UI uses a 100 x 56.25 stage.
const $=selector=>document.querySelector(selector),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const main=$('#main'),popup=$('#popup'),hud=$('#hud'),control=$('#control'),game=$('#game'),back=$('#backdrop'),atmos=$('#atmos')
const keys=new Set(),art={},slot='lamplight:game:7',optionsKey='lamplight:options'
// The numeric prefixes are the edit order. Leave these compressed until the finale.
const endingPlates=Object.keys(artBytes).filter(key=>key.startsWith('ed-')).sort()
// Native decoding avoids making a second full-size string for each
// skinned mesh. Bound temporary strings on browsers with only atob.
function unpackAsset(raw){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(raw)
 const padding=raw.endsWith('==')?2:raw.endsWith('=')?1:0
 const out=new Uint8Array(raw.length/4*3-padding)
 for(let i=0;i<raw.length;i+=524288){
  const bytes=atob(raw.slice(i,i+524288)),offset=i/4*3
  for(let j=0;j<bytes.length;j++)out[offset+j]=bytes.charCodeAt(j)
 }
 return out
}
function blobURL([type,raw]){
 return URL.createObjectURL(new Blob([unpackAsset(raw)],{type}))
}
for(const key in artBytes){
 const [type,raw]=artBytes[key]
 if(type==='video/mp4'||key.startsWith('ed-'))continue
 art[key]=key.endsWith('Model')?unpackAsset(raw).buffer:blobURL(artBytes[key])
 delete artBytes[key]
}
const escapeHTML=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const picture=(key,cl='',alt='')=>`<img draggable="false" class="${cl}" src="${art[key]}" alt="${escapeHTML(alt)}">`
const namesOfChapters=['Gaslight','Bed six','The contract','A spare key','Induction','Blind spots','Table for three','Mind the train','Off air','White lilies','The rumour','Last train','A broken door','Strike a match','Lost property','Missed calls','Bonfire','Street level']
const scenesArt=['alley','ward','theatre','flat','campus','listen','coffee','carnival','lily','street','photo','rail','door','strike','vault','howl','wings','london']
const chapterName=id=>namesOfChapters[id-1]
const readStore=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const prefs=Object.assign({mute:false,motion:matchMedia('(prefers-reduced-motion: reduce)').matches},readStore(optionsKey))
function applyOptions(){
 sound.setMute(prefs.mute);game.classList.toggle('still',prefs.motion)
 try{localStorage.setItem(optionsKey,JSON.stringify(prefs))}catch{}
}
applyOptions()
let active=null,paused=false,panel=null,screen='boot',state=null,lastSave=readStore(slot),toastTimer,currentBg='',failedSave=false
// Earlier releases saved a row number. Translate to the last August/September
// layout first and then resolve each surviving scene by its place in this script.
// The original slot stays available to the earlier build.
function translateSave(old,version){
 if(!old||!Number.isInteger(old.i)||old.i<0||!Array.isArray(old.notes)||!Array.isArray(old.log))return null
 const save={...old,notes:[...old.notes],activities:[...(old.activities||[])]}
 let i=old.i,keep=true
 const chapter=(id,j=0)=>route.findIndex(o=>!o.extraDay&&o.id===id&&o.j===j)
 const slotAt=(date,period)=>route.findIndex(o=>o.k==='town'&&o.date===date&&o.period===period)
 const evening=n=>route.findIndex(o=>o.k==='free'&&o.n===n)
 const movedTo=n=>{keep=false;return chapter(n)}
 if(version===3){
   const id=previousChapters[i]
   if(!id)return null
   save.i=movedTo(id===7?8:id===8?7:id)
   if(id===8)save.activities=[]
 }else{
   const offsets=version===4?[[31,3],[42,4],[65,27],[94,34],[114,52],[141,75],[145,83],[148,103]]:
     version===5?[[69,1],[72,2],[79,4],[86,6],[117,10],[139,14],[146,15],[149,16],[177,17],[180,21],[187,25],[195,27],[204,31],[211,32],[214,33],[217,34]]:[]
   i+=offsets.filter(([at])=>i>=at).at(-1)?.[1]||0
   if(i>=385)return null
   if(i<148)save.i=i
   else if(i<=157)save.i=slotAt(27,2)+i-148
   else if(i===158&&old.town?.chosen)save.i=slotAt(28,1)
   else if(i<=159)save.i=movedTo(7)
   else if(i<=164){
     save.i=({160:evening(0)+1,161:slotAt(29,0),162:slotAt(29,1),163:evening(1),164:evening(1)+1})[i]
     if(i===163)keep=false
   }else if(i<=192){
     if(i===165)save.i=movedTo(8)
     else save.i=chapter(8,i-166+(i>=188?6:i>=178?4:3))
   }else if(i===193)save.i=chapter(9)-1
   else if(i>=216&&i<=219)save.i=evening(0)+i-219
   else if(i>=220&&i<=230){
     save.i=i===230?evening(1):i>=228?evening(1)+i-230:slotAt(29,0)
     if(i<228)keep=false
   }else if(i<=253)save.i=movedTo(9)
   else if(i<=267)save.i=chapter(9,story[8].steps.length-(268-i))
   else if(i<=288)save.i=chapter(10,i-268+(i<270?0:i<=275?2:i<285?3:5))
   else if(i<=302)save.i=movedTo(11)
   else if(i<=327)save.i=chapter(12,i-303)
   else if(i<=337)save.i=movedTo(13)
   else if(i<=348)save.i=chapter(13,i-338+6)
   else save.i=chapter(14)+i-349
 }
 const target=route[save.i]
 if(!target)return null
 if(!keep)for(const field of ['walk','interlude','town','chatter','velvet'])delete save[field]
 if(target.id>=8||target.day==='SAT 29 AUG'||target.k==='sleep'&&target.day==='FRI 28 AUG'){
   const count=target.id>=8||target.k==='sleep'&&target.day==='SAT 29 AUG'?2:1
   for(const a of ['notes','run'])if(save.activities.length<count&&!save.activities.includes(a))save.activities.push(a)
 }
 if(target.id>=10||target.id===9&&target.j>33){
   for(const key of ['missing','tape'])if(!save.notes.includes(key))save.notes.push(key)
 }
 // Preserve earned points even when their former free slot is now a story event.
 save.visits=(old.visits||[]).map(v=>slotAt(v.date,v.period)<0?{...v,date:null}:v)
 save.log=old.log.map(entry=>({...entry,who:entry.who?.replaceAll('Nell','Dani'),
   t:entry.t?.replaceAll('Nell Ward','Dani').replaceAll('Nell','Dani')}))
 return save
}
for(const version of [6,5,4,3])if(!lastSave)lastSave=translateSave(readStore('lamplight:game:'+version),version)
if(!lastSave||!route[lastSave.i]||!Array.isArray(lastSave.notes)||!Array.isArray(lastSave.log))lastSave=null
function notify(text){
 const t=$('#toast');t.textContent=text;t.className='show'
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.className='';t.textContent=''},2650)
}
function appendLog(who,t){
 if(!t)return
 const l=state.log
 if(l.at(-1)?.t===t&&l.at(-1)?.who===who&&l.at(-1)?.i===state.i)return
 l.push({who,t,i:state.i});if(l.length>180)l.shift()
}
const plain=t=>scriptText(t,state?.name)
const speaker=k=>plain(names[k]||k||'')
function addClue(id){
 if(!id||state.notes.includes(id))return
 state.notes.push(id);notify('◆   Casebook   /   '+clues[id][0]);sound.fx('note')
}
function save(){
 timingCheckpoint()
 if(!state||state.replay)return
 lastSave=JSON.parse(JSON.stringify(state))
 try{localStorage.setItem(slot,JSON.stringify(lastSave))}catch{
  if(!failedSave){failedSave=true;notify('Save held in this tab only')}
 }
}
function fresh(id=1,replay=false,freeDay=false){
 state={i:route.findIndex(o=>freeDay==='saturday'?o.lunch===2:freeDay==='parents'?o.lunch===3:freeDay==='class'?o.k==='gossip'&&o.date===27:freeDay?o.k==='town':o.id===id&&!o.extraDay),name:replay?(lastSave?.name||scriptNames.MC):'',replay,log:[],notes:[],activities:[],answers:[],visits:[]}
 if(replay){
   for(const [n,cl] of [[2,'letter'],[3,'watch'],[6,'blind'],[9,'missing'],[9,'tape'],[9,'nell'],[10,'lily'],[10,'camera'],[10,'dot'],[11,'rumour'],[12,'face'],[13,'door'],[15,'scarf']])if(n<id)state.notes.push(cl)
   if(freeDay==='saturday')state.activities=[lastSave?.activities?.[0]||'run']
   if(freeDay==='parents')state.notes.push('missing')
   if(id>7)state.activities=lastSave?.activities?.length===2?[...lastSave.activities]:['notes','run']
 }
 play(replay,false,true)
}
function loadGame(){if(lastSave){state=JSON.parse(JSON.stringify(lastSave));play()}}
function setBg(key){
 if(key===currentBg)return
 currentBg=key
 back.innerHTML=key?picture(key,'plate'):''
}
function setStoryFrame(on){
 game.classList.toggle('inStory',!!on)
 if(on){
   const chapter=route[state.i].id
   const plate=$('#storyTitle')
   if(plate)plate.textContent=String(chapter).padStart(2,'0')+'  /  '+chapterName(chapter)
 }
}
function changeScreen(to,framed=false){
 setStoryFrame(framed)
 game.classList.remove('awake')
 if(to!=='story'){autoRead=false;clearSet()}
 if(paused)closePanel()
 active?.stop?.();active=null
 keys.clear();main.innerHTML='';hud.innerHTML='';control.innerHTML='';atmos.innerHTML=''
 main.className='';screen=to;game.dataset.screen=to;game.dataset.set=''
 $('#toast').className='';$('#toast').textContent=''
}
function shutter(o){
 if(prefs.motion)return
 const wipe=$('#transition')
 wipe.className='';wipe.replaceChildren()
 const dayChange=o&&o.id>2&&o.id<14&&o.day!==route[state.i-1]?.day
 if(dayChange){
   const [day,num,month]=o.day.split(' ')
   wipe.innerHTML=`<div class="timeBand"><div><b>${num}</b> <em>${month} <i>${day}</i></em></div><span>${o.time} &nbsp; / &nbsp; ${o.place}</span></div>`
   sound.fx('date')
 }
 void wipe.offsetWidth;wipe.className=dayChange?'dayCut':'wipe'
}
const isAction=k=>['enter',' ','e'].includes(k)
const button=(label,cls='')=>`<button class="${cls}">${label}</button>`
function menu(node,which=0,onMove=null,backFn=null,selector='button:not(:disabled)'){
 const list=[...node.querySelectorAll(selector)]
 let index=-1
 function set(i,quiet=false){
  if(!list.length)return
  const k=(i+list.length)%list.length
  if(index===k)return
  list[index]?.classList.remove('hot')
  index=k;const option=list[k];option.classList.add('hot')
  if(!quiet)sound.fx('tap')
  onMove?.(k,option)
 }
 list.forEach((b,i)=>{
  b.onpointermove=()=>set(i)
  b.onfocus=()=>set(i)
 })
 set(clamp(which,0,list.length-1),true)
 const action=()=>list[index]?.click()
 return {action,get index(){return index},set,back:backFn,key(k){
  if(['arrowdown','arrowright','s','d'].includes(k))set(index+1)
  else if(['arrowup','arrowleft','w','a'].includes(k))set(index-1)
  else if(/^[1-9]$/.test(k))list[+k-1]?.click()
 }}
}
function waitClock(ms,finish){
 let until=ms,last=performance.now(),frame
 function tick(time){
   if(!paused&&!document.hidden)until-=Math.max(0,Math.min(150,time-last))
   last=time
   if(until<=0)finish();else frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
 return ()=>cancelAnimationFrame(frame)
}
function motes(count=26,kind='embers'){
 return `<div class="${kind}">`+Array.from({length:count},(_,i)=>`<i style="left:${i*67%101}%;top:${(i*37+10)%100}%;animation-delay:-${i%11}s;animation-duration:${4+i%8}s;opacity:${.3+i%7*.09}"></i>`).join('')+'</div>'
}
function advance(){
 state.i=Math.min(route.length-1,state.i+1);delete state.walk;delete state.interlude;delete state.town
 play(true)
}
function dashboard(o){
 if(o.k!=='film'&&o.k!=='battle'&&o.k!=='end'){
  const [day,num,month]=o.day.split(' ')
  hud.innerHTML=`<div class="date"><b>${num}</b><i>${month}<br>${day}</i><span>${o.time}</span></div><div class="place">${o.place}</div>`
 }
 if(o.k!=='end'&&o.k!=='film'){
  control.innerHTML=`<button id="pauseBtn"><span>II</span> Menu <kbd>Esc</kbd></button>`
  $('#pauseBtn').onclick=()=>openPause()
 }
}
const hasMovie=key=>!!(art[key]||artBytes[key])
function storyMovie(key,label,done,cue=null,framed=false,speech=[]){
 const wasAuto=autoRead
 changeScreen('cutscene',framed);setBg('')
 const wipe=$('#transition')
 wipe.className='';wipe.replaceChildren()
 if(!art[key]){art[key]=blobURL(artBytes[key]);delete artBytes[key]}
 if(cue!==0)sound.change('silence')
 main.innerHTML='<div class="movie"><video playsinline preload="auto"></video><button class="music" hidden>Play</button><button class="skip">Skip »</button></div>'
 const video=main.querySelector('video'),playButton=main.querySelector('.music')
 video.setAttribute('aria-label',label);video.muted=prefs.mute
 if(speech.length&&typeof VTTCue!=='undefined'){
   const track=video.addTextTrack('captions','English','en')
   for(const [start,end,text] of speech)track.addCue(new VTTCue(start,end,text))
   track.mode=prefs.mute?'showing':'hidden'
 }
 let dead=false,resume=false,started=cue===0
 function stop(){
   if(dead)return
   dead=true
   document.removeEventListener('visibilitychange',visibility)
   video.onended=video.onerror=video.ontimeupdate=null
   video.pause();video.removeAttribute('src');video.load()
 }
 function finish(){if(dead)return;stop();autoRead=wasAuto;done()}
 function start(){
   if(dead)return
   playButton.hidden=true
   video.play().catch(()=>{if(!dead)playButton.hidden=false})
 }
 function visibility(){
   if(document.hidden){resume=!video.paused;video.pause()}
   else if(resume){resume=false;start()}
 }
 video.ontimeupdate=()=>{
   if(cue!==null&&!started&&video.currentTime>=cue){started=true;sound.change('aria')}
 }
 video.onended=video.onerror=finish
 playButton.onclick=start;main.querySelector('.skip').onclick=finish
 active={ride:true,action:()=>playButton.hidden?finish():start(),back:finish,stop}
 document.addEventListener('visibilitychange',visibility)
 video.src=art[key];start()
}
function displayScene(travel,arrived,jump){
 const o=route[state.i]
 if(!o||!o.k)throw Error('Missing route row '+state.i)
 if(o.k==='line'&&!o.t)throw Error('Missing dialogue at '+state.i)
 if(!route[state.i+1]&&o.k!=='end')throw Error('No next step')
 timingStep(o)
 if(state.velvet)return inVelvetRoom()
 // Play on completing the story, never on reloading the completed checkpoint.
 if(travel&&o.k==='end'&&endingPlates.length){
   save()
   return showEndingPlates(()=>play(false,true))
 }
 if(!jump&&travel&&!prefs.motion&&dayPassage(o))return
 if(o.k==='film'&&!prefs.motion&&hasMovie('Gaslight')){
   save()
   return storyMovie('Gaslight','Whitechapel, 1888. A man and a woman face a gloved hand. Bangkok, 2026.',()=>{
     state.i++;play(false,true)
   })
 }
 if(travel&&!prefs.motion){
   const previous=route[state.i-1],last=previous?.set
   if(storyInsert(o,previous))return
   if(o.id===3&&o.set==='theatre'&&last==='theatre'){
     if(previous.k==='walk'&&hasMovie('Ledger')){
       save()
       return storyMovie('Ledger','The Doctor approaches the ledger.',()=>play(false,true),0)
     }
     if(previous.k==='name'&&hasMovie('Signature')){
       save()
       return storyMovie('Signature','The Doctor signs the undertaking.',()=>play(false,true),0)
     }
     if(o.fx==='tick'&&route[state.i+1]?.s==='doc'&&hasMovie('PocketWatch')){
       appendLog('',o.t);state.i++;save()
       return storyMovie('PocketWatch','The Attendant folds the Doctor’s fingers around the watch.',()=>play(false,true),0)
     }
   }
   if(o.id===13&&o.fx==='fall'&&hasMovie('Undercroft')){
     // The fall and landing replace the two narrated actions. Preserve their
     // log entries and resume with the Doctor reacting to his new outfit.
     const landing=route[state.i+1],response=route[state.i+2]
     if(landing?.set==='arrival'&&response?.s==='mask'){
       appendLog('',o.t);state.i++
       appendLog('',landing.t);state.i++
       save()
       return storyMovie('Undercroft','Kit and the Doctor fall into Gaslight London.',()=>play(false,true),null,false,[
         [3.1,4.6,'Kit: Doc! Hold on!'],
         [11.65,13.55,'Doctor: Kit? You all right?']
       ])
     }
   }
   if(o.id===3&&((o.set==='theatre'&&last==='plane')||(o.set==='plane'&&last==='theatre'))){
     save()
     if(hasMovie('VelvetRoom')){
       if(o.set==='theatre')return storyMovie('VelvetRoom','The Doctor meets the Attendant and Igor in the Velvet Room.',()=>play(false,true),8.7)
       if(hasMovie('Heathrow'))return storyMovie('Heathrow','The Doctor wakes near Heathrow, still holding the watch.',()=>play(false,true))
       return play(false,true)
     }
     dreamPassage(o.set==='theatre',()=>play(false,true))
     return
   }
   const ride=o.extraDay?null:storyJourney(o)
   if(ride){
     save()
     board(ride,()=>play(false,true))
     return
   }
 }
 changeScreen('story',o.storyBeat);main.className='view-'+o.k;game.dataset.set=o.set||o.area||''
 if(!arrived&&!o.extraDay){
   if(o.j===0&&o.id!==1||o.j>0&&o.day!==route[state.i-1]?.day)shutter(o)
   else if(o.j>0&&o.set&&route[state.i-1]?.set!==o.set&&o.k==='line')shutter()
 }else if(o.extraDay&&travel&&o.day!==route[state.i-1]?.day)shutter(o)
 sound.change(o.score)
 const upcoming=route[state.i+1]
 if(upcoming?.k==='end'&&endingPlates.length)sound.warm('ending')
 if(upcoming?.storyBeat&&upcoming.score!==o.score)sound.warm(upcoming.score)
 if(o.k==='spark'||o.id===16&&o.k==='choice')sound.warm('awakening')
 if(o.s==='jivaka'||o.s==='shuck'||o.id===17&&o.k==='line')sound.warm('battle')
 if(o.fx==='flatline')sound.warm('hyouka')
 if(o.fx==='fall')sound.warm('midnight')
 if(o.k==='town'){
   active=town(o)
   if(!active?.action)throw Error('No activity controller')
   save();return
 }
 if(['gossip','sleep'].includes(o.k)){clearSet();setBg('')}
 else if(o.k==='reflect'){
   // The reflection has its own independent fallback and continuation.
   try{setShot(o)}catch(err){console.warn('Carriage unavailable',err);clearSet();setBg('glass')}
 }else if(!setShot(o))setBg(['walk','battle','free','film'].includes(o.k)?'':o.b)
 dashboard(o)
 if(o.id>=10&&['street','vault','door','rail','glass','train','station','arrival','clock'].includes(o.set||o.b)&&o.k!=='battle')atmos.innerHTML=motes(18,'mist')
 if(o.fx&&!(arrived&&o.insert==='homeSafe'&&!prefs.motion))sound.fx(o.fx)
 if(o.k!=='phone'&&o.k!=='reflect')addClue(o.clue)
 const renderers={gossip:hearStudents,sleep:bedtime,quiz:answerClass,line:talk,film:film,walk:enterWalk,choice:choice,name:sign,free:freeTime,phone:phone,reflect:reflection,clock:clockGate,battle:enterBattle,spark:matchStrike,end:ending}
 if(!Object.hasOwn(renderers,o.k))throw Error('Unknown scene type '+o.k)
 active=renderers[o.k](o)
 if(!active||typeof active.action!=='function')throw Error('Missing scene controller')
 save()
}
let autoRead=false
function talk(o,next=advance){
 // Loading this row, reduced motion or missing film assets must still tell the story.
 if(o.insert==='blind'&&o.speech){
   const lines=o.speech.map(x=>x[2])
   const sequence=[['wren',lines[0]],['',o.t],['wren',lines.slice(1,4).join(' ')],['wren',lines.slice(4).join(' ')]]
   function show(){
     const [s,t]=sequence.shift()
     return talk({...o,insert:null,s,t},()=>{if(sequence.length)active=show();else next()})
   }
   return show()
 }
 const s=o.s,who=o.realName&&s==='mina'?'Mina':speaker(s),t=plain([...(state.answers||[]),...state.activities].map(v=>o.echo?.[v]).find(Boolean)||o.t)
 const sprite=o.full||o.mood==='sad'||liveSet&&['doc','me','mask','wolf'].includes(s)?'':portraits[s]
 appendLog(who,t)
 const left=['mask','doc','wolf'].includes(s)
 if(liveSet)main.classList.add('onSet')
 main.innerHTML=`<button class="talk ${left?'left':''} ${o.full?'wide':''}" aria-label="${o.incoming?'Answer incoming call':'Continue dialogue'}">
 ${sprite?picture(sprite,'portrait p-'+sprite+' s-'+s):''}
 <div class="speech"><div class="script">${who?`<strong>${escapeHTML(who)}</strong>`:''}<p>${escapeHTML(t)}</p><i>◆</i></div></div>
 ${o.incoming?'<span class="callSlip"><span>Incoming call</span><b>Unknown number</b></span>':''}
 <small class="next">${o.incoming?'Answer':'Continue'} &nbsp; ↵</small></button>`
 if(['wrenMum','wrenDad','wrenTape','wrenCall','kitCall','producer'].includes(s))main.classList.add('onPhone')
 const auto=document.createElement('button')
 auto.className='autoRead';auto.setAttribute('aria-label','Toggle automatic dialogue')
 main.appendChild(auto)
 let cancelAuto,done=false
 const action=()=>{if(done)return;done=true;cancelAuto?.();sound.fx('tap');next()}
 const start=()=>{
    cancelAuto?.();auto.classList.toggle('reading',!!autoRead)
    auto.innerHTML=(autoRead?'❚❚ &nbsp; Auto':'▸ &nbsp; Auto')+' <kbd> A </kbd>'
    if(autoRead)cancelAuto=waitClock(1300+Math.max(1260,t.split(/\s+/).length*320)+(o.j===0?1100:0),action)
 }
 auto.onclick=()=>{autoRead=!autoRead;start()}
 start()
 $('.talk').onclick=action
 return {action,key(k){if(k==='a')auto.onclick()},stop(){cancelAuto?.()}}
}
function film(){return coldOpen(main,advance)}
function choice(o){
 const reply=a=>{
   const row={...o,k:'line',s:a[1],t:a[2],mood:o.id>=9?'sad':''}
   setShot(row)
   return talk(row)
 }
 if(state.interlude){
   const a=o.answers[state.interlude.index]
   return reply(a)
 }
 main.innerHTML=`<div class="branch"><h2>${o.t}</h2><div class="answers">${o.answers.map((a,i)=>button(`<i>0${i+1}</i> ${a[0]}`)).join('')}</div></div>`
 const root=$('.answers')
 root.querySelectorAll('button').forEach((el,index)=>el.onclick=()=>{
  sound.fx('chime');const a=o.answers[index];state.answers.push(a[3]);state.interlude={index};appendLog(state.name||'You',a[0]);active=reply(a);save()
 })
 return menu(root)
}
function sign(){
 main.innerHTML=`<div class="shade"></div><form class="contract"><small>THE ROYAL THEATRE &nbsp; ✦ &nbsp; 1888</small>
 <h2>Undertaking</h2><p>I will follow my patient as far as I can, even when I am afraid.</p>
 <label for="signature">Sign your name</label><input id="signature" autocomplete="off" maxlength="18" required placeholder="Your name" value="${escapeHTML(state.name||scriptNames.MC)}">
 <button type="submit" class="solid">Seal the contract &nbsp; ◆</button></form>`
 const field=$('#signature')
 field.focus();field.select()
 const action=()=>{const v=field.value.trim();if(!v){field.focus();return}
 state.name=v;appendLog(v,'I signed the contract.');sound.fx('ignite');advance()}
 $('.contract').onsubmit=e=>{e.preventDefault();action()}
 return {action}
}
function freeTime(o,show=false,focus=-1){
 if(state.interlude){
   const {index,part}=state.interlude,a=activities[index],lines=afterHours(a.id)
   const beat={...o,...lines[part],j:part}
   setShot(beat);dashboard(beat);if(beat.fx)sound.fx(beat.fx)
   return talk(beat,()=>{
     if(part+1<lines.length){state.interlude.part++;active=freeTime(o);save();return}
     state.activities.push(a.id);appendLog(a.title,a.stat+' · '+a.benefit)
     advance();sound.fx('chime');notify(a.stat+'   /   '+a.benefit)
   })
 }
 if(!show)return enterWalk({...o,area:'evening',place:'South Kensington'},index=>{active=freeTime(o,true,index)})
 const backToWalk=()=>{active=freeTime(o)}
 main.innerHTML=`<button class="activityBtn leaveHub">↩ &nbsp; Walk around</button><div class="free"><h2>After hours</h2><p>Evening ${o.n+1} / 2 &nbsp; • &nbsp; What shall I do?</p><div class="freeList">${activities.map((a,i)=>`<button data-a="${i}" ${state.activities.includes(a.id)?'disabled':''}><strong>${a.title}</strong><span>${a.benefit}</span></button>`).join('')}</div></div><div class="postcard"></div>`
 $('.leaveHub').onclick=backToWalk
 const list=$('.freeList')
 list.querySelectorAll('button').forEach(b=>b.onclick=()=>{state.interlude={index:+b.dataset.a,part:0};sound.fx('tap');const a=activities[+b.dataset.a]
   const area={phone:'home',dinner:'home',market:'market',run:'park'}[a.id]
   const trip=area?districtJourney(o,area,a.id==='market'):null
   save();board(trip,()=>{
     if(!inkShot(a.id,2.4,a.place+' at dusk.',()=>play(false,true))){active=freeTime(o);save()}
   })})
 const start=[...list.querySelectorAll('button:not(:disabled)')].findIndex(b=>+b.dataset.a===focus)
 return menu(list,Math.max(start,0),(i,b)=>{
  const a=activities[+b.dataset.a];setBg(a.b)
  $('.postcard').innerHTML=picture(a.b)+`<p>${a.place}</p><strong>${a.stat}</strong>`
 },backToWalk)
}
function phone(o){
 main.innerHTML=`<div class="shade"></div><button class="mobile"><h3>◆ &nbsp; Intake 2026 <span>${o.stamp}</span></h3><div class="messages"></div><small>Next message &nbsp; ▸</small></button>`
 let index=0
 function action(){
  if(index===o.msgs.length){advance();return}
  const [who,line]=o.msgs[index++],t=plain(line),root=$('.messages')
  appendLog(who,t);root.insertAdjacentHTML('beforeend',`<p class="msg-${who}"><b>${who}</b>${escapeHTML(t)}</p>`)
  root.scrollTop=root.scrollHeight;sound.fx('buzz')
  if(index===Math.min(4,o.msgs.length))addClue(o.clue)
  if(index===o.msgs.length)$('.mobile small').textContent='Ring Kit   ▸'
 }
 $('.mobile').onclick=action;action();return {action}
}
function matchStrike(){
 setBg('strike');main.innerHTML=`<button class="strike"><h2>Strike a match</h2><span>Press Enter &nbsp; / &nbsp; Click to strike</span></button>`
 let run=null
 function action(){
   if(run){run.action();return}
   sound.change('awakening');sound.fx('ignite');atmos.innerHTML='';setBg('')
   run=ignition(main,advance)
 }
 $('.strike').onclick=action;return {action,stop:()=>run?.stop?.()}
}
function clockGate(){
 main.innerHTML=`<div class="gate"><div class="dial">${Array.from({length:12},(_,i)=>`<i style="--d:${i*30}deg"></i>`).join('')}<b></b><s></s></div><div class="lock"><small>PLATFORM ZERO</small><h2>The clock gate</h2><p>Set the hands to the minute the station stole.</p><div>${['11:07','11:17','12:17'].map(t=>button(t)).join('')}</div><small id="hintGate">The watch is in your casebook.</small></div></div>`
 const move=i=>{$('.dial b').style.transform='rotate('+(i===2?8:-23)+'deg)';$('.dial s').style.transform='rotate('+(i?102:42)+'deg)'}
 $('.lock div').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  if(i===1){sound.fx('gate');appendLog('Treacle','Eleven seventeen. The clock gate opened.');advance()}
  else{sound.fx('error');$('#hintGate').textContent='Treacle  /  Eleven on the left. Seventeen on the right.'}
 })
 return menu($('.lock div'),0,move)
}
function showEndingPlates(done){
 changeScreen('ending');setBg('')
 $('#transition').className=''
 sound.change('silence')
 main.innerHTML='<section class="endingPlates" aria-label="Ending illustrations"><p class="continuation">To be continued…</p></section><button class="skip" hidden>Skip ending »</button>'
 const stage=main.querySelector('.endingPlates'),skip=main.querySelector('.skip')
 const titleDuration=2000,hold=1200
 let frame,hideSkip,closed=false,shown=-1,hiddenAt=null,start=performance.now()+titleDuration
 // Keep only the current picture and the next one in the decoding queue.
 function prepare(key){
   if(!art[key]){art[key]=blobURL(artBytes[key]);delete artBytes[key]}
   const image=document.createElement('img')
   image.alt=key.split('-').slice(4).join(' ')
   image.src=art[key]
   image.decode?.().catch(()=>{})
   return image
 }
 let next=prepare(endingPlates[0])
 function stop(){
   closed=true;cancelAnimationFrame(frame);clearTimeout(hideSkip)
   document.removeEventListener('visibilitychange',visibility)
 }
 function finish(){if(!closed){stop();done()}}
 function visibility(){
   const now=performance.now()
   if(document.hidden&&hiddenAt===null)hiddenAt=now
   else if(!document.hidden&&hiddenAt!==null){start+=now-hiddenAt;hiddenAt=null}
 }
 function tick(now){
   if(closed)return
   if(hiddenAt===null&&now>=start){
     if(shown===-1){
       start=now
       skip.hidden=false
       sound.change('ending')
     }
     const index=Math.floor((now-start)/hold)
     if(index>=endingPlates.length)return finish()
     if(index!==shown){
       const image=index===shown+1?next:prepare(endingPlates[index])
       stage.classList.toggle('lastTrain',endingPlates[index].endsWith('-The-Last-Train'))
       stage.style.setProperty('--plate','url("'+image.src+'")')
       stage.replaceChildren(image)
       shown=index
       const following=endingPlates[index+1]
       next=following?prepare(following):null
     }
   }
   frame=requestAnimationFrame(tick)
 }
 active={ride:true,action:finish,back:finish,stop}
 stage.onpointermove=stage.onpointerdown=()=>{
   if(shown===-1)return
   stage.classList.add('reveal')
   clearTimeout(hideSkip);hideSkip=setTimeout(()=>stage.classList.remove('reveal'),1700)
 }
 skip.onclick=finish
 document.addEventListener('visibilitychange',visibility)
 visibility()
 frame=requestAnimationFrame(tick)
}
function ending(){
 setBg('paper');sound.change('dream');sound.fx('win')
 main.innerHTML=`<section class="end"><small>THE LAMPLIGHT MURDERS</small><h1>End of slice.</h1><p>${state.notes.length} clues &nbsp; ◆ &nbsp; ${state.activities.length} evenings &nbsp; ◆ &nbsp; 2 battles</p><div>${button('Return to the projector room','solid')} </div></section>`
 $('.end button').onclick=()=>room(false)
 return {action:()=>room(false),back:()=>room(false)}
}

// The overlay freezes exploration, animation timers, and battle resolution in place.
let returnFocus=null
function openPanel(){
 if(!paused){
  returnFocus=document.activeElement
  paused=true;timingFreeze(true);active?.blur?.();keys.clear();sound.hold(true);game.classList.add('freeze')
  main.inert=true;control.inert=true
 }
 popup.hidden=false;popup.className=''
}
function closePanel(){
 popup.hidden=true;popup.innerHTML='';panel=null;paused=false;timingFreeze(document.hidden);game.classList.remove('freeze')
 main.inert=false;control.inert=false;sound.hold(false)
 if(returnFocus?.isConnected&&returnFocus.tagName==='INPUT')returnFocus.focus()
}
function openPause(index=0){
 if(screen!=='story')return
 openPanel();popup.className='pause'
 const items=[
  ['Resume','Back to the scene',closePanel],
  ['Status','Check your party and free time bonuses',()=>partyPanel(false)],
  ['Persona','View awakened Personas and battle skills',()=>partyPanel(true)],
  ['Casebook','Look through the evidence',casebook],
  ['History','Read the dialogue so far',historyPanel],
  ['System','Sound, motion, controls and save options',()=>systemPanel(false)],
  ['Calendar','View appointments, friends and personal stats',()=>openDiary(()=>openPause(6))],
  ['Projector','Return to the title room',()=>exitConfirm()]
 ]
 const o=route[state.i]
 popup.innerHTML=`<div class="wash"></div><b class="huge">PAUSE</b>${picture('paused','pauseArt')}
 <div class="pauseMeta">${state.replay?'REPLAY':'CH.'} ${String(o.id).padStart(2,'0')} <b>${chapterName(o.id)}</b></div>
 <div class="pauseList">${items.map(([label],i)=>`<button style="--i:${i};--k:${[4,1,0,2,4,2,-1,0][i]}rem"><span>${label}</span></button>`).join('')}</div>
 <p id="description"></p><button class="close">Esc &nbsp; / &nbsp; Resume</button>`
 const list=$('.pauseList')
 list.querySelectorAll('button').forEach((b,i)=>b.onclick=items[i][2])
 $('.close').onclick=closePanel
 panel=menu(list,index,i=>$('#description').textContent=items[i][1],closePanel)
}
function page(title,html,exit,extra=''){
 openPanel();popup.className='inner '+extra
 popup.innerHTML=`<div class="wash"></div><h2>${title}</h2><section class="sheet">${html}</section><button class="close">Esc &nbsp; / &nbsp; Back</button>`
 $('.close').onclick=exit
 panel={action:exit,back:exit}
}
function partyPanel(spirit){
 const o=route[state.i],j=o.id
 const docActive=j>14||j===14&&o.j>=5,kitActive=j>16||j===16&&o.j>=9
 const team=active?.data?.().team||squad()
 const visible=team.slice(0,spirit?(kitActive?2:docActive?1:0):j>=5?2:1)
 const exit=()=>openPause(spirit?2:1)
 const list=visible.map((p,i)=>button(picture(spirit?p.persona:(j>=14?p.face:i?'kit':'doc'))+`<b>${escapeHTML(spirit?speaker(p.persona):i?'Kit Mercer':state.name||'Doctor')}</b><small>${spirit?i?'WIND':'FIRE':p.hp+' HP &nbsp; '+p.sp+' SP'}</small>`)).join('')
 page(spirit?'Persona':'Status',`<div class="rows">${list||'<p class="empty">No Persona has awakened yet.</p>'}</div><div class="profile"></div>`,exit,'status')
 const root=$('.rows')
 if(!visible.length){$('.profile').innerHTML=picture('moth','sealed');return}
 function show(i){
   const p=team[i],awoke=i?kitActive:docActive
   const stats=state.activities.map(id=>activities.find(a=>a.id===id)).map(a=>a.stat+' &nbsp; '+a.benefit)
   const text=spirit?(i?'Crosswind &nbsp; / &nbsp; 4 SP<br>Wind damage and one spark.':'Kindle &nbsp; / &nbsp; 4 SP<br>Fire damage and one spark.')+'<br>Mend &nbsp; / &nbsp; 5 SP<br>Restore the party’s HP.<br>Ignite &nbsp; / &nbsp; 1 spark'+(kitActive?'<br>Bonfire &nbsp; / &nbsp; 2 allies with sparks':''):`HP &nbsp; ${p.hp} / ${p.max}<br>SP &nbsp; ${p.sp} / ${p.cap}<br><br>${stats.join('<br>')||'No activity bonuses yet.'}`
   $('.profile').innerHTML=picture(spirit?p.persona:j>=14&&awoke?p.face:i?'kit':'doc')+`<article><strong>${spirit?speaker(p.persona):awoke?speaker(p.persona):i?'Best friend':'Doctor'}</strong><p>${text}</p></article>`
 }
 root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>show(i))
 panel=menu(root,0,show,exit)
}
function casebook(){
 const exit=()=>openPause(3),notes=[...state.notes].reverse()
 page('Casebook',`<div class="rows notes">${notes.map((id,i)=>button(`<small>${String(notes.length-i).padStart(2,'0')}</small>${clues[id][0]}`)).join('')||'<p class="empty">No evidence collected yet.</p>'}</div><div class="evidence"></div>`,exit)
 if(!notes.length)return
 const artMap={letter:'campus',watch:'watch',blind:'listen',missing:'coffee',tape:'listen',nell:'street',lily:'lily',dot:'photo',camera:'street',rumour:'carriage',face:'glass',door:'door',lamp:'lamp',scarf:'hush',call:'rail'}
 function show(i,b){
  const id=notes[i]
  $('.evidence').innerHTML=picture(artMap[id])+`<h3>${clues[id][0]}</h3><p>${clues[id][1]}</p>`
  if(b)b.scrollIntoView({block:'nearest'})
 }
 const root=$('.notes');root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>show(i,b))
 panel=menu(root,0,show,exit)
}
function historyPanel(){
 const exit=()=>openPause(4)
 page('History',`<div class="log" tabindex="0">${state.log.map(o=>`<p><b>${escapeHTML(o.who||'•')}</b><span>${escapeHTML(o.t)}</span></p>`).join('')||'No dialogue yet.'}</div>`,exit)
 const log=$('.log');log.scrollTop=log.scrollHeight
 panel.key=k=>{log.scrollTop+=k==='arrowup'||k==='w'?-100:k==='arrowdown'||k==='s'?100:0}
}
function systemPanel(fromRoom,index=0){
 const exit=fromRoom?closePanel:()=>openPause(5)
 const rows=[['Sound',prefs.mute?'Off':'On',()=>{prefs.mute=!prefs.mute;applyOptions();systemPanel(fromRoom,0)}],
 ['Motion',prefs.motion?'Reduced':'Full',()=>{prefs.motion=!prefs.motion;applyOptions();systemPanel(fromRoom,1)}]]
 if(!fromRoom&&!state.replay)rows.push(['Save','Checkpoint',()=>{save();notify(failedSave?'Saved for this tab':'Checkpoint saved')}])
 rows.push(['Back','↩',exit])
 page('System',`<div class="rows settings">${rows.map(([txt,value])=>button(txt+'<small>'+value+'</small>')).join('')}</div>
 <div class="manual"><h3>Controls</h3>${sound.nowPlaying?.()?`<p class="musicCredit">${sound.nowPlaying()}</p>`:''}<p>Click or use the arrows and Enter to select. Space continues a conversation. A toggles auto dialogue. M opens your calendar. F9 shows scene timings.</p><p>Walk with WASD. Hold Shift to run. Press E to inspect, or click a marker. V walks to a blue door where available.</p><p>In battle use Q to switch targets. Esc goes back or opens the menu.</p><p>${!fromRoom&&state.replay?'Chapter replay leaves your main save intact.':'Progress saves at each story step. A battle resumes from the start of the fight.'}</p></div>`,exit)
 const list=$('.settings')
 list.querySelectorAll('button').forEach((b,i)=>b.onclick=rows[i][2])
 panel=menu(list,index,null,exit)
}
function confirmPanel(title,desc,yes,onYes,onNo){
 page(title,`<div class="confirm"><p>${desc}</p><div class="rows">${button('Go back')+button(yes)}</div></div>`,onNo)
 const list=$('.confirm .rows');list.firstElementChild.onclick=onNo;list.lastElementChild.onclick=onYes
 panel=menu(list,0,null,onNo)
}
function exitConfirm(){
 confirmPanel('Projector',state.replay?'Leave this replay? Your main save stays where it was.':'Return to the projector room? Your place will be saved. Battles restart at the first turn.','Return to title',()=>{save();room(false)},()=>openPause(7))
}
// Render chapter three from the same geometry and lighting as its playable room.
let theatrePreview
function previewTheatre(){
 if(theatrePreview)return theatrePreview
 const temp=document.createElement('canvas'),w=createWorld(temp,'theatre')
 w.render({actors:[velvetHost(),here('att',1.13,17.26,-2.6)],cam:aimCamera(.4,3.27,7.79,0,2.08,15.8)},2)
 const preview=document.createElement('canvas')
 preview.width=896;preview.height=504
 preview.getContext('2d').drawImage(temp,0,0,896,504)
 w.dispose()
 return theatrePreview=preview
}
function chapters(){
 let current=lastSave?route[lastSave.i].id-1:0
 const exit=closePanel
 page('Chapter select',`<div class="chapters">${story.map((o,i)=>button(`<i>${String(o.id).padStart(2,'0')}</i>${chapterName(o.id)}`)).join('')}</div><div class="reel"></div>`,exit,'selectChapter')
 const root=$('.chapters')
 function highlight(i,b){
  const o=story[i];current=i
  $('.reel').innerHTML=(i===2?'':picture(scenesArt[i]))+`<b>${o.day} &nbsp; / &nbsp; ${o.place}</b><h3>${chapterName(o.id)}</h3><p>Replay from here. Your main save stays where it is.</p><button class="skipDay">Free time &nbsp; / &nbsp; 23 Aug &nbsp; <kbd>F</kbd></button><button class="skipDay skipClass">Class &nbsp; / &nbsp; 27 Aug &nbsp; <kbd>C</kbd></button>`
  if(o.id===7||o.id===9){
    const choices=$('.reel')
    const later=o.id===7
    choices.querySelector('p').textContent=later?'Start with Friday lunch, or jump to the next day.':'Start with the radio show, or jump to lunch.'
    choices.querySelector('.skipDay').innerHTML=(later?'Friday lunch':'Radio show')+' &nbsp; <kbd>↵</kbd>'
    choices.querySelector('.skipClass').innerHTML=(later?'Saturday lunch':'Parents’ call')+' &nbsp; <kbd>L</kbd>'
    choices.querySelector('.skipDay').onclick=()=>fresh(o.id,true)
    choices.querySelector('.skipClass').onclick=()=>fresh(o.id,true,later?'saturday':'parents')
  }else{
  $('.skipDay').onclick=()=>fresh(4,true,true)
  $('.skipClass').onclick=()=>fresh(6,true,'class')
  }
  if(i===2)$('.reel').prepend(previewTheatre())
  b.scrollIntoView({block:'nearest'})
 }
 root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{sound.fx('snap');fresh(i+1,true)})
 panel=menu(root,current,highlight,exit)
 const navigate=panel.key
 panel.key=k=>k==='l'&&[6,8].includes(current)?fresh(current+1,true,current===6?'saturday':'parents'):k==='f'?fresh(4,true,true):k==='c'?fresh(6,true,'class'):navigate(k)
}
document.addEventListener('pointerdown',()=>sound.start(),true)
document.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase()
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return
 if(k==='f9'){e.preventDefault();if(!e.repeat)timingToggle();return}
 sound.start()
 if(e.target.tagName==='INPUT'&&k!=='escape')return
 if([' ','tab','enter','escape','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault()
 if(e.repeat&&(isAction(k)||k==='escape'||k==='p'||screen==='opening'))return
 if(!e.repeat&&!paused&&k==='m'&&screen==='story'&&!active?.ride&&route[state.i].id>=2){openDiary(closePanel);return}
 if(!paused)keys.add(k)
 const handler=paused?panel:active
 if(k==='escape'||k==='p'){
   if(handler?.back)handler.back()
   else if(screen==='story')openPause()
   return
 }
 if(isAction(k)){handler?.action?.();return}
 if(k==='tab'&&(paused||!active?.data)){handler?.key?.(e.shiftKey?'arrowup':'arrowdown');return}
 handler?.key?.(k)
})
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>{keys.clear();active?.blur?.()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){keys.clear();active?.blur?.()}
 timingFreeze(paused||document.hidden)
 sound.hold(paused||document.hidden)
})
