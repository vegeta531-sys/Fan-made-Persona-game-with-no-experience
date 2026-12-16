// Scene 7.3. Bind the exit before asking the GPU for a second context.
// The investigation is committed by the player, never by an animation event.
function reflection(o){
 const owner=state,index=state.i
 const fallback=art.wren?picture('wren','windowPortrait','Wren in the glass'):''
 main.innerHTML=`<button type="button" class="reflection" aria-label="Look closer">
   <div class="ghostWindow">
    <div class="windowFeeds" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
    ${fallback}<canvas hidden aria-label="Wren in the glass"></canvas>
    <div class="windowGlint"></div>
   </div>
   <span aria-hidden="true"></span>
   <em class="windowWarning">Stop looking.</em>
   <small>Look closer &nbsp; <kbd>↵</kbd></small>
 </button>`
 const pane=main.querySelector('.reflection'),canvas=pane.querySelector('canvas')
 const portrait=pane.querySelector('.windowPortrait')
 let mirror=null,frame,finished=false,disposed=false,cancelRead,last=0,elapsed=0,spoke=false
 const live=()=>!finished&&!disposed&&owner===state&&state.i===index
 function release(){
   const renderer=mirror
   mirror=null
   try{renderer?.dispose()}catch(err){console.warn('Scene 7.3 · releasing reflection',err)}
 }
 function stop(){
   if(disposed)return
   disposed=true
   cancelAnimationFrame(frame)
   cancelRead?.()
   pane.onclick=canvas.onwebglcontextlost=null
   release()
 }
 function action(){
   if(!live()||paused||document.hidden)return
   finished=true
   stop()
   // A quick confirmation must leave the same evidence as a full viewing.
   appendLog('Wren · In the glass','Stop looking.')
   try{addClue(o.clue)}finally{advance()}
   notify('◆   Casebook   /   The reflection')
 }
 pane.onclick=action
 if(autoRead)cancelRead=waitClock(5500,action)
 function usePortrait(err){
   if(disposed)return
   canvas.hidden=true
   if(portrait)portrait.hidden=false
   canvas.onwebglcontextlost=null
   release()
   if(err)console.warn('Scene 7.3 · using the still reflection',err)
 }
 function draw(now){
   if(!live())return
   if(paused||document.hidden){last=now;frame=requestAnimationFrame(draw);return}
   if(last&&now-last<32){frame=requestAnimationFrame(draw);return}
   elapsed+=last?clamp(now-last,0,100)*.001:0
   last=now
   const t=prefs.motion?3.28:elapsed
   const lift=easeShot(clamp((t-.18)/1.61,0,1))
   const eyes=easeShot(clamp((t-1.68)/.098,0,1))
   const pulse=(at,length)=>Math.sin(Math.PI*clamp((t-at)/length,0,1))
   try{
     if(!spoke&&eyes===1){
       spoke=true;pane.classList.add('warned')
       sound.fx('tick')
     }
     if(mirror){
       const talk=pulse(1.94,.38)+pulse(2.51,.64)
       mirror.render({
         cam:{x:-.011,y:1.49+.014*lift,z:0,gap:.865-.32*lift-.037*eyes,pitch:0},
         actors:[{key:'wren',x:0,z:0,angle:Math.PI+.23*(1-lift),nod:.22-.23*lift,
           blink:1-eyes,turn:-.064*Math.sin(1.2*t),talk}]
       },t)
       if(canvas.hidden){
         canvas.hidden=false
         if(portrait)portrait.hidden=true
       }
     }
   }catch(err){usePortrait(err);pane.classList.add('warned')}
   if(live()&&(mirror||!spoke))frame=requestAnimationFrame(draw)
 }
 try{
   sound.fx('glass');sound.fx('rail')
   canvas.onwebglcontextlost=()=>usePortrait()
   mirror=createWorld(canvas,'studio')
   if(!mirror.accelerated)usePortrait()
 }catch(err){usePortrait(err)}
 frame=requestAnimationFrame(draw)
 return {action,stop}
}
