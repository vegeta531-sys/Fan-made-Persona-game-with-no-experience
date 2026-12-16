// The stopped watch. The live theatre extends behind the playable gallery.
// Keep the room running under the watch aperture and hand control back only
// when the camera reaches the precise starting point of the incoming shot.
function dreamPassage(enter,arrive,landing=null){
 const sheet=$('#carriage'),canvas=document.createElement('canvas')
 canvas.width=1600;canvas.height=900
 const g=canvas.getContext('2d')
 if(!g||prefs.motion)return arrive()
 const row=route[state.i],outgoing=route[state.i-1]
 const oldCam=enter||landing?null:blockScene('theatre',outgoing).eye
 active?.stop?.()
 keys.clear()
 main.inert=control.inert=true
 const wipe=$('#transition')
 wipe.className='';wipe.replaceChildren()
 game.classList.add('inDream')
 const skip=document.createElement('button')
 skip.className='rideSkip';skip.textContent='Skip   »'
 sheet.style.transform='';sheet.replaceChildren(canvas,skip);sheet.className='dreaming'
 sheet.setAttribute('aria-label',enter?'Entering the Velvet Room':landing?'Leaving the Velvet Room':'Waking up on the flight')
 let dead=false,frame,previous=0,time=0,prepared=false,heard=0
 const edge=(v,lo,hi)=>easeShot(clamp((v-lo)/(hi-lo),0,1))
 const total=enter?5.34:3.98,cover=enter?.77:1.66
 const cues=enter?[[.02,'dreamLamp'],[.71,'pendulum'],[1.34,'pendulum'],[1.52,'arches'],[3.88,'silk']]:
                  [[.05,'waking'],[1.04,'pendulum'],[1.66,'pendulum'],[2.37,'silk']]
 const {sin,cos,PI}=Math
 function stop(){
   if(dead)return
   dead=true
   cancelAnimationFrame(frame)
   if(liveSet){
     delete liveSet.dream
     liveSet.el.style.transform=''
   }
   game.classList.remove('inDream')
   skip.onclick=null;sheet.replaceChildren();sheet.className=''
   main.inert=control.inert=false
   keys.clear()
 }
 function end(){
   if(dead)return
   stop()
   active=null
   if(!enter)sound.change('silence',true)
   if(landing){clearSet();back.replaceChildren();currentBg=''}
   arrive()
   game.classList.add('awake')
 }
 function moveIn(t){
   const u=clamp((t-1.26)/3.99,0,1)
   // Start on the curve and brake gently beside the Doctor. Roll is applied
   // to the entire 3D viewport so the actor outlines and the lamps stay aligned.
   const p=1-(1-u)**1.47
   const z=-18.6+(landing?16.98:23.83)*p
   const bend=sin(PI*p),drift=sin(2*PI*p)
   const x=.21+.48*drift-.24*bend
   const y=2.15-.72*bend+.13*drift
   const roll=(-.197*cos(PI*p*1.79)+.068*drift)*(1-edge(p,.49,1))
   const cam=aimCamera(x,y,z,.1*drift,1.94-.33*bend,z+7.17)
   liveSet.el.style.transform='rotate('+roll+'rad) scale('+(1+1.86*Math.abs(roll))+')'
   if(landing)Object.assign(cam,mixShot(cam,{x:0,y:1.79,z:landing.walk.z-3.24,yaw:0,pitch:.197,gap:0},edge(t,4.15,5.22)))
   liveSet.dream={cam,open:edge(t,3.85,4.91)}
 }
 function moveOut(t){
   const u=edge(t,0,1.395),toward=aimCamera(.02,4.31,18.16,0,4.25,21.615)
   const cam=mixShot(oldCam,toward,u)
   cam.pitch-=.29*sin(u*PI)
   cam.y+=.57*sin(u*PI)
   liveSet.dream={cam,open:1}
 }
 function tick(now){
   if(dead)return
   const dt=previous?Math.min(.105,Math.max(0,(now-previous)*.001)):0
   previous=now
   if(!document.hidden){
     time+=dt
     if(time>=total)return end()
     while(heard<cues.length&&time>=cues[heard][0]){
       const fx=cues[heard++][1]
       if(enter&&fx==='silk')sound.change('aria')
       sound.fx(fx)
     }
     if(time>=cover&&!prepared){
       // Build the destination only under full cover, reusing it on arrival.
       if(landing)dreamLanding(landing);else setShot(row)
       prepared=true
     }
     if(enter&&prepared)moveIn(time)
     if(!enter&&!prepared&&liveSet)moveOut(time)
     watchAperture(g,time,enter,edge,landing)
   }
   frame=requestAnimationFrame(tick)
 }
 skip.onclick=end
 active={ride:true,dream:enter?'entry':'exit',action:end,back:end,stop}
 sound.change('silence',true)
 tick(performance.now())
}

