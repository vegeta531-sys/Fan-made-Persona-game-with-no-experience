// The final section of the opening plays through the same video element as the film.
// At 86 s it fills the camera frustum exactly. From here the camera leaves the screen.
function opening(){
 timingStop();changeScreen('opening');setBg('');state=null
 if(!art.Opening){art.Opening=blobURL(artBytes.Opening);delete artBytes.Opening}
 sound.change(openingHasAudio?'silence':'dream')
 main.innerHTML=`<div class="movie"><video muted playsinline preload="auto" aria-label="Persona L opening film"></video>
 <button class="music">♫ &nbsp; Sound on</button><button class="skip">Skip opening &nbsp; »</button></div>`
 const film=$('video'),music=$('.music')
 let leaving=false,frame
 const done=skip=>{
  if(leaving)return
  leaving=true;cancelAnimationFrame(frame)
  film.onended=film.onerror=film.onclick=null
  if(skip){
    film.pause();film.muted=true
    const seek=()=>{if(isFinite(film.duration))film.currentTime=film.duration-1.3}
    if(film.readyState>=1)seek();else film.addEventListener('loadedmetadata',seek,{once:true})
  }
  room(true,film,!!skip)
 }
 const enable=()=>{
   prefs.mute=false;applyOptions();film.muted=false;film.play().catch(()=>{});music.hidden=true
 }
 const tracking=()=>{
   if(!leaving&&film.currentTime>0&&film.currentTime>=film.duration-2.8){done(false);return}
   if(!leaving)frame=requestAnimationFrame(tracking)
 }
 film.src=art.Opening
 film.onended=()=>done(false)
 film.onerror=()=>done(true)
 music.onclick=enable;film.onclick=enable;$('.skip').onclick=()=>done(true)
 film.muted=!openingHasAudio||prefs.mute
 if(openingHasAudio&&!prefs.mute)music.hidden=true
 film.play().catch(()=>{
   if(leaving)return
   film.muted=true;music.hidden=false
   film.play().catch(()=>{music.textContent='▶   Play opening'})
 })
 active={action:()=>done(true),back:()=>done(true),key(k){if(k==='m')enable()},stop(){cancelAnimationFrame(frame);if(!leaving)film.pause()}}
 tracking()
}
function room(zoom=true,film=null,skipped=false){
 timingStop();changeScreen('room');setBg('');state=null
 if(!film){
   film=document.createElement('video');film.muted=true;film.playsInline=true;film.preload='auto'
   film.addEventListener('loadedmetadata',()=>{if(Number.isFinite(film.duration))film.currentTime=film.duration-1.3},{once:true});film.src=art.Opening
 }
 if(skipped||film.paused||film.muted)sound.change('dream')
 else film.onended=()=>{if(screen==='room')sound.change('dream')}
 const entries=[
  ['Start',()=>lastSave?confirmPanel('Start again','Begin the story in Whitechapel? This replaces the current checkpoint.','New game',()=>fresh(),closePanel):fresh()],
  ...(lastSave?[['Continue',loadGame]]:[]),
  ['Chapter select',chapters],['Cast',screening],['Replay opening',opening],['System',()=>systemPanel(true)]
 ]
 main.innerHTML=`<div class="cinema"><canvas id="club" aria-label="Imperial Film Society screening room"></canvas><div class="beam"></div>${motes(33,'dust')}</div>
 <div class="roomShade"></div><nav class="titleMenu" aria-label="Projector room">${entries.map(([label])=>button(label)).join('')}</nav>
 <small class="roomHelp"></small>`
 // Keep the video in the document for WebKit's media visibility policy.
 film.className='inProjector';film.setAttribute('aria-hidden','true')
 main.prepend(film)
 if(zoom&&!skipped&&!film.ended&&film.currentTime>0)film.play().catch(()=>{sound.change('dream')})
 const choices=$('.titleMenu'),help=$('.roomHelp'),beam=$('.beam')
 const make=(x,y,z,yaw,pitch)=>({x,y,z,yaw,pitch,gap:0})
 const shots={
    Start:make(-1.65,1.97,-.52,.29,.009),
    Continue:make(-3.67,2.82,-.14,.49,.135),
    'Chapter select':make(-3.87,3.69,1.54,.595,.234),
    Cast:make(.91,1.43,1.95,.154,-.093),
    'Replay opening':make(-.73,1.86,2.62,.012,-.096),
    System:make(4.42,2.93,-1.62,-.514,.164)
 }
 const club=createWorld($('#club'),'club'),project=makeReel(film)
 const actors=[
  {key:'hero',x:-.56,z:5.39,angle:2.64},
  {key:'wren',x:1.04,z:5.1,seat:1,angle:3.16},
  {key:'kit',x:2.08,z:5.1,seat:1,angle:3.45},
  {key:'rose',x:3.6,z:5.4,angle:3.77},
  {key:'ivory',x:.445,z:6.12,angle:2.95},
  {key:'mina',x:1.34,z:6.43,angle:3.46},
  {key:'kofi',x:2.75,z:6.61,angle:3.83}
 ]
 const initial=make(-1.9,3.35,9.5-1.86*1.8,0,0)
 let frame,settled=false,nav,last=-1,t=0,cam=initial,from=initial,to=shots.Start,shiftAt=-3,done=false
 const duration=skipped?1.44:2.82
 const castPose={project,actors,fox:[.343,4.57],cam}
 choices.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{sound.fx('snap');entries[i][1]()})
 const change=i=>{
   const label=entries[i][0]
   if(to!==shots[label]){
     from={...cam};to=shots[label];shiftAt=t
   }
   project.choose(label,t)
   help.textContent=label==='Continue'?'CH. '+String(route[lastSave.i].id).padStart(2,'0')+'   /   '+chapterName(route[lastSave.i].id):'↑ ↓   Select      ↵   Confirm'
 }
 function finish(){
   if(settled)return
   settled=true;main.className='readyRoom'
   cam=shots.Start;from=cam;to=cam
   nav=menu(choices,0,change)
 }
 function tick(ms){
   if(done)return
   frame=requestAnimationFrame(tick)
   if(document.hidden){last=ms;return}
   if(last>=0&&ms-last<(club.accelerated?15:45))return
   const dt=last<0?0:Math.min(.09,(ms-last)/1000);last=ms
   t+=dt
   if(!settled){
     const u=clamp(t/duration,0,1)
     cam=mixShot(initial,shots.Start,easeShot(u))
     if(u===1)finish()
   }else{
     const k=prefs.motion?1:easeShot(clamp((t-shiftAt)/.76,0,1))
     cam=mixShot(from,to,k)
     if(!prefs.motion){cam.x+=.037*Math.sin(t*.38);cam.y+=.018*Math.sin(t*.56)}
   }
   castPose.cam=cam
   actors.forEach((a,i)=>{
     a.turn=.13*Math.sin(t*.47+1.62*i)+(i===1?-.23:i===2?.19:0)
     a.nod=.047*Math.sin(t*.94+i)+(i===2?.11:0)
     a.lean=(i===2?.16:i===1?.055:0)+.012*Math.cos(t*.91+i)
     a.gesture=i===0?.32+.05*Math.sin(t):i===3?.19:0
   })
   project.paint(t)
   club.render(castPose,t)
   const lens=club.point(4.60,1.77,2.50)
   if(lens[2]>.25&&settled){
     const pts=[club.point(-5.1,5.15,9.5),club.point(1.3,5.15,9.5),lens,club.point(1.3,1.55,9.5),club.point(-5.1,1.55,9.5)]
     beam.style.clipPath='polygon('+pts.map(p=>p[0]+'% '+p[1]/.5625+'%').join(',')+')';beam.hidden=false
   }else beam.hidden=true
 }
 if(!zoom||prefs.motion)finish();else sound.fx('chime')
 main.onclick=()=>{if(!settled)finish()}
 active={action(){if(!settled)finish();else nav.action()},back:finish,key(k){if(settled)nav.key(k);else finish()},
   stop(){done=true;film.onended=null;project.stop();club.dispose();cancelAnimationFrame(frame);main.onclick=null}}
 tick(performance.now())
}
opening()


