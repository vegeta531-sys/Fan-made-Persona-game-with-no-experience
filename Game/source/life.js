// One monotonic calendar, local to the story. 32 is 1 September, regardless of the OS clock.
const dailyPeriods=['Morning','Afternoon','Evening']
const dayStamp=n=>['SAT','SUN','MON','TUE','WED','THU','FRI'][(n-1)%7]+' '+String(n>31?n-31:n).padStart(2,'0')+(n>31?' SEP':' AUG')
function dayNumber(s){
 const [_,n,m]=s.split(' ')
 return m==='SEP'?31+Number(n):m==='AUG'?Number(n):20
}
const districts={
 home:{title:'Hammersmith',street:'King Street',set:'hammersmith',short:'W6'},
 imperial:{title:'South Kensington',street:'Imperial College',set:'campus',short:'SW7'},
 park:{title:'Hyde Park',street:'The Serpentine',set:'park',short:'W2'},
 market:{title:'Notting Hill',street:'Portobello Road',set:'carnival',short:'W11'},
 east:{title:'Whitechapel',street:'Aldgate Press',set:'print',short:'E1'}
}
const districtIDs=Object.keys(districts)
const timetable={
 22:['Heathrow','Move into the flat','Call home'],
 26:['Induction at Imperial'],
 27:[null,'Library deadline'],
 28:[null,null,'Plans with friends'],29:[null,null,'Plans with friends'],
 30:['Notting Hill Carnival',null,'Head home with Kit'],
 31:['Wren’s breakfast show','Lunch with Kit & Wren','Leave the evening free'],
 32:['Check the course chat','South Kensington','East London']
}
// Short, fixed appointments break up the free days. No one arrives before their introduction.
const appointments={
 24:['Proof of address','flat','alf',[
  ['alf','There’s a letter for you. How’ve you got post already?'],
  ['doc','I wrote it to myself. Needed proof of address.'],
  ['alf','And?'],
  ['doc','They want a proper letter. This is the letter telling me that.'],
  ['alf','There you go, then.']]],
 25:['Collect your ID','campus','',[
  ['','They hand me a lanyard. I look down at my photograph.'],
  ['','For the first time in six years, it just says “Student”.'],
  ['ma','Send me a picture. One where we can see your whole face.'],
  ['doc','How did you know?'],
  ['ma','I’ve got the other six.']]],
 28:['Clinic seminar','hall','kit',[
  ['kit','Did you see the assignment? We’ve got to get a patient across London in half an hour.'],
  ['doc','Where’s she starting from?'],
  ['kit','Doesn’t say.'],
  ['doc','Does she have to go?'],
  ['kit','One minute. I’m writing that down as my idea.']]]
}
for(const [d,[title]] of Object.entries(appointments))timetable[d]=[title,...(timetable[d]||[]).slice(1)]
function londonCalendar(script){
 const list=[]
 const append=(d,p)=>{
   const id=d<26?4:d<27?5:d<28?6:d<30?7:8
   const base={id,day:dayStamp(d),time:dailyPeriods[p],date:d,period:p,score:p<2?'school':'stars',place:'London',group:[],set:'flat',extraDay:true}
   if(p===0&&appointments[d]){
     const [title,set,who,lines]=appointments[d]
     const group=who?[who]:[]
     for(const [j,[s,t]] of lines.entries())list.push({...base,...line(s,t),j,set,group,place:title,appointment:title})
   }else if(!timetable[d]?.[p])list.push({...base,k:'town',j:p})
 }
 const days=(from,to)=>{for(let n=from;n<=to;n++)for(let p=0;p<3;p++)append(n,p)}
 script.forEach((o,scriptIndex)=>{
   if(!o.j){
     if(o.id===5)days(23,25)
     if(o.id===6){append(26,1);append(26,2);append(27,0)}
     if(o.id===7){append(27,2);append(28,0)}
   }
   // Lunch fits between the morning and afternoon slots. The two booked
   // evenings stay distinct, and Mina becomes available after her introduction.
   const prev=script[scriptIndex-1]
   if(o.lunch===2&&prev.lunch!==2)append(29,0)
   if(o.id===7&&prev.lunch&&!o.lunch)append(dayNumber(prev.day),1)
   if(o.id===8&&o.set==='hammersmith'&&prev.set==='carnival')append(30,1)
   // The same daytime cue spans the walk, the people met en route and the map.
   // Leave Carnival, the investigation and the supernatural cues to the story.
   const daytime=o.id>=4&&o.id<=6&&o.score==='day'&&o.time!=='Evening'
   const evening=o.time==='Evening'&&o.score==='day'
   list.push({...o,score:daytime?'school':evening?'stars':o.score,scriptIndex})
 })
 return list
}
const route=addCampusDays(londonCalendar(scriptRoute))
function diaryDay(){return dayNumber(route[state.i].day)}
function visits(){return state.visits||[]}
function visitsTo(id){return visits().filter(v=>v.id===id).length}
function lifeStats(){
 const stats={Care:0,Insight:0,Nerve:0}
 for(const v of visits())if(v.stat in stats)stats[v.stat]++
 for(const q of Object.values(state.classes||{}))if(q.right)stats.Insight++
 return stats
}
function lifeRank(k){return Math.min(3,Math.floor(lifeStats()[k]/3))}
function lifeFriends(){
 const i=state.i
 return ['alf','kit','vale','wren','mina'].filter(key=>i>=route.findIndex(o=>o.s===key)).map(key=>{
   const a=outings.find(a=>a.who===key),points=visitsTo(a.id)
   return {key,name:key==='mina'&&i>=route.findIndex(o=>o.realName)?'Mina':names[key],points,max:a.scenes.length}
 })
}
function diarySlots(d){
 return dailyPeriods.map((_,p)=>{
   const v=visits().find(v=>v.date===d&&v.period===p)
   if(v)return v.title
   if((d===28||d===29)&&p===2&&state.activities[d-28])return activities.find(a=>a.id===state.activities[d-28]).title
   if(d===31&&state.notes.includes('missing'))return ['Find Wren','Queen’s Lawn',state.notes.includes('nell')?'Whitechapel':'Check in with Kit'][p]
   if(d===32&&state.notes.includes('rumour'))return ['College radio','Put up posters','The last train'][p]
   if((d===28||d===29)&&p===1)return 'Free after lunch'
   const current=route[state.i]
   if(current.date===d&&current.period===p&&state.town?.chosen)return outings.find(a=>a.id===state.town.chosen).title
   if(d===27&&p===0)return d<diaryDay()?'The NHS':'Free after class'
   return timetable[d]?.[p]||(d<diaryDay()?'Time off':'Free time')
 })
}
function whereAmI(o){
 if(state.town?.location)return state.town.location
 const prev=route[state.i-1]
 if(o.k==='free')return 'imperial'
 if(!prev||o.day!==prev.day)return 'home'
 if(prev.k==='town')return visits().at(-1)?.area||'home'
 return ({lunch:'imperial',hall:'imperial',library:'imperial',campus:'imperial',evening:'imperial',carnival:'market',street:'east',park:'park'})[prev.set]||'home'
}
function availableAt(o,area){
 return outings.filter(a=>a.area===area&&a.from<=o.date&&a.until>=o.date&&a.periods.includes(o.period)
   &&visitsTo(a.id)<a.scenes.length&&!visits().some(v=>v.date===o.date&&v.id===a.id))
}
function nextBooking(){
 const next=route.slice(state.i+1).find(o=>!['town','sleep','gossip'].includes(o.k))
 return next?{day:next.day,time:next.time,title:next.appointment||({5:'Induction at Imperial',6:'Central Library',7:next.lunch?'Lunch with Kit & Wren':'Plans with friends',8:next.set==='carnival'?'Carnival with Kit':'Home with Kit',9:'Wren’s breakfast show'})[next.id]||chapterName(next.id)}:null
}
function rest(o,all){
 const n=state.i
 let end=n+1
 if(all)while(route[end]?.k==='town'&&route[end].date===o.date)end++
 const now=route[end],label=now.k==='sleep'?'Turn in for the night':end-n>1?'Rest until '+now.time.toLowerCase():'Rest this '+o.time.toLowerCase()
 confirmPanel(label,'Time will pass to '+now.day+' · '+now.time+'. You won’t earn a stat point.','Rest',()=>{
   closePanel()
   state.visits??=[]
   for(let i=n;i<end;i++)state.visits.push({title:'Rest at home',area:'home',date:route[i].date,period:route[i].period})
   state.i=end-1
   advance()
 },closePanel)
}
function town(o){
 const plan=state.town??={location:whereAmI(o)}
 if(plan.chosen){
   const a=outings.find(a=>a.id===plan.chosen)
   const visit=visitsTo(a.id),rows=a.scenes[visit]
   const [s,t]=rows[plan.line]
   const beat={...o,...line(s,t),set:a.set,place:a.place,j:plan.line,group:a.who?[a.who]:[],realName:a.who==='mina'}
   setShot(beat);dashboard(beat)
   return talk(beat,()=>{
     if(plan.line+1<rows.length){plan.line++;play();return}
     ;(state.visits??=[]).push({date:o.date,period:o.period,id:a.id,title:a.title,stat:a.stat,area:a.area})
     const n=lifeStats()[a.stat],bond=a.who?'   /   '+(a.who==='mina'?'Mina':names[a.who])+'  '+(visit+1)+' / '+a.scenes.length:''
     const reward=a.stat+' +1'+([3,6,9].includes(n)?'    Rank '+lifeRank(a.stat):'')+bond
     appendLog(a.title,reward)
     advance();sound.fx('note');notify(reward)
   })
 }
 if(plan.roam)return walkDistrict(o,plan)
 return londonMap(o,plan)
}
function goDistrict(o,plan,area,a=null){
 const ride=districtJourney(o,area)
 const across=!ride&&!prefs.motion&&area==='imperial'&&o.period!==2&&a&&['library','hall','campus'].includes(a.set)
 const from=plan.location==='park'?'Hyde Park':a?.set==='campus'?'Exhibition Road':'Queen’s Lawn'
 plan.location=area;plan.area=area;plan.roam=!a;plan.chosen=a?.id;plan.line=0
 delete state.walk;save()
 if(across){
   const to=({hall:'Film Society',library:'Central Library',campus:'Queen’s Lawn'})[a.set]
   passageSequence([{type:'crowd',ms:2530,from,to}],{wet:wetMornings.has(o.date)},()=>play())
   return
 }
 if(!ride||prefs.motion)shutter()
 board(ride,()=>play())
}
function walkDistrict(o,plan){
 const id=plan.location,d=districts[id],available=availableAt(o,id)
 const spots={vinyl:[0,20.8],post:[-2.62,15.1],flowers:[2.76,10],doubles:[-2.42,13],fleet:[2.7,6.9],
   proof:[0,20.22],screen:[5.23,16.12],dial:[-5.54,9],foyer:[2.63,7.2],fittings:[-2.46,10.1]}
 const points=available.map(a=>[...spots[a.id],a.title,'',null,true])
 points.push([0,2.91,'London map'])
 const view={goal:d.title,tip:'Free time',points}
 const leave=i=>{
   plan.roam=false;plan.area=id;plan.focus=available[i]?.id;delete state.walk
   play()
 }
 dashboard({...o,place:d.street})
 return enterWalk({...o,area:d.set,place:d.street,roam:view},leave)
}

