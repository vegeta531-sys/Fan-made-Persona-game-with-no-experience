// One projection surface for the hand-off and all six programme reels.
function makeReel(film){
 const sheet=document.createElement('canvas'),cache=new Map()
 sheet.width=1280;sheet.height=720
 const g=sheet.getContext('2d',{alpha:false})
 let label='Start',last=-100,changed=-1,serial=0,frameReady=false,needsFrame=true,closed=false
 const still=document.createElement('canvas');still.width=1280;still.height=720
 const keeper=still.getContext('2d',{alpha:false})
 function img(key){
   if(!cache.has(key)){const im=new Image();im.src=art[key];cache.set(key,im)}
   return cache.get(key)
 }
 function photo(key,x,y,w,h){
   if(key==='theatre'){g.drawImage(previewTheatre(),x,y,w,h);return}
   let im=img(key)
   if(!im.naturalWidth)return
   let scale=Math.max(w/im.naturalWidth,h/im.naturalHeight),sw=w/scale,sh=h/scale
   g.drawImage(im,(im.naturalWidth-sw)*.5,(im.naturalHeight-sh)*.5,sw,sh,x,y,w,h)
 }
 function caption(str,y,size=96,colour='#ffe9b3'){
   g.textAlign='center';g.font='italic 1000 '+size+'px "Arial Black",Arial,sans-serif'
   g.lineWidth=8;g.strokeStyle='#260d24';g.strokeText(str,640,y,1140);g.fillStyle=colour;g.fillText(str,640,y,1140)
 }
 function getTitle(){
   if(closed||!film||film.readyState<2||film.seeking||film.currentTime<film.duration-3.6)return
   try{keeper.drawImage(film,0,0,1280,720);frameReady=true;needsFrame=!film.ended&&film.currentTime<film.duration-.18}catch{}
 }
 for(const key of ['cover','logo','alley','campus','street','howl','london','library','carriage','wren','kit','doc','mina','rose','watch'])img(key)
 function paint(t,force=false){
   if(closed)return
   const dynamic=needsFrame||t-changed<.4
   if(!force&&t-last<(dynamic?.034:label==='Start'?1:.073))return
   last=t;serial++
   if(needsFrame)getTitle()
   g.fillStyle='#351931';g.fillRect(0,0,1280,720)
   if(label==='Start'||label==='Replay opening'){
     if(frameReady)g.drawImage(still,0,0)
     else{
       photo('cover',0,0,1280,720);g.fillStyle='#250e2940';g.fillRect(0,0,1280,720)
       const logo=img('logo');if(logo.naturalWidth)g.drawImage(logo,93,142,1094,385)
     }
     if(label==='Replay opening'){
       g.fillStyle='#260e34be';g.fillRect(0,0,1280,720)
       const n=3-Math.floor(t%3)
       g.strokeStyle='#ffebb0';g.lineWidth=6
       for(const r of [217,229]){g.beginPath();g.arc(640,322,r,0,Math.PI*2);g.stroke()}
       g.beginPath();g.moveTo(640,322);g.arc(640,322,228,-Math.PI/2,2*Math.PI*(t%1)-Math.PI/2);g.closePath()
       g.fillStyle='#ffc45777';g.fill();caption(String(n),427,291);caption('REPLAY   /   01:29',648,59)
     }
   }else if(label==='Continue'){
     const o=route[lastSave.i]
     photo(scenesArt[o.id-1],0,0,1280,720)
     const shade=g.createLinearGradient(0,150,0,670);shade.addColorStop(0,'#1a0c2100');shade.addColorStop(1,'#180919ef')
     g.fillStyle=shade;g.fillRect(0,0,1280,720)
     caption(o.day+'    /    '+o.time.toUpperCase(),481,53,'#ffa955');caption(chapterName(o.id).toUpperCase(),608,112)
   }else if(label==='Chapter select'){
     g.fillStyle='#ed9a43';g.fillRect(0,0,1280,720)
     g.save();g.translate(640,345);g.rotate(-.071)
     g.fillStyle='#180f20';g.fillRect(-750,-241,1500,477)
     const drift=prefs.motion?0:t*35
     for(let i=-1;i<4;i++)photo(scenesArt[(i+1+Math.floor(drift/542)*2)%18],(i-1.5)*542-drift%542,-185,518,364)
     g.fillStyle='#fecc85'
     for(let i=-12;i<14;i++)for(const y of [-228,193])g.fillRect(i*64-drift%64,y,34,27)
     g.restore();caption('CHAPTER SELECT',644,92)
   }else if(label==='Cast'){
     for(const [j,k] of ['kit','wren','doc','mina','rose'].entries()){
       g.save();g.translate(j*256,0);g.beginPath();g.rect(0,0,256,720);g.clip()
       g.fillStyle=['#e05a35','#753466','#ad4932','#c34367','#77648d'][j];g.fillRect(0,0,256,720)
       const im=img(k),w=800*im.naturalWidth/im.naturalHeight
       if(w)g.drawImage(im,128-w/2,45+10*Math.sin(j+t*1.5),w,800)
       g.restore()
     }
     caption('THE CAST',630,120)
   }else{
     photo('watch',0,0,1280,720);g.fillStyle='#22112fbb';g.fillRect(0,0,1280,720)
     for(let j=0;j<48;j++){
       const h=26+90*(Math.sin(t*2+j*.38)+1)*Math.abs(Math.cos(t*2-j*.60))
       g.fillStyle='#ffbc67';g.fillRect(70+24*j,277-h/2,17,h)
     }
     caption('SYSTEM',531,124);caption('SOUND    /    MOTION',607,43)
   }
   if(label!=='Start'){
     g.fillStyle='#ffe28512';g.fillRect(0,0,1280,720)
     g.strokeStyle='#ffdea7';g.lineWidth=4;g.strokeRect(26,26,1228,668)
   }
   if(t-changed<.22&&changed>=0&&!prefs.motion){g.fillStyle='rgba(255,226,161,'+(.37*(1-clamp((t-changed)/.22,0,1)))+')';g.fillRect(0,0,1280,720)}
 }
 return {sheet,get serial(){return serial},paint,choose(v,t){if(v!==label){label=v;changed=t;paint(t,true)}},stop(){closed=true;cache.clear();if(film){film.pause();film.removeAttribute('src');film.load()}}}
}