function screening(){
 changeScreen('studio');setBg('')
 main.innerHTML=`<section class="castPreview"><div class="halo"></div><canvas id="world"></canvas><aside><small>IMPERIAL FILM SOCIETY &nbsp; / &nbsp; 2026</small><h2>Cast</h2><h3></h3><b></b><nav></nav></aside><div class="studioTools"><button id="pose">Run</button><button id="zoom">Close-up</button><button id="spin">Turn around</button><button id="exit">Back &nbsp; ↩</button></div><div class="turnHelp">‹ &nbsp; Drag to rotate &nbsp; ›</div></section>`
 const looks=[['hero','Doctor','South Kensington'],['mask','Doctor','Gaslight London'],['ward','Doctor','Night shift'],['kit','Kit Mercer','South Kensington'],['wolf','Kit Mercer','Gaslight London'],['wren','Wren','College radio'],['rose',scriptNames.WGIRL,'The Royal London'],['mina','Mina','Notting Hill'],['ivory',scriptNames.EMPRESS,'Imperial College London'],['alf','Alfie','Hammersmith'],['kofi',scriptNames.STATION,'Whitechapel'],['att','The Attendant','The theatre'],['vale','Professor Vale','Imperial'],['senior','Dr Anan','Bangkok'],['sister','Ward sister','Bangkok'],['igor','Igor','The Velvet Room']]
 const canvas=$('#world'),world=createWorld(canvas,'studio'),list=$('.castPreview nav')
 let yaw=Math.PI+.144,frame,zoom=false,run=false,grip=null,selected=0,stop=false,last=0
 list.innerHTML=looks.map((a,i)=>button(`<i>${String(i+1).padStart(2,'0')}</i>${a[1]} <small>${['Campus','Fog','Ward','Campus','Fog','Radio','Ward','Carnival','Campus','Flat','Rail','Dream','Course','Senior','Ward','Host'][i]}</small>`)).join('')
 const host=()=>looks[selected][0]==='igor'
 let seated=true
 function poseLabel(){$('#pose').textContent=host()?(seated?'Stand':'Sit'):(run?'Idle':'Run')}
 const nav=menu(list,0,i=>{
   selected=i;poseLabel();$('.castPreview h3').textContent=looks[i][1];$('.castPreview aside b').textContent=looks[i][2]
   yaw=Math.PI+(looks[i][0]==='wren'?-.239:.144)
 })
 list.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>nav.set(i))
 const back=()=>room(false)
 $('#exit').onclick=back
 $('#zoom').onclick=()=>{zoom=!zoom;$('#zoom').textContent=zoom?'Full length':'Close-up'}
 $('#pose').onclick=()=>{if(host())seated=!seated;else run=!run;poseLabel()}
 $('#spin').onclick=()=>yaw+=Math.PI
 canvas.onpointerdown=e=>{grip=[e.clientX,yaw];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(grip)yaw=grip[1]-(e.clientX-grip[0])*.012}
 canvas.onlostpointercapture=()=>grip=null
 function tick(ms){
  if(stop)return
  frame=requestAnimationFrame(tick)
  if(ms-last<(world.accelerated?16:66))return
  const t=ms*.001,key=looks[selected][0]
  yaw+=Math.min(60,ms-last)*.0028*(Number(keys.has('arrowleft'))-Number(keys.has('arrowright')));last=ms
  const sitting=host()&&seated,hat=key==='mask'
  const cam=host()?{x:zoom?-.313:-.76,z:0,gap:zoom?1.33:2.74,y:(zoom?1.597:1.141)-(sitting?(zoom?.387:.146):0),pitch:zoom?.075:.084}:
    {x:zoom?(hat?-.273:-.234):-.742,z:0,gap:zoom?(hat?.88:.742):2.34,
     y:zoom?(hat?1.719:1.635*castMesh(key).scale):1.115,pitch:zoom?.075:.084}
  world.render({cam,actors:[{key,x:0,z:0,angle:yaw,phase:t*11,effort:host()?0:+run,seat:+sitting}]},t)
 }
 tick(100)
 active={stop(){stop=true;cancelAnimationFrame(frame);world.dispose()},back,action:()=>$('#zoom').click(),key(k){if(k==='arrowdown'||k==='arrowup'||/^[1-9]$/.test(k))nav.key(k);if(k==='r')$('#pose').click()}}
}

