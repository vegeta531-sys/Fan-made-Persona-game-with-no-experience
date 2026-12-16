// The two thresholds are detours. The story cursor, the current town plan and
// the outside walk (including the companion and checked clues) stay untouched.
function blueThreshold(area){
 const door={
   hammersmith:{x:-2.67,z:20.92,angle:-.4},
   arrival:{x:2.61,z:4.13,angle:.64},
   clock:{x:2.61,z:4.13,angle:.64},
   theatre:{x:1.94,z:5.03,angle:.82}
 }[area]
 return door&&{...door,still:prefs.motion}
}
function travelDoor(area){
 const entering=area!=='theatre'
 if(entering){
   if(state.velvet)return
   state.velvet={from:area,outside:state.walk}
   state.walk={x:0,z:1.62,angle:0,yaw:0,cycle:0,effort:0,checked:[]}
 }else{
   if(!state.velvet)return
   area=state.velvet.from
   state.walk=state.velvet.outside
   delete state.velvet
 }
 state.walk.effort=0
 timingStep(route[state.i]);save()
 const arrive=()=>play(false,true)
 if(prefs.motion){arrive();return}
 // Keep the last frame lit until the face of the watch covers the viewport.
 const source=$('#world'),still=document.createElement('canvas')
 still.width=source.width;still.height=source.height
 still.getContext('2d')?.drawImage(source,0,0)
 still.className='doorStill'
 back.replaceChildren(still)
 const land=entering?'theatre':area
 dreamPassage(entering,arrive,{area:land,walk:state.walk,origin:area})
}
function dreamLanding(landing){
 clearSet()
 const kind=landing.area
 const el=document.createElement('section')
 el.className='world live '+kind
 el.innerHTML='<canvas id="sceneCanvas"></canvas><div class="shading"></div>'
 back.replaceChildren(el)
 const world=createWorld(el.firstElementChild,kind)
 const set=liveSet={world,kind,el}
 const walk=landing.walk,portal=blueThreshold(kind)
 let last=-1
 const paint=ms=>{
   if(set!==liveSet)return
   set.frame=requestAnimationFrame(paint)
   if(document.hidden||ms-last<28&&last!==-1)return
   last=ms
   world.render({...walk,portal,cam:set.dream?.cam,curtain:set.dream?.open},ms/1000)
 }
 paint(performance.now())
}
function meetVelvetHost(){
 const v=state.velvet
 const under=v.from!=='hammersmith'
 const bonds=lifeFriends().filter(f=>f.points>0).sort((a,b)=>b.points-a.points)
 const reply=bonds.length?bonds[0].name+' has a page here. The ink’s still wet.':'Leave a little room in your diary. The best appointments are seldom booked in advance.'
 v.lines=under?[
   ['igor','You brought someone as far as the door.'],
   ['doc','I thought he was right behind me.'],
   ['att','He is. To him you’re still standing there, looking at your watch.'],
   ['igor',v.from==='arrival'?'When the lamps go out, Doctor, feel in your coat pocket.':'If you hear a familiar voice down there, let your friend answer for himself.']
 ]:[
   ['igor','Ah, Doctor. Have you come to tell me my clock’s stopped?'],
   ['doc','Only when I come in here.'],
   ['att',reply],
   ['igor','Off you go. You won’t have missed a minute.']
 ]
 v.line=0
 play(false,true)
}
function inVelvetRoom(){
 const v=state.velvet
 const o={...route[state.i],partner:false,k:'walk',place:'The Velvet Room',area:'theatre',set:'theatre',time:'Between hours',visit:true,extraDay:true,group:['att'],score:'aria'}
 delete o.n
 changeScreen('story')
 game.dataset.set='theatre'
 dashboard(o)
 sound.change('aria')
 if(v.lines){
   const [s,t]=v.lines[v.line]
   const row={...o,...line(s,t),j:11+v.line}
   setShot(row)
   active=talk(row,()=>{
     if(++v.line===v.lines.length){delete v.lines;delete v.line}
     play(false,true)
   })
 }else{
   clearSet();setBg('')
   active=enterWalk(o)
 }
 save()
}
