// Original synthesised score and effects, looping music and the one-shot ending theme.
const sound=(()=>{
 let a,master,bus,noise,style='silence',step=0,when=0,muted=false,held=false
 // Markers in seconds, measured against the supplied stereo recordings.
 const cues={
   aria:{asset:'Theatre',title:'Aria of the Soul',level:.64,loop:[.16,167.05]},
   ward:{asset:'Ward',title:'Gentle Breeze',level:.68,loop:[45.28575,148.152292],intro:.91},
   stars:{asset:'Stars',title:'A Sky Full of Stars',level:.607,loop:[17.94025,84.34025],intro:.57},
   school:{asset:'School',title:'School Days',level:.276,loop:[50.013958,106.96375],intro:.23},
   hyouka:{asset:'Hyouka',title:'Hyouka · Jishu Seisaku-teki Mystery',level:.44,loop:[.67,86.3],intro:.67},
   libraryMystery:{asset:'LibraryMystery',title:'Library Mystery Section',level:.64,loop:[.61,144.22],intro:.61},
   midnight:{asset:'Midnight',title:'Midnight, the Stars and You',level:.47,loop:[.36,202.9],intro:.36},
   awakening:{asset:'Awakening',title:'Awakening',level:.32,loop:[.49,87.84],intro:.49,attack:.095},
   battle:{asset:'TakeOver',title:'Take Over',level:.58,loop:[.018,225.1],intro:.018,attack:.105},
   ending:{asset:'Ending',title:'Ending theme',level:.52,attack:.15}
 }
 let song=null,rideBus=null,quietUntil=0,standby=null,stationTime=0,cueStart=0
 const wrap=(t,track)=>t<track.loopEnd?t:track.loopStart+(t-track.loopEnd)%(track.loopEnd-track.loopStart)
 // Decode one cue ahead of a timed hit. Nothing in the standby slot can
 // start a source on its own, even if the player skips the entire scene.
 function read(cue){
   return fetch(art[cue.asset]).then(r=>r.arrayBuffer()).then(data=>a.decodeAudioData(data))
 }
 function warm(key){
   const cue=cues[key]
   if(!a||!cue||style===key||cue.failed||cue.pending||standby?.cue===cue)return
   const item={cue}
   standby=item
   item.buffer=read(cue).catch(()=>{if(standby===item)standby=null;return null})
 }
 function prepareSong(cue){
   if(!a||cue.failed||song||cue.pending)return
   const ready=buffer=>{
     if(cues[style]!==cue||song)return
     const track=a.createBufferSource(),mix=a.createGain(),start=Math.max(cueStart,a.currentTime+.015)
     const offset=cue===cues.midnight&&stationTime?stationTime:cue.intro||0
     track.buffer=buffer;track.loop=!!cue.loop
     if(cue.loop){
       track.loopStart=cue.loop[0];track.loopEnd=Math.min(cue.loop[1],buffer.duration)
     }
     track.connect(mix);mix.connect(bus)
     mix.gain.setValueAtTime(0,start)
     mix.gain.linearRampToValueAtTime(cue.level,Math.max(start+(cue.attack||.67),quietUntil+.45))
     track.onended=()=>{track.disconnect();mix.disconnect()}
     song={track,mix,start,offset}
     track.start(start,offset)
   }
   const loading=standby?.cue===cue?standby.buffer.then(data=>data||read(cue)):read(cue)
   if(standby?.cue===cue)standby=null
   cue.pending=loading.then(ready).catch(err=>{
       cue.failed=true
       console.warn('Unable to decode '+cue.title,err)
     }).finally(()=>cue.pending=null)
 }
 function nowPlaying(){
   const cue=cues[style]
   if(!cue)return ''
   if(cue.failed)return cue.title+' unavailable'
   if(!song)return 'Loading '+cue.title+'…'
   const {start,track,offset}=song
   const position=Math.max(0,a.currentTime-start)+offset
   const secs=Math.floor(track.loop?wrap(position,track):position)
   return '♪  '+cue.title+'   ·   '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
 }
 // The train sound has its own short-lived bus. Keep the same song running on trips within a time period.
 function travel(going,destination){
   if(!a)return
   const now=a.currentTime
   if(going){
     if(style!==destination||!['stars','school','libraryMystery','hyouka'].includes(style)){change('silence',true);return}
     rideBus=a.createGain();rideBus.connect(master)
     bus.gain.setTargetAtTime(.32,now,.12)
   }else if(rideBus){
     rideBus.gain.setTargetAtTime(0,now,.045);rideBus=null
     bus.gain.setTargetAtTime(1,now,.21)
   }else change('silence',true)
 }
 const hz=n=>440*2**((n-69)/12)
 function start(){
  if(!a){
   const AC=window.AudioContext||window.webkitAudioContext
   if(!AC)return
   try{a=new AC()}catch{return}
   master=a.createGain();master.gain.value=muted?0:.53
   master.connect(a.destination)
   noise=a.createBuffer(1,a.sampleRate*3,a.sampleRate)
   const samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   change(style,true)
   setInterval(schedule,80)
  }
  if(a.state==='suspended'&&!held)a.resume().catch(()=>{})
 }
 function change(next,force=false){
   if(next===style&&!force)return
   if(style==='midnight'&&song)
     stationTime=wrap(song.offset+Math.max(0,a.currentTime-song.start),song.track)
   // Returning to the projector ends the visit. Both doors and the fights
   // interrupt the record, then put the needle back where the player left it.
   if(next==='dream'){stationTime=0;standby=null}
   // Leave a breath between everyday music and a revelation. Scheduling
   // against the audio clock makes pause, fast-forward and stale loads safe.
   const reveal=next==='libraryMystery'||next==='hyouka'
   const fade=reveal||next==='ending'||style==='ending' ? .14 : (next==='awakening'||next==='battle'||style==='battle') ? .21 : 1.25
   style=next;step=0
   if(!a)return
   const now=a.currentTime
   cueStart=reveal?now+.49:0
   if(bus){
     const old=bus
     if(song||reveal){
       old.gain.cancelScheduledValues?.(now)
       old.gain.setValueAtTime(old.gain.value,now)
       old.gain.linearRampToValueAtTime(0,now+fade)
       song?.track.stop(now+fade+.02)
       song=null
     }else{
       old.gain.setTargetAtTime(0,now,.12)
     }
   }
   bus=a.createGain();bus.connect(master);when=now+.08
   quietUntil=0
   if(cues[style])prepareSong(cues[style])
 }
 function tone(freq,len,vol,type='sine',dt=0,end=0,out=master,attack=.012){
   if(!a||muted)return
   const src=a.createOscillator(),g=a.createGain(),t=a.currentTime+dt
   src.type=type;src.frequency.setValueAtTime(freq,t)
   if(end)src.frequency.exponentialRampToValueAtTime(end,t+len)
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(len*.25,attack))
   g.gain.exponentialRampToValueAtTime(.0001,t+len)
   src.connect(g);g.connect(out);src.start(t);src.stop(t+len+.01)
 }
 function hush(len,vol,cut,dt=0,out=master,attack=.035){
   if(!a||muted)return
   const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+dt
   s.buffer=noise;s.loop=true;f.type='lowpass';f.frequency.value=cut
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(attack,len*.4))
   g.gain.exponentialRampToValueAtTime(.0001,t+len)
   s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+len)
 }
 function bell(n,dt=0,v=.08,len=1,out=master){
   tone(hz(n),len,v,'sine',dt,0,out)
   tone(hz(n)*2.003,len*.62,v*.28,'triangle',dt,0,out)
   tone(hz(n)*3.008,len*.28,v*.12,'sine',dt,0,out)
 }
 const sun=[[50,57,61,64],[47,54,57,62],[43,50,54,59],[45,52,55,61]]
 const night=[[45,52,60,59],[41,48,55,57],[38,45,52,53],[40,47,53,56]]
 const tension=[[40,47,55,59],[40,48,55,62],[36,43,52,59],[35,42,51,57]]
 const melody=[3,-1,2,1,-1,2,3,-1,2,-1,1,-1,2,3,1,-1,3,2,-1,1,3,-1,2,1,2,-1,3,-1,2,1,-1,-1]
 function schedule(){
   if(!a||a.state!=='running'||style==='silence'||cues[style]&&!cues[style].failed||held)return
   if(when<a.currentTime)when=a.currentTime+.02
   while(when<a.currentTime+.18){
     const fast=style==='danger'||style==='battle',light=['day','school','carnival'].includes(style)
     const beat=fast?.206:light?(style==='carnival'?.239:.325):style==='dream'?.428:.50
     const seq=fast?tension:light?sun:night
     const dt=when-a.currentTime,i=step%32,ch=seq[Math.floor(i/8)],m=melody[i]
     if(i%8===0){
       tone(hz(ch[0]-12),beat*10,fast?.085:.063,'sine',dt,0,bus,.11)
       for(const n of ch)tone(hz(n),beat*9,.024,'triangle',dt,0,bus,.17)
       if(!light&&!fast)hush(beat*10,.08,420,dt,bus,1.4)
     }
     if(style==='ward'){
       if(step%3===0)tone(834,.1,.035,'sine',dt,0,bus)
     }else if(m!==-1&&(style!=='dark'||i%4===0)){
       bell(ch[m]+12,dt,fast?.039:.047,beat*4.8,bus)
       bell(ch[m]+12,dt+beat*.75,.009,beat*3,bus)
     }
     if(fast||style==='carnival'){
       if([0,3,4,6].includes(i%8))tone(130,.23,.15,'sine',dt,40,bus)
       if(i%4===2)hush(.17,.10,3000,dt,bus,.005)
       if(i%2===1)hush(.10,.025,9000,dt,bus,.004)
       tone(hz(ch[i%2]-(i%2?12:0)),.14,.065,'triangle',dt,0,bus)
     }
     step++;when+=beat
   }
 }
 function fx(k){
   if(!a||muted)return
   switch(k){
    // Soft air pressure, a watch escapement and the theatre drapes.
    // Route the longer sounds through the bus so that Skip releases them.
    case 'dreamLamp':case 'waking':{
     const wake=k==='waking'
     hush(1.49,.33,wake?1130:2450,.03,bus,.48)
     tone(wake?182:73,1.5,.1,'sine',0,wake?72:147,bus,.26)
     if(!wake)bell(83,.19,.078,1.31,bus)
     break
    }
    case 'pendulum':{
     hush(.066,.14,4200,0,bus,.004)
     tone(714,.11,.089,'triangle',.004,342,bus)
     bell(88,.046,.034,.63,bus)
     break
    }
    case 'arches':{
     hush(2.17,.33,973,0,bus,.78)
     tone(55,2.26,.13,'sine',0,108,bus,.42)
     for(const d of [0,.37,.71,1.01,1.28,1.5])hush(.58,.114,1535+620*d,d,bus,.17)
     break
    }
    case 'silk':{
     hush(.94,.196,3070,0,bus,.31)
     bell(76,.045,.051,1.24,bus)
     bell(83,.131,.039,1.38,bus)
     break
    }
    // Fade the transport effects on Skip, separately from daytime music.
    case 'bus':case 'commute':case 'midnight':{
     const road=k==='bus',late=k==='midnight'
     tone(road?76:53,3,.158,'triangle',0,road?124:89,rideBus||bus,.22)
     hush(3.3,.39,road?650:970,0,rideBus||bus,.33)
     for(let j=0;j<6;j++){
       const d=.21+j*.44
       for(const delay of [d,d+.086]){
         hush(.15,road?.052:.144,1400,delay,rideBus||bus,.009)
         tone(113,.14,road?.04:.094,'triangle',delay,43,rideBus||bus)
       }
     }
     if(late){bell(52,1.19,.067,1.56,rideBus||bus);bell(53,1.22,.04,1.38,rideBus||bus)}
     else{bell(road?81:76,.29,.058,.53,rideBus||bus);if(!road)bell(69,.463,.054,.84,rideBus||bus)}
     break
    }
    case 'brakes':hush(.58,.22,3470,0,rideBus||bus,.057);tone(81,.31,.108,'triangle',.18,41,rideBus||bus);break
    case 'pageTurn':
      for(let i=0;i<5;i++)hush(.061,.12,1950+478*i,i*.038)
      bell(69,.19,.036,.41);bell(76,.29,.045,.76);break
    case 'campus':
      hush(1.93,.056,760,0,master,.1)
      for(let i=0;i<10;i++){
        const x=.06+.191*i
        hush(.082,.052,1103+(i%4)*140,x)
        tone(125+(i%3)*29,.094,.036,'triangle',x,68)
      }
      bell(76,.22,.028,.57);bell(69,.49,.024,.9);break
    case 'date':hush(.41,.16,3200);bell(69,.083,.048,.42);bell(76,.194,.054,.85);break
    case 'tap':bell(76,0,.031,.14);break
    case 'tick':tone(1020,.06,.057,'triangle');hush(.065,.13,5000);break
    case 'lamp':hush(4,.32,530,0,master,.44);[0,.2,1.3,2].forEach(x=>hush(.09,.09,6500,x));tone(72,3.5,.13);break
    case 'steps':for(let i=0;i<9;i++){let d=i*.277;hush(.18,.23,1300,d);tone(144,.14,.12,'triangle',d,60)}break
    case 'foot':hush(.12,.085,950);tone(95,.1,.05,'sine',0,54);break
    case 'gasp':hush(1.6,.42,1300,0,master,.24);tone(550,.83,.05,'triangle',0,54);tone(52,1.8,.26);break
    case 'beep':tone(880,.17,.093);break
    case 'flatline':{
     // Pull down the ward track for the monitor without restarting the recording.
     if(style==='ward'){
       const t=a.currentTime
       quietUntil=t+1.9
       bus.gain.setTargetAtTime(.09,t,.042)
       bus.gain.setTargetAtTime(1,quietUntil,.55)
     }
     tone(853,1.9,.072,'sine',0);tone(60,1.5,.12)
     break
    }
    case 'glass':{
     // The reflection takes the foreground without resetting the recording.
     bus.gain.setTargetAtTime(.14,a.currentTime,.075)
     bus.gain.setTargetAtTime(1,a.currentTime+2.15,.68)
     break
    }
    case 'rail':hush(2.8,.4,480,0,master,.35);for(let i=0;i<6;i++){hush(.22,.22,1100,i*.32);tone(88,.22,.11,'triangle',i*.32,46)}break
    case 'skipRecord':
     for(const d of [0,.119]){hush(.064,.13,1530,d);tone(382,.09,.054,'sine',d,75)}
     break
    case 'recorder':hush(.08,.11,2000);bell(83,.09,.047,.27);break
    case 'ringing':
     for(const d of [0,.17,.83,1]){tone(587,.12,.058,'sine',d);tone(880,.14,.034,'sine',d)}
     break
    case 'buzz':for(let d of [0,.23])tone(132,.21,.083,'sawtooth',d,124);break
    case 'error':bell(52);bell(47,.12);break
    case 'snap':hush(.08,.25,7200);hush(.1,.17,1600,.082);break
    case 'gate':tone(111,.92,.19,'triangle',0,33);hush(.6,.43,1100);break
    case 'fall':tone(419,1.8,.104,'sine',0,25);hush(2,.34,810,0,master,.24);break
    case 'ignite':hush(.6,.35,7600);tone(126,.46,.14,'triangle',0,710);bell(88,.19);break
    case 'wake':case 'win':case 'bonfire':hush(1.1,.33,1200);[45,52,60,64,71,76,81].forEach((n,i)=>bell(n,i*.086,.091,1.7));break
    case 'hit':hush(.29,.35,2700);tone(177,.32,.19,'triangle',0,36);break
    case 'chime':case 'note':bell(76);bell(83,.18,.066,1.6);break
    case 'heal':bell(64);bell(71,.12);bell(76,.20);break
   }
 }
 const sync=()=>{if(a)master.gain.setTargetAtTime(muted?0:.53,a.currentTime,.018)}
 return {start,fx,change,warm,travel,nowPlaying,setMute(b){muted=b;sync()},isMuted:()=>muted,hold(b){held=b;if(a){if(b)a.suspend().catch(()=>{});else a.resume().catch(()=>{})}}}
})()
