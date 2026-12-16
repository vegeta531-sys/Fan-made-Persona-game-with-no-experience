// Catch exceptions at the story boundary, including queued animation frames.
// A bad scene can never recursively reopen itself or replace a replay save.
let recovering=false,sceneEpoch=0
function play(travel=false,arrived=false,jump=false){
 const epoch=++sceneEpoch
 try{
   displayScene(travel,arrived,jump)
 }catch(err){
   if(sceneEpoch===epoch)sceneFault(err)
   else console.error('Retired scene',err)
 }
}
function clearFailedScene(){
 const departing=active
 active=null;keys.clear()
 try{departing?.stop?.()}catch(err){console.error('Scene cleanup',err)}
 try{clearSet()}catch{liveSet=null}
 const sheet=$('#carriage')
 sheet.className='';sheet.replaceChildren();sheet.onanimationend=null
 $('#transition').className=''
 game.classList.remove('inDream')
 main.inert=control.inert=false
 back.replaceChildren();currentBg=''
 if(paused)closePanel()
}
function sceneFault(err){
 if(!state||recovering)return
 recovering=true
 const broken=state.i
 const code=sceneCode(route[broken]||route[broken-1]||{})||String(broken)
 console.error('Scene error: '+code,err)
 try{
   clearFailedScene()
   let next=broken
   if(state.velvet){
     state.walk=state.velvet.outside
     delete state.velvet
   }else{
     delete state.interlude;delete state.town;delete state.walk;delete state.chatter
     const bad=route[broken]
     next++
     // Skip the damaged scene. A gap in data needs just the next valid row.
     while(next<route.length&&(!route[next]?.k||bad?.k&&sceneCode(route[next])===code))next++
   }
   let restored=false
   while(next<route.length&&!restored){
     state.i=next
     try{
       ++sceneEpoch
       displayScene(false,true,false)
       if(!active)throw Error('No controller')
       restored=true
     }catch(other){
       console.error('Scene recovery',sceneCode(route[next]),other)
       clearFailedScene();next++
     }
   }
   if(!restored){
     // Even a damaged end card has a plain-text exit to the projector.
     state.i=clamp(broken,0,route.length-1)
     changeScreen('story')
     main.innerHTML='<section class="end"><h1>End of slice.</h1><button class="solid">Return to the projector room</button></section>'
     const leave=()=>room(false)
     $('.end button').onclick=leave;active={action:leave,back:leave}
   }
   notify('Scene error: '+code)
 }finally{recovering=false}
}
// A thrown event handler or render callback is outside displayScene's stack.
// Restrict recovery to our running game and the current script or its assets.
window.addEventListener('error',e=>{
 if(!state||recovering||!['story','cutscene'].includes(screen))return
 if(e.target?.tagName==='IMG'){
   if(main.contains(e.target)||back.contains(e.target))sceneFault(Error('Missing scene art'))
 }else if(e.error&&(!e.filename||e.filename===location.href.split('#')[0]))sceneFault(e.error)
},true)
