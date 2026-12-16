// Combat state is local to the encounter. Checkpoints always start a fresh attempt.
function squad(){
 const has=id=>state.activities.includes(id)
 const create=(name,face,persona,hp,sp)=>({name,face,persona,hp,max:hp,sp,cap:sp,guard:false,spark:false})
 const doc=create(state.name||'Doctor','mask','jivaka',86+12*has('run')+2*lifeRank('Care'),18+4*has('notes')+lifeRank('Insight'))
 const kit=create('Kit','wolf','shuck',91,16)
 doc.spark=has('pod')
 return [doc,kit]
}
function enterBattle(o){
 const boss=o.boss,team=squad().slice(0,boss?2:1)
 const foes=(boss?[['The Hollow • Kit’s Shadow',244]]:[['Fog Wisp A',41],['Fog Wisp B',49]]).map(([name,hp])=>({name,hp,max:hp,known:false}))
 const lesson=boss?[
  ['skill','Use Jivaka’s Kindle to light your match.'],
  ['skill','Kit’s turn. Use Crosswind to light his match.'],
  ['bonfire','Both matches are lit. Join forces with BONFIRE.']
 ]:[
  ['attack','Attack a Wisp. A standard hit restores 3 SP.'],
  ['diagnose','Diagnose reveals a weakness without using a turn.'],
  ['skill','Pick Skill, then Kindle. Fire lights a spark.'],
  ['ignite','Use IGNITE to spend your spark and hit all Shadows.']
 ]
 let phase=0,target=0,turn=0,round=1,locked=false,cancel=null,submenu=false,nav=null,finished=false,over=false,dead=false
 let feedback='',extraHit=0
 const has=id=>state.activities.includes(id),hp=n=>Math.round(n.hp/n.max*100),alive=n=>n.hp>0
 const actor=()=>team[turn]
 const foe=()=>foes[target]
 const prompt=()=>lesson[phase]?.[0]
 const trained=()=>phase>=lesson.length
 const linked=()=>boss&&team.every(p=>p.spark&&alive(p))
 const charged=()=>boss&&round%3===0
 const data=()=>({team,foes,round})
 sound.change('battle');atmos.innerHTML=motes(34)
 main.innerHTML=`<div class="fight ${boss?'boss':''}"><canvas id="battleCanvas"></canvas><div class="arena"></div><div class="enemies"></div>
 <div class="battleTitle"></div><div class="party"></div><div class="commands"></div><div class="during"></div>
 <div class="result"></div></div>`
 const stage=battleSet(boss,team,foes)
 const hint=$('.during'),arena=$('.enemies'),order=$('.commands'),party=$('.party'),result=$('.result')
 function paint(){
  $('.battleTitle').innerHTML=`<span>${boss?'SHADOW':'AMBUSH'}</span><b>Round ${String(round).padStart(2,'0')}</b>`
  arena.innerHTML=foes.map((f,i)=>`<button class="enemy e${i} ${i===target?'aim':''}" ${!alive(f)?'hidden':''}>
   <div><b>${f.name}</b><span class="bar"><i style="width:${hp(f)}%"></i></span>
   <small>${f.hp} / ${f.max} &nbsp; ${f.known?(boss?'FIRE + WIND':'WEAK • FIRE'):''}</small></div></button>`).join('')
  arena.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>choose(i))
  party.innerHTML=team.map((p,i)=>`<div class="unit ${i===turn?'lead':''} ${p.hp?'':'fallen'}">
   <span>${picture(p.face)}</span><article><strong>${escapeHTML(p.name)}</strong><small>${p.guard?'GUARD':p.spark?'◆ LIT':'◇'}</small>
   <div>HP ${p.hp} <b>SP ${p.sp}</b></div><div class="bar"><i style="width:${hp(p)}%"></i></div></article></div>`).join('')
 }
 function choose(i){
  if(locked||over||!alive(foes[i]))return
  sound.fx('tick');target=i;paint()
 }
 const commandText={
  attack:'Hit one Shadow and recover 3 SP.',
  skill:'Summon your Persona or tend a wound.',
  diagnose:'Check the target’s weakness. Free action.',
  guard:'Halve incoming damage and recover 5 SP.',
  ignite:'Spend a spark. Hit every Shadow.',
  bonfire:'Consume two sparks for a combined attack.',
  spell:'4 SP  /  Elemental damage and a spark.',
  heal:'5 SP  /  Heal the party, including fallen allies.',
  back:'Return to commands.'
 }
 const intro=()=>phase<lesson.length?lesson[phase][1]:charged()?'The Hollow is charging. Guard or finish it this round.':linked()?'Two sparks ready. BONFIRE is available.':'Q / Tab  ·  Change target'
 function message(help=''){
  hint.innerHTML=`<p>${escapeHTML(feedback||help)}</p><strong>${escapeHTML(intro())}</strong>`
 }
 function controls(preferred=0){
  const p=actor()
  const rows=submenu?[
   ['spell',turn?'Crosswind':'Kindle',p.sp>=4],
   ['heal','Mend',p.sp>=5&&trained()],['back','Back',true]
  ]:[
   ['attack','Attack',true],['skill','Skill',true],['diagnose','Diagnose',true],
   ['guard','Guard',true],['ignite','Ignite',p.spark],
   ...(boss?[['bonfire','Bonfire',linked()]]:[])
  ]
  order.innerHTML=rows.map(([id,label,enabled],i)=>{
    const available=enabled&&(submenu||!prompt()||id===prompt())
    return `<button class="cmd-${id}" data-cmd="${id}" ${available?'':'disabled'}><i>${i+1}</i>${label}</button>`
  }).join('')
  order.querySelectorAll('button').forEach(b=>b.onclick=()=>act(b.dataset.cmd))
  nav=menu(order,preferred,(_,b)=>message(commandText[b.dataset.cmd]))
 }
 function later(ms,fn){cancel=waitClock(ms,()=>{if(!dead)fn()})}
 function popupDamage(i,val,partyHit=false){
  const obj=(partyHit?party:arena).children[i]
  if(!obj)return
  obj.classList.add('impact')
  const dmg=document.createElement('em');dmg.textContent=val;dmg.className='dmg';obj.appendChild(dmg)
 }
 function cutIn(who,word){
  result.innerHTML=`<div class="cut ${who}">${picture(who)}${word==='BONFIRE'?picture('shuck','twin'):''}<strong>${word}</strong></div>`
 }
 function act(cmd){
  if(locked||over)return
  if(cmd==='back'){submenu=false;controls();return}
  if(prompt()&&cmd!==prompt()&&!(prompt()==='skill'&&cmd==='spell'))return
  if(cmd==='skill'){submenu=true;feedback='';sound.fx('tap');controls();return}
  if(cmd==='diagnose'){
   foe().known=true;feedback=boss?'The Hollow  /  Fire and wind feed BONFIRE.':'Fog Wisp  /  Weak to fire. Kindle will light your match.'
   if(prompt())phase++
   paint();sound.fx('note');controls();return
  }
  const p=actor()
  if(cmd==='ignite'&&!p.spark||cmd==='bonfire'&&!linked()||cmd==='spell'&&p.sp<4||cmd==='heal'&&p.sp<5)return
  const usedLesson=!!prompt()
  if(usedLesson)phase++
  locked=true;order.innerHTML='';submenu=false
  const skillDamage=has('phone')?4:0
  let amount=0,all=false,delay=780
  switch(cmd){
   case 'attack':amount=13+(turn?3:lifeRank('Nerve'))+(has('market')?3:0);p.sp=Math.min(p.cap,p.sp+3);feedback='Attack  /  +3 SP';sound.fx('hit');break
   case 'guard':p.guard=true;p.sp=Math.min(p.cap,p.sp+5);feedback='Guard  /  +5 SP';sound.fx('chime');break
   case 'spell':
    p.sp-=4;amount=(boss?26:23)+skillDamage;p.spark=true
    feedback=(turn?'Crosswind':'Kindle')+'  /  Match lit';delay=1450
    cutIn(p.persona,turn?'BLACK SHUCK':'JIVAKA');sound.fx('ignite');break
   case 'heal':
    p.sp-=5
    for(const friend of team)friend.hp=Math.min(friend.max,friend.hp+28+8*has('dinner'))
    feedback='Mend  /  The party recovers.';sound.fx('heal');break
   case 'ignite':p.spark=false;amount=30+skillDamage;all=true;feedback='IGNITE  /  All Shadows';cutIn(p.persona,'IGNITE');sound.fx('ignite');delay=1450;break
   case 'bonfire':team.forEach(p=>p.spark=false);amount=88+skillDamage;all=true;feedback='BONFIRE  /  A single flame';cutIn('jivaka','BONFIRE');sound.fx('bonfire');delay=1700;break
  }
  if(amount)stage.move(turn,cmd==='bonfire',false,cmd,target)
  if(usedLesson&&cmd==='spell'&&!boss)foe().known=true
  paint();message()
  for(let i=0;i<foes.length;i++)if(amount&&alive(foes[i])&&(all||i===target)){
   foes[i].hp=Math.max(0,foes[i].hp-amount);popupDamage(i,'−'+amount)
  }
  const a=(cmd==='bonfire'?team.map(v=>v.name).join(' + '):p.name)
  appendLog(a,feedback+(amount?'  ·  '+amount+' damage.':''))
  later(delay,()=>{
   result.innerHTML=''
   if(!foes.some(alive)){finish(true);return}
   if(!alive(foe()))target=foes.findIndex(alive)
   let next=team.findIndex((v,i)=>i>turn&&alive(v))
   if(next>=0){turn=next;unlock()}else retaliate()
  })
 }
 function unlock(){locked=false;feedback='';paint();controls()}
 function retaliate(){
  stage.move(-1,false,true)
  const strong=charged()
  const living=foes.filter(alive).length
  feedback=boss?(strong?'Last toll  /  Heavy damage':'Midnight howl  /  Both allies'):'Cold mist  /  '+living+' Wisp'+(living>1?'s':'')
  sound.fx('hit');message();paint()
  team.forEach((p,i)=>{
   if(!alive(p))return
   const hit=Math.ceil((boss?(strong?39:14+i*2):living*4)*(p.guard?.5:1))
   p.hp=Math.max(0,p.hp-hit);p.guard=false;popupDamage(i,'−'+hit,true)
  })
  later(830,()=>{
   if(!team.some(alive)){finish(false);return}
   round++;turn=team.findIndex(alive);unlock()
  })
 }
 function finish(won){
  over=true;locked=false;finished=won;paint();hint.innerHTML='';order.innerHTML=''
  sound.change('midnight');sound.fx(won?'win':'fall')
  result.innerHTML=`<div class="victory"><h2>${won?(boss?'Together':'Awakened'):'Lights out'}</h2>
   <p>${won?(boss?'The Hollow releases Kit.':'The station falls quiet.'):'The clock returns to the start of the fight.'}</p>
   ${button(won?'Continue  ◆':'Retry battle  ↻','solid')}</div>`
  $('.victory button').onclick=()=>{if(won){appendLog('Battle',boss?'Kit’s Shadow was defeated.':'The Wisps dispersed.');advance()}else play()}
 }
 paint();controls()
 return {data,action(){if(over){$('.victory button').click()}else if(!locked)nav.action()},
  key(k){
   if(locked||over)return
   if(k==='tab'||k==='q'){choose((target+1)%foes.length);return}
   if(/^[1-6]$/.test(k)){order.children[+k-1]?.click();return}
   nav.key(k)
  },back(){if(submenu){act('back')}else openPause()},stop(){dead=true;cancel?.();stage.stop()}}
}
