// Run with node tools/check-music.cjs. No sound device or third-party modules required.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=file=>fs.readFileSync(path.join(__dirname,'../source',file+'.js'),'utf8')
const route=Function(source('js/data/names')+'\n'+source('table')+'\n'+source('campusData')+'\n'+source('days')+'\n'+source('story')+'\n'+source('life')+'\nreturn route')()
const theatre=route.filter(o=>o.set==='theatre')
assert.equal(theatre.length,20)
assert(theatre.filter(o=>o.s==='igor').length>=3)
for(const step of route)assert.equal(step.score==='aria',step.set==='theatre')
assert.deepEqual([...new Set(theatre.map(o=>o.k))],['line','walk','name'])
const ward=route.filter(o=>o.score==='ward'),day=route.filter(o=>o.score==='school')
assert.equal(ward.length,11);assert(ward.every(o=>o.set==='ward'))
const at=(id,j)=>route.find(o=>!o.extraDay&&o.id===id&&o.j===j).score
assert.equal(at(2,6),'hyouka')
assert.equal(at(2,7),'hyouka')
assert.equal(at(2,18),'ward')
assert.equal(at(6,8),'school')
assert.equal(at(6,9),'libraryMystery')
assert.equal(at(9,2),'school')
assert.equal(at(9,4),'libraryMystery')
assert(route.filter(o=>[1,2].includes(o.lunch)).every(o=>!o.storyBeat&&o.score==='school'))
assert(route.filter(o=>o.lunch===3).every(o=>o.storyBeat&&o.score==='hyouka'))
assert(route.filter(o=>o.k==='walk'||o.k==='town'||o.k==='battle').every(o=>!o.storyBeat))
assert(route.filter(o=>['wrenMum','wrenDad','wrenTape','news'].includes(o.s)).every(o=>o.storyBeat))
assert.equal(at(12,9),'hyouka')
assert.equal(route.find(o=>o.fx==='fall').score,'libraryMystery')
assert.equal(route.find(o=>o.set==='arrival').score,'midnight')
assert.equal(at(16,6),'hyouka')
assert.equal(at(16,7),'awakening')
assert.equal(at(18,2),'hyouka')
assert(route.filter(o=>['blind','lily','camera','door','dot','face','rumour','nell','call','watch'].includes(o.clue)).every(o=>['libraryMystery','hyouka'].includes(o.score)))
assert(route.filter(o=>['street','train','station'].includes(o.area)).every(o=>o.score==='libraryMystery'))
assert(route.filter(o=>['arrival','clock'].includes(o.area)||o.k==='clock').every(o=>o.score==='midnight'))
assert.deepEqual(route.filter(o=>o.fx==='wake').map(o=>o.score),['awakening','awakening'])
assert.deepEqual(route.filter(o=>o.k==='battle').map(o=>o.score),['battle','battle'])
assert(day.length>100);assert(!day.some(o=>o.time==='Evening'))
assert.deepEqual(day.filter(o=>o.k==='walk').map(o=>o.area),['hammersmith','flat','campus','hall','library'])
for(const o of route)if(o.k==='town')assert.equal(o.score,o.period<2?'school':'stars')
const evening=route.filter(o=>o.score==='stars')
assert(evening.every(o=>(o.time==='Evening'||o.k==='sleep')&&o.id>=4&&o.id<=8))
assert.equal(evening.filter(o=>o.k==='free').length,2)
assert(route.filter(o=>o.k==='town'&&o.period===2).every(o=>o.score==='stars'))
const assets=Object.fromEntries(['Theatre','Ward','School','Stars','Hyouka','LibraryMystery','Midnight','Awakening','TakeOver','Ending'].map(k=>[k,fs.readFileSync(path.join(__dirname,'../music/'+k+'.m4a'))]))
for(const bytes of Object.values(assets))
assert(bytes.includes('soun')&&bytes.includes('mp4a')&&!bytes.includes('vide'))
const sources=[],gains=[]
function gain(){
 const g={value:1,events:[],setValueAtTime(v,t){this.value=v;this.events.push([v,t])},
  linearRampToValueAtTime(v,t){this.setValueAtTime(v,t)},setTargetAtTime(v,t){this.setValueAtTime(v,t)},exponentialRampToValueAtTime(v,t){this.setValueAtTime(v,t)}}
 gains.push(g)
 return {gain:g,connect(){},disconnect(){}}
}
let ctx,loads=0
class Audio{
 constructor(){ctx=this;this.currentTime=1;this.state='running';this.sampleRate=44100}
 createGain(){return gain()}
 createOscillator(){return {connect(){},frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},start(){},stop(){}}}
 createBiquadFilter(){return {frequency:{},connect(){}}}
 createBuffer(){return {getChannelData:()=>new Float32Array(4)}}
 createBufferSource(){
   const node={connect(bus){this.out=bus},start(t,offset){this.started=t;this.offset=offset},stop(t){this.stopped=t},disconnect(){}}
   sources.push(node);return node
 }
 async decodeAudioData(data){
   loads++
   const key=Object.keys(assets).find(k=>assets[k].buffer===data)
   const bytes=assets[key],start=bytes.indexOf('mdhd')
   return {key,duration:bytes.readUInt32BE(start+20)/bytes.readUInt32BE(start+16)}
 }
 async suspend(){this.state='suspended'}
 async resume(){this.state='running'}
}
const sound=Function('window','setInterval','art','fetch',source('score')+'\nreturn sound')(
 {AudioContext:Audio},()=>{},Object.fromEntries(Object.keys(assets).map(k=>[k,k])),async u=>{assert(assets[u]);return {arrayBuffer:async()=>assets[u].buffer}})