// The map selects a district first, then one of its activities or a free walk.
// Only the last line of a visit commits the time and the stat point.
function londonMap(o,plan){
 clearSet();setBg('')
 game.dataset.set='cityMap'
 const book=nextBooking(),lead=tipFor(o)
 const origin=plan.location
 let region=plan.area||origin,expanded=!!plan.focus,nav,raf,last=-1,dead=false
 const pins=districtIDs.map(id=>{
  const d=districts[id],count=availableAt(o,id).length
  return `<button class="mapPin" data-district="${id}" aria-label="${d.title}, ${count} activities">
   <i>${id===origin?'◆':count>0?'+':'○'}</i><b>${d.title}</b></button>`
 }).join('')
 main.innerHTML=`<div class="cityView">
   <canvas id="city" aria-label="London along the Thames"></canvas><div class="skyPrint"></div>
   <div class="pinBoard">${pins}</div>
   <section class="borough"><div class="mapHead"><small>LONDON &nbsp; / &nbsp; 2026</small><h1>City map</h1></div>
   <div class="boroughList"></div></section>
   <div class="when"><b>${o.day.slice(4,6)}</b><span>${o.day.slice(7)}<br>${o.day.slice(0,3)}</span><em>${o.time}</em></div>
   <div class="mapNote"></div>
   ${lead?`<button class="mapLead"><small><kbd>G</kbd> Overheard &nbsp; / &nbsp; ${districts[lead.area].short}</small><b>${lead.title}</b></button>`:''}
   <div class="booking"><small>Next up</small><strong>${book.title}</strong><span>${book.day} &nbsp; / &nbsp; ${book.time}</span></div>
   <div class="cityFooter"><button class="mapDiary"><kbd>M</kbd> Calendar</button>
    <button class="mapRest"><kbd>T</kbd> ${o.period===2?'Go to bed':'Rest'}</button>
    ${route[state.i+1]?.k==='town'&&route[state.i+1].date===o.date?'<button class="mapSleep">'+(route.slice(state.i+1).find(r=>r.k!=='town')?.k==='sleep'?'End day':'Rest until plans')+'</button>':''}
    <button class="mapPause"><kbd>Esc</kbd> Menu</button></div>
   </div>`
 const map=londonAtlas($('#city')),buttons=[...main.querySelectorAll('.mapPin')],list=$('.boroughList'),hint=$('.mapNote')
 const showLead=()=>{if(lead){plan.focus=lead.id;district(lead.area)}}
 if(lead)$('.mapLead').onclick=showLead
 const diary=()=>openDiary(closePanel)
 $('.mapDiary').onclick=diary
 $('.mapRest').onclick=()=>rest(o,false)
 if($('.mapSleep'))$('.mapSleep').onclick=()=>rest(o,true)
 $('.mapPause').onclick=()=>openPause()
 function render(ms){
   if(dead)return
   raf=requestAnimationFrame(render)
   if(paused||document.hidden||ms-last<30&&last>=0)return
   last=ms
   const positions=map.render(region,o.time,ms*.001,prefs.motion)
   buttons.forEach((button,i)=>{
     const [x,y]=positions[districtIDs[i]]
     button.style.left=x+'%';button.style.top=y+'%'
   })
 }
 function locate(id){
   region=plan.area=id
   buttons.forEach(b=>b.classList.toggle('selected',b.dataset.district===id))
 }
 function district(id){
   locate(id);expanded=true
   const d=districts[id],acts=availableAt(o,id),focus=acts.findIndex(a=>a.id===plan.focus)
   delete plan.focus
   const walk=button('<span>Walk around'+(id==='home'?'<small>Velvet Room door · V</small>':'')+'</span><em>Free</em>','walkHere')
   list.innerHTML=`<button class="toCity">‹ &nbsp; ${d.title}</button><div class="visitChoices">`+acts.map(a=>{
      const n=visitsTo(a.id)
      return button(`<span>${a.title}<small>${a.place} &nbsp; · &nbsp; Visit ${n+1}/${a.scenes.length}</small></span><em>${a.stat} +1</em>`,'visit')
   }).join('')+walk+'</div>'
   const visitsList=$('.visitChoices')
   $('.toCity').onclick=browse
   visitsList.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>goDistrict(o,plan,id,acts[i]))
   nav=menu(visitsList,Math.max(focus,0),i=>{
     const a=acts[i]
     hint.innerHTML=a?`<b>${a.who?lifeFriends().find(f=>f.key===a.who)?.name||names[a.who]:d.title}</b> &nbsp; Spend the ${o.time.toLowerCase()}`:
       '<b>Walk around</b> &nbsp; Time stands still'
   },browse)
 }
 function browse(){
   expanded=false
   list.innerHTML='<p class="baseStop">From &nbsp; <b>'+districts[origin].title+'</b></p><div class="allStops">'+districtIDs.map(id=>{
      const d=districts[id],n=availableAt(o,id).length
      return button(`<i>${d.short}</i><span>${d.title}</span><em>${n||'–'}</em>`,'stop')
   }).join('')+'</div>'
   const stops=$('.allStops')
   stops.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>district(districtIDs[i]))
   nav=menu(stops,districtIDs.indexOf(region),i=>{
     const id=districtIDs[i],n=availableAt(o,id).length
     locate(id)
     hint.innerHTML=`<b>${n?n+(n===1?' activity':' activities'):'Walk only'}</b> &nbsp; ${districts[id].street}`
   },()=>openPause())
 }
 buttons.forEach((b,i)=>{
   b.onpointerenter=()=>{if(!expanded)nav.set(i)}
   b.onclick=()=>district(districtIDs[i])
 })
 if(expanded)district(region);else browse()
 render(performance.now())
 return {city:true,action:()=>nav.action(),back:()=>nav.back(),key(k){
   if(k==='m')diary()
   else if(k==='g')showLead()
   else if(k==='t')rest(o,false)
   else if(k==='arrowleft'&&expanded)browse()
   else if(k==='arrowright'&&!expanded)district(region)
   else nav.key(k)
 },stop(){dead=true;cancelAnimationFrame(raf);map.dispose()}}
}

