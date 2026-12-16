// The diary is a view of the same timetable and completed visits as the map.
// Browsing an appointment never spends a period or moves the story cursor.
function openDiary(exit){
 const today=clamp(diaryDay(),20,32)
 let day=today,tab=0,friend=0
 const friends=lifeFriends(),stats=lifeStats()
 const esc=escapeHTML
 const range=(count,fn)=>Array.from({length:count},(_,n)=>fn(n)).join('')
 const dates=new Map()
 dates.set(20,['Bangkok','Medical ward','Night shift'])
 dates.set(21,['Pack for London','Airport','Overnight flight'])
 for(let d=22;d<=32;d++)dates.set(d,diarySlots(d))
 const free=s=>/^free\b/i.test(s)
 const number=d=>String(d>31?d-31:d).padStart(2,'0')
 const stamp=d=>d===20?'THU 20 AUG':d===21?'FRI 21 AUG':dayStamp(d)
 const ticks=(n,val)=>range(n,i=>'<i class="'+(i<val?'lit':'')+'"></i>')
 openPanel()
 popup.className='diary'
 popup.innerHTML=`
   ${picture('london','diaryLondon')}
   <header class="diaryHead"><h2>Calendar</h2><small>London &nbsp; / &nbsp; 2026</small></header>
   <nav class="diaryNav" aria-label="Diary pages">
    <button><kbd>Q</kbd> Calendar</button><button>Bonds &amp; stats <kbd>R</kbd></button>
   </nav>
   <section class="diaryBody"></section><footer class="diaryHelp"></footer>
   <button class="close">Esc &nbsp; / &nbsp; Back</button>`
 const body=$('.diaryBody'),help=$('.diaryHelp'),tabs=popup.querySelectorAll('.diaryNav button')
 $('.diary .close').onclick=exit

 function calendar(){
   const labels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
   const grid=range(21,i=>{
     const d=i+17
     if(!dates.has(d))return '<div class="diaryBlank"></div>'
     const cls=[d<today?'past':'',d===today?'today':'',i%7>=5?'weekend':''].join(' ')
     const marks=dates.get(d).map(s=>'<i class="'+(free(s)?'freeSlot':'bookedSlot')+'"></i>').join('')
     return `<button class="${cls}" aria-label="${esc(stamp(d))}${d===today?', today':''}">
       <small>${d>31?'Sep':'Aug'}</small><b>${number(d)}</b>
       ${d===today?'<em>Today</em>':''}<span>${marks}</span></button>`
   })
   body.innerHTML=`<div class="diaryMonth">
     <div class="diaryWeek">${labels.map(s=>'<b>'+s+'</b>').join('')}</div>
     <div class="diaryGrid">${grid}</div>
     <p class="diaryKey"><i class="freeSlot"></i>Free time <i class="bookedSlot"></i>Booked
      <button class="diaryJump"><kbd>T</kbd> Today &nbsp; ${esc(stamp(today))}</button></p></div>
     <article class="diaryPage" aria-live="polite"></article>`
   help.innerHTML='<kbd>← →</kbd> Day &nbsp; <kbd>↑ ↓</kbd> Week &nbsp; <kbd>Enter</kbd> Bonds &amp; stats'
   $('.diaryJump').onclick=()=>selectDay(today)
   body.querySelectorAll('.diaryGrid button').forEach((node,i)=>node.onclick=()=>selectDay(i+20))
   selectDay(day)
 }
 function selectDay(n){
   day=clamp(n,20,32)
   body.querySelectorAll('.diaryGrid button').forEach((node,i)=>{
     node.classList.toggle('selected',day===20+i)
     node.setAttribute('aria-pressed',String(day===20+i))
   })
   const rows=dates.get(day),labels=rows.join(' ')
   const photos=[[/carnival|portobello|fitting/i,'carnival'],[/library|stud(y|ies)/i,'library'],
     [/induction|lecture|imperial|class|vale/i,'campus'],[/film/i,'cinema'],
     [/kit|coffee|tea /i,'coffee'],[/train|tube/i,'carriage'],[/flat|alfie|records|home/i,'flat']]
   const photo=day===20?'ward':photos.find(([rx])=>rx.test(labels))?.[1]||['london','rooftop','campus','flat'][day%4]
   const marker=day===today?'Today':day<today?'Past':day===today+1?'Tomorrow':'Coming up'
   const slots=rows.map((text,i)=>`<li class="${free(text)?'openTime':''}"><span>${esc(dailyPeriods[i])}</span>
    <strong>${esc(text)}</strong></li>`).join('')
   $('.diaryPage').innerHTML=`<div class="diaryPrint">${picture(photo)}<b>${marker}</b></div>
      <h3>${esc(stamp(day))}</h3><ol>${slots}</ol>`
 }
 function bonds(){
   const gains={Care:[2,'max HP'],Insight:[1,'max SP'],Nerve:[1,'attack']}
   const levels=Object.keys(gains).map(stat=>{
     const n=stats[stat],tier=Math.min(3,Math.floor(n/3)),[gain,bonus]=gains[stat]
     return `<section><div><b>${stat}</b><small>Rank ${tier}</small>
         <strong>+${tier*gain} ${bonus}</strong></div>
         <div class="diaryTrack">${ticks(9,n)}</div>
         <p>${n} pt${n===1?'':'s'} &nbsp; · &nbsp; ${tier===3?'Top rank':'Next rank at '+(tier+1)*3}</p></section>`
   }).join('')
   const rows=friends.map(f=>`<button><span class="diaryFace">${picture(f.key)}</span>
       <span><b>${esc(f.name)}</b><strong class="diaryTrack">${ticks(f.max,f.points)}</strong></span>
       <em>${f.points}<small> / ${f.max}</small></em></button>`).join('')
   body.innerHTML=`<aside class="diaryGrowth"><h3>${esc(state.name||'Doctor')}</h3>${levels}</aside>
     <div class="diaryPinup" aria-live="polite"></div>
     <div class="diaryPeople"><h3>Friends</h3>${rows||'<p>People you meet in London will appear here.</p>'}</div>`
   body.querySelectorAll('.diaryPeople button').forEach((node,i)=>node.onclick=()=>selectFriend(i))
   help.innerHTML=(friends.length?'<kbd>↑ ↓</kbd> Friend &nbsp; ':'')+'<kbd>Enter</kbd> Calendar'
   selectFriend(friend)
 }
 function selectFriend(i){
   const n=friends.length
   friend=n?(i+n)%n:0
   body.querySelectorAll('.diaryPeople button').forEach((node,j)=>{
     node.classList.toggle('selected',friend===j)
     node.setAttribute('aria-pressed',String(friend===j))
   })
   const f=friends[friend],activity=f&&outings.find(a=>a.who===f.key)
   const details=f?.key==='wren'&&state.notes.includes('missing')?'<div><b>Missing since 31 August</b><small>See the casebook</small></div>':activity?`<div><b>${esc(activity.title)}</b><small>${esc(activity.place)}${activity.periods.length===1?' · '+esc(dailyPeriods[activity.periods[0]]):''}</small></div>`:''
   $('.diaryPinup').innerHTML=picture(f?.key||'doc')+details
 }
 function show(which){
   tab=which
   tabs.forEach((node,i)=>node.setAttribute('aria-pressed',String(i===tab)))
   $('.diaryHead h2').textContent=tab?'Bonds':'Calendar'
   if(tab)bonds()
   else calendar()
 }
 tabs.forEach((node,i)=>node.onclick=()=>show(i))
 show(0)
 panel={back:exit,action:()=>show(1-tab),key(k){
   if(k==='m')return exit()
   if(k==='q'||k==='r')return show(k==='r'?1:0)
   if(k==='t'){day=today;return show(0)}
   const step={arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:-7,w:-7,arrowdown:7,s:7}[k]
   if(!step)return
   if(tab)selectFriend(friend+Math.sign(step))
   else selectDay(day+step)
 }}
}
