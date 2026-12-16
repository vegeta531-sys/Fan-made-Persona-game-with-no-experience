// Queen’s Lawn coffee cart. The camera, chairs and cast all share the same
// table marks. The chair at the far side stays in shot on the third visit.
const lawnTable={x:-2.57,z:9.09,h:.755,
  seats:[['hero','lead',-.879,-.136,1.417],['kit','kit',.879,-.136,-1.417],['wren','wren',0,.873,Math.PI]]}

function lunchTerrace(kit,visit){
 const {turn,reset,face,lathe,cylinder,box,shadow,sign}=kit
 const {x,z,h,seats}=lawnTable,{sin,cos,PI}=Math
 const enamel=0x145852,edge=0x0b3239,brass=0xe3a756,wood=0xb2653c,warm=0xffe0a6
 // Circular slatted café chairs with a visible gap under the backrest.
 function chair(X,Z,angle,rise,paint=enamel){
   turn(X,0,Z,angle)
   shadow(.04,-.018,.274,.277,0xa38678)
   for(const s of [-1,1]){
     for(const b of [-1,1]){
       lathe(s*.181,0,b*.176,[[.01,.014,.014],[rise,.019,.019,-s*.024,-b*.025]],edge,7)
       cylinder(s*.181,.045,b*.176,.016,.031,brass,7)
     }
     lathe(s*.176,rise,-.157,[[0,.016,.016],[.418,.019,.019,0,-.071]],edge,7)
   }
   cylinder(0,rise-.036,0,.244,.046,edge,30)
   cylinder(0,rise-.017,0,.238,.029,wood,30)
   for(let i=-2;i<=2;i++){
     const len=Math.sqrt(.232**2-(Math.abs(i)*.08+.038)**2)
     box(0,rise-.004,i*.08,len*2,.009,.071,i%2?0xcb7d45:0xde985f)
   }
   const point=(i,m,b)=>[i*.045,rise+.373+m-.002*i*i,-.274+.0043*i*i+b]
   for(let i=-5;i<5;i++){
     for(const [a,b,c] of [[-.055,.062,paint],[.062,.071,brass],[-.06,-.055,edge]]){
       face(c,.96+.022*i,point(i,a,0),point(i,b,0),point(i+1,b,0),point(i+1,a,0))
     }
     face(edge,1,point(i,-.055,-.021),point(i,.065,-.021),point(i+1,.065,-.021),point(i+1,-.055,-.021))
     face(paint,1,point(i,.071,-.021),point(i,.071,0),point(i+1,.071,0),point(i+1,.071,-.021))
   }
   for(let i=-2;i<=2;i++){
     const a=i*.062
     lathe(a,rise,-.191,[[0,.007,.007],[.342,.008,.008,0,-.073+.006*i*i]],paint,6)
   }
   reset()
 }
 function table(X,Z,r){
   turn(X,0,Z)
   shadow(.14,-.115,r*1.122,r*.994,0x9b7a72)
   cylinder(0,.042,0,.246,.046,edge,22)
   lathe(0,0,0,[[.056,.237,.237],[.095,.094,.094],[.159,.05,.05],[.63,.045,.045],[.718,.194,.194]],enamel,14)
   for(const a of [.129,.612])cylinder(0,a,0,.059,.023,brass,12)
   cylinder(0,h-.038,0,r,.038,edge,56)
   cylinder(0,h-.017,0,r+.001,.012,brass,56)
   cylinder(0,h-.006,0,r-.008,.01,wood,56)
   // End grain, narrow gaps between the boards and brass tacks.
   for(let i=-6;i<=6;i++){
     const stripe=(i,u,d=0)=>{
       const v=i*(r-.017)/6.5
       return [u*Math.sqrt(Math.max(0,(r-.017)**2-v*v)),h+d,v]
     }
     const c=[0xd59560,0xe9aa70,0xd38c55,0xe6a76b][(i+8)%4]
     for(let j=0;j<4;j++){
       const a=i-.476+j*.238,b=a+.238
       face(c,1,stripe(a,-1),stripe(a,1),stripe(b,1),stripe(b,-1))
     }
     if(Math.abs(i)<6)for(const side of [-1,1]){
       const [a,,b]=stripe(i,side)
       cylinder(a*.94,h+.0008,b,.005,.0015,0x7a442f,7)
     }
   }
   reset()
 }
 function cup(u,v,sleeve){
   turn(x+u,h,z+v)
   lathe(.014,.002,-.01,[[0,.062,.052]],0xaa6537,20)
   lathe(0,0,0,[[.003,.035,.035],[.131,.047,.047]],0xfff7df,20)
   lathe(0,0,0,[[.022,.039,.039],[.089,.046,.046]],sleeve,20)
   for(const y of [.026,.084])cylinder(0,y,0,.038+.112*y,.003,brass,22)
   for(const [r,y,t,c] of [[.051,.132,.009,0x1a1729],[.047,.139,.005,0x4b4156],[.046,.145,.008,0x282032],[.037,.15,.001,0x483344]]){
     cylinder(0,y,0,r,t,c,24)
   }
   box(0,.151,-.028,.02,.002,.005,0x140f1f)
   face(warm,1,[0,.078,-.047],[-.019,.055,-.045],[0,.035,-.044],[.019,.055,-.045])
   face(sleeve,1,[0,.067,-.0475],[-.009,.055,-.046],[0,.043,-.045],[.009,.055,-.046])
   reset()
 }
 function sandwich(u,v,yaw){
   turn(x+u,h,z+v,yaw)
   const p=(a,b)=>[a,.003,b]
   face(0xa7623d,1,p(-.098,-.11),p(.118,-.11),p(.118,.091),p(-.098,.091))
   face(0xffedcf,1,p(-.105,-.093),p(.105,-.108),p(.092,.098),p(-.103,.094))
   for(const s of [-1,1]){
     let y=.004
     for(const [height,w,c] of [[.024,1,0xe89e52],[.008,1.04,0x457132],[.009,1.023,0xcd3f29],[.006,1.12,0xffbd39],[.024,1,0xd57a2f]]){
       const tri=[[-.083,-.077],[.077,-.077],[-.083,.078]].map(([a,b])=>[s*(a*w-.004),s*(b*w-.004)])
       const V=(i,k)=>[tri[i][0],y+k,tri[i][1]]
       for(let i=0;i<3;i++){
         const b=(i+1)%3
         face(i===1&&w===1?warm:c,.96-.1*i,V(i,0),V(i,height),V(b,height),V(b,0))
       }
       face(w===1?0xffdf9b:c,1.015,V(0,height),V(1,height),V(2,height))
       y+=height
     }
     for(let j=0;j<7;j++)box(s*(-.05+.031*(j%3)),y,.016*(j-3)*s,.009,.001,.003,0xd69049)
   }
   reset()
 }
 // The cart has two smaller tables flanking the gang's regular spot.
 for(const d of [-1,1]){
   const X=x-.19*d,Z=z+d*2.88
   table(X,Z,.418)
   chair(X-.66,Z,1.58,.498)
   chair(X+.66,Z,-1.58,.498)
   cup(X-x+.16,Z-z-.08,enamel)
 }
 table(x,z,.602)
 for(const [key,,u,v,a] of seats)chair(x+u,z+v,a,key==='wren'?.563:.514,key==='wren'?0x22666c:enamel)
 cup(-.349,-.357,0x553966)
 cup(.325,-.372,0xb44327)
 cup(.051,.311,0x513155)
 if(visit!==3){
   sandwich(-.29,-.054,.43)
   sandwich(.269,-.041,-.29)
 }
 // Low sign and sugar canisters at the coffee cart.
 turn(-5.994,0,z-.31,PI*.5)
 for(const s of [-1,1])lathe(0,0,0,[[0,.026,.027,0,s*.211],[.913,.026,.027,0,s*.014]],edge,7)
 box(0,.498,0,.637,.779,.086,wood)
 box(0,.505,-.054,.563,.691,.012,edge)
 sign('QUEEN’S',0,.736,-.064,.49,.117,0,edge,warm)
 sign('COFFEE',0,.593,-.064,.506,.103,0,edge,brass)
 sign('CHIPS   £2',0,.362,-.064,.477,.098,0,edge,warm)
 reset()
}

