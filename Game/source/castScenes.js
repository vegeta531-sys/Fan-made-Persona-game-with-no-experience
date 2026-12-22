// Floor marks in metres. Walking extras follow two-way paths with a short pause at the ends.
function here(key,x,z,angle=Math.PI,dir={}){return {key,x,z,angle,...dir}}
function commuter(a,t){
 const u=(t*a.pace+a.offset)%2,k=u>1?2-u:u
 const v=clamp(k*1.12-.06,0,1)
 return {...a,z:a.z+v*a.len,angle:u>1?Math.PI:0,phase:v*a.len*3.2,effort:k>.055&&k<.945?.79:0}
}
function velvetHost(){
 return here('igor',0,18.486,Math.PI-.116,{role:'igor',seat:1,y:.424,turn:.065})
}
function neighbours(kind){
 const pass=(key,x,z,offset,len=17)=>here(key,x,z,0,{pace:1.27/len,offset,len,extra:1})
 const seat={seat:1,lean:.082}
 switch(kind){
   case 'campus':return [here('ivory',1.39,5.7,-2.61,{turn:.09}),here('kit',5.61,16.19,-1.96,{coffee:true}),pass('alf',2.26,1,.52),pass('wren',-2.6,2,1.26),here('kofi',-4.96,9.53,-1.25),here('vale',-2.2,21.,.6)]
   case 'evening':return [here('kit',2.4,8.8,-2.64),here('wren',-2.46,18.84,2.4),pass('kofi',-2.14,1,1.78)]
   case 'hammersmith':return [here('alf',.6,21.25,-2.92),pass('kofi',2.3,3,.7),pass('sister',-2.37,4,1.6,14)]
   case 'carnival':return [here('mina',-2.43,15.56,2.61),pass('kofi',-2.18,1,.42,10),pass('wren',1.8,8,1.1,14),here('alf',2.64,10.49,1.6),here('sister',-2.97,4.94,-1.62),here('vale',2.04,19.15,-1.3),here('senior',1.02,19.42,2.1)]
   case 'ward':return [here('sister',1.34,18.34,1.29),here('senior',-1.64,12.1,2.24)]
   case 'library':return [here('wren',1.79,13,-2.67),here('alf',-2.01,5.46,-1.6),here('kofi',-1.95,18.99,-1.34)]
   case 'flat':return [here('alf',-2.95,10.5,1.57,seat)]
   case 'theatre':return [here('att',1.11,17.23,-2.68),velvetHost()]
   case 'street':return [here('rose',.25,18.17,3.35)]
   case 'hall':{
     const group=[here('vale',1.96,16.65,3.45),here('wren',-2.1,10.5,0,seat)]
     const seats=[[0,-2,'kofi'],[0,4,'rose'],[0,5,'alf'],[1,0,'wren'],[1,2,'kofi'],[1,3,'sister'],[1,-1,'alf'],[1,-4,'senior'],[2,1,'hero'],[2,2,'alf'],[2,-3,'wren'],[2,-4,'kofi'],[3,0,'sister'],[3,3,'wren'],[3,4,'hero'],[4,-2,'senior'],[4,1,'kofi'],[4,5,'alf'],[5,2,'rose'],[5,-4,'sister'],[6,3,'senior'],[6,0,'hero'],[7,-2,'kofi'],[7,5,'wren'],[8,0,'sister']]
     for(const [j,i,key] of seats){
       const x=(i<0?-1:1)*(2.1+Math.abs(i)*.76)
       group.push(here(key,x,10.5-j*1.385,-x*.043,{seat:1,y:.13*j,extra:1+group.length%7,turn:.11*Math.sin(i+3*j),lean:.025+Math.abs(Math.sin(i+2*j))*.128}))
     }
     return group
   }
   default:return []
 }
}
let liveSet=null
function stageFor(o){
 if(!['line','choice','phone','reflect','name','quiz'].includes(o.k))return ''
 if(o.set)return o.set
 if(['jivaka','shuck'].includes(o.s))return ''
 return ({14:'arrival',15:'clock',16:'clock',17:'clock',18:o.j===0?'clock':o.j===1?'train':'street'})[o.id]||''
}
function clearSet(){
 if(liveSet){cancelAnimationFrame(liveSet.frame);liveSet.world.dispose();liveSet.el.remove();liveSet=null}
}
function blockScene(kind,o){
 const prev=route[state.i-1],under=['arrival','clock'].includes(kind)
 const voice=['doc','me','mask','thought'].includes(o.s)?'lead':o.s
 if(kind==='lunch')return lunchBlocking(o,voice,route.slice(0,state.i).filter(a=>a.lunch===o.lunch))
 const lead=under?'mask':kind==='ward'?'ward':'hero',guest=o.group||[o.s==='wolf'||o.id===17||o.id===18&&o.j===0?'wolf':'kit']
 const seat={seat:1},hall=o.lesson&&kind==='hall'||!o.extraDay&&kind==='hall'&&o.id===5&&guest.includes('vale')&&o.time!=='After induction'
 const preWalk=!o.extraDay&&o.id<=13&&o.k!=='free'&&o.id!==7&&story[o.id-1].steps.slice(o.j).some(row=>row.area===kind)
 const wide=o.extraDay?o.j===0:prev?.set!==kind||prev?.k==='walk'||prev?.group!==o.group||o.j===0
 const fox=!o.visit&&[15,16,17,18].includes(o.id),small=kind==='train'||kind==='plane'
 let z=({print:14.2,ward:preWalk?3.05:o.time==='Dawn'?4.86:17.54,library:preWalk?4.2:13,plane:10.6,theatre:preWalk?8.4:16.32,flat:preWalk?4.22:13.8,hammersmith:o.id===8?4:preWalk?3:20.72,campus:preWalk?3:15.8,street:preWalk?2.93:17.72,train:preWalk?3.2:14,hall:preWalk?3.88:14.56,station:19.24,carnival:preWalk?4.35:15.13,park:5.24,clock:16.4,arrival:o.id===13?4:15.77})[kind]||11.46
 let x=kind==='campus'&&!preWalk&&o.time!=='Lunchtime'?4.37:kind==='carnival'&&!preWalk?-1.12:kind==='ward'&&!preWalk&&guest.length? .58:0
 const sep=small?.37:.64,people=[here(lead,x-(guest.length?sep:0),z-.16,guest.length?2.06:Math.PI-.3,{role:'lead'})]
 guest.forEach((key,i)=>people.push(here(key,x+(i?-1.33:sep),z+(i?.93:.12),i?1.99:-2.25,{role:key})))
 let eye,extras=[]
 const hero=people[0],other=people[1]
 if(kind==='campus'&&o.time!=='Lunchtime'&&other){
    other.coffee=true
    hero.coffee=o.j>2
 }
 if(kind==='carnival'&&o.id===8&&people.length===3){
    Object.assign(other,{x:x+1.08,z:z+.27})
 }
 if(guest.length>1){
   if(kind==='ward'||kind==='carnival'||small){
     Object.assign(people[2],{x:x+.03,z:z+1.12,angle:3.31})
   }else if(kind==='hall'){
     Object.assign(people[2],{x:x-1.46,z:z+.74,angle:1.97})
   }
 }
 if(kind==='plane'){
   Object.assign(hero,{x:-1.25,z:10.6,angle:0,seat:1,turn:.3})
   eye=aimCamera(-.06,1.35,11.61,-1.2,1.18,10.67)
 }else if(kind==='train'&&o.k==='reflect'){
   eye=aimCamera(.4,1.51,14,1.91,1.51,14)
   people.length=0
 }else if(kind==='hall'&&hall){
   Object.assign(hero,{x:2.1,z:10.5,angle:0,seat:1})
   Object.assign(other,{x:2.86,z:10.5,angle:0,seat:1})
   Object.assign(people[2],{x:1.99,z:16.82,angle:3.14})
   extras=neighbours(kind).slice(1)
   if(o.lesson&&(wide||o.k==='quiz')){
     eye=o.k==='quiz'?aimCamera(-.63,1.88,12.56,2.45,1.31,16.83):
       o.date===27?aimCamera(5.74,2.4,15.5,-.95,1.31,8.01):
       o.date===33?aimCamera(-4.32,2.69,5.28,2.24,1.36,12.45):aimCamera(.26,2.55,5.99,.86,1.7,13.12)
   }
   else if(wide)eye=aimCamera(-.37,2.48,7.1,.22,1.35,13.7)
   else if(o.k==='choice')eye=aimCamera(3.66,1.59,12.08,2.3,1.07,10.5)
   else if(o.s==='vale')eye=aimCamera(.5,1.56,14.13,2,1.41,16.8)
   else eye=aimCamera(1.13,1.51,12.29,2.55,1.02,10.5)
 }else if(kind==='ward'&&o.fx==='flatline'){
   eye=aimCamera(.79,1.626,16.37,3.39,1.037,17.74)
 }else if(kind==='flat'&&o.id===9&&guest.includes('kit')){
   Object.assign(other,{x:-2.95,z:10.5,angle:1.57,seat:1,lean:.16})
   Object.assign(hero,{x:-1.48,z:10.9,angle:-1.46})
   eye=aimCamera(-1.44,1.45,8.58,-2.27,1.15,10.55)
 }else if(kind==='theatre'&&preWalk&&(wide||o.j===6)){
   // Pass under the final arch, with both faces above the nameplate.
   eye=o.j===6?aimCamera(-2.7,3.04,10.34,.05,1.51,15.25):aimCamera(.21,2.15,5.23,0,1.41,12.4)
 }else if(kind==='theatre'&&(o.k==='name'||prev?.k==='walk')){
   eye=aimCamera(.36,1.72,16.75,-.14,.96,17.98)
 }else if(kind==='flat'&&prev?.k==='walk'){
   eye=aimCamera(.8,1.69,11,2.69,1.42,12.32)
 }else if(kind==='hammersmith'&&wide&&!guest.length||kind==='campus'&&wide&&!guest.length){
   hero.angle=.15;eye=aimCamera(-2.1,1.43,-1.68,.12,2.63,9)
 }else if(kind==='carnival'||kind==='campus'||kind==='park'||kind==='evening'){
   extras=neighbours(kind).filter(a=>!guest.includes(a.key)&&a.key!=='kit'&&Math.abs(a.z-z)>3.2)
 }
 if(kind==='hall'&&o.id===5&&preWalk)extras=neighbours(kind)
 if(kind==='carnival'&&!o.extraDay&&o.id===8){
   extras.push(...[[-2.82,19.54,'kofi'],[-.96,18.3,'sister'],[1.49,17.77,'alf'],[2.69,13.7,'senior'],[2.51,14.55,'wren'],[-.8,21.6,'hero'],[2.87,22.44,'rose']].map(([x,z,key],i)=>here(key,x,z,Math.sin(i*3.3)*1.7+1.2,{extra:i+1,gesture:.6})))
 }
 if(kind==='library')extras=neighbours(kind).filter(a=>a.key!=='wren'&&Math.abs(a.z-z)>3.8)
 if(kind==='theatre'&&preWalk&&other){other.z+=.59}
 if(o.id===16&&o.j<=7){
   people.push(here('wolf',x+.07,z+1.82,3.16,{role:'shadow',stance:1}))
 }
 if(kind==='theatre'){
   people.push(velvetHost())
   if(!preWalk){
     Object.assign(hero,{x:-.619,z:16.547,angle:.41,turn:.08})
     Object.assign(other,{x:1.09,z:17.244,angle:-2.375})
     eye=o.k==='name'?aimCamera(.36,1.86,16.48,0,1.08,17.7):
         o.s==='att'?aimCamera(-.823,1.556,15.65,.762,1.426,17.29):
         o.s==='doc'||o.s==='me'?aimCamera(1.02,1.63,17.376,-.564,1.409,16.52):
         aimCamera(.57,1.77,14.78,.02,1.337,17.54)
     if(!o.visit&&prev?.k==='walk')eye=aimCamera(.273,1.946,16.464,.037,1.19,17.786)
   }
   if(o.s==='igor'){
     const side=o.j===7?1.14:o.j===21?-.84:.815
     eye=aimCamera(side,1.667,16.806,0,1.444,18.193)
     other.x=1.317
   }
   if(preWalk&&o.j>=7&&o.j<=9){
     Object.assign(hero,{angle:.23,turn:-.088})
     if(o.j===8)eye=aimCamera(-.075,1.554,9.58,-.579,1.437,8.237)
     if(o.j===9)eye=aimCamera(.49,1.648,17.097,.019,1.473,18.101)
   }
 }
 const subject=people.find(p=>p.role===voice)
 if(kind==='flat'&&o.id===10&&o.clue==='dot')eye=aimCamera(.89,1.72,12.89,0,1.16,13.8)
 if(!eye){
   const face=subject&&!wide&&o.k==='line'&&(o.j%4===2||o.j%4===3||o.mood==='sad'||o.fx==='wake')
   const close=face&&subject.key!=='att'&&guest.length<3
   const side=subject===hero?1:-1
   if(close){
     // Keep the camera on the open side of the conversation. The listener can remain in frame.
     const d=small?1.19:1.42
     eye=aimCamera(subject.x+side*(small?.68:1.03),1.62,subject.z-d,subject.x+.09*side,1.435*castMesh(subject.key).scale,subject.z)
   }else{
     const d=wide?(small?2.55:3.37):small?1.98:2.41
     const sideStep=small?.17:guest.length>1?.43:guest.length===1?.25:.33
     eye=aimCamera(x+sideStep,wide?1.73:1.53,z-d,x+(guest.length>1?-.19:0),wide?1.32:1.375,z+.09)
   }
   if(fox&&(o.s==='stray'||o.s==='fox')&&o.j>0)eye=aimCamera(x-.94,.76,z-2.1,x+.11,.54,z-.54)
 }
 return {people,extras,fox:fox?[x+.04,z-.63]:null,eye,subject,wide,preWalk,z}
}
function setShot(o){
 const kind=stageFor(o)
 if(!kind){clearSet();return false}
 if(liveSet?.kind!==kind||kind==='lunch'&&liveSet.lunch!==o.lunch){
   clearSet();setBg('')
   const el=document.createElement('section')
   el.className='world live '+kind;el.innerHTML='<canvas id="sceneCanvas"></canvas><div class="shading"></div>';back.replaceChildren(el)
   if(kind==='lunch'){
     el.classList.add('campus')
     if(o.lunch===3)el.style.filter='saturate(.69) brightness(.91)'
   }
   liveSet={kind,el,lunch:o.lunch,world:createWorld(el.firstElementChild,kind,o.lunch)}
 }
 const set=liveSet
 set.el.classList.toggle("goldHour",!o.visit&&o.extraDay&&o.period===2)
 cancelAnimationFrame(set.frame)
 const layout=blockScene(kind,o),{people,extras,fox,eye,subject,wide,z}=layout
 const shot={actors:[],fox,cam:eye,table:layout.table,dawn:kind==='plane'&&o.time==='Morning'}
 const start=performance.now(),duration=clamp((o.t||'').length*.047,1.18,5.27)
 const fall=o.fx==='fall'
 let last=-1
 const move=ms=>{
  if(set!==liveSet)return
  set.frame=requestAnimationFrame(move)
  if(paused||document.hidden||last>=0&&ms-last<(set.world.accelerated?18:65))return
  last=ms
  const t=ms*.001,e=(ms-start)/1000,b=clamp(e/duration,0,1),slow=easeShot(clamp(e/4,0,1))
  const zoom=prefs.motion||o.k==='reflect'?0:slow*(wide?.23:.083)
  shot.cam={...eye,x:eye.x+zoom*Math.sin(eye.yaw),z:eye.z+zoom*Math.cos(eye.yaw)}
  if(layout.table)lunchCamera(shot,layout,e,prefs.motion)
  if(kind==='theatre'&&o.j===3&&!prefs.motion){
    const slide=easeShot(clamp(e/3.64,0,1))
    shot.cam=aimCamera(.21-.18*slide,2.15-.34*slide,5.23+.53*slide,0,1.41+(1.-slide)*.53,12.4-2.41*slide)
  }
  if(kind==='train'&&o.k!=='reflect'&&!prefs.motion)shot.cam.x+=Math.sin(t*2.47)*.019
  if(fall&&!prefs.motion){shot.cam.y+=2.15*easeShot(clamp(e/1.3,0,1));shot.cam.pitch+=.32*easeShot(clamp(e/1.3,0,1))}
  const wave=Math.sin(b*Math.PI)**2
  shot.actors=people.map((a,i)=>{
   const focus=a===subject,point=focus&&o.mood!=='sad'
   if(layout.table)return lunchAct(a,i,layout,t,prefs.motion?1:e,wave,focus&&b<1?Math.abs(Math.sin(12.1*e)*Math.cos(3.7*e)):0)
   const approach=!prefs.motion&&wide&&!a.seat&&i===0&&['campus','evening','hammersmith','street','hall'].includes(kind)&&!a.role?.includes('shadow')&&!people[1]
   const d=approach?.92*(1-easeShot(clamp(e/1.61,0,1))):0
   return {...a,z:a.z-d,phase:-d*3.8,effort:approach?Math.sin(Math.PI*clamp(e/1.61,0,1))*.84:0,
    turn:(a.turn||0)+(a.key==='igor'?(layout.preWalk?.028:.179):(a.seat?(focus?.24:-.14):0))+.07*Math.sin(t*.93+i*3),
    nod:(focus?.023*Math.sin(7*e)*wave:.025*Math.cos(2*e+i))+(o.mood==='sad'?.174:0),
    lean:(a.lean||0)+(focus?.031:.015)*wave,
    gesture:point?(o.j%3===0?.32:.59)*wave:0,
    talk:focus&&b<1?Math.abs(Math.sin(12.1*e)*Math.cos(3.7*e)):.0}
  })
  for(const a of extras)shot.actors.push(a.extra?{...a,nod:.046*Math.sin(t*.81+a.x),turn:(a.turn||0)+.123*Math.sin(t*.97+a.z)}:a)
  if(set.dream){
    shot.cam=set.dream.cam
    shot.curtain=set.dream.open
  }else delete shot.curtain
  set.world.render(shot,t)
 }
 move(start)
 return true
}


