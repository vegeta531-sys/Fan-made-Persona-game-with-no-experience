// Run with node Game/tools/check.cjs. Uses production controllers and room bounds.
// The simulated DOM covers the controls the game uses. Drawing, audio, the opening
// movie and the animated prologue are excluded from this logic test.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,'../source',name),'utf8')
class Element {
 constructor(tag='body'){
  this.tagName=tag.toUpperCase()
  this.children=[];this.style={setProperty(k,v){this[k]=v}};this.dataset={};this.hidden=false;this.className=''
  this.classList={
   add:k=>{if(!this.has(k))this.className+=' '+k},
   remove:k=>this.className=this.className.split(/\s+/).filter(v=>v!==k).join(' '),
   toggle:(k,on)=>on?this.classList.add(k):this.classList.remove(k)
  }
 }
 setAttribute(k,v){this[k]=String(v)}
 has(k){return this.className.split(/\s+/).includes(k)}
 contains(el){return this===el||this.children.some(x=>x.contains(el))}
 get firstElementChild(){return this.children[0]}
 get lastElementChild(){return this.children.at(-1)}
 appendChild(x){this.children.push(x);x.parent=this;return x}
 replaceChildren(...xs){this.children=[];for(const x of xs)this.appendChild(x)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 set innerHTML(html){this.children=[];this.insertAdjacentHTML('beforeend',html)}
 insertAdjacentHTML(_,html){
  const stack=[this]
  for(const [,close,tag,attrs] of html.matchAll(/<(\/?)(\w+)([^>]*)>/g)){
   if(close){stack.pop();continue}
   const el=stack.at(-1).appendChild(new Element(tag))
   for(const [,key,val=''] of attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g)){
    if(key.startsWith('data-'))el.dataset[key.slice(5)]=val
    else if(['class','id','value'].includes(key))el[key==='class'?'className':key]=val
    else if(key==='hidden'||key==='disabled')el[key]=true
   }
   if(!['img','br','input','hr','source'].includes(tag))stack.push(el)
  }
 }
 matches(sel){
  if(sel==='button:not(:disabled)')return this.tagName==='BUTTON'&&!this.disabled
  if(sel.startsWith('.'))return this.has(sel.slice(1))
  if(sel.startsWith('#'))return this.id===sel.slice(1)
  if(sel.startsWith('[data-'))return sel.slice(6,-1) in this.dataset
  return this.tagName===sel.toUpperCase()
 }
 querySelectorAll(sel){
  const [head,...rest]=sel.split(' '),list=[]
  function visit(root){
   for(const node of root.children){
    if(node.matches(head))list.push(node)
    visit(node)
   }
  }
  visit(this)
  return rest.length?list.flatMap(el=>el.querySelectorAll(rest.join(' '))):list
 }
 querySelector(sel){return this.querySelectorAll(sel)[0]||null}
 click(){if(!this.disabled)this.onclick?.()}
 focus(){}
 select(){}
 scrollIntoView(){}
 addEventListener(name,fn){(this.events??=new Map()).set(fn,name)}
 removeEventListener(name,fn){if(this.events?.get(fn)===name)this.events.delete(fn)}
 fire(name){for(const [fn,event] of this.events||[])if(name===event)fn()}
 get parentElement(){return this.parent}
 getContext(type){return type==='2d'?paint:null}
}
const document=new Element()
document.createElement=tag=>new Element(tag)
document.innerHTML=read('frame.html').match(/<section id="game"[\s\S]*?<\/section>/)[0]
const clock={now:200,seq:0,frames:new Map(),interval:16,
 advance(){
  this.now+=this.interval
  const jobs=[...this.frames.keys()]
  for(const id of jobs){
   const cb=this.frames.get(id)
   this.frames.delete(id);cb?.(this.now)
  }
 }
}
const storage=new Map()
const env={
 window:{addEventListener(k,fn){if(k==='error')this.error=fn}},Path2D:class{},document,performance:{now:()=>clock.now},
 requestAnimationFrame(cb){clock.frames.set(++clock.seq,cb);return clock.seq},
 cancelAnimationFrame(id){clock.frames.delete(id)},
 setTimeout(){},clearTimeout(){},matchMedia:()=>({matches:false}),
 localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null},
 artBytes:{},sound:{travel(){},setMute(){},change(key){this.track=key},warm(){},fx(){},hold(){}},
 coldOpen:(_,next)=>({action:next}),ignition:(_,next)=>{next();return {action(){}}}
}
// Exercise the actual travel controller, time gates and renderer calls without a GPU.
const paint=new Proxy({createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}}},{
 get(o,k){return o[k]??((...args)=>{for(const v of args)if(typeof v==='number')assert(Number.isFinite(v))})}
})
const flatCanvas=()=>{const c=new Element('canvas');c.getContext=type=>type==='2d'?paint:null;return c}
env.londonAtlas=canvas=>({render(){return Object.fromEntries(['home','park','imperial','east','market'].map(k=>[k,[60,50]]))},dispose(){}})
document.createElement=tag=>tag==='canvas'?flatCanvas():new Element(tag)
const models=path.join(__dirname,'../models')
const artwork=path.join(__dirname,'../art')
for(const name of fs.readdirSync(artwork).filter(n=>/^ed-.*\.webp$/.test(n))){
 const picture=fs.readFileSync(path.join(artwork,name))
 assert.equal(picture.toString('ascii',8,12),'WEBP')
 env.artBytes[name.slice(0,-5)]=['image/webp',picture.toString('base64')]
}
for(const name of fs.readdirSync(models).filter(n=>n.endsWith('.mesh'))){
 env.artBytes[name.slice(0,-5)+'Model']=['application/octet-stream',fs.readFileSync(path.join(models,name),'base64')]
}
const source=['js/data/names','table','days','story','outings','campusData','life','diary','printing','journey','dream','carriage','riders','character','render','projection','lunchSet','world','treacle','undercroft','london','interiors','club','castScenes','explore','combat','commute','almanac','crossing','bedside','campus','velvet','glass','timing','runner','radioWindow','inserts','core'].map(f=>read(f+'.js')).join('\n;\n')
const run=new Function(...Object.keys(env),'clock','assert',"'use strict';\n"+source+'\n;('+exercise.toString()+')()')
run(...Object.values(env),clock,assert)