// Dynamic objects are small enough to animate in the ordinary world pass.
// Never show the folded cat before the Doctor makes it, even after loading a save.
function lunchProps({turn,reset,face,lathe,cylinder,box,ball},table){
 const {x,z,h}=lawnTable
 const {visit,cat,progress,pass,mic,call,receipt}=table
 const orange=0xff6c19,light=0xffb329,red=0xc3331e,coffee=0x84422c,paper=0xfff0cf,ink=0x202336
 const start=(a,b,yaw=0)=>turn(x+a,h,z+b,yaw)
 const tile=(x,y,z,w,d,c)=>face(c,1,[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d])
 if(visit!==3){
   const u=pass===0?0:pass===1?progress:1
   start(.036-.134*u,-.143-.118*u,.14-.53*u)
   tile(.007,.002,-.009,.115,.082,0xad6035)
   tile(0,.003,0,.1,.066,paper)
   const corners=[[-.103,-.068],[.103,-.068],[.103,.068],[-.103,.068]]
   for(let i=0;i<4;i++){
     const p=(j,k)=>[corners[j][0]*(1+.119*k),.003+.052*k,corners[j][1]*(1+.17*k)]
     const end=(i+1)%4
     face(i%2?red:0xde3f20,1,p(i,0),p(i,1),p(end,1),p(end,0))
     face(paper,1,p(i,.82),p(i,1.01),p(end,1.01),p(end,.82))
   }
   for(let i=0;i<25;i++){
     const a=-.081+.039*(i%5),b=-.046+.023*Math.floor(i/5),c=.039+.051*Math.abs(Math.sin(i*3.11))+.013*Math.sin(i*.98)
     lathe(a,.007,b,[[0,.012,.011],[c+.015,.016,.014,.019*Math.sin(i*4),.016*Math.cos(i*5)]],i%3?0xffbe3a:0xffdc71,4)
   }
   reset()
 }
 if(cat){
   start(-.052,.246,-.179)
   lathe(.018,.002,-.01,[[0,.081,.039]],0xb15f35,15)
   // A folded tent, split tail and one bent ear. Paper creases catch the sun.
   const chin=[0,.055,-.027],nose=[0,.085,-.041],brow=[0,.12,-.024],fold=[0,.107,.011],back=[0,.027,.058]
   for(const side of [-1,1]){
     const heel=[.045*side,.003,.061],paw=[.036*side,.003,-.022],flank=[.022*side,.072,.008]
     face(side>0?light:orange,1,chin,flank,paw)
     face(side>0?orange:red,1,flank,heel,paw)
     face(light,1,paw,[.017*side,.021,-.024],[.008*side,.003,-.022])
     face(orange,1,heel,flank,fold,back)
     face(red,1,fold,nose,flank)
     const ear=[side*.06,side>0?.129:.159,-.014],temple=[side*.049,.113,-.029],cheek=[side*.062,.091,-.028],jaw=[side*.031,.059,-.028],inner=[side*.017,.118,-.023]
     face(orange,1,brow,inner,temple,nose)
     face(light,.98,temple,inner,ear)
     face(red,1,temple,ear,fold)
     face(orange,.98,brow,inner,fold)
     face(side>0?orange:light,.977,temple,cheek,nose)
     face(orange,1,cheek,nose,chin,jaw)
     face(red,.86,temple,cheek,fold)
     face(0xffe4a4,1,nose,chin,jaw)
     face(ink,1,[side*.014,.097,-.039],[side*.036,.098,-.035],[side*.025,.091,-.0365])
     face(ink,1,[side*.01,.086,-.042],nose,[0,.078,-.042])
   }
   face(orange,1,[.04,.003,.053],[.079,.075,.026],[.064,.004,.048])
   face(light,1,[.078,.073,.026],[.08,.048,.031],[.094,.068,.018])
   face(light,1,[.059,.13,-.016],[.039,.12,-.032],[.067,.116,-.031])
   reset()
 }
 if(visit===2){
   const m=mic===0?0:mic===1?progress:1
   start(.055-.231*m,.074+.051*m,.25+.876*m)
   tile(0,.002,0,.053,.083,0x9d5736)
   box(0,.014,0,.083,.022,.132,ink)
   box(0,.026,-.011,.067,.004,.089,0x424456)
   box(0,.03,-.024,.048,.004,.036,0xbddba7)
   for(let i=0;i<6;i++)tile(.005*i-.016,.033,-.025,.0018,.009-.005*Math.sin(1.91*i),0x2a595a)
   cylinder(0,.03,.029,.011,.006,0xe62223,14)
   for(const s of [-1,1]){
     ball(s*.021,.021,.074,.021,.018,.032,0x22212c,10)
     box(s*.021,.024,.053,.039,.029,.006,0xbda58a)
   }
   reset()
 }
 if(visit===3&&call){
   start(-.243,.014,.38)
   tile(.005,.002,-.006,.055,.093,0xa65d39)
   box(0,.009,0,.09,.012,.175,ink)
   tile(0,.016,0,.039,.081,0x1b4656)
   for(let i=-1;i<2;i++)tile(0,.017,.037+i*.009,i?.013:.022,.002,0xcdddde)
   for(let i=-5;i<=5;i++)tile(i*.005,.017,-.002,.0017,.014+.008*Math.cos(1.1*i+7*progress),0x7adabb)
   for(const s of [-1,1])cylinder(s*.017,.017,-.05,.011,.002,s>0?0xd94329:0x47b792,12)
   reset()
 }
 if(receipt){
   start(.216,.008,-.24)
   tile(0,.003,0,.071,.106,paper)
   for(let i=0;i<6;i++)tile(0,.004,.021+.01*i,.046,.0015,ink)
   for(let i=0;i<12;i++)tile(i*.008-.047,.004,-.056,.002,.013-.005*Math.cos(i*4),0x36217a)
   reset()
 }
}


