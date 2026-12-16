// A carriage sweeps over the old location, holds against a moving city,
// then takes the passengers off with it. No movie or reference frames are used.
function storyJourney(o){
 if(o.search)return districtJourney(o,'imperial')
 if(o.k!=='line')return null
 let to,routeName,light='day',kit=false,bus=false,west=false,fog=false,carnival=false
 if(!o.j){
   switch(o.id){
    case 4:to='Hammersmith';bus=true;routeName='King Street';break
    case 5:to='South Kensington';routeName='Imperial College';light='dawn';break
    case 6:case 7:return route[state.i-1]?.k==='town'?districtJourney(o,'imperial'):null
    case 8:to='Notting Hill';kit=bus=carnival=true;routeName='Carnival';break
    case 10:to='Whitechapel';routeName='East London';kit=true;light='sunset';break
    case 11:to='South Kensington';routeName='College radio';light='dawn';break
    case 12:to='Last train';routeName='Eastbound   /   District line';kit=fog=true;light='night';break
    default:return null
   }
 }else if(o.set!==route[state.i-1]?.set){
   if(o.id===7&&['lunch','evening'].includes(o.set)&&route[state.i-1]?.k==='town')return districtJourney(o,'imperial')
   if(o.id===8&&o.set==='hammersmith'){to='Hammersmith';routeName='King Street';west=bus=kit=carnival=true;light='sunset'}
   if([9,10,11].includes(o.id)&&o.set==='flat'){to='Hammersmith';routeName='Westbound';west=true;kit=o.id!==9;light=({9:'day',10:'night',11:'sunset'})[o.id]}
 }
 return to?{to,routeName,kit,bus,west,fog,carnival,light,time:o.time,day:o.day}:null
}
function districtJourney(o,area,withKit=false){
 const ids=['home','market','imperial','park','east'],from=whereAmI(o)
 if(from===area||from==='park'&&area==='imperial'||from==='imperial'&&area==='park')return null
 const west=ids.indexOf(area)<ids.indexOf(from),bus=[area,from].includes('market')||area==='park'
 return {to:districts[area].title,day:o.day,time:o.time,kit:withKit,short:true,
  light:o.time==='Evening'?'sunset':o.time==='Morning'?'dawn':'day',bus,west,
  routeName:bus?'London bus':west?'Westbound':'Eastbound'}
}
function board(ride,arrive){
 if(!ride||prefs.motion){arrive();return}
 const sheet=$('#carriage')
 const boardCanvas=document.createElement('canvas')
 const bg=boardCanvas.getContext('2d')
 if(!bg){arrive();return}
 if(paused)closePanel()
 // Keep the outgoing WebGL buffer intact until the leading edge covers it.
 let departure=active
 const release=()=>{departure?.stop?.();departure=null}
 active=null;keys.clear()
 if(liveSet)cancelAnimationFrame(liveSet.frame)
 $('#transition').className='';$('#transition').replaceChildren()
 main.inert=control.inert=true
 const actors=document.createElement('canvas'),front=document.createElement('canvas')
 const ink=front.getContext('2d')
 front.width=boardCanvas.width=1600;front.height=boardCanvas.height=900
 sheet.replaceChildren(boardCanvas,actors,front)
 sheet.className='onBoard'+(ride.west?' westbound':'')
 sheet.setAttribute('aria-label','Travelling to '+ride.to)
 const skip=document.createElement('button')
 skip.className='rideSkip';skip.textContent='Skip   »'
 sheet.appendChild(skip)
 const cast=createWorld(actors,'studio')
 const hold=ride.short?1.94:ride.fog?3.61:3.04
 const {sin,cos,PI}=Math
 let raf,done=false,elapsed=0,previous=0,painted=-1,heard=false
 const ease=u=>u*u*(3-2*u)
 function stop(){
   if(done)return
   done=true;release();cancelAnimationFrame(raf);cast.dispose();drawCarriage.cache=null
   sheet.style.transform='';sheet.className='';sheet.replaceChildren()
   main.inert=control.inert=false;keys.clear()
   sound.travel(false)
 }
 function end(skipped=true){
   if(done)return
   // Freeze just the last frame to let the carriage continue off the arriving set.
   if(!skipped)bg.drawImage(actors,0,0,1600,900)
   stop();active=null
   arrive()
   if(!skipped){
     sheet.replaceChildren(boardCanvas,front)
     sheet.className='alighting'+(ride.west?' westbound':'')
     sheet.onanimationend=e=>{
       if(e.target===sheet&&sheet.classList.contains('alighting')){
         sheet.replaceChildren();sheet.className='';sheet.onanimationend=null
       }
     }
   }
 }
 function draw(t){
   const sway=sin(t*3.49)*.009+cos(t*7.23)*.002
   const bounce=sin(25*t)*.0019+sin(13*t)*.0024
   const pair=ride.kit,quiet=ride.fog||ride.light==='night'||ride.to==='Whitechapel'
   drawCarriage(bg,ride,t)
   drawRiders(bg,ride,t,false)
   // Studio has a transparent clear colour, so both 3D silhouettes stay live.
   const passengers=[{key:'hero',x:(pair?-.178:.124)+sway,z:0,angle:pair?2.59:3.59,
     lean:.031+2*sway,turn:.14*sin(2*t)+(pair&&quiet?-.23:.046),nod:(quiet?.19:.065)+.036*sin(t*2.6),gesture:quiet?.31:.17}]
   if(pair)passengers.push({key:'kit',x:.439+sway*.76,z:.054,angle:3.67,lean:.034+sway,
     turn:.21*cos(t*2.2)+(quiet?.06:.19),nod:(quiet?.226:.054)+.027*cos(2.1*t),gesture:quiet?.11:.4})
   cast.render({actors:passengers,cam:{x:-sway*.31,y:1.445+bounce,z:0,gap:1.199-.018*t,pitch:0}},t)
   ink.clearRect(0,0,1600,900)
   const shadow=ink.createLinearGradient(0,0,0,900)
   shadow.addColorStop(0,'#10092555');shadow.addColorStop(.18,'#130c2100')
   shadow.addColorStop(.63,'#0b061600');shadow.addColorStop(1,'#0b0316d0')
   ink.fillStyle=shadow;ink.fillRect(0,0,1600,900)
   if(ride.fog){
     ink.fillStyle='rgba(26,46,125,'+(.14+.13*ease(Math.min(1,t*.46)))+')'
     ink.fillRect(0,0,1600,900)
   }
   if(ride.bus&&ride.to==='Hammersmith'&&!ride.kit)caseTag(ink,sway,bounce)
   drawRiders(ink,ride,t,true)
   const streak=1-((t*.746+.05)%1)
   ink.save();ink.globalAlpha=.085
   ink.transform(1,0,-.42,1,0,0)
   for(const [d,w] of [[0,16],[28,106],[214,9]]){ink.fillStyle='#ffe1a0';ink.fillRect(-190+2380*streak+d,0,w,900)}
   ink.restore()
   destination(ink,ride,t)
 }
 function tick(ms){
   if(done)return
   const delta=previous?Math.min(.1,Math.max(0,(ms-previous)*.001)):0
   previous=ms
   if(!document.hidden){
     elapsed+=delta
     if(elapsed>=hold){end(false);return}
     if(elapsed-painted>(cast.accelerated?.022:.11)){
       draw(elapsed);painted=elapsed
       const x=ease(clamp(elapsed/.43,0,1))
       if(x===1)release()
       sheet.style.transform='translateX('+((ride.west?1:-1)*104*(1-x))+'%)'
       if(!heard&&elapsed>=hold-.33){sound.fx('brakes');heard=true}
     }
   }
   raf=requestAnimationFrame(tick)
 }
 skip.onclick=()=>end()
 active={ride,action:()=>end(),back:()=>end(),stop}
 sound.travel(true,route[state.i]?.score);sound.fx(ride.fog?'midnight':ride.bus?'bus':'commute')
 tick(performance.now())
}
function destination(g,ride,t){
 const {sin,cos,PI}=Math,gold='#ffb050',ivory='#fff1d9',ink='#140e25'
 const poly=(color,...v)=>{g.fillStyle=color;g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fill()}
 const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,PI*2);g.fill()}
 g.save()
 g.translate(-176*Math.pow(1-clamp(t/.68,0,1),3),0);g.rotate(-.044)
 const w=Math.min(942,390+ride.to.length*33)
 poly('#ef571c',-6,722,w+126,721,w+9,827,-14,849)
 poly(ink,-2,704,w+118,702,w+20,817,-4,838)
 poly(ride.fog?'#7e48ea':gold,96,653,w*.8+143,660,w*.8+110,706,88,699)
 const type=(color,font,txt,x,y,limit)=>{g.font=font;g.fillStyle=color;g.fillText(txt,x,y,limit)}
 type(ride.fog?ivory:ink,'900 26px Arial',ride.day+'    /    '+ride.time.toUpperCase(),207,688,w*.8-113)
 type(ivory,'italic 900 79px "Arial Black", "Helvetica Neue", Arial',ride.to,199,787,w-144)
 type(ivory,'bold 23px "Helvetica Neue", Arial',ride.routeName.toUpperCase(),208,869,544)
 // This watch never advances. Only the hanging case rocks with the carriage.
 g.translate(118,753);g.rotate(.035+.048*sin(4*t))
 g.fillStyle=ink;g.fillRect(-15,-127,30,38)
 circle(0,-123,19,ink);circle(0,-123,13,gold);circle(0,-123,9,ink)
 for(const [r,c] of [[98,ink],[90,gold],[82,ink],[78,ivory],[74,ink]])circle(0,0,r,c)
 for(let i=0;i<60;i++){
   g.rotate(PI/30)
   const m=i%5===4
   g.fillStyle=m?gold:'#a18176'
   g.fillRect(m?-2:-1,-70,m?4:2,m?11:5)
 }
 for(const [angle,width,len,tint] of [[-21.5,7,38,gold],[102,4,57,ivory]]){
   g.save();g.rotate(angle*PI/180)
   poly(tint,0,-len,width,-12,width*.3,11,-width*.3,11,-width,-12);g.restore()
 }
 circle(0,0,6,gold)
 g.restore()
}

// His locally scuffed teal case and paper Bangkok baggage tag on the airport bus.
function caseTag(g,sway,bounce){
 g.save();g.translate(887+740*sway,850+700*bounce)
 const box=(x,y,w,h,c,r=0)=>{
   g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
 }
 for(const x of [0,123]){
   box(x,-206,13,214,'#180e20',4);box(x+4,-203,5,210,'#c49384')
 }
 box(-8,-225,152,31,'#170e27',8);box(-3,-222,141,6,'#ac7270',3)
 box(-129,-51,388,255,'#120c1e',37);box(-123,-46,375,250,'#125260',34)
 box(-105,-47,324,5,'#f6b581',3)
 for(let i=-99;i<222;i+=33)box(i,-22,15,125,'#123445',7)
 g.translate(119,-206);g.rotate(-.25+5*sway)
 box(-3,0,6,36,'#fff2dc');box(-22,32,44,90,'#fff2d5',4)
 g.fillStyle='#20132c';g.font='bold 14px Arial';g.fillText('BKK',-15,51)
 for(let i=0;i<8;i++)box(-14,58+i*4,28,i%3===0?3:1,'#20132c')
 box(-22,96,44,19,'#ff8527');g.fillText('LHR',-15,111);g.restore()
}
