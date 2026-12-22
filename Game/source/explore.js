// Points of interest, world coordinates, and the evidence required to leave each location.
const areas={
 theatre:{goal:'Approach the ledger',tip:'A lamp in the stalls',points:[
  [-1.55,5.8,'Brass rail','There’s a procession of small dents in the rail. Someone has been tapping a ring against it.'],
  [1.52,10.7,'Upper gallery','Every seat is sold. The names on the little cards are all mine.'],
  [0,16.85,'Open ledger','',null,true]]},
 hammersmith:{goal:'Find the flat',tip:'Follow King Street',points:[
  [-2.78,4,'Bus stop','The woman waiting here has the same enormous suitcase as mine. For a moment I wonder whether I picked up the right one.'],
  [2.76,10,'Florist','The florist’s doing three bunches for a fiver. The bucket of white lilies has a card that says RESERVED.'],
  [-2.62,15,'Postbox','A sticker on the side advertises free films on Wednesday nights at Imperial.'],
  [0,21,'Alfie’s front door','',null,true]]},
 flat:{goal:'Put the kettle on',tip:'Kitchen at the back',points:[
  [-1.34,3.2,'Suitcase','The tag says BKK. I should probably take it off. I leave it.'],
  [-1.39,7.4,'Record sleeve','One side has a scratch. Alfie’s put a strip of tape on the sleeve to tell you where to lift the needle.'],
  [1.35,12.1,'Fridge','Someone’s made me a shelf. A scrap of masking tape reads “Doc”.'],
  [1.37,14.45,'Kettle','',null,true]]},
 hall:{goal:'Find two seats',tip:'Walk down the centre aisle',points:[
  [1.33,3.3,'Back row','Every seat is taken. Every other one is occupied by a bag.'],
  [-1.35,6.74,'Welcome pack','A lanyard and a pen. The name on the pen is the only one I recognise so far.'],
  [1.42,10.54,'Seats near the front','',null,true]]},
 carnival:{goal:'Follow the music',tip:'Listen for the steel band',points:[
  [-2.76,4.1,'Food stall','Kit swears this is the shortest queue. It goes round the back of the van and comes out the other side.'],
  [2.73,10.05,'Costume stall','One of the dancers has lost a gold sequin. It’s the size of a two-pound coin.'],
  [-2.58,15,'Steel pans','',null,true]]},
 train:{goal:'Watch the glass',tip:'Go to the end of the carriage',points:[
  [.81,4.2,'Rail map','A white patch between two stations. There’s a name under the sticker. Lantern Lane.'],
  [-.82,9,'Carriage doors','The doors judder. Outside there’s nothing but tiled wall. It’s been the same tile for ten seconds.'],
  [.78,14,'Dark window','',null,true]]},
 ward:{goal:'Check on bed six',tip:'The last bay on the right',points:[
  [-1.7,5.7,'Handover','The rota has my name down for tomorrow as well. Someone’s put a question mark next to it.'],
  [1.72,9.7,'Folding chair','There’s a cardigan on the chair. His daughter’s been here since Tuesday.'],
  [1.8,17.7,'Bed six','',null,true]]},
 campus:{goal:'Find the induction group',tip:'Beyond the east arch',points:[
  [-2.36,5.8,'Campus map','The Queen’s Tower, South Kensington. I take a picture for Mum.'],
  [2.6,10,'Noticeboard','College radio needs a spare pair of hands. Someone’s drawn a cat over the QR code.'],
  [-5.58,9,'Café counter','A smudged till receipt reads “Kit × 2”. The barista points towards the marquee.'],
  [1.39,5.7,scriptNames.EMPRESS,'“Induction? Through the arch. If a chap with two coffees asks, tell him I said the same thing ten minutes ago.”'],
  [5.5,16,'Man with two coffees','',null,true]]},
 library:{goal:'Find a place to work',tip:'Follow the lamps to the back desks',points:[
  [-2.13,5.29,'Returns trolley','Three overdue books on Victorian London. I know which one I’d rather be reading.'],
  [2.14,8.6,'Library computer','A sign on the monitor says, “Please back up your work.”'],
  [1.56,12.92,'Desk by the window','',null,true]]},
 evening:{goal:'Spend the evening',tip:'One activity before bed',points:[
  [-5.58,9,'Central Library'],[2.4,8.8,'Kit'],[-2.62,11.72,'Bus to the flat'],[5.5,16,'Night market'],[2.51,19.62,'Phone home'],[-2.46,18.84,'Wren']]},
 street:{goal:'Look for clues',tip:'Check the flowers and the camera',points:[
  [-2.36,5.8,'White lilies','A card is tucked under the ribbon. Somebody has drawn a gas lamp on the back.','lily'],
  [2.71,11.3,'Street camera','The display beneath the camera is stuck on 23:17. That’s eleven seventeen.','camera'],
  [.25,17.9,'Student by the arch','',null,true]],requires:['lily','camera'],after:'Speak to the student'},
 station:{goal:'Find a way into the station',tip:'Follow the sound of Wren’s phone',points:[
  [-1.38,7.65,'Ticket barrier','The reader’s lit up, although the mains cable hangs loose. The date on it is August 1888.'],
  [2.3,14,'Orange charm','Wren’s little cat charm. It must have come off her headphones here.','door'],
  [0,20.9,'Broken maintenance door','',null,true]]},
 arrival:{goal:'Reach the end of the platform',tip:'Stay between the lamps',points:[
  [-2.54,5,'Lost property','Three umbrellas and a paper ticket. It’s still warm.'],
  [2.48,9.9,'Brass stamp','A gas lamp. It’s the same design I saw on the card by the flowers.','lamp'],
  [0,16.35,'Shapes in the fog','',null,true]]},
 clock:{goal:'Light the two braziers',tip:'Follow Treacle to the clock gate',points:[
  [-6.05,6.5,'West brazier','The flame bends towards the clock. One hand swings to eleven.',null,false,'west'],
  [6.05,11.5,'East brazier','Seventeen little notches light up along the rim. The rails hum.',null,false,'east'],
  [0,20.6,'Clock gate','',null,true]],requires:['west','east'],after:'Set the clock above the gate'}
}
function enterWalk(step,onActivity){
 const id=step.area,roam=step.roam
 const source=step.search?{goal:'Find Wren',tip:'Check her usual desk',points:[
   [-2.13,5.29,'Returns trolley','Her book on London ghost stations. The returns slip says Sunday, 16:40.'],
   [2.14,8.6,'Radio noticeboard','A poster for Wren’s breakfast show. Someone’s written “Is everything OK?” underneath.'],
   [1.56,12.92,'Wren’s desk','',null,true]]}:step.visit?{goal:'Visit Igor or return',tip:'Time stands still',points:[
   [-1.55,8.4,'The ledger','My name is here in my own handwriting. Each time I turn the page the ink is a little darker.'],
   [1.12,15.84,'The Attendant','“There’s no queue, Doctor. We can always fit you in.”'],
   [0,16.83,'Speak to Igor','',null,true]]}:roam||areas[id]
 const portal=id==='theatre'&&!step.visit?null:blueThreshold(id)
 const goal=source.points.length-1,gate=portal?source.points.length:-1
 const a=portal?{...source,points:[...source.points,[step.visit?1.65:portal.x,portal.z,step.visit?'Return through the door':'Velvet Room']]}:source
 const hub=!!roam||id==='evening',maze=id==='clock',fog=maze||id==='arrival',party=fog||id==='station'||!!step.partner
 const p=state.walk??={x:0,z:.3,angle:0,cycle:0,effort:0,checked:[]}
 p.yaw??=0
 if(party)p.partner??={x:p.x-(id==='train'?.44:.85),z:p.z-.79,angle:p.angle}
 let held='',dest=null,selected=-1,near=-1,reading='',last=0,foot=0,frame,disposed=false
 setBg('')
 main.innerHTML=`<section class="world ${id}"><canvas id="world" aria-label="Walk through ${step.place}"></canvas>
 <div class="shading"></div>
 ${hub?'<button class="activityBtn">'+(roam?'London map':'Activities')+' &nbsp; F</button>':''}
 <div class="fieldMap ${maze?'wings':id==='campus'||id==='evening'?'campusMap':''}"><i></i>${a.points.map((q,i)=>`<button data-map="${i}" aria-label="Find ${q[2]}" style="left:${50+q[0]*6}%;top:${91-q[1]*3.8}%"></button>`).join('')}<b></b></div>
 <div class="waypoints">${a.points.map((q,i)=>`<button data-go="${i}" class="marker ${q[5]?'exit':''}"><i>${q[5]?'!':'?'}</i><span>${q[2]}</span></button>`).join('')}</div>
 <div class="objective"><small id="mission"></small><div id="hint"></div></div>
 <div class="walkTools"><strong>W A S D</strong> Move &nbsp; <strong>Shift</strong> Run &nbsp; <strong>E</strong> Inspect &nbsp; <strong>Q / R</strong> Camera</div>
 <div class="pad">${['w','a','s','d'].map((q,i)=>`<button data-dir="${q}" aria-label="${['Move forward','Move left','Move back','Move right'][i]}">${['↑','←','↓','→'][i]}</button>`).join('')}</div>
 <button id="interact"></button><button id="readout" hidden></button></section>`
 const world=createWorld($('#world'),id)
 if(roam&&step.period===2)main.querySelector('.world').classList.add('goldHour')
 const markers=Array.from(main.querySelectorAll('.marker')),prompt=$('#interact'),readout=$('#readout')
 const mini=[...main.querySelectorAll('[data-map]')],pin=$('.fieldMap b')
 const has=i=>i===gate||roam?false:hub?state.activities.includes(activities[i].id):p.checked.includes(i)
 function showHub(i){
   if(!hub||disposed)return
   stop();keys.clear();onActivity(i)
 }
 if(hub)$('.activityBtn').onclick=()=>showHub(-1)
 const missing=()=>a.points.findIndex((q,i)=>!has(i)&&a.requires?.includes(q[4]||q[6]))
 const target=()=>hub?a.points.findIndex((q,i)=>!has(i)):missing()>=0?missing():goal
 function refresh(){
   const shown=a.after&&missing()<0?a.after:a.goal
   $('#mission').textContent=shown+(missing()>=0?'  ·  '+a.points.filter((q,i)=>has(i)&&a.requires.includes(q[4]||q[6])).length+'/'+a.requires.length:'')
   $('#hint').textContent=(missing()<0&&a.after?'Ahead  ·  ':a.tip+'  ·  ')+a.points[target()][2]
   if(hub)$('#hint').textContent=roam?'Choose a marker or press F for the map':'Choose a stop on the map or press F'
   if(step.visit)$('#hint').textContent='V  ·  Return to '+(state.velvet.from==='hammersmith'?'King Street':'Gaslight London')
   else if(portal)$('#hint').textContent=(roam?'F  ·  London map':a.tip)+'    /    V  ·  Velvet Room'
   mini.forEach((b,i)=>{b.className=i===gate?'gatePin':has(i)?'found':i===target()?'nextStop':'';b.onclick=()=>go(i)})
   markers.forEach((m,i)=>{m.classList.toggle('visited',has(i));m.classList.toggle('current',target()===i);m.classList.toggle('gateMark',i===gate);m.querySelector('i').textContent=i===gate?'✧':has(i)?'✓':i===target()?'!':'?'})
 }
 function read(msg){
   reading=msg;readout.hidden=false;readout.innerHTML=escapeHTML(msg)+'<span>Continue &nbsp;◆</span>'
   dest=null;held='';keys.clear()
 }
 function interact(i){
   if(reading){reading='';readout.hidden=true;return}
   if(i<0||i>=a.points.length)return
   const q=a.points[i]
   if(i===gate){travelDoor(id);return}
   if(step.visit&&i===goal){meetVelvetHost();return}
   if(hub){if(has(i)){read('I did that last night. I’ll try something else.');return}showHub(i);return}
   if(q[5]&&missing()!==-1){read('We should check the '+a.points[missing()][2].toLowerCase()+' first.');return}
   if(q[5]){
    if(id==='station'&&!state.notes.includes('door'))addClue('door')
    if(id==='ward')sound.fx('beep')
    if(id==='train')sound.fx('rail')
    advance();return
   }
   p.angle=Math.atan2(q[0]-p.x,q[1]-p.z)
   if(!has(i)){
     p.checked.push(i)
     if(q[4])addClue(q[4])
     if(q[6])sound.fx('ignite');else sound.fx('note')
     appendLog(q[2],q[3]);save();refresh()
   }
   read(q[3])
 }
 function go(i){
   if(reading||paused)return
   let q=a.points[i]
   if(distance(q)<(i===gate?1.8:2.22))interact(i)
   else{p.yaw=0;dest=[q[0],clamp(q[1]-(Math.abs(q[0])>3?.31:.94),0,world.end)];selected=i}
 }
 const distance=q=>Math.hypot(p.x-q[0],p.z-q[1])
 const usableNear=()=>near>=0&&!has(near)&&(!a.points[near][5]||missing()<0)
 const action=()=>{if(reading)interact(-1);else if(usableNear())interact(near);else if(hub)showHub(-1);else go(target())}
 markers.forEach((m,i)=>m.onclick=()=>go(i))
 prompt.onclick=readout.onclick=action
 for(let btn of main.querySelectorAll('[data-dir]')){
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);held=btn.dataset.dir;dest=null}
  btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=()=>{held=''}
 }
 const canvas=$('#world')
 let grip
 canvas.onpointerdown=e=>{if(paused||reading)return;canvas.setPointerCapture(e.pointerId);grip=[e.clientX,p.yaw,false]}
 canvas.onpointermove=e=>{if(grip&&Math.abs(e.clientX-grip[0])>6){grip[2]=true;p.yaw=grip[1]-(e.clientX-grip[0])*.006}}
 canvas.onpointerup=e=>{
   if(!grip)return
   const drag=grip[2];grip=null
   if(drag||reading||paused)return
   const bounds=e.currentTarget.getBoundingClientRect()
   let [x,z]=world.pick((e.clientX-bounds.left)/bounds.width*100,(e.clientY-bounds.top)/bounds.height*56.25)
   z=clamp(z,0,world.end);const [l,r]=limits(z)
   dest=[clamp(x,l,r),z];selected=-1
 }
 canvas.onpointercancel=()=>grip=null
 function limits(z){
   if(id==='evening'||id==='campus'){
     if(z>7.25&&z<10.84)return [-6.38,3.2]
     if(z>14.14&&z<17.83)return [-3.2,6.36]
   }
   if(maze&&Math.abs(z-6.5)<1.91)return [-6.83,3.32]
   if(maze&&Math.abs(z-11.5)<1.91)return [-3.32,6.83]
   if(id==='station'&&z>6.62&&z<9.38)return [-1.35,1.35]
   if(id==='library')return [-2.12,2.12]
   return [-world.half,world.half]
 }
 function waypoint(){
   if(maze||id==='evening'||id==='campus'){
     if(Math.abs(p.x)>3.2&&(Math.abs(dest[1]-p.z)>1.82||p.x*dest[0]<0))return [p.x<0?-2.7:2.7,p.z]
     if(Math.abs(dest[0])>3.4&&Math.abs(dest[1]-p.z)>.9)return [Math.sign(dest[0])*2.77,dest[1]]
   }
   if(id==='station'){
    if(Math.abs(p.x)>1.29&&(p.z<6.62&&dest[1]>6.62||p.z>9.38&&dest[1]<9.38))return [0,p.z]
    if(p.z>6.62&&p.z<9.38&&Math.abs(dest[0])>1.35&&Math.abs(dest[1]-p.z)>.72)return [0,dest[1]]
   }
   return dest
 }
 function update(ms){
  if(disposed)return
  frame=requestAnimationFrame(update)
  if(paused){last=ms;return}
  if(ms-last<(world.accelerated?14:32))return
  const dt=Math.min((ms-last)*.001,.07);last=ms
  let dx=0,dz=0
  if(!reading){
   const down=(k,b)=>Number(keys.has(k)||keys.has(b)||held===k)
   dx=down('d','arrowright')-down('a','arrowleft');dz=down('w','arrowup')-down('s','arrowdown')
   p.yaw+=dt*2.2*(down('r','l')-down('q','j'))
   const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
   if(dx||dz){dest=null;[dx,dz]=[c*dx+s*dz,c*dz-s*dx]}
   if(dest){
    const next=waypoint();dx=next[0]-p.x;dz=next[1]-p.z
    if((next===dest||Math.hypot(dest[0]-p.x,dest[1]-p.z)<.2)&&Math.hypot(dx,dz)<.18){dest=null;dx=dz=0;const i=selected;selected=-1;if(i>=0){interact(i);if(disposed)return}}
   }
  }
  let length=Math.hypot(dx,dz)
  const moving=length>.01
  p.effort+=(Number(moving)-p.effort)*Math.min(1,dt*15)
  if(moving){
   const d=Math.min(dest?length:1,dt*(keys.has('shift')||dest?6.35:4.16))
   const z=clamp(p.z+dz*d/length,0,world.end),[l,r]=limits(z)
   if(p.x>=l&&p.x<=r)p.z=z
   const [ll,rr]=limits(p.z)
   p.x=clamp(p.x+dx*d/length,ll,rr)
   if(id==='station'&&p.z>6.62&&p.z<9.38)p.x=clamp(p.x,-1.32,1.32)
   p.angle+=Math.atan2(Math.sin(Math.atan2(dx,dz)-p.angle),Math.cos(Math.atan2(dx,dz)-p.angle))*Math.min(1,dt*15)
   p.cycle+=d*2.98
   if(ms>foot){sound.fx('foot');foot=ms+(keys.has('shift')||dest?216:316)}
  }
  if(party){
   const k=p.partner,d=Math.hypot(p.x-k.x,p.z-k.z)
   if(d>1.17){
    const f=(d-1.17)/d
    k.angle=Math.atan2(p.x-k.x,p.z-k.z)
    k.x+=(p.x-k.x)*f;k.z+=(p.z-k.z)*f
    const b=limits(k.z);k.x=clamp(k.x,b[0]+.12,b[1]-.12)
   }
  }
  if(id==='arrival'&&!reading&&p.z>14.9&&Math.abs(p.x-Math.sin(ms*.0009)*1.37)<1.31){advance();return}
  pin.style.left=50+p.x*6+'%';pin.style.top=91-p.z*3.8+'%';pin.style.transform='translate(-50%,-50%) rotate('+p.angle+'rad)'
  if(!prefs.motion&&id==='campus'&&p.z<.5&&!p.yaw&&!p.effort){
   p.opened=(p.opened||0)+dt
   if(p.opened<2.4){
    p.cam=mixShot({x:-2.1,y:1.23,z:-1.8,yaw:.07,pitch:-.128,gap:0},{x:p.x,y:2.08,z:p.z-3.77,yaw:0,pitch:.197,gap:0},easeShot(p.opened/2.4))
   }
  }
  world.render(portal?{...p,portal}:p,ms/1000);delete p.cam
  near=-1
  markers.forEach((m,i)=>{
    const q=a.points[i],d=distance(q),[x,y,depth]=world.point(q[0],i===gate?3.13:q[5]?2.23:1.96,q[1])
    m.hidden=reading!==''||depth<1.6||d>14.7||x<1||x>99||(depth<2.4&&d>2.2)||(has(i)&&d>3)
    // Place the portal prompt beside the arch if the objective is above it.
    const aside=i===gate&&x>62&&y<14
    m.style.left=clamp(aside?x-10:x,8,92)+'rem';m.style.top=clamp(aside?14.7:y,10,41)+'rem'
    m.classList.toggle('nearby',d<2.85&&Math.abs(a.points[target()][0]-q[0])>.1);m.style.zIndex=String(Math.max(0,30-Math.floor(d)))
    if(d<(i===gate?1.8:2.22)&&(near<0||d<distance(a.points[near])))near=i
  })
  const label=reading?'':usableNear()?'E   ·   '+a.points[near][2] :roam?'London map   →':hub?'Choose an activity   →':step.visit?'Walk to Igor   →':'Go to '+a.points[target()][2]+'   →'
  if(prompt.textContent!==label)prompt.textContent=label
  prompt.hidden=!!reading
 }
 refresh();update(100)
 function stop(){if(disposed)return;disposed=true;world.dispose();cancelAnimationFrame(frame)}
 return {action,stop,blur(){held='';dest=null;grip=null},key(k){if(k==='f'&&hub)showHub(-1);if(k==='c')p.yaw=0;if(k==='v'&&portal)go(gate)}}
}