// Place the camera on the open side of the table. Singles keep the listener
// in the edge of the shot. Wide setups give the three of them a shared frame.
function lunchBlocking(o,voice,earlier){
 const {x,z,seats}=lawnTable,visit=o.lunch,missing=visit===3,index=earlier.length
 const people=seats.slice(0,missing?2:3).map(([key,role,u,v,a])=>
   here(key,x+u,z+v,a-.07,{role,seat:1,y:key==='wren'?.072:.014,canopy:1}))
 const subject=people.find(a=>a.role===voice)
 const extras=missing?[]:[
   here('kofi',-6.22,8.2,-1.51,{extra:3}),
   here('sister',-5.63,8.47,-1.97,{extra:4}),
   here('alf',x+.47,z+2.88,-1.65,{seat:1,lean:.108,extra:6}),
   here('rose',x-.858,z+2.88,1.518,{seat:1,extra:2}),
   here('senior',.31,4.11,0,{extra:5,pace:.081,offset:visit===1?.72:.24,len:15}),
   here('vale',1.61,2.62,0,{extra:2,pace:.102,offset:.08,len:13}),
   here('kofi',-.53,11.61,.45,{extra:1}),
   here('sister',-.1,12.12,-2.45,{extra:5})
 ]
 const prev=earlier.at(-1),voiceBefore=prev?.s==='doc'?'lead':prev?.s
 const choice=earlier.some(row=>row.k==='choice')?2:o.answers?1:0
 const table={visit,index,progress:0,
   cat:visit!==1||!!o.tableDetail||earlier.some(a=>a.tableDetail),
   pass:visit===1?choice:0,mic:visit===2?choice:0,
   call:o.incoming||earlier.some(a=>a.incoming),receipt:missing&&!o.s&&choice===2}
 const cam=(a,b,c,u,v,w)=>aimCamera(x+a,b,z+c,x+u,v,z+w)
 const wide=o.k==='choice'||!index||!voice||(!missing&&index%6===0)
 let eye,end
 if(missing){
   // Return to the same composition. The chair, cup and new cat are the
   // only things where Wren used to be. Leave space for the voice on tape.
   if(!index){
     eye=cam(.07,1.43,-1.954,0,1,.26)
     end=cam(-.011,1.352,-1.52,0,.953,.26)
   }else if(table.receipt)eye=cam(-.107,1.36,-.345,.105,.775,.02)
   else if(o.k==='choice')eye=cam(.485,1.494,-1.677,-.167,.986,.054)
   else if(o.fx==='tick'||voice==='wrenTape'||voice==='tannoy')eye=cam(-.081,1.139,-.828,.042,1.008,.64)
   else if(!voice||o.fx==='recorder')eye=cam(-.083,1.236,-.428,-.151,.759,.047)
   else if(voice==='kit')eye=cam(-.699,1.438,-1.314,.419,1.103,-.027)
   else if(voice==='lead')eye=cam(.285,1.35,-.804,-.624,1.138,-.151)
   else if(choice===2)eye=cam(.092,.998,-.232,-.024,.794,.248)
   else eye=cam(.226,1.495,-1.618,.01,.962,.243)
 }else if(o.tableDetail){
   eye=cam(.127,1.01,-.245,-.016,.812,.232)
   end=cam(.066,.961,-.166,-.014,.814,.232)
 }else if(o.k==='choice'){
   eye=cam(.078,1.936,-1.657,.08,.915,-.136)
 }else if(wide){
   const a=visit===1?.162:-.486
   eye=cam(a,1.617,-(index?1.913:2.295),-.056,.976,.084)
   if(!index)end=cam(a*.36,1.493,-1.946,-.05,.985,.067)
 }else if(voice==='wren'){
   const side=voiceBefore==='lead'?-.341:.387
   eye=index%4===1?cam(side,1.266,-.271,-.054,1.055,.874):
     cam(side,1.384,-.618,-.074,1.001,.712)
 }else if(voice==='lead')eye=cam(.481,1.364,-.89,-.59,1.12,.02)
 else eye=cam(-.469,1.377,-.906,.556,1.132,.029)
 return {people,extras,subject,eye,end,wide,z,table,voiceBefore}
}

