
function answerClass(o){
 const test=campusLessons[o.date]
 const showFeedback=()=>{
   const result=state.classes[o.date]
   const text=[result.right?test.yes:test.no,...(result.right&&test.coda?[test.coda,test.tail]:[])]
   const part=state.interlude.part
   const beat={...o,...line('vale',text[part]),j:2+part}
   setShot(beat)
   const dialogue=talk(beat,()=>{
     if(part+1<text.length){state.interlude.part++;active=showFeedback();save();return}
     advance()
   })
   if(!part){
     const clip=document.createElement('div')
     clip.className='graded'+(result.right?' correct':'')
     clip.textContent=result.right?'Correct   /   Insight +1':'Review    /    '+test.choices[test.correct]
     main.appendChild(clip)
   }
   return dialogue
 }
 if(state.interlude&&state.classes?.[o.date])return showFeedback()
 appendLog('Professor Vale',test.q)
 main.innerHTML=`<div class="lectureQ"><small>Imperial &nbsp; / &nbsp; ${test.title}</small><h2>${test.q}</h2>
   <div class="quizList">${test.choices.map((a,i)=>button('<i>0'+(i+1)+'</i>'+a)).join('')}</div>
   <p>Correct answer &nbsp; ◆ &nbsp; Insight +1</p></div>`
 const list=$('.quizList')
 let answered=false
 list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   if(answered)return
   answered=true
   const right=i===test.correct
   state.classes??={}
   state.classes[o.date]={right,index:i}
   state.interlude={part:0}
   appendLog(state.name||'You',test.choices[i])
   if(right)appendLog(test.title,'Insight +1')
   sound.fx(right?'chime':'tap')
   active=showFeedback();save()
 })
 return menu(list)
}
const beforeSleep={
 22:'The trains shake the glass. There’s a longer gap each time. I count three, then lose my place.',
 23:'I nearly set an alarm for the ward. My thumb still knows which days I’m on.',
 24:'The only post I’ve had in London is from me. Mum would find that funny.',
 25:'The lanyard’s hanging on the door. I can just about read “Student” from here.',
 26:'Kit’s sent a calendar invite for lunch. Location unknown.',
 27:'Eleven seconds. I hold my breath and count them off. Longer than I thought.',
 28:'Wren’s sent a photo of the paper cat on the bus. She’s given him the window seat.',
 29:'I set an alarm for Carnival. Kit’s set one for the radio show on Monday. I set one for that too.',
 30:'I send Kit a full stop. He sends two back.',
 31:'I keep my phone by my ear. At some point the rain stops.'
}
function bedtime(o){
 const next=route[state.i+1]
 const tomorrow=timetable[dayNumber(next.day)]?.[0]||campusLessons[next.date]?.title||'Free morning'
 main.innerHTML=`<div class="bedroom"><canvas class="bedroomArt" aria-label="King Street at night"></canvas>
  <div class="bedFoot"><p>${beforeSleep[o.date]}</p><small>Tomorrow &nbsp; / &nbsp; ${tomorrow}</small>
  <button class="turnIn">Sleep &nbsp; <kbd>↵</kbd></button></div></div>`
 appendLog('Before sleep',beforeSleep[o.date])
 const view=bedsideScene($('.bedroomArt'))
 let last=null,elapsed=0,frame,dead=false
 function draw(ms){
   if(dead)return
   frame=requestAnimationFrame(draw)
   if(paused||document.hidden){last=ms;return}
   if(prefs.motion&&last!==null)return
   if(last!==null&&ms-last<32)return
   elapsed+=last===null?0:Math.min(.092,(ms-last)/1000)
   last=ms
   view.render(prefs.motion?1.45:elapsed)
 }
 draw(performance.now())
 function action(){if(dead)return;sound.fx('tick');advance()}
 $('.turnIn').onclick=action
 const cancel=autoRead?waitClock(5700,action):null
 return {action,stop(){dead=true;cancel?.();cancelAnimationFrame(frame);view.dispose()}}
}
function periodOf(o){
 return o.period??(o.time==='Lunchtime'?1:o.time==='After induction'?0:dailyPeriods.indexOf(o.time))
}
function dayPassage(o){
 const a=route[state.i-1]
 if(!a||o.id<4||o.id>11)return false
 if(o.k==='sleep'){
   const chosen=a.k==='free'?state.activities.at(-1):''
   const source=a.k==='free'?({dinner:'home',phone:'home',run:'park',market:'market'})[chosen]||'imperial':whereAmI(o)
   if(source==='home')return false
   const ride={to:'Hammersmith',day:o.day,time:o.time,short:true,light:'night',west:true,
     bus:source==='market'||source==='park',routeName:'Last stop   /   King Street'}
   save()
   board(ride,()=>play(false,true))
   return true
 }
 const d=dayNumber(o.day),old=dayNumber(a.day),p=Math.max(0,periodOf(o)),was=periodOf(a)
 const wet=wetMornings.has(d),parts=[]
 if(a.k==='sleep'&&old!==d)parts.push({type:'date',ms:2500})
 else if(old===d&&p>was&&was>=0)parts.push({type:'time',ms:1800})
 let cross
 if(a.k==='gossip'&&o.set!=='flat')cross=[a.set==='campus'?'Exhibition Road':'King Street',o.lesson?'Lecture Theatre':o.set==='library'?'Central Library':o.date===25?'Student Hub':'Queen’s Lawn']
 else if(o.lunch===1&&a.lesson)cross=['Lecture Theatre','Queen’s Lawn']
 else if(o.set==='hall'&&a.set==='campus'&&o.id===5)cross=['Queen’s Lawn','Lecture Theatre']
 else if(o.set==='campus'&&a.set==='hall'&&o.k!=='town')cross=['Lecture Theatre','Queen’s Lawn']
 else if(o.set==='campus'&&a.lesson)cross=['Lecture Theatre','Exhibition Road']
 else if(o.k==='town'&&a.lesson)cross=['Lecture Theatre','Queen’s Lawn']
 else if(o.k==='town'&&a.set==='library'&&a.appointment)cross=['Central Library','Queen’s Lawn']
 else if(o.id===6&&o.k==='line'&&o.j===0&&!o.extraDay&&whereAmI(o)==='imperial')cross=['Queen’s Lawn','Central Library']
 if(cross)parts.push({type:'crowd',ms:2530,from:cross[0],to:cross[1]})
 if(!parts.length)return false
 // The induction commute already happened if we just heard students walking in.
 const ride=!o.extraDay&&a.k!=='gossip'?storyJourney(o):null
 save()
 passageSequence(parts,{old,d,p,was,wet},()=>board(ride,()=>play(false,true)))
 return true
}
function passageSequence(parts,{old,d,p,was,wet},finish){
 if(prefs.motion){finish();return}
 const sheet=$('#carriage'),canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 if(!g){finish();return}
 canvas.width=1600;canvas.height=900
 // Freeze the departing screen while the new layer slides across it.
 active?.stop?.()
 if(liveSet)cancelAnimationFrame(liveSet.frame)
 main.inert=control.inert=true;keys.clear()
 $('#transition').className='';$('#transition').replaceChildren()
 sheet.style.transform='';sheet.className='dayPassage';sheet.onanimationend=null
 const skip=document.createElement('button')
 skip.textContent='Skip   »';skip.className='rideSkip'
 sheet.replaceChildren(canvas,skip)
 let i=0,age=0,last=null,frame,dead=false,heard=false,started=null
 function stop(){
   if(dead)return
   dead=true;cancelAnimationFrame(frame)
   sheet.className='';sheet.replaceChildren()
   main.inert=control.inert=false;keys.clear()
 }
 function end(){
   if(dead)return
   stop();active=null
   finish()
   if(!active?.ride)game.classList.add('awake')
 }
 function tick(ms){
   if(dead)return
   if(!document.hidden&&last!==null)age+=clamp(ms-last,0,100)
   last=ms
   if(age>=parts[i].ms){
     if(++i>=parts.length){end();return}
     heard=false;age=0
   }
   const part=parts[i],t=age/part.ms
   if(!age&&part!==started){
     started=part
     sheet.setAttribute('aria-label',part.type==='date'?dayStamp(d):part.type==='time'?dailyPeriods[p]:'Walking to '+part.to)
     if(part.type==='date')sound.change('silence')
     if(part.type==='crowd')sound.fx('campus')
     if(part.type==='time')sound.fx('date')
   }
   if(t>.22&&!heard){
     heard=true
     if(part.type==='date')sound.fx('pageTurn')
   }
   if(part.type==='crowd')crossingArt(g,1600,900,t,part.from,part.to,wet)
   else almanacArt(g,1600,900,t,old,d,was,p,{wet})
   frame=requestAnimationFrame(tick)
 }
 skip.onclick=end;active={ride:true,passage:parts,action:end,back:end,stop}
 tick(performance.now())
}