// A brass bezel, a vitreous dial and a cut glass aperture. All distances
// are in a 1600 by 900 reference frame. No frame of the reference clips is used.
function watchAperture(g,t,enter,edge,landing=null){
 const {PI,sin,cos}=Math,TAU=2*PI
 const rise=enter?edge(t,0,.716):edge(t,.97,1.555)
 const dive=enter?edge(t,1.25,2.37):edge(t,1.71,2.92)
 const vanish=enter?edge(t,2.17,2.47):edge(t,2.69,3.89)
 const opacity=rise*(1-vanish)
 const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)}
 const disc=(x,y,r,c)=>{circle(x,y,r);g.fillStyle=c;g.fill()}
 const hoop=(r,c,w=1)=>{circle(0,0,r);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function poly(c,...v){
   g.beginPath()
   for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1])
   g.closePath();g.fillStyle=c;g.fill()
 }
 function stops(gr,s){for(let i=0;i<s.length;i++)gr.addColorStop(i/(s.length-1),s[i]);return gr}
 const lin=(x,y,w,h,...s)=>stops(g.createLinearGradient(x,y,w,h),s)
 const glow=(x,y,r,...s)=>disc(x,y,r,stops(g.createRadialGradient(x,y,0,x,y,r),s))
 const star=(x,y,a,c='#dfffff')=>poly(c,x,y-a*1.6,x+a*.13,y-a*.22,x+a,y,x+a*.14,y+a*.2,x,y+a*1.6,x-a*.13,y+a*.2,x-a,y,x-a*.14,y-a*.2)
 const centreX=800,centreY=450
 g.clearRect(0,0,1600,900)
 g.save()
 g.translate(centreX,centreY)
 const light=enter?edge(t,.02,.32)*(1-edge(t,.35,.91)):edge(t,1.15,1.46)*(1-edge(t,1.63,2.14))
 if(light){
   g.save();g.globalAlpha=light*.94
   glow(0,0,1040,'#fff5d7','#92d9ff','#427dffaa','#093ffc00')
   g.scale(1,.055)
   glow(0,0,1200,'#ffffff','#bfecff80','#7cabff08','#9eaaff00')
   g.restore()
 }
 if(opacity>.00005){
   g.save()
   // The camera looks through the transparent sapphire once the stage is ready.
   const size=enter?.32+.655*rise+.075*t+4.03*dive**2:.949-.35*dive
   const hole=enter?edge(t,1.33,1.964):edge(t,2.21,3.6)
   const radius=enter?size*262*hole:1135*hole
   g.globalAlpha=opacity
   g.beginPath();g.rect(-845,-482,1690,964)
   if(radius>.1){g.moveTo(radius,0);g.arc(0,0,radius,0,TAU,true)}
   g.clip('evenodd')
   rect(-850,-490,1700,980,lin(-662,-418,501,628,'#04071c','#071951','#1646bf','#091858','#030621'))
   glow(0,0,900,'#155ffe','#123dcba9','#05258b49','#04062300')
   // Two offset orreries. The marks pass the stopped hands in opposite directions.
   for(const s of [-1,1]){
     g.save()
     g.rotate((enter?1:-1)*s*(t*.167+.5))
     const r=(s>0?626:449)*(1+.39*dive)
     for(let q of [-6,0,18])hoop(r+q,q?'#4286ec56':'#8ebdffa9',q?1:2)
     for(let i=0;i<120;i++){
       const h=i%10?i%2?6:13:32
       rect(-1,-r,2,h,i%10?'#69acff9f':'#f5c27b')
       if(i%10===0)star(0,-r-17,9,'#abdaff')
       g.rotate(TAU/120)
     }
     g.restore()
   }
   if(!enter&&t>=1.67&&!landing){
     g.save()
     g.globalAlpha=opacity*edge(t,1.67,2.58)
     // The face of the watch catches the first sliver of Heathrow daylight.
     rect(-820,-470,1640,940,lin(0,-440,0,450,'#061446','#194eaf','#76c9fc','#ffcd9f','#7f92de','#111c66'))
     glow(321,57,472,'#fff7ce','#ffe0b547','#ffdfb100')
     for(let layer=0;layer<4;layer++){
       const scale=1+layer*.46
       for(let j=0;j<21;j++){
         const x=-1200+134*j+(t-2)*scale*46,y=114+layer*94+61*cos(j*2.12+layer*.38)
         g.save();g.translate(x,y);g.scale(scale*1.8,scale*.65)
         glow(0,0,148,'#faecfed4','#c7d6ffab','#839de200');g.restore()
       }
     }
     g.restore()
   }
   g.restore()
   // The chain sways but the two hands remain fixed at eleven seventeen.
   g.save();g.globalAlpha=opacity
   g.rotate((enter?-.139+.139*rise:.024)+.037*sin(3*t)*(1-dive))
   g.scale(size,size)
   const brass=lin(-286,-219,246,310,'#794539','#ffe7a9','#d79251','#ffefb9','#b26c33','#482537','#efb75a','#fff2bc')
   for(let i=0;i<19;i++){
     const x=11*sin(i*.22-1.17*t),y=-402-i*28
     g.beginPath();g.ellipse(x,y,i%2?12:5,19,.14*cos(i*.34+t),0,TAU)
     g.lineWidth=6;g.strokeStyle=brass;g.stroke()
   }
   circle(0,-383,39);g.lineWidth=10;g.strokeStyle=brass;g.stroke()
   rect(-19,-360,38,37,brass)
   for(let i=-3;i<=3;i++)rect(i*5-1,-357,2,22,'#301c3a85')
   hoop(314,'#050927',32);hoop(312,brass,26)
   for(const [r,c,w] of [[327,'#ffe6a3',2],[324,'#3d233a',2],[303,'#4e2b32',4],[296,brass,5],[287,'#8bdaff',2],[269,brass,3],[262,'#eafaff',2]])hoop(r,c,w)
   if(enter||t<2.82){
     g.save();g.globalAlpha*=enter?1-hole:1-edge(t,2.14,2.82)
     disc(0,0,293,lin(-151,-253,139,298,'#1457e8','#051764','#011442','#1247cb'))
     glow(0,0,256,'#1d8afd','#115bec','#1025b200')
     for(let j=0;j<32;j++){
       const h=j%2?93:153
       poly('#70c6ff89',0,0,-13,-36,0,-h)
       poly('#072686bd',0,0,13,-36,0,-h)
       g.rotate(TAU/32)
     }
     g.restore()
   }
   for(let i=0;i<120;i++){
     rect(-.93,-319,1.86,11,i%5?'#64371496':'#fffac6')
     if(i%2===0){
       const big=i%10===0
       rect(big?-2:-1,-286,big?4:2,big?17:9,big?'#fff0bd':'#b2d9ff')
     }
     g.rotate(TAU/120)
   }
   g.save();g.globalAlpha*=enter?1-edge(t,1.47,2.084):1-.64*edge(t,1.74,2.53)
   for(const r of [153,164,189,196,255])hoop(r,r===189||r===255?'#b8cfe3':'#639ee4',1.65)
   for(let j=0;j<60;j++){
     if(j%5===0)star(0,-175,7,'#fff7c9')
     else disc(0,-175,1.7,'#95cfff')
     g.rotate(TAU/60)
   }
   g.fillStyle='#ffe7ab';g.textAlign='center';g.textBaseline='middle'
   g.font='42px Georgia,serif'
   for(const n of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
     g.fillText(n,0,-224);g.rotate(TAU/12)
   }
   for(const [a,len,w] of [[TAU*(11+17/60)/12,152,11],[17*TAU/60,244,7]]){
     g.save();g.rotate(a)
     poly('#1a142f',-w*1.4,51,-w,-len*.76,0,-len-9,w,-len*.76,w*1.4,51)
     poly(brass,0,58,-w,31,-w*.39,-len*.64,-w*1.27,-len*.73,0,-len,w*1.27,-len*.73,w*.39,-len*.64,w,31)
     poly('#fff0b0',0,24,-3,0,0,-len,3,0)
     g.restore()
   }
   disc(0,0,20,brass);disc(0,0,11,'#071365');disc(-2,-2,6,'#d0f9ff')
   circle(0,0,293);g.clip()
   g.rotate(-.436)
   const x=-820+610*(t-(enter?.1:.82))
   rect(x-81,-348,162,696,lin(x-81,0,x+81,0,'#caf1ff00','#e6ffff43','#e5ffff00'))
   rect(x+105,-348,8,696,'#c4eeff64')
   g.restore()
   for(let j=0;j<4;j++){
     const a=j*.5*PI+t*.73
     star(321*sin(a),321*cos(a),9+10*sin(t*5+j)**2,'#fff7ce')
   }
   g.restore()
 }
 // Flecks of blue-white light run the length of the vaulted gallery.
 const fog=enter?edge(t,.24,.92)*(1-edge(t,4.46,5.34)):edge(t,.04,.75)*(1-edge(t,3.16,3.96))
 if(fog>0){
   g.save();g.globalAlpha=.72*fog
   const speed=enter?1.1*edge(t,1.41,3.59):-.54*t
   for(let i=0;i<146;i++){
     const a=i*2.399963+.057*t,r=24+((i*.618033+speed+.068*t+5)%1)**1.68*937
     const s=(1+.61*cos(t*4+i))*(1+r*.003),x=cos(a)*r,y=sin(a)*r*.71
     if(i%6===0)star(x,y,2.36*s)
     else{
       g.beginPath();g.moveTo(x,y)
       const length=enter?.003+.067*edge(t,1.7,2.84)*(1-edge(t,3.29,4.455)):.007
       g.lineTo(x*(1-length),y*(1-length));g.lineWidth=.56*s;g.strokeStyle='#b4e8ffc1';g.stroke()
     }
   }
   g.restore()
 }
 g.restore()
}