function lunchCamera(shot,layout,sec,still){
 const {eye,end,table}=layout
 table.progress=still?1:easeShot(clamp(sec/.67,0,1))
 if(end)shot.cam=mixShot(eye,end,still?0:easeShot(clamp(sec/3.5,0,1)))
}

function lunchAct(a,i,layout,t,e,wave,talk){
 const {subject,voiceBefore,people,table}=layout,{index,visit}=table
 const active=a===subject,missing=visit===3,wren=i===2
 const prev=people.find(p=>p.role===voiceBefore)
 const target=active?prev:subject
 let look=target&&target!==a?target:people[i===0?1:0]
 if(!subject&&!missing&&i!==2)look=people[2]
 const theta=Math.atan2(look.x-a.x,look.z-a.z)-a.angle
 const yaw=Math.atan2(Math.sin(theta),Math.cos(theta))
 const idle=Math.sin(t*1.22+i*2.1),cue=easeShot(clamp(e/.372,0,1))
 const turn=(missing&&table.call?(i?.43:-.183):yaw*.87)+idle*.036
 const lean=(missing?.092:wren?.022:.012)+.015*idle+wave*(active?.022:.008)
 const nod=missing?(table.call?.285:.133):wren?-.153:.064
 // The right hand rests on the table. Offset the speaking hand from the
 // normal seated pose so it clears the table edge throughout the gesture.
 return {...a,turn,lean,talk,nod:nod+.019*Math.cos(t*1.77+i)+
   (active?.046*Math.sin(6.22*e)*wave:.025*Math.sin(4*cue)),
   gesture:.25+lean*1.03+(active&&!missing?wave*(index%3?.32:.52):.011*idle)}
}