function exercise(){
 assert.equal(scriptText('{MC} / {name} / {FRIEND} / {VICTIM} / {SHADOW_KIT}', 'Tara'),'Tara / Tara / Kit Mercer / Dani / The Hollow')
 assert.equal(scriptText('{MC}'),'Johnny')
 const geometry=createWorld,visited=new Map()
 const mina=route.find(o=>o.s==='mina'),gone=route.find(o=>o.clue==='missing')
 assert.equal(mina.day,'SUN 30 AUG')
 assert.equal(dayNumber(gone.day),dayNumber(mina.day)+1)
 assert.deepEqual([...new Set(route.filter(o=>o.lunch).map(o=>o.day))],['FRI 28 AUG','SAT 29 AUG','MON 31 AUG'])
 assert.deepEqual(route.filter(o=>o.k==='free').map(o=>o.day),['FRI 28 AUG','SAT 29 AUG'])
 assert(!route.slice(route.indexOf(gone)).some(o=>o.s==='wren'&&!o.full||o.group?.includes('wren')||o.k==='town'||o.k==='free'))
 assert(route.some(o=>o.s==='wrenMum')&&route.some(o=>o.s==='wrenDad'))
 assert(route.find(o=>o.k==='phone').msgs[0][1].includes('scheduled'))
 for(const [i,o] of route.entries()){
   if(i>1)assert(dayNumber(o.day)>=dayNumber(route[i-1].day),'Backwards calendar at '+i)
   if(o.k==='sleep')assert(beforeSleep[o.date]&&dayNumber(route[i+1].day)===o.date+1)
   if(o.k==='town'&&o.date===30)assert.equal(o.period,1)
 }
 for(const [version,size] of [[4,282],[5,351],[6,385]]){
  for(let i=0;i<size;i++){
   const migrated=translateSave({i,notes:[],log:[],name:'Tara'},version)
   assert(migrated&&route[migrated.i],'Missing old save '+version+' / '+i)
   assert.equal(migrated.name,'Tara')
  }
 }
 for(const [i,kind,area] of [[129,'walk','library'],[170,'walk','carnival'],[219,'free'],[230,'free'],[270,'walk','street'],[310,'walk','train'],[312,'reflect'],[338,'walk','station'],[349,'walk','arrival'],[364,'walk','clock'],[384,'end']]){
   const translated=translateSave({i,notes:[],log:[],walk:{z:4.1}},6)
   assert.equal(route[translated.i].k,kind)
   if(area){assert.equal(route[translated.i].area,area);assert.equal(translated.walk.z,4.1)}
 }
 console.log('Calendar, missing-person continuity and legacy checkpoint translation passed.')
 // Construct each set once. Discard its vertices after reading navigation bounds.
 createWorld=(canvas,kind)=>{
  if(!visited.has(kind)){
   const world=geometry(canvas,kind)
   assert.ok(world.half>0&&world.end>0,kind)
   visited.set(kind,{half:world.half,end:world.end})
   world.dispose()
  }
  return {...visited.get(kind),accelerated:clock.interval<32,point:()=>[50,28,3],dispose(){},
   render(p){
    for(const a of p.actors||[p])assert([a.x,a.z,a.angle].every(Number.isFinite),'Invalid position in '+kind+' '+JSON.stringify(a))
    if(p.cam)assert(Object.values(p.cam).every(Number.isFinite),'Invalid camera in '+kind)
   }}
 }
 const rows=route.filter(o=>o.id>=2&&o.id<=13)
 function check(o){
  assert(o.set&&o.group,'Missing staging '+JSON.stringify(o))
  if(o.s)assert(names[o.s],'Unknown speaker '+o.s)
  if(o.k==='line')assert(o.t,'Empty line')
  if(o.k==='walk')assert(areas[o.area],'Unknown area '+o.area)
  if(o.clue)assert(clues[o.clue],'Missing casebook entry '+o.clue)
  if(o.answers)for(const [text,who,response,key] of o.answers)assert(text&&names[who]&&response&&key)
 }
 rows.forEach(check)
 const allChapters=new Set(route.map(o=>o.id))
 assert.equal(allChapters.size,18)
 const choices=rows.filter(o=>o.answers).reduce((seqs,o)=>seqs.flatMap(seq=>o.answers.map(a=>[...seq,a[3]])),[[]])
 const events=new Map(activities.map(a=>[a.id,afterHours(a.id)]))
 for(const lines of events.values()){assert(lines.length);lines.forEach(check)}
 const seen=new Set()
 let combinations=0
 for(const selected of choices)for(const a of events.keys())for(const b of events.keys())if(a!==b){
  const past=[]
  let i=0
  function lineText(o){
   const echo=past.find(k=>o.echo?.[k])
   if(echo)seen.add(echo)
   assert(o.echo?.[echo]||o.t)
  }
  for(const o of rows){
   if(o.k==='choice')past.push(selected[i++])
   if(o.k==='line')lineText(o)
   if(o.k==='free'){
    const key=o.n?b:a
    events.get(key).forEach(lineText)
    past.push(key)
   }
  }
  combinations++
 }
 assert.deepEqual(seen,new Set([...choices.flat(),...events.keys()]))
 console.log(combinations+' dialogue and evening paths validated ('+seen.size+' choice and activity callbacks).')
 function waitUntil(test,description){
  for(let i=0;i<Math.ceil(12000/clock.interval);i++){if(test())return;clock.advance()}
  throw Error('Timed out at '+description+' chapter '+route[state.i].id+', position '+JSON.stringify(state.walk))
 }
 const current=()=>route[state.i]
 function travel(index){
  const before=current(),id=before.area||'evening',q=areas[id].points[index]
  const button=main.querySelectorAll('[data-map]')[index],readout=$('#readout')
  assert(button&&readout,'Missing map '+id)
  button.click()
  waitUntil(()=>current()!==before||!readout.hidden||id==='evening'&&$('.freeList'),id+' → '+q[2]+' ('+clock.interval+' ms)')
  if(current()===before&&!readout.hidden)readout.click()
 }
 function walkArea(o){
  const a=areas[o.area],n=a.points.length
  const start=state.walk.z
  keys.add('w');clock.advance();clock.advance();keys.clear()
  assert(state.walk.z>start,'Movement blocked in '+o.area)
  const pos=state.walk.z
  openPause();clock.advance();closePanel();assert.equal(state.walk.z,pos)
  if(a.requires){
   travel(n-1)
   assert.equal(current(),o,'Exit bypassed locked gate in '+o.area)
  }
  for(let i=0;i<n;i++){
   travel(i)
   if(i<n-1)assert(state.walk.checked.includes(i),a.points[i][2])
  }
  assert.notEqual(current(),o,'Did not leave '+o.area)
 }
 let rides=0,passages=0,portraitCount=0
 function arrive(){
   if(!active.ride)return
   if(active.dream){
     assert.equal(active.dream,passages++%2?'exit':'entry')
     assert(main.inert&&control.inert&&game.has('inDream'))
     assert.equal(current().id,3);assert(!$('#transition').firstElementChild)
   }
   rides++
   const controller=active
   if(rides%4===1)waitUntil(()=>active!==controller,'Travel')
   else if(rides%4===2)active.back()
   else active.action()
   if(active.ride)arrive()
   assert(!active.ride)
   assert(!main.inert&&!control.inert&&!game.has('inDream'))
   controller.action()
 }
 function evening(o,pick){
  travel(pick)
  const buttons=$('.freeList').querySelectorAll('button')
  assert.equal(buttons.length,activities.length)
  if(o.n)assert(buttons[activities.findIndex(a=>a.id===state.activities[0])].disabled)
  buttons[pick].click()
  arrive()
  active.action()
  loadGame()
  assert.equal(state.interlude.part,1,'Lost the saved evening')
  for(let i=1;i<events.get(activities[pick].id).length;i++)active.action()
  assert.equal(state.activities[o.n],activities[pick].id)
 }
 function command(name){
  const b=$('.cmd-'+name)
  assert(b&&!b.disabled,'Command unavailable '+name+' '+JSON.stringify(active.data()))
  b.click()
  waitUntil(()=>$('.victory button')||$('.commands').children.length,'command '+name)
 }
 function battle(o,retry){
  assert.equal(sound.track,'battle')
  const lesson=o.boss?['skill','spell','skill','spell','bonfire']:['attack','diagnose','skill','spell','ignite']
  for(const c of lesson)command(c)
  if(retry){
   for(let i=0;i<50&&!$('.victory');i++)command('guard')
   assert(active.data().team.every(p=>!p.hp))
   active.action();assert.equal(current(),o);assert.equal(sound.track,"battle")
   assert(active.data().team.every(p=>p.hp===p.max))
   for(const c of lesson)command(c)
  }
  for(const c of (o.boss?['skill','spell','skill','spell','bonfire']:['skill','spell'])){
   if(!$('.victory'))command(c)
  }
  assert($('.victory button')&&active.data().foes.every(p=>!p.hp))
  assert.equal(sound.track,'midnight')
  active.action()
  assert.notEqual(current(),o)
 }
 function playSlot(o,i){
   assert(active.city)
   const offers=districtIDs.flatMap(id=>availableAt(o,id))
   if(!offers.length){rest(o,false);$('.confirm .rows').lastElementChild.click();return}
   const a=offers[(i*3+state.i)%offers.length],before=visitsTo(a.id),stat=lifeStats()[a.stat]
   const log=visits().length
   const pin=$('.pinBoard').children[districtIDs.indexOf(a.area)]
   pin.click()
   const rows=$('.visitChoices'),idx=availableAt(o,a.area).indexOf(a)
   assert(rows)
   if(o.period===0){
     rows.lastElementChild.click();arrive()
     assert(state.town.roam)
     const label=main.querySelectorAll('[data-map]')[idx];label.click()
     waitUntil(()=>active.city,'Roam '+a.area+' '+a.id)
     assert.equal(visits().length,log)
     assert.equal(state.i,route.indexOf(o))
     assert($('.visitChoices'));active.action()
   }else rows.children[idx].click()
   arrive()
   assert.equal(state.town.chosen,a.id)
   active.action()
   loadGame()
   assert.equal(state.town.line,1)
   assert.equal(visits().length,log)
   for(let j=1;j<a.scenes[before].length;j++)active.action()
   assert.equal(visits().length,log+1)
   assert.equal(lifeStats()[a.stat],stat+1)
   assert.equal(diarySlots(o.date)[o.period],a.title)
   assert.equal(visitsTo(a.id),before+1)
   assert(!availableAt(o,a.area).includes(a))
 }
 function fullRun(i){
  const interval=clock.interval=[16,34,70][i]
  fresh()
  let steps=0
  while(current().k!=='end'){
   const o=current()
   assert(++steps<=route.length,'Loop in chapter '+o.id)
   arrive()
   assert.equal(game.has('inStory'),!!o.storyBeat,'Frame at '+state.i)
   if(o.lunch){
     assert(liveSet&&liveSet.kind==='lunch')
     const cast=blockScene('lunch',o).people
     assert.equal(cast.length,o.lunch===3?2:3)
     assert.equal(cast.some(a=>a.key==='wren'),o.lunch!==3)
   }
   if(o.id===3&&o.k==='line'){
     assert.equal(!!$('.p-igor'),o.s==='igor')
     if(o.s==='igor'){
       assert.equal(liveSet.kind,'theatre')
       assert(!!$('.speech')&&main.has('onSet'))
       assert(blockScene('theatre',o).people.some(p=>p.key==='igor'&&p.seat))
       portraitCount++
     }
   }
   switch(o.k){
    case 'line':
     if(o.insert==='blind'){
       for(const fragment of ['red coat','crossing','eleven seconds','Lantern Lane']){
         assert.equal(current(),o)
         assert(state.log.at(-1).t.includes(fragment),'Missing CCTV dialogue: '+fragment)
         active.action()
       }
       assert.equal(current().k,'choice')
     }else active.action()
     break
    case 'town':playSlot(o,i);break
    case 'gossip':
      if(i===0){active.key('s');assert(!state.tips?.[o.date]);break}
      active.action();loadGame();assert.equal(state.chatter.at,0)
      for(let n=0;n<6&&current()===o;n++)active.action()
      assert(state.tips?.[o.date]);break
    case 'quiz':{
      const old=lifeStats().Insight
      const right=i===campusLessons[o.date].correct
      active.key(''+(i+1));loadGame()
      for(let n=0;n<4&&current()===o;n++)active.action()
      assert.equal(lifeStats().Insight,old+Number(right));break
    }
    case 'choice':
     active.key(''+(i%o.answers.length+1))
     assert(state.interlude)
     loadGame();active.action();break
    case 'name':
     $('#signature').value='  Testing  '
     active.action();assert.equal(state.name,'Testing');break
    case 'walk':walkArea(o);break
    case 'free':evening(o,i*2+o.n);break
    case 'phone':for(let n=0;n<o.msgs.length;n++)active.action();break
    case 'spark':active.action();assert.equal(sound.track,'awakening');waitUntil(()=>current()!==o,'strike a match');break
    case 'battle':battle(o,o.boss&&i===0);break
    case 'clock':active.key('1');assert.equal(current(),o);active.key('2');break
    default:active.action()
   }
   assert.notEqual(current(),o,'No progression at chapter '+o.id+' '+o.k+' '+o.j)
   clock.advance()
  }
  assert.equal(steps,route.length-1)
  assert.equal(screen,'ending')
  assert.equal(sound.track,'silence')
  assert($('.continuation')&&$('.skip').hidden)
  assert.equal(endingPlates.length,43)
  assert(!liveSet&&!$('#pauseBtn')&&!game.has('inStory'))
  const slide=()=>$('.endingPlates img')?.src
  assert(!slide())
  const finale=active
  if(i===0){
   const savedInterval=clock.interval
   clock.interval=100
   document.hidden=true;document.fire('visibilitychange')
   for(let k=0;k<30;k++)clock.advance()
   document.hidden=false;document.fire('visibilitychange')
   for(let k=0;k<19;k++)clock.advance()
   assert($('.continuation')&&!slide())
   assert.equal(sound.track,'silence')
   clock.advance()
   assert(!$('.continuation')&&!$('.skip').hidden)
   assert.equal(sound.track,'ending')
   for(const [j,key] of endingPlates.entries()){
    assert.equal(key.slice(3,5),String(j+1).padStart(2,'0'))
    assert.equal(slide(),art[key])
    assert.equal($('.endingPlates').has('lastTrain'),key==='ed-41-London-10-The-Last-Train')
    if(j===10){
     document.hidden=true;document.fire('visibilitychange')
     for(let k=0;k<30;k++)clock.advance()
     document.hidden=false;document.fire('visibilitychange')
     assert.equal(slide(),art[key])
    }
    for(let k=0;k<11;k++)clock.advance()
    assert.equal(slide(),art[key])
    clock.advance()
   }
   clock.interval=savedInterval
  }else if(i===1)finale.back()
  else{
   waitUntil(()=>!!slide(),'First ending illustration')
   $('.skip').click()
  }
  assert.equal(screen,'story')
  assert($('.end button')&&!slide())
  const endCard=active
  finale.action();clock.advance()
  assert.equal(active,endCard)
  assert.equal(sound.track,'dream')
  assert.equal(visits().length,route.filter(o=>o.k==='town').length)
  assert.deepEqual(new Set(state.notes),new Set(Object.keys(clues)))
  const save=localStorage.getItem(slot)
  fresh(8,true);arrive()
  assert.equal(localStorage.getItem(slot),save,'Replay changed the main save')
  loadGame();assert.equal(current().k,'end')
  assert($('.end button')&&!slide(),'Continue should go straight to the completed checkpoint')
  console.log('Completed all '+route.length+' steps at '+interval+' ms per frame with '+state.activities.join(' and ')+'.')
 }
 // Reposition the player at branch entrances, both sides of each barrier and dead ends.
 function sweepMarkers(){
  fresh(2,true)
  let trips=0
  const tests=[
   ['station',[[-3.2,6.6],[3.2,9.5],[1.32,7],[-1.32,7],[-1.32,9.37],[1.32,6.63],[0,20.5],[0,.3]]],
   ['clock',[[-6.4,6.3],[6.6,11.5],[-3.2,4.5],[-3.2,8.5],[3.2,14],[0,20.5],[0,.3]]],
   ['campus',[[-6.21,7.7],[-6.2,10.7],[6.15,14.3],[6.12,17.7],[-3.2,7.2],[-3.2,10.85],[3.2,14.1],[3.2,17.9],[0,20.5],[0,.3]]]
  ]
  tests.push(['evening',tests[2][1]])
  for(const [id,positions] of tests)for(const dt of [16,24,34,54,70])for(let i=0;i<areas[id].points.length;i++)for(const [x,z] of positions){
   state.i=route.findIndex(o=>id==='evening'?o.k==='free':o.area===id)
   delete state.interlude
   state.walk={x,z,angle:0,cycle:0,effort:0,checked:[]}
   clock.interval=dt
   play()
   trips++
   try{travel(i)}catch(error){throw Error('From '+x+','+z+' at '+dt+' ms. '+error.message)}
  }
  console.log(trips+' routes tested at station barriers and in side corridors.')
 }
 function activityBattles(){
  fresh(7,true)
  let battles=0
  for(const a of events.keys())for(const b of events.keys())if(a!==b){
   for(const o of route.filter(o=>o.k==='battle')){
    state.activities=[a,b];state.i=route.indexOf(o);play()
    const {team,foes}=active.data()
    assert.equal(team[0].max,86+12*state.activities.includes('run'))
    assert.equal(team[0].cap,18+4*state.activities.includes('notes'))
    assert.equal(team[0].spark,state.activities.includes('pod'))
    assert($('.cmd-guard').disabled)
    if(o.boss){command('skill');active.back();assert($('.cmd-skill'))}
    else{active.key('q');assert($('.aim').has('e1'))}
    battle(o,false)
    battles++
   }
  }
  console.log(battles+' extra battle runs with all ordered activity pairs.')
 }
 const scans={
  hero:['winterAgent',441408,779460],kit:['varsityKit',416186,746132],
  rose:['silverScrubs',422210,754030],ivory:['ivorySentinel',489675,871004],
  wren:['wrenRadio',485708,841318]
 }
 for(const [index,key] of castKeys.entries()){
  const {vertices,indices,scale,outfit}=castMesh(key)
  assert(vertices.length>0&&vertices.length%10===0&&vertices.every(Number.isFinite),key+' vertices')
  assert(indices.length>0&&indices.length%3===0&&indices.every(i=>i<vertices.length/10),key+' indices')
  assert(scale>0&&outfit===index,key+' shape')
  const atlas=scans[key]?.[0]||({ward:'johnny',mask:'johnny'})[key]
  if(atlas){
   assert.equal(castMesh(key).atlas,atlas)
   if(scans[key]){
    const mesh=castMesh(key)
    assert.equal(mesh,castMesh(key,false,true))
    const [nv,ni]=new Uint32Array(art[atlas+'Model'],0,2)
    assert.equal(nv,scans[key][1]);assert.equal(ni,scans[key][2]*3)
    if(key!=='wren'){
     assert.equal(vertices.length,nv*10);assert.equal(indices.length,ni)
     assert.equal(vertices.buffer,art[atlas+'Model'])
    }
    assert(indices instanceof Uint32Array&&indices.length>=ni&&vertices.length>=nv*10)
    const raw=new Uint32Array(art[atlas+'Model'],8+nv*40,ni)
    assert(raw.every((id,i)=>id===indices[i]))
    assert.equal(mesh.normalMap,atlas+'Normal')
    assert.equal(mesh.roughnessMap,atlas+'Roughness')
    // Exercise both GPU index paths. Every triangle and attribute must
    // survive local reindexing on WebGL 1 without the uint extension.
    assert.equal(uploadCastMesh(mesh,true,(v,i)=>v===vertices&&i===indices)[0],true)
    let cursor=0
    const batches=uploadCastMesh(mesh,false,(v,ix)=>{
      assert(ix instanceof Uint16Array&&ix.length%3===0&&v.length/10<=65535)
      for(const local of ix){
        const source=indices[cursor++]
        for(let j=0;j<10;j++)if(v[10*local+j]!==vertices[10*source+j])assert.fail(key+' batch mismatch at '+cursor)
      }
    })
    assert.equal(cursor,indices.length);assert(batches.length>1)
    console.log(key+' full mesh verified in both WebGL paths ('+batches.length+' batches on 16-bit devices).')
   }else assert(vertices.length/10<65536)
   const bones=new Set()
   for(let i=0;i<vertices.length;i+=10){
     const j=vertices[i+9],id=j<16?j:Math.floor((j-16)/16)
     assert(id>=0&&id<16&&Number.isInteger(id))
     bones.add(id)
     if(vertices[i+6]===-2)for(const uv of [vertices[i+7],vertices[i+8]])assert(uv>=-.001&&uv<=1.001)
   }
   if(key==='wren')assert.equal(bones.size,16)
   for(const id of [0,1,2,3,4,5,6,7,8,9,10,11,12])assert(bones.has(id),key+' joint '+id)
  }
  for(const seat of [0,1]){
   const pose=poseCast(key,-1,2.6,.15,2.3,1,2,0,0,{seat,turn:.2,nod:.1,gesture:.65,lean:.23})
   assert(pose.length===256&&pose.every(Number.isFinite),key+' pose')
  }
 }
 for(const key of ['hero','kit']){
  const mesh=castMesh(key,true)
  assert.equal(mesh.atlas,scans[key][0])
  assert.equal(mesh.vertices,castMesh(key).vertices)
  assert(mesh.prop.indices.length>0&&mesh.prop.indices.every(i=>i*10<mesh.prop.vertices.length))
  for(let i=9;i<mesh.prop.vertices.length;i+=10)assert.equal(mesh.prop.vertices[i],12)
 }
 assert.equal(castMesh('wolf').atlas,undefined)
 assert.equal(castMesh('wolf').head,'kit')
 assert.equal(castMesh('crowdWoman').atlas,undefined)
 assert.equal(castMesh('crowdMan').atlas,undefined)
 assert.equal(castMesh('crowdRadio').atlas,undefined)
 assert.equal(castMesh('crowdKit').atlas,undefined)
 assert.equal(castMesh(campusStudent(true)).atlas,undefined)
 assert.equal(neighbours('campus').filter(a=>a.key==='ivory').length,1)
 console.log(castKeys.length+' meshes and articulated poses validated.')
 for(const kind of ['club','studio'])createWorld(document.createElement('canvas'),kind).dispose()
 for(let i=0;i<3;i++)fullRun(i)
 const completed=localStorage.getItem(slot)
 fresh(18,true)
 for(let j=0;j<5;j++)active.action()
 assert.equal(screen,'ending')
 assert($('.continuation')&&!$('.endingPlates img'))
 waitUntil(()=>!!$('.endingPlates img'),'Chapter 18 ending illustration')
 assert.equal($('.endingPlates img').src,art[endingPlates[0]])
 active.action()
 assert($('.end button'))
 assert.equal(localStorage.getItem(slot),completed)
 console.log('Ending passed with the 2 s title, 43 CGs at 1200 ms each, The Last Train crop, hidden tab, skip, Continue and chapter replay.')
 assert.equal(passages,6);assert.equal(portraitCount,12)
 for(const entry of [true,false]){
   fresh(3,true)
   const i=route.findIndex(o=>o.id===3&&o.j===(entry?3:23))
   state.i=i-1;play()
   active.action()
   const controller=active
   assert(controller.dream)
   document.hidden=true
   for(let i=0;i<130;i++)clock.advance()
   assert.equal(active,controller)
   document.hidden=false
   waitUntil(()=>liveSet.kind===current().set,'Dream covered')
   assert.equal(active,controller)
   if(entry)controller.back();else waitUntil(()=>active!==controller,'Wake')
   controller.action()
   assert.equal(state.i,i);assert(!active.ride&&!main.inert&&!control.inert)
   assert.equal($('.dreaming'),null);assert(!liveSet.dream)
   play();assert(!active.ride,'Loading in place started the passage again')
   state.i=i-1;play();prefs.motion=true;active.action()
   assert.equal(state.i,i);assert(!active.ride);prefs.motion=false
 }
 console.log('Both dream directions, late skips, backgrounding, reduced motion, load in place and all four Igor portrait cues passed.')
 console.log('Checked '+rides+' journeys including normal, cancel and skip.')
 const priorSave=localStorage.getItem(slot)
 fresh(4,true,true)
 assert(active.city)
 const day=diaryDay()
 assert.equal(day,23)
 active.key('m');assert(paused);panel.key('r');panel.key('q');panel.back()
 assert(!paused)
 $('.mapSleep').click();panel.back();assert(!paused);assert.equal(diaryDay(),day)
 $('.mapSleep').click();$('.confirm .rows').lastElementChild.click()
 assert.equal(current().k,'sleep');active.action();arrive();assert.equal(diaryDay(),24);assert(current().appointment)
 assert.equal(visits().length,3)
 assert.equal(localStorage.getItem(slot),priorSave)
 prefs.motion=true;fresh(12,true)
 assert(!active.ride&&$('.talk'));prefs.motion=false
 assert.equal(scriptRoute.length,route.filter(o=>o.scriptIndex!==undefined).length)
 for(const [i,o] of scriptRoute.entries())assert.equal(route.find(r=>r.scriptIndex===i).id,o.id)
 for(let i=1;i<=18;i++){fresh(i,true);arrive();assert(!current().extraDay&&current().id===i)}
 console.log('Replay, diary, calendar boundaries and rest passed.')
 for(const id of ['hammersmith','arrival','clock','roam']){
   const roam=id==='roam'
   if(roam){
     fresh(4,true,true)
     state.town={location:'home',roam:true}
   }else{
     fresh(id==='hammersmith'?4:id==='clock'?15:14,true)
     state.i=route.findIndex(o=>o.area===id);delete state.walk
   }
   play()
   if(id==='clock')travel(0)
   if(id==='arrival')travel(1)
   const idx=state.i,history=JSON.stringify([visits(),state.notes]),outsideScore=sound.track
   active.key('v')
   waitUntil(()=>!!active.dream,id+' entering')
   assert.equal(active.dream,'entry')
   const pos=JSON.parse(JSON.stringify(state.velvet.outside))
   if(roam||id==='arrival')waitUntil(()=>!active.ride,'Door opening')
   else active.action()
   assert($('#world')&&state.velvet)
   assert.equal(sound.track,'aria')
   active.action()
   waitUntil(()=>!!state.velvet?.lines,'Meet Igor')
   assert($('.p-igor'))
   const original=lastSave
   lastSave=JSON.parse(JSON.stringify(state));loadGame();lastSave=original
   assert($('.p-igor'));assert(state.velvet)
   for(let j=0;j<4;j++)active.action()
   assert($('#world'));assert.equal(sound.track,'aria')
   active.key('v')
   waitUntil(()=>active.dream==='exit','Returning to '+id)
   if(id==='clock'||id==='hammersmith')waitUntil(()=>!active.ride,'Door closing')
   else active.action()
   assert.equal(state.i,idx)
   assert(!state.velvet);assert($('#world'));assert.equal(sound.track,outsideScore)
   assert.equal(state.walk.x,pos.x);assert.equal(state.walk.z,pos.z)
   assert.deepEqual(state.walk.checked,pos.checked)
   assert.equal(!!state.walk.partner,!!pos.partner)
   assert.equal(JSON.stringify([visits(),state.notes]),history)
   if(roam){assert(state.town.roam);active.key('f');assert(active.city)}
 }
 console.log('Velvet Room trips passed on King Street, in free time, at Arrivals and at the clock. Restored dialogue, music, companion, position, clues and diary.')
 fresh(12,true)
 const oldTime=state.pace.totalMs
 clock.advance();clock.advance();timingCheckpoint()
 assert.equal(state.pace.totalMs-oldTime,2*clock.interval)
 const elapsed=state.pace.totalMs
 openPause();clock.advance();clock.advance();closePanel();timingCheckpoint()
 assert.equal(state.pace.totalMs,elapsed)
 document.hidden=true;timingFreeze(true);clock.advance();clock.advance()
 document.hidden=false;timingFreeze(false);timingCheckpoint()
 assert.equal(state.pace.totalMs,elapsed);assert.equal(state.pace.scenes['7.3'],elapsed)
 console.log('Scene timer excludes pause and time in background. Script names and renaming passed.')
 const reflect=route.findIndex(o=>o.k==='reflect')
 const before=route[reflect],errors=[],originalError=console.error
 fresh(12,true)
 try{
   console.error=(message,err)=>errors.push([message,err])
   for(const issue of ['type','image','gap','dialogue']){
     state.i=reflect
     if(issue==='gap')route[reflect]=null
     if(issue==='type')route[reflect]={...before,k:'broken'}
     if(issue==='dialogue')route[reflect]={...before,k:'line',t:''}
     play()
     if(issue==='image'){
       const img=document.createElement('img');main.appendChild(img)
       window.error({target:img})
     }
     route[reflect]=before
     assert.equal($('#toast').textContent,'Scene error: 7.3')
     assert(state.i>reflect&&active?.action&&main.firstElementChild)
     const checkpoint=state.i
     active.action();assert(state.i>checkpoint)
   }
 }finally{console.error=originalError;route[reflect]=before}
 assert.equal(errors.length,4)
 assert(errors.every(([message,err])=>message==='Scene error: 7.3'&&err instanceof Error))
 console.log('Fault injection passed for missing art, a route gap, an unknown step and blank dialogue. All four reported 7.3 and continued.')
 sweepMarkers()
 activityBattles()
 console.log(visited.size+' sets constructed. Walks, choices, saves, clock, battles, retry and ending passed.')
}
