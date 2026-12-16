// Script IDs identify the matching action in the beta. A calendar activity that
// has no equivalent in the script keeps its own date and period identifier.
function sceneCode(o){
 if(state?.velvet)return 'Velvet Room'
 if(!o)return 'P0'
 if(o.sceneId)return String(o.sceneId)
 const date=o.date??dayNumber(o.day||'')
 const stamp=Number.isFinite(date)?String(date>31?date-31:date).padStart(2,'0')+(date>31?' Sep':' Aug'):''
 if(o.lunch)return o.lunch===3?'8.1':'Lunch · '+stamp
 if(o.k==='end')return 'End'
 if(o.k==='sleep')return date===22?'1.4':'Sleep · '+stamp
 if(o.k==='gossip')return 'Walk · '+stamp
 if(o.lesson)return date===27?'6.1':'Class · '+stamp
 if(o.k==='town')return stamp+' · '+(dailyPeriods[o.period]||o.time)
 if(o.extraDay)return 'Plan · '+stamp
 const part=o.j||0
 switch(o.id){
  case 1:case 2:case 3:return 'P'+o.id
  case 4:return o.time==='Evening'?'1.3':part<3?'1.1':'1.2'
  case 5:return o.time==='Lunchtime'?'5.2':'5.1'
  case 6:return '3.2'
  case 7:return 'Evening · '+stamp
  case 8:return 'Carnival'
  case 9:return o.set==='library'||o.time==='08:04'?'8.1':'2.1'
  case 10:return o.set==='flat'?'6.3':'6.2'
  case 11:return '6.4'
  case 12:return o.set==='station'?'7.4':'7.3'
  case 13:return ({library:'8.1',campus:'8.2',arrival:'9.1'})[o.set]||'8.4'
  case 14:return o.k==='battle'?'9.3':o.k==='walk'?'9.1':'9.2'
  case 15:return o.k==='line'?'9.4':'9.5'
  case 16:return part>=7?'9.8':'9.6'
  case 17:return '9.9'
  case 18:return part===0?'9.10':'9.11'
  default:return 'Ch '+(o.id??'?')
 }
}

// Only durations go into the checkpoint. A page reload must never add the
// time spent away from the game. The timer also runs with the HUD hidden.
const timingClock=(()=>{
 let ledger=null,code='P0',start=null,show=false,finished=false,frame=null
 function elapsed(){return start===null?0:Math.max(0,performance.now()-start)}
 function flush(){
   if(!ledger||start===null)return
   const now=performance.now(),ms=Math.max(0,now-start)
   ledger.scenes[code]+=ms
   ledger.totalMs+=ms
   start=now
 }
 function duration(ms){
   const s=Math.floor(ms/1000)
   const two=n=>String(n).padStart(2,'0')
   return (s>=3600?two(Math.floor(s/3600))+':':'')+two(Math.floor(s/60)%60)+':'+two(s%60)
 }
 function draw(){
   if(frame!==null){cancelAnimationFrame(frame);frame=null}
   if(!show)return
   const root=$('#timing')
   if(!root)return
   const live=elapsed(),sceneMs=(ledger?.scenes[code]||0)+live,totalMs=(ledger?.totalMs||0)+live
   root.hidden=false
   if(!root.firstElementChild)root.innerHTML='<kbd>F9</kbd><span>Scene <b></b></span><time></time><span>Total <strong></strong></span><i></i>'
   const put=(selector,value)=>{
     const node=root.querySelector(selector)
     if(node.textContent!==value)node.textContent=value
   }
   put('b',code);put('time',duration(sceneMs));put('strong',duration(totalMs))
   put('i',finished?'End':ledger&&start===null?'Paused':'')
   if(start!==null)frame=requestAnimationFrame(draw)
 }
 function resume(hold){
   start=ledger&&!finished&&!hold&&!document.hidden&&!paused?performance.now():null
   draw()
 }
 return {
  flush,
  step(o){
    flush()
    ledger=state.pace??={totalMs:0,scenes:{}}
    code=sceneCode(o)
    ledger.scenes[code]??=0
    finished=o?.k==='end'
    resume(false)
  },
  toggle(){
    show=!show
    const root=$('#timing')
    if(root)root.hidden=!show
    draw()
  },
  freeze(hold){flush();resume(hold)},
  stop(){
    flush()
    ledger=null;start=null;code='P0';finished=false
    draw()
  }
 }
})()
function timingStep(o){timingClock.step(o)}
function timingCheckpoint(){timingClock.flush()}
function timingToggle(){timingClock.toggle()}
function timingFreeze(hold){timingClock.freeze(hold)}
function timingStop(){timingClock.stop()}