const flush=()=>new Promise(resolve=>setImmediate(resolve))
async function run(){
 sound.start()
 assert.equal(sources.length,0)
 sound.change('aria')
 sound.change('silence')
 await flush()
 assert.equal(sources.length,0,'Late decode must not start in the cabin')
 sound.change('aria')
 await flush()
 for(const row of theatre)sound.change(row.score)
 assert.equal(sources.length,1)
 const n=sources[0]
 assert(n.loop&&n.loopStart>0&&n.loopEnd<n.buffer.duration)
 assert.equal(n.loopEnd,167.05)
 assert.equal(n.loopStart,.16)
 ctx.currentTime=n.started+52
 assert.match(sound.nowPlaying(),/0:52/)
 sound.hold(true);assert.equal(ctx.state,'suspended')
 sound.setMute(true);assert.equal(gains[0].value,0)
 sound.hold(false);sound.setMute(false)
 assert.equal(ctx.state,'running');assert(gains[0].value>0)
 assert.equal(sources.length,1)
 ctx.currentTime=n.started+167.15
 assert.match(sound.nowPlaying(),/0:00/)
 ctx.currentTime=n.started+174.15
 assert.match(sound.nowPlaying(),/0:07/)
 sound.change('silence')
 assert.equal(sound.nowPlaying(),'')
 assert(Math.abs(n.stopped-ctx.currentTime-1.27)<1e-6)
 assert(gains.some(g=>g.events.some(([v,t])=>v===0&&t===ctx.currentTime+1.25)))
 sound.change('aria')
 await flush()
 assert.equal(sources.length,2)
 assert.equal(loads,3)
 assert(!sources[1].stopped)
 sound.change('ward')
 await flush()
 const w=sources.at(-1)
 assert.equal(w.offset,.91)
 for(const o of ward){
   sound.change(o.score)
   assert.match(sound.nowPlaying(),/Gentle Breeze/)
 }
 assert.equal(sources.at(-1),w)
 assert(w.loop&&w.loopStart>0&&w.loopEnd<155&&!w.stopped)
 sound.change('hyouka')
 sound.fx('flatline')
 await flush()
 const reveal=sources.at(-1)
 assert(w.stopped-ctx.currentTime<=.17)
 assert(reveal.started-w.stopped>=.30,'Story cue waits for the previous music to stop')
 assert.equal(reveal.buffer.key,'Hyouka')
 ctx.currentTime=reveal.started+1
 sound.change('libraryMystery')
 await flush()
 assert(sources.at(-1).started-reveal.stopped>=.30)
 ctx.currentTime=sources.at(-1).started+1
 sound.change('school');await flush()
 const d=sources.at(-1);assert(w.stopped)
 for(const o of day)sound.change(o.score)
 assert.equal(d.offset,.23)
 assert.match(sound.nowPlaying(),/School Days/)
 assert(d.loop&&d.loopEnd<123&&Math.abs(d.loopEnd-d.loopStart-56.949792)<.001)
 sound.travel(true,'school');sound.fx('commute');sound.travel(false)
 assert(!d.stopped)
 ctx.currentTime=d.started+d.loopEnd+.01
 assert.match(sound.nowPlaying(),/0:50/)
 sound.change('stars')
 await flush()
 const nite=sources.at(-1)
 for(const o of evening)sound.change(o.score)
 assert(nite.loop&&Math.abs(nite.loopEnd-nite.loopStart-66.4)<.0001&&nite.loopEnd<87.8)
 sound.travel(true,'stars');sound.fx('bus');sound.travel(false)
 assert.match(sound.nowPlaying(),/A Sky Full of Stars/)
 assert(!nite.stopped)
 assert.equal(sources.filter(s=>s.loop&&!s.stopped).length,1)
 sound.change('dark')
 assert(nite.stopped)
 console.log('A Sky Full of Stars on '+evening.length+' night steps, travel continuity, both evening outings and 66.4-second loop passed.')
 assert(d.stopped);assert(!sound.nowPlaying())
 sound.change('ward')
 sound.change('school')
 await flush()
 assert.equal(sources.at(-1).offset,.23)
 assert.equal(sources.filter(s=>s.loop&&!s.stopped).length,1)
 console.log('Ward and day music passed, including monitor cue, story silence, travel, looping and stale loads.')
 async function verify(key,asset,title){
   sound.change(key)
   await flush()
   const current=sources.at(-1)
   assert.equal(current.buffer.key,asset)
   assert.match(sound.nowPlaying(),title)
   assert(current.loop&&current.loopStart>=0&&current.loopStart<current.loopEnd&&current.loopEnd<current.buffer.duration)
   assert.equal(sources.filter(n=>n.loop&&!n.stopped).length,1)
   const n=sources.length
   sound.change(key);await flush();assert.equal(sources.length,n)
   return current
 }
 const grief=await verify('hyouka','Hyouka',/Hyouka/)
 sound.fx('glass');assert(!grief.stopped)
 const library=await verify('libraryMystery','LibraryMystery',/Library Mystery Section/)
 sound.travel(true,'libraryMystery');sound.travel(false)
 assert(!library.stopped)
 const station=await verify('midnight','Midnight',/Midnight, the Stars and You/)
 ctx.currentTime=station.started+31.25
 sound.change('silence',true)
 await verify('aria','Theatre',/Aria/)
 sound.change('silence',true)
 const returned=await verify('midnight','Midnight',/Midnight/)
 assert(Math.abs(returned.offset-31.61)<1e-5)
 ctx.currentTime=returned.started+5
 sound.warm('awakening');await flush()
 const prepared=loads
 const fire=await verify('awakening','Awakening',/Awakening/)
 assert.equal(loads,prepared)
 assert.equal(fire.offset,.49)
 assert(returned.stopped-ctx.currentTime<.25)
 sound.warm('battle');await flush()
 const combat=await verify('battle','TakeOver',/Take Over/)
 ctx.currentTime=combat.started+combat.loopEnd+.1
 assert.match(sound.nowPlaying(),/0:00/)
 const win=await verify('midnight','Midnight',/Midnight/)
 assert(Math.abs(win.offset-36.61)<1e-5)
 sound.change('hyouka');sound.warm('awakening');sound.change('awakening');sound.change('battle')
 await flush()
 assert.match(sound.nowPlaying(),/Take Over/)
 sound.change('dream')
 const newVisit=await verify('midnight','Midnight',/Midnight/)
 assert.equal(newVisit.offset,.36)
 sound.warm('ending');await flush()
 const warmed=loads
 sound.change('ending');await flush()
 const ending=sources.at(-1)
 assert.equal(ending.buffer.key,'Ending')
 assert.equal(ending.loop,false)
 assert(Math.abs(ending.buffer.duration-43*1.2)<.05)
 assert.equal(warmed,loads)
 assert(newVisit.stopped-ctx.currentTime<.2)
 ctx.currentTime=ending.started+32.4
 assert.match(sound.nowPlaying(),/Ending theme.*0:32/)
 sound.change('dream')
 assert(ending.stopped-ctx.currentTime<.2)
 console.log('Ending music runs once for 51.6 seconds and fades when skipped.')
 console.log('Hyouka, Library Mystery Section, Midnight, Awakening and Take Over passed. Checked late loads, fast skips, loop points, cue preparation and the returning record.')
 console.log('Aria checks passed. 20 exclusive theatre steps, stale decode, continuous cue, pause, mute, loop markers, fade and re-entry.')
}
run().catch(e=>{console.error(e);process.exitCode=1})