function battleSet(boss,team,foes){
 const world=createWorld($('#battleCanvas'),'battle')
 let frame,elapsed=0,last=0,event=null,done=false
 const pose={actors:[],cam:{},monsters:[]}
 const tick=ms=>{
  if(done)return
  frame=requestAnimationFrame(tick)
  if(paused||document.hidden){last=ms;return}
  if(ms-last<(world.accelerated?15:40))return
  elapsed+=Math.min(.05,(ms-last)/1000);last=ms
  const t=elapsed,r=event?(t-event.t-event.windup)/event.duration:2
  const peak=r>1||r<0?0:Math.sin(Math.PI*r)**2
  const blow=event?.enemy?peak:0,dash=event?.enemy?0:peak
  const pan=prefs.motion?0:dash*(event?.all?1.02:.65)
  const side=event?.i===1?-1:1
  pose.cam={x:-.27*pan*side,z:7+pan,gap:.35,y:2.11-.53*pan,pitch:.19-.079*pan,
   yaw:prefs.motion?0:.015*Math.sin(t*.82)+pan*(.18*side+.045)+.04*blow*Math.sin(31*t)}
  pose.actors=team.map((a,i)=>{
    const k=i?-1:1,v=event?.all||i===event?.i?dash:0
    return {key:i?'wolf':'mask',x:(i?1.86:-.99)+k*v*.63,z:(i?10.05:9.42)+v*1.18-.12*blow,angle:k*.48+.24*v,phase:Math.PI*.63,stance:a.hp?1:1.56,strike:v,effort:v*.42}
  })
  pose.monsters=foes.map((m,i)=>{
    const victim=event?.targets.includes(i)
    return {boss,i,x:boss?.79:i?2.56:-.21,y:(boss?1.83:1.72)+.08*Math.sin(t*3+i),
       z:12.24-blow*.85+(victim?.24*dash:0),alive:m.hp>0||victim&&r<.64,hit:victim?dash:0}
  })
  pose.cue=r>=0&&r<1&&!prefs.motion?{...event,r}:null
  world.render(pose,t)
 }
 tick(100)
 return {move(i,all=false,enemy=false,cmd='attack',target=0){
   const special=['spell','ignite','bonfire'].includes(cmd)
   const targets=foes.map((m,j)=>m.hp>0&&(all||cmd==='ignite'||target===j)?j:-1).filter(j=>j>=0)
   event={i,all,enemy,t:elapsed,cmd,targets,windup:special?.52:0,duration:all?1.11:special?.88:.7}
  },stop(){done=true;cancelAnimationFrame(frame);world.dispose()}}
}

