// A walk and a class fit before an existing slot. Only completed activities
// cost free time. A lead always corresponds to something reachable that day.
const wetMornings=new Set([25,27])
const campusDays={
 25:['screen','flowers','proof'],26:['foyer','screen','fleet'],
 27:['doubles','post','vinyl'],28:['dial','foyer','doubles']
}
const campusRumours={
 screen:['Do we have to have made a film to join Film Society?',
  'God, no. They let me in and I thought the projector was a coffee machine.',
  'Does it cost anything?','Just turn up at Imperial. They’ll put you on the door if you’re skint.'],
 foyer:['You know the bloke with the watch chain?','The one who looks like he owns the place?',
  'Professor Vale. He has his tea on Queen’s Lawn after four. You can just go and sit with him.',
  'That would’ve saved me three weeks of drafting an email.'],
 doubles:['Did that boy from induction ever find a fourth?',
  'Kit? He’s still asking. Hyde Park, by the courts. He brings the rackets.',
  'I told him I’d never played.','So did I. Apparently that makes us quite evenly matched.'],
 dial:['You’ve got your radio voice on again.','I haven’t. Have I?',
  'You just thanked the bus driver for joining us this afternoon.',
  'Wren’s mixing sound in Central Library later. Go and help her, see what it does to you.'],
 fittings:['You know the crown from Carnival? All those little gold mirrors?',
  'The girl who made it’s doing fittings on Portobello Road.',
  'I can’t sew.','She needs someone to stand still while she pins the hem. I got the giggles.'],
 proof:['Your name’s in the paper.','What? Where?',
  'Under corrections. Aldgate Press in Whitechapel. They need a hand checking the next run.',
  'Right. Start by telling them there’s only one L in my surname.'],
 fleet:['Is that a boat in your bag?','It was. The mast’s in my other bag.',
  'The lady at the Serpentine lends them out, you know. There’s a race later.',
  'I might walk round to Hyde Park. See how the professionals do it.'],
 flowers:['You’re carrying those all the way in?','I helped at the florist’s on King Street. She let me keep the bent ones.',
  'Are they still after people?','Pop in this afternoon. Hammersmith, just up from the station.'],
 post:['I’ve had a postcard from my brother. He lives upstairs.',
  'Sweet of him.','He’s asking for his phone charger back.',
  'There’s a postbox on King Street. Write back and say no.'],
 vinyl:['Do you know the boy with the cello on King Street?','Alfie? He lives above my aunt.',
  'She says he plays the same record all the time.','You should hear him sing along. He lets you do the harmony.']
}
const campusLessons={
 27:{title:'The NHS',lead:'A quick one before coffee, since half of you look like you need it.',
  q:'In which year was the NHS founded?',choices:['1948.','1918.','1965.'],correct:0,
  yes:'Correct. Three years after a war, a broke country decided that health should be free at the point of use.',
  no:'1948. Write it on your hand if you must. It’s the most important date on this course.',
  coda:'Remarkable, really. I remember thinking so at the time.',tail:'Thinking so when I first read about it, I mean.'},
 28:{title:'Clinic seminar',lead:'The clinic’s waiting room is empty. Our report says the queues have gone. Do we publish?',
  q:'What’s missing from the waiting-room count?',choices:['The number of chairs.','People who couldn’t book.','The length of each appointment.'],correct:1,
  yes:'Quite. Our receptionist took ninety calls before lunch. We only had twelve appointments.',
  no:'We forgot the people who couldn’t get a booking. They’re missing from every count in this report.'},
 32:{title:'Patient pathways',lead:'Our patient’s bus journey takes twenty minutes. She still needs an hour to get to the clinic.',
  q:'What should the team measure?',choices:['The posted timetable.','The quickest journey.','The whole trip, door to door.'],correct:2,
  yes:'Precisely. You can lose a good deal of time in the space between two lines on a map.',
  no:'Start at her front door. Stop at reception. Then work out where the other forty minutes went.'},
 33:{title:'Group work',lead:'Two wards. Six patients came back to the first. Nine to the second.',
  q:'Which ward had the higher readmission rate?',choices:['The first.','We need the discharge totals.','The second.'],correct:1,
  yes:'Exactly. Six out of ten is quite different from nine out of a hundred.',
  no:'We need the number discharged from each ward. Six out of ten is more than nine out of a hundred.'},
 35:{title:'Friday presentation',lead:'Your group’s managed to shorten the queue. One last question before you present.',
  q:'What would tell you if the visit helped?',choices:['Ask the patient afterwards.','Count completed forms.','Check the queue again.'],correct:0,
  yes:'Do that. Take the answer seriously, even if it spoils your lovely graph.',
  no:'All that tells me is how well we run a waiting room. Save a space for the patient’s answer.'}
}
function addCampusDays(rows){
 const next=[]
 for(const row of rows){
   const d=dayNumber(row.day),prev=next.at(-1)
   if(d>=23&&d<=32&&prev?.day!==row.day){
     const date=d-1
     next.push({added:true,extraDay:true,id:prev.id,k:'sleep',j:0,day:dayStamp(date),date,period:2,time:'Late night',
        set:'flat',group:[],place:'King Street  ·  Bedroom',score:({27:'libraryMystery',31:'hyouka'})[date]||'stars'})
     const base={added:true,extraDay:true,id:row.id,j:0,day:row.day,date:d,period:0,time:'Morning',score:'school'}
     if(d<=30&&campusDays[d]){
       next.push({...base,k:'gossip',time:'Early morning',set:[25,33].includes(d)?'hammersmith':'campus',
         place:[25,33].includes(d)?'King Street  ·  On the way in':'Imperial  ·  On the way in',group:[],
         appointment:timetable[d]?.[0]||campusLessons[d]?.title||'Morning at Imperial'})
     }
     if(d<=30&&campusLessons[d]){
       const lesson=campusLessons[d],session={...base,lesson:true,group:['kit','vale'],set:'hall',
         place:'Imperial  ·  '+lesson.title,appointment:lesson.title}
       next.push({...session,...line('vale',lesson.lead)},{...session,k:'quiz',j:1,t:lesson.q})
     }
   }
   if(row.appointment&&row.set==='hall'&&campusLessons[d]){
     next.push({...row,group:['kit','vale'],lesson:true})
   }else next.push(row)
 }
 return next
}
function overheardPlan(o){
 const dates=route.slice(state.i+1).filter(r=>r.date===o.date&&r.k==='town')
 for(const id of [...new Set([...campusDays[o.date],...Object.keys(campusRumours)])]){
   const event=outings.find(a=>a.id===id)
   const slot=dates.find(r=>availableAt(r,event.area).includes(event))
   if(slot)return {id,period:slot.period,date:o.date}
 }
 return {date:o.date,period:0,id:''}
}
function tipFor(o){
 const lead=state.tips?.[o.date]
 if(!lead?.id)return null
 const a=outings.find(a=>a.id===lead.id)
 return a&&availableAt(o,a.area).includes(a)?a:null
}
function hearStudents(o){
 const tip=state.chatter??={...overheardPlan(o),at:-1}
 const event=outings.find(a=>a.id===tip.id)
 const lines=campusRumours[tip.id]||['Why are you walking so fast?','I thought you knew where we were going.','Oh, brilliant. We’ve gone round twice.']
 const labels=['Girl in ochre','Girl in teal']
 main.innerHTML=`<section class="world commute ${o.set}"><canvas class="overheardStage" aria-label="Students walking to Imperial"></canvas><div class="shading"></div></section>
  <div class="earshot"></div>`
 const view=commuteView($('.overheardStage'),wetMornings.has(o.date),o.set)
 const ui=$('.earshot')
 let done=false,stopAuto
 function leave(){
   if(done)return
   done=true;delete state.chatter;advance()
 }
 function present(){
   stopAuto?.()
   const n=tip.at,index=n%2
   view.speaker(n<0||n>=lines.length?-1:index)
   if(n<0){
     ui.innerHTML=`<div class="earPrompt"><small>Overheard &nbsp; / &nbsp; ${o.set==='hammersmith'?'King Street':'Exhibition Road'}</small>
        <button class="hearIt"><b>♪</b> Listen <kbd>↵</kbd></button><button class="carryOn">Keep walking <kbd>S</kbd></button></div>`
     $('.hearIt').onclick=action;$('.carryOn').onclick=leave
   }else if(n<lines.length){
     appendLog(labels[index],lines[n])
     ui.innerHTML=`<button class="campusSpeech student${index}"><span>${labels[index]}</span>
       <p>${escapeHTML(lines[n])}</p><i>◆</i></button>`
     $('.campusSpeech').onclick=action
   }else if(event){
     const label=districts[event.area].title+'   /   '+dailyPeriods[tip.period]
     state.tips??={}
     if(!state.tips[o.date]){state.tips[o.date]={id:event.id,period:tip.period};sound.fx('note')}
     appendLog('Overheard',event.title+' · '+label)
     ui.innerHTML=`<button class="leadSlip"><small>Overheard &nbsp; ◆ &nbsp; Added to the map</small><strong>${event.title}</strong>
       <span>${label}</span><i>Continue &nbsp; ↵</i></button>`
     $('.leadSlip').onclick=action
   }else return leave()
   if(n>=0){
     const auto=document.createElement('button')
     auto.className='autoRead';auto.innerHTML=(autoRead?'❚❚ Auto':'▸ Auto')+' <kbd>A</kbd>'
     auto.onclick=()=>{autoRead=!autoRead;present()}
     ui.appendChild(auto)
     if(autoRead)stopAuto=waitClock(n===lines.length?2600:1580+lines[n].split(' ').length*300,action)
   }
   save()
 }
 function action(){
   if(done)return
   if(tip.at>=lines.length)return leave()
   tip.at++;sound.fx('tap');present()
 }
 present()
 return {action,key(k){if(k==='s'&&tip.at<0)leave();if(k==='a')$('.autoRead')?.click()},
   stop(){done=true;stopAuto?.();view.stop()}}
}
