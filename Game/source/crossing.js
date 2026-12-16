// South Kensington, between lectures. The camera tracks the Doctor along
// the covered walk. Keep fixed ink paths, never a completed frame or a bitmap.
const crossingArt=(()=>{
 const paths=new Map()
 return function crossingArt(g,w,h,t,from,to,wet=false){
  const {cos,sin,PI,pow,max,min,sqrt}=Math, tau=2*PI
  const ink='#120f23',amber='#ffac49',cream='#fff0d4'
  const edge=wet?'#9bf1fc':'#ffe99c',shade=wet?'#26305a':'#462648'
  const sky=wet?'#ace6ec':'#ffe998',sun=wet?'#dcffff':'#fffae3'
  const time=t*2.6
  function push(x,y,a=0,s=1,sy=s){g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(s,sy)}
  const pop=()=>g.restore()
  function rect(c,x,y,W,H){g.fillStyle=c;g.fillRect(x,y,W,H)}
  function dot(c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  function grad(y1,y2,...colors){
   const f=g.createLinearGradient(0,y1,0,y2)
   colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c))
   return f
  }
  function glow(x,y,r,c){
   const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00')
   rect(f,x-r,y-r,r*2,r*2)
  }
  function cel(fill,d,stroke,weight=2){
   let p=paths.get(d)
   if(!p){p=new Path2D(d);paths.set(d,p)}
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=weight;g.stroke(p)}
  }
  function line(c,weight,d){cel(null,d,c,weight)}
  function poly(c,...v){
   g.fillStyle=c;g.beginPath();g.moveTo(v[0],v[1])
   for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1])
   g.closePath();g.fill()
  }
  function type(c,font,text,x,y,width){
   g.fillStyle=c;g.font=font;g.fillText(text,x,y,width)
  }
  // The copper dome, open belfry and stone piers of Queen's Tower.
  function tower(){
   push(1210-69*t,88)
   const green=wet?'#47708c':'#378089',iron=wet?'#40567a':'#935d5e'
   const lit=wet?'#acedf4':'#ffe7a8',stone=wet?'#709db4':'#d39876'
   rect(green,-1,-6,3,92)
   poly(iron,1,1,16,1,35,4+sin(13*t)*4,48,2,38,12,50,19,32,21+cos(11*t)*4,15,17,1,18)
   rect(stone,-10,51,21,23);rect(lit,-7,51,5,23)
   cel(green,'M-15 53Q-10 31 0 36Q10 31 15 53Z')
   cel(green,'M-60 124Q-49 73 -13 69H13Q47 72 60 124Z')
   cel(wet?'#648da2':'#83b696','M-62 124Q-47 67 3 68Q-13 74 -13 124Z')
   line(lit,2,'M-46 124Q-38 77 -5 70M-20 124Q-15 80 0 70M8 69Q28 86 30 124')
   rect(iron,-67,125,134,94);rect(stone,-52,133,94,72)
   rect(lit,-53,135,33,70)
   for(let i=-2;i<=2;i++){
    const x=i*26
    rect(i<=0?lit:stone,x-5,134,10,71)
    rect(iron,x-10,131,20,5);rect(iron,x-8,199,18,6)
    if(i%2===0){
     rect(stone,x-9,109,18,21);rect(lit,x-9,109,4,21);dot(green,x,106,5)
    }
   }
   for(let x of [-31,-5,20]){
    rect(iron,x-4,153,15,45);dot(iron,x+3.5,153,7.5)
    rect(green,x-1,154,7,41)
   }
   rect(stone,-62,208,125,382);rect(lit,-60,213,69,374)
   rect(iron,27,216,35,376);rect(stone,34,223,18,368)
   for(let x of [-60,7,54])rect(x<54?lit:stone,x,211,7,310)
   for(let y of [122,129,204,212,252,311,379,459]){
    rect(iron,-68,y,136,7);rect(lit,-71,y-2,96,5);rect(stone,25,y-2,45,5)
   }
   for(let i=0;i<4;i++)for(let x of [-39,-22,27,41])rect(iron,x,228+i*77,5,17)
   pop()
  }
  function grounds(){
   rect(grad(0,552,wet?'#49557d':'#3d7996',wet?'#7ab8ce':'#efb474',sky,sun),0,0,1600,650)
   glow(925-64*t,295,430,wet?'#f5ffff65':'#fff5b8f7')
   dot(sun,925-64*t,295,61)
   // Perspective shifts by depth, while the flag and leaves stir independently.
   push(-85*t,0)
   for(let i=0;i<9;i++){
    const x=i*201-35,y=329+56*sin(i*1.43)+35*(i%3),a=wet?'#6b87a2':'#d58867'
    rect(a,x,y,207,550-y);rect(sky,x,y+7,204,4)
    for(let j=0;j<2;j++){rect(a,x+30+j*110,y-29,18,31);rect(a,x+27+j*110,y-30,24,7)}
    for(let k=0;k<6;k++){
     const u=x+15+30*k
     rect(wet?'#557694':'#ab6264',u,y+26,17,159)
     rect(sky,u,y+26,4,154)
    }
    for(let j=1;j<4;j++)rect(a,x,y+42*j,203,10)
   }
   pop()
   tower()
   push(-128*t,0)
   for(let i=0;i<14;i++){
    const x=i*146-25,y=384+36*sin(i*4.6),leaf=wet?'#366588':'#846752'
    rect(leaf,x-5,y,11,207)
    push(x,y,.017*sin(9*t+i))
    for(let j=0;j<18;j++)dot(j%4===0?wet?'#7698a7':'#e5b05e':j%3?leaf:wet?'#497e8f':'#b48750',65*sin(j*7+i),34*cos(j*4),16+20*sin(2*j)**2)
    pop()
   }
   pop()
   rect(wet?'#437094':'#aa765c',0,523,1600,86)
   rect(grad(423,603,'#ffe99400',sky),0,413,1600,208)
   if(wet){
    for(let i=0;i<320;i++){
     const x=(i*761.94+2500-352*t)%1720,y=(i*641.58+1590*t)%553
     poly('#e2ffff8a',x,y,x+1.7,y,x-7,y+29)
    }
   }
  }
  function passage(){
   const beam=wet?'#22274b':'#341e39',steel=wet?'#3a4870':'#664059'
   rect(grad(583,900,wet?'#7694b3':'#e59253',steel,ink),0,584,1600,318)
   for(let i=0;i<13;i++){
    const x=i*226-334*t-215
    rect(beam,x,589,23,15)
    poly(wet?'#9bdcea6a':'#ffcf7888',x+22,599,x+222,599,x+78,901,x-262,901)
    poly(beam,x+18,603,x+25,603,x-259,900,x-284,900)
    poly('#35244299',x+115,600,x+120,600,x-95,900,x-102,900)
   }
   for(let y of [602,630,683,779])rect('#432338b8',0,y,1600,3)
   rect(beam,0,590,1600,9)
   rect(steel,0,505,1600,7);rect(beam,0,470,1600,11)
   rect(sun,0,469,1600,2)
   for(let i=0;i<11;i++){
    const x=i*226-334*t-215
    rect(steel,x+113,0,5,602)
    rect(beam,x,0,23,607);rect(edge,x+22,0,3,597)
    poly(beam,x+21,219,x+110,75,x+137,75,x+21,254)
    poly(beam,x,219,x-85,75,x-110,75,x,254)
    rect(steel,x,233,25,9)
   }
   rect(beam,0,0,1600,75);rect(steel,0,64,1600,5);rect(edge,0,76,1600,3)
   for(let i=0;i<7;i++){
    const x=340*i-390*t
    poly(steel,x,0,x+7,0,x+65,59,x+44,59)
    rect(sun,x+76,23,237,7)
   }
   // Window light travels across the walkway.
   for(let i=0;i<4;i++){
    const x=604*i+390-334*t
    poly(wet?'#dcfaff20':'#fff7be47',x,79,x+303,79,x-224,850,x-605,850)
    poly('#fff7e62b',x-21,79,x-10,79,x-598,850,x-635,850)
   }
   glow(925-68*t,318,434,wet?'#a8effd4d':'#fff7a7c0')
  }
  // Walkers share two-link knees. During stance the sole travels at pavement
  // speed and stays flat. At push-off the heel rises before the leg swings.
  function walker(x,floor,scale,dir,id,phase,depth){
   if(x< -190*scale||x>1600+240*scale)return
   const hero=depth===3,close=depth>=2,female=!hero&&id%3!==0
   const bob=4*cos(phase*2),swing=sin(phase),tilt=.035+.013*cos(phase)
   const coat=[wet?'#465779':'#8c5656',wet?'#293963':'#563551','#271c38',ink,'#0b0a1c'][depth]
   const seam=depth===4?'#251e3c':hero?'#483352':wet?'#4b6184':'#94615f'
   const accent=hero?'#f47024':['#459599','#b45853','#bf8251','#6989aa','#ad5271','#cb814a'][id%6]
   const face=depth===4?'#251c38':hero?wet?'#c78979':'#e99b60':close?seam:coat
   const short=id%5===2,skirt=female&&short,loose=id%4===1,pack=!hero&&id%3!==1
   push(x,floor,0,dir*scale,scale)
   push(0,1,0,1,.127);dot('#170f2677',0,0,96);pop()
   g.translate(0,bob-241)
   function leg(back){
    const f=(phase/tau+(back?.5:0))%1,p=f*2-1
    const reach=hero?68:54
    const dx=reach*(p<0?-1-2*p:-cos(p*PI)),dy=240-bob-13-(p<0?0:sin(p*PI)*(24+12*cos(p*PI)))
    const len=sqrt(dx*dx+dy*dy),bend=sqrt(max(0,119**2-len*len*.25))
    const kx=.5*dx+dy/len*bend,ky=.5*dy-dx/len*bend
    const c=back&&close?ink:coat
    push(0,0,-Math.atan2(kx,ky))
    cel(c,loose?'M-31 -18L18 -14L23 46L15 120L-14 128L-28 73Z':'M-24 -17L18 -14L14 47L13 121L-12 127L-24 47Z')
    if(close&&!back)cel(seam,'M-26 4L-7 45L-13 61L-3 102L-13 91Z')
    pop()
    push(kx,ky,-Math.atan2(dx-kx,dy-ky))
    cel(c,loose?'M-18 -12H16L21 111L17 123H-26L-20 111L-22 90Z':'M-13 -11L13 -9L10 65L14 102L10 119H-11L-15 81L-18 39Z')
    if(close&&!back)cel(seam,'M-13 6L-5 17L-11 12L-6 71L-13 61Z')
    pop()
    push(dx,dy,p<0?-.093*cos(p*PI):.6*sin(tau*p)*sin(PI*p))
    cel(c,'M-13 -8H10L23 1Q37 3 34 12L6 14L-14 12Z')
    if(!back&&close)line(seam,3,'M-12 10L9 11L31 9')
    pop()
   }
   function arm(back){
    const carrying=!back&&(hero||id%4===1)
    const c=back&&close?ink:coat
    push((back?12:0)+6*swing,-153,carrying?.3+.022*swing:(back?-1:1)*.42*cos(phase))
    cel(c,'M-20 -4Q-13 -25 7 -17L22 -2L15 66L20 88L-15 93L-23 62L-18 39Z')
    if(close&&!back){
     cel(seam,'M-21 11Q-9 -22 12 -13L18 -5L7 -9L-11 4L-14 24L-18 39Z')
     cel(seam,'M-17 34L-9 52L-6 42L-3 75L-18 62L-9 79L-18 80L-23 67Z')
     line(ink,1.8,'M18 4L12 44L19 79M11 48L2 59')
    }
    g.translate(0,83)
    g.rotate(carrying?-2.49+.021*cos(phase):-.3+.13*cos(phase-.8))
    cel(c,'M-16 -11L14 -9L19 18L14 77L-13 80L-19 18Z')
    cel(face,'M-10 72H9L12 89L6 96L-5 105L-11 101L-12 87Z')
    if(close&&!back){
     cel(seam,'M-15 0L-10 9L-5 2L-3 13L-8 37L-13 66L-15 40L-19 18Z')
     line(ink,2,'M-12 68H13M-11 77H13')
     if(carrying){
      cel(cream,'M-9 76L10 75L11 81L-9 81Z')
      cel(face,'M-8 80L3 80L8 76Q16 71 19 76L19 94L14 102L9 105L-4 104L-10 97Z',ink,1.6)
      line(ink,1.4,'M-7 89L6 84L14 85M-8 95L5 90L17 90M-6 100L6 96H16')
      line(edge,1.6,'M9 75L15 74L18 76L19 85')
     }
    }
    pop()
   }
   leg(true);leg(false)
   push(0,0,tilt)
   arm(true)
   cel(coat,'M-24 -166L0 -184L26 -180L52 -146L53 -119L39 -62L41 19L-42 20L-30 -73L-35 -142Z')
   if(skirt)cel(coat,'M-29 -48L38 -42L76 73L-91 76L-55 12Z')
   if(loose||hero)cel(coat,'M-25 -105L33 -101L44 37L65 74L-35 69L-87 61L-47 -14Z')
   if(close){
    cel(seam,'M-31 -141L-22 -163L6 -180L34 -164L9 -166L-6 -136L-13 -88L-24 -115L-28 -48Z')
    cel(seam,'M-37 -35L-25 -51L-14 -20L-31 -30L-32 3L-41 -12Z')
    cel(accent,'M20 -164L49 -146L49 -102L40 -123Z')
    line(edge,2,'M40 -156L50 -147L53 -119L45 -94')
   }
   if(hero){
    cel('#30213c','M29 -154L42 -138L43 -113L53 -105L37 -75L25 -19L16 -79Z')
    cel(cream,'M37 -166L50 -132L42 -74L40 -126Z')
    cel('#783887','M38 -132L45 -104L46 -96L41 -96L34 -137Z')
    push(43,-100,-.13+.15*sin(phase+.6))
    rect('#cbb6cc',-8,0,18,27);rect(ink,-6,4,6,9)
    rect('#db692d',-6,18,15,3)
    pop()
   }
   if(pack||hero){
    push(-34,-131,.076+.061*swing)
    cel(coat,'M-33 8Q-20 -15 11 -5L22 94L18 126L-45 118L-48 75Z',close?ink:null)
    if(close){
     cel(seam,'M-44 60L-33 7Q-8 -9 10 -4L-2 2L-16 5L-21 15L-34 41Z')
     cel(ink,'M-36 51L-13 52L-16 113L-50 109Z')
     line(accent,3,'M-39 61L-16 65M-31 13L-7 4')
     line(ink,7,'M-19 2Q-20 -21 -2 -15L5 -6')
    }
    pop()
    if(close){
     line(ink,16,'M-40 -116Q-12 -200 25 -155L44 -105L-28 -52')
     line(seam,9,'M-38 -125Q-11 -198 24 -154L43 -110L-28 -55')
     line(edge,1.5,'M-23 -152Q0 -184 23 -155L37 -121')
    }
   }
   // Face, hair and scarf rotate about the nape, independent of the walk.
   push(14,-180,.04*sin(phase+.44)+.05*cos(time*2))
   cel(face,'M-12 13L-13 -16L-20 -42L4 -61L30 -56L35 -35L42 -26L37 -24L37 -18L34 -17L36 -14L33 -7L17 -6L17 10Z',close?ink:null,1.6)
   if(hero){
    cel('#733950','M-19 -29L-10 -11L-9 5L15 5L16 -7L28 -7L13 -16L7 -24L9 -35L18 -47L32 -51L20 -62L-5 -58Z')
    cel('#ffc77d','M22 -49L33 -50L34 -33L41 -26L34 -24L33 -31L26 -32L18 -30L25 -39Z')
    cel(cream,'M22 -34L32 -36L30 -31L27 -31Z')
    dot(ink,29,-34,2.24)
    line(ink,1.4,'M20 -35L31 -37L33 -36M20 -41L30 -39L33 -40M35 -18L28 -18')
    line(edge,1.5,'M34 -43L35 -35L42 -26L38 -25M33 -8L25 -8')
    line('#6d3543',1.2,'M31 -16L34 -16M7 -22L10 -17L10 -10')
    cel(ink,'M-6 -1L-20 -9L-16 -9L-25 -15L-22 -16Q-34 -24 -30 -38L-34 -33L-31 -45L-39 -43L-24 -54L-30 -55Q-20 -66 -5 -67L-11 -72Q6 -72 14 -67L24 -67L19 -70Q33 -67 38 -58Q46 -54 43 -43L40 -49L39 -39L35 -49Q33 -57 24 -54L13 -49L16 -54L5 -44L7 -49L-2 -37L1 -24L-7 -31L-11 -18L-6 -16Z')
    cel('#5e4260','M-32 -43L-18 -58L-8 -61L-18 -53L7 -64L-2 -57L13 -62L6 -54L-3 -52L-15 -45L-10 -50L-27 -38ZM17 -63Q34 -67 37 -56L30 -60L31 -58ZM-23 -32L-21 -39L-3 -47L-12 -38Z')
    line(edge,1.7,'M4 -71L14 -67L23 -67M31 -64L39 -57M41 -55Q45 -51 43 -45')
    cel(face,'M-6 -20Q-17 -26 -12 -34Q-9 -39 -2 -31L2 -21Z',ink,1.1)
    line('#803546',1.1,'M-10 -32Q-6 -34 -5 -26L-7 -29L-5 -23')
   }else{
    if(female&&!short){
     cel(coat,'M-13 -9L-32 -16Q-30 -30 -29 -38Q-27 -72 9 -70Q34 -69 40 -43L33 -45L31 -38L22 -50L10 -45L-8 -26Z')
     push(-23,-43,.1+.11*cos(phase))
     if(id%2===0)cel(coat,'M8 16Q-19 54 -15 85L-26 76L-18 89L-34 84L-51 95Q-35 77 -39 29Q-43 -31 3 -8Z')
     else {dot(coat,-9,-13,20);dot(coat,-26,-16,12)}
     rect(accent,-6,-11,6,17)
     pop()
    }else if(female){
     cel(coat,'M-33 -13Q-21 -17 -26 -37Q-24 -72 7 -70Q34 -71 40 -38L23 -44L21 -40L16 -43L20 -10L-3 -4L-23 -6Z')
     line(accent,3,'M1 -51L14 -46M2 -44L12 -40')
    }else if(id%2===0){
     cel(coat,'M-12 2L-27 -29L-24 -38L-29 -41L-16 -48L23 -54L17 -40L1 -34L-7 -22Z')
     for(let i=0;i<7;i++)dot(coat,-21+8*i,-47-12*sin(i*.5),13+3*sin(i*3))
    }else{
     cel(coat,'M-15 -4L-26 -18L-22 -16L-32 -33L-26 -31L-32 -44L-22 -41L-27 -51L-14 -49L-18 -60L1 -62L-6 -68L14 -66L12 -73L34 -62L44 -62L36 -55L45 -48L29 -46L19 -41L20 -48L5 -38L3 -27L-4 -31Z')
    }
    if(close){
     line(ink,1.8,'M21 -35L32 -35M21 -41L32 -38M29 -18H36')
     line(seam,3,'M-19 -58L-3 -64L20 -62')
     line(edge,1.7,'M10 -68Q27 -67 33 -58M34 -42L35 -35L42 -26')
     if(id%2)line(ink,2,'M5 -35L38 -37L35 -27L22 -28L20 -34')
    }
   }
   pop()
   if(hero||id%4===0){
    push(-4,-170,-.25+.042*cos(phase))
    cel(accent,'M4 2Q-39 11 -74 -5L-106 -11L-103 0L-116 7Q-67 9 -38 20L-14 24L12 17Z')
    if(hero)cel('#a43429','M-82 0Q-38 12 6 9L8 18L-18 24L-40 19Z')
    pop()
    cel(accent,'M-14 -180L10 -190L37 -175L48 -168L43 -161L48 -147L36 -148L18 -159L-5 -162Z',coat,2.5)
    if(hero){
     cel('#ac3829','M-4 -179L40 -164L44 -154L28 -162L15 -162L-6 -167Z')
     line(amber,3,'M-10 -179L8 -187L29 -176M9 -176L43 -163')
     cel('#e3581a','M30 -153L43 -147Q43 -113 31 -85L30 -56L12 -66L14 -90L23 -119Z')
     line('#993127',3,'M31 -140L26 -108L18 -81')
     line(amber,2,'M34 -150L30 -111L24 -89')
    }
   }
   arm(false)
   pop();pop()
  }

  // A hanging enamel sign stays in focus as the glass and ironwork pass.
  function directionBoard(){
   const sw=.019*sin(time*2.9+.3)
   push(362,21,-.032+sw)
   for(const x of [-266,266]){
    rect(ink,x-6,-73,12,145);rect('#62444c',x+1,-68,3,140)
    rect('#765168',x-14,55,28,15)
   }
   g.translate(-339,59)
   // Enamel lip, inset cream lettering and the route pip.
   poly('#140b2499',-4,12,680,12,680,166,0,166)
   rect(ink,0,0,678,159)
   rect('#d99c5f',0,0,678,3);rect('#442e4e',3,4,672,3)
   rect('#342642',0,154,678,5);rect('#ff8539',0,7,16,147)
   rect(amber,16,7,3,147)
   for(const x of [31,666])for(const y of [16,143]){
    dot('#66485e',x,y,3.1);dot('#e8a475',x-1,y-1,1.5)
   }
   rect('#996345',93,57,438,1.4)
   type(amber,'700 26px "Helvetica Neue",Arial,sans-serif',from.toUpperCase(),91,44,426)
   type(cream,'italic 900 57px "Helvetica Neue",Arial,sans-serif',to,86,119,442)
   rect('#ff9948',60,34,3,65);dot(amber,61,34,7);dot(ink,61,34,4)
   dot(cream,61,99,10);dot(amber,61,99,6)
   push(602,80,.024)
   dot('#3d2844',0,0,55);dot('#fb7328',0,0,52);dot(amber,0,-2,49)
   push(-2+3*sin(7*time),-1)
   cel(ink,'M-34 -7H11L-5 -24L6 -35L40 0L6 35L-5 24L11 7H-34Z')
   pop();pop()
   pop()
  }
  // A common vanishing line makes each stratum move at the same real-world
  // pace. Every walker is placed from distance travelled, not a frame count.
  function track(start,scale,dir,id,depth,cadence,phase){
   const floor=448+357*scale
   const pan=(floor-448)*334/152*t
   const distance=time*cadence
   const reach=depth===3?68:54
   walker(start+dir*distance*4*reach*scale-pan,floor,scale,dir,id,tau*distance+phase,depth)
  }
  push(0,0,0,w/1600,h/900)
  g.lineCap='round';g.lineJoin='round';g.textAlign='left';g.textBaseline='alphabetic'
  grounds()
  passage()
  for(let i=0;i<19;i++){
   const s=.438+.055*(1+sin(i*2.25))
   track(-74+i*139+22*sin(13*i),s,-1,10+i,0,.76+.1*sin(4*i),3.37*i)
  }
  for(let i=0;i<13;i++){
   const s=.598+.064*(1+cos(i*6.85))
   track(-90+i*176+49*cos(2*i),s,1,4+i,1,.82+.08*sin(i),1.13*i)
  }
  for(let i=0;i<10;i++){
   const s=.83+.068*(1+sin(i*2))
   track(296*i+142+61*sin(i*3.8),s,-1,i+12,2,.894+.07*cos(3*i),1.703*i)
  }
  // Glancing light on the floor behind the Doctor.
  const flare=wet?'#91dafc':'#ffb355'
  glow(892-71*t,374,326,flare+'55')
  for(let i=0;i<58;i++){
   const x=(4571+i*117.32-654*t)%1630,y=221+413*(.5+.5*cos(i*7))+.6*i+23*sin(time+3*i)
   dot(i%2?edge:cream,x,y,1.1+.72*cos(time*4+i*5))
  }
  track(179,1.1,1,4,2,.985,.7)
  track(1340,1.135,1,2,2,1.01,2.43)
  track(579,1.243,1,0,3,1.114,1.12)
  // Approaching commuters occlude the edges. The centre remains clear on
  // both key poses. Bodies, hair and folds all move independently.
  track(344,1.88,-1,8,4,.93,3.1)
  track(2025,1.83,-1,3,4,.96,5.1)
  track(3985,1.99,-1,6,4,.986,2.6)
  // A nearby mullion wipes through the composition.
  for(let i=0;i<2;i++){
   const x=1487+2350*i-t*2860
   poly(ink,x,0,x+65,0,x+28,900,x-36,900)
   poly(shade,x+57,0,x+65,0,x+28,900,x+20,900)
   poly(edge,x+65,0,x+68,0,x+31,900,x+28,900)
   if(x>-180&&x<1780)glow(x+57,268,132,flare+'42')
  }
  rect(grad(708,900,'#130e2000','#1309219c'),0,708,1600,192)
  rect(grad(0,153,'#130c22a1','#13122100'),0,0,1600,153)
  directionBoard()
  pop()
 }
})()
