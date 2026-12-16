// On the strike of the match, the doctor's flame becomes Jivaka's wheel.
// Four shots at 1600x900. The press and the next line own the two bookend cues.
function ignition(container,finished){
 const canvas=document.createElement('canvas'),skip=document.createElement('button')
 canvas.width=1600;canvas.height=900
 canvas.setAttribute('aria-label','The Doctor strikes the match. An enormous golden wheel ignites. Jivaka opens his wings.')
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%'
 skip.style.cssText='position:absolute;bottom:0;right:1rem;height:3.6rem;padding:0 1.4rem;font-size:1.12rem;font-weight:600;letter-spacing:.17rem;color:#f0dcc8'
 skip.textContent='Skip   ▸▸';skip.setAttribute('aria-label','Skip')
 container.replaceChildren(canvas,skip)
 const g=canvas.getContext('2d',{alpha:false}),{sin,cos,PI,floor,abs}=Math
 const still=typeof prefs!=='undefined'&&prefs.motion
 const ink='#0c071c',coal='#201328',aub='#402037',gold='#ffb84d',pearl='#fff3c3',orange='#f05d17',sun='#fffdee',sky='#8bfffe'
 const clamp=x=>Math.max(0,Math.min(1,x)),E=x=>(x=clamp(x),x*x*(3-x*2)),N=i=>{const f=sin(i*67.87+45)*71732;return f-floor(f)}
 const push=(x=0,y=0,s=1,a=0,sy=s)=>{g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(s,sy)}
 const pop=()=>g.restore()
 function rect(c,x=0,y=0,w=1600,h=900){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(c,x,y,w,h=w){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()}
 function path(c,d,l,w=3){
  const p=new Path2D(d)
  if(c){g.fillStyle=c;g.fill(p)}
  if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(p)}
 }
 function line(l,w,d){path(null,d,l,w)}
 function poly(c,...p){
  g.beginPath();g.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.fillStyle=c;g.fill()
 }
 function fade(c,f){if(f>0){g.save();g.globalAlpha=clamp(f);rect(c);g.restore()}}
 function gradient(top,bot,a,b,c){
  const f=g.createLinearGradient(0,top,0,bot)
  f.addColorStop(0,a);f.addColorStop(.56,b);f.addColorStop(1,c)
  return f
 }
 function glow(x,y,w,h,c){
  push(x,y,w,0,h)
  const r=g.createRadialGradient(0,0,0,0,0,1)
  r.addColorStop(0,c);r.addColorStop(1,c.slice(0,7)+'00')
  rect(r,-1,-1,2,2);pop()
 }
 function rays(t,x,y,power,c=gold){
  push(x,y)
  g.globalAlpha=.76*clamp(power)
  for(let i=0;i<136;i++){
    const u=(t*2.8+N(i*3))%1,theta=i*2.4+.09*sin(i+3*t),a=cos(theta),b=sin(theta)
    const r=92+u*866+151*N(i+55),s=r+90+277*N(i+21),h=8*N(i)**5+.48
    poly(i%3?c:pearl,r*a,r*b,a*s-b*h,b*s+a*h,a*(s+94),b*(s+94))
  }
  pop()
 }
 function burst(t,x,y,s=1,c=orange){
  push(x,y,s)
  for(let i=0;i<128;i++){
    const u=(N(i)+t*(.57+N(i+44)))%1,a=i*2.4+N(i+1)*.9,k=.4+N(i+84)
    const r=946*(1-(1-u)**2)*k,X=cos(a),Y=sin(a)
    const l=(12+102*N(i*3))*(1-u),d=6*(1-u)*N(i+333),fy=158*u*u
    poly(i%3?c:i%2?pearl:gold,r*X,r*Y+fy,(r+l)*X-Y*d,(r+l)*Y+X*d+fy,(r+l*1.39)*X,(r+l*1.39)*Y+fy)
  }
  pop()
 }
 function fire(t,x,y,k,angle=0){
   push(x,y,k,angle)
   glow(0,-48,310,333,'#ff7713bc')
   for(let n=0;n<4;n++){
     push(0,-n*3,1-.212*n,.13*sin(t*19+n))
     const q=floor(t*24)/24
     let a=[],b=[]
     for(let i=0;i<=17;i++){
       const u=i/17,v=sin(PI*u)**.77,y=-246*u
       const mid=u*(38*sin(11*u+q*17+n*.36)+22*cos(13*u-q*21)+.35*y*u)
       const w=(1-u)*v*(100+28*sin(u*19+q*26))+.6
       a.push([mid-w,y]);b.unshift([mid+w,y])
     }
     poly([orange,'#ff9914','#ffe352',sun][n],...a.flat(),...b.flat())
     pop()
   }
   dot(sun,0,-7,13,20);glow(0,-40,72,122,'#fff9bddd')
   for(let i=0;i<24;i++){
    const a=(t*1.59+N(i))%1,b=(i%2?1:-1)*((33+57*N(i+4))*sin(a*PI)+4)+40*a*sin(t*6+i),d=-323*a
    poly(i%2?gold:orange,b,d,b+9*(1-a),d+6,b+12*sin(i),d+52*N(i))
   }
   pop()
 }
 // A gloved fist. The thumb anchors the match while the curled fingers overlap.
 function fist(){
   path(ink,'M-81 215L-66 98Q-107 56 -89 14L-76 -23L-62 -58L-21 -113Q-8 -128 16 -118L61 -75Q89 -46 78 -8L56 41Q53 90 18 116L13 212Z',ink,5)
   path('#513046','M-54 99Q-7 134 29 93Q4 134 7 211L-55 207L-42 142L-60 118Z')
   path('#6c3642','M-41 -66L-20 -103L-6 -109L49 -71L73 -37L65 0L55 -19L29 -32Z')
   for(let i=0;i<4;i++){
    push(-18-i*9,-81+35*i,1-i*.072,-.11+i*.094)
    path(i%2?'#46253a':'#673747','M-41 3Q-38 -23 -10 -23L31 -14Q49 -10 55 1L67 28Q64 43 49 41L22 18L-21 24Z',ink,4)
    path(ink,'M-32 5L-18 7L-6 -1L32 8L57 36L23 22L-21 23Z')
    path(i?'#c77352':'#ffd596','M-38 -2L-22 -21L-4 -20L32 -13L46 -6L-7 -13L-23 -11Z')
    line('#9c5b4c',2,'M29 -2L38 -6M-17 -6L-11 2')
    pop()
   }
   path('#553045','M-4 73Q15 23 47 2Q56 -18 52 -48Q55 -66 70 -71Q92 -73 95 -38L88 14L44 83Q6 113 -48 78Z',ink,4)
   path('#2c172d','M-12 79L43 56L69 11L69 -13L78 -9L80 -61L92 -39L88 10L43 78L5 94Z')
   line('#ffbd77',4,'M53 -49Q62 -80 80 -65M-60 -70L-34 -101M-75 61Q-43 126 16 99')
   line('#9c5251',4,'M7 65L47 31M60 -12L81 -21')
 }
 function strike(t){
   const sweep=E((t-.06)*2.98),lift=E((t-.35)*1.68),hot=E((t-.15)*6)
   rect(gradient(44,889,ink,'#562043',ink))
   push(798,490,1+.32*lift,-.20+.07*lift)
   const x=-387+708*sweep,y=-51-218*lift
   // The abrasive strip and a gilt floral motif on the packet.
   path('#402049','M-561 15L-489 -46H507L574 15L569 433H-572Z',ink,12)
   path('#a54730','M-558 11L-491 -46H505L571 11Z',gold,9)
   for(let i=0;i<389;i++){
     let X=N(i)*965-479,Y=N(i+363)*46-40
     poly(i%3?'#f38038':'#82293a',X,Y,X+6,Y-4,X+12,Y,X+6,Y+3)
   }
   for(let j=0;j<2;j++)rect(j?gold:'#d3853d',-538,40+j*11,1076,5)
   for(let i=-2;i<=2;i++){
    push(i*203,230,1,PI*i*.25)
    for(let j=0;j<6;j++){
     push(0,0,1,j*PI/3)
     path('#c86c38','M0 -16Q-31 -46 0 -88Q31 -46 0 -16L1 -64Z',gold,2)
     pop()
    }
    dot(gold,0,0,13);pop()
   }
   if(hot)glow(x,-46,541*hot,181, '#ff8833e9')
   push(x,y,1.63,-.87-.18*lift)
   rect('#a55233',-9,-312,18,314);rect('#ffe6a1',-1,-312,9,314)
   dot(hot?'#ff6722':'#b93626',0,-3,17,24)
   push(0,-319,1,PI);fist();pop();pop()
   if(hot){
    for(let i=0;i<91;i++){
      const h=N(i)*167+32,R=N(i+3)*721*hot,X=x-42-R,Y=-51-65*lift-h*N(i+5)
      poly(i%2?gold:pearl,X,Y,X-130*N(i+6),Y-17,X+42,Y+10)
    }
    fire(t,x,y,hot*(.74+.62*lift),-.82+.62*lift)
    burst(t,x,y,.82)
   }
   pop()
   fade(pearl,E((t-1.01)*9))
 }

 function doctor(t,lift=1){
   const beat=sin(t*7),white='#ffe4b1',skin='#e99b63'
   // Wind and scarf respond to the upward stroke.
   for(let s of [-1,1]){
    push(-91,182,s,.072*beat,1)
    const a=89*sin(4*t+s)
    path(s===1?'#f85f16':'#cf3918','M0 -29C160 51 192 '+(-126-a)+' 459 -18Q628 71 793 '+a+'L662 66L679 102Q581 84 431 18C189 -54 209 153 -7 61Z',ink,5)
    line(gold,5,'M21 -14C154 48 178 '+(-99-a)+' 420 -24')
    pop()
   }
   path(ink,'M-68 100L-187 134L-344 214L-411 597L321 615L283 269L169 162L94 145Z')
   path('#422337','M-334 204L-188 122L-104 103L-36 251L-142 194L-173 270L-299 274L-317 339ZM135 197L160 149L289 262L316 379L222 285Z')
   path('#633043','M-201 116L-173 212L-72 239L-33 337L-104 276L-217 245Z')
   line('#c47651',4,'M-351 213L-190 127L-82 111M-178 142L-151 202L-58 235L126 478M209 287L305 360')
   path('#954038','M-92 12L17 89L62 195L32 275L-87 196Z',ink)
   path(white,'M-94 113L-5 182L43 153L87 188L36 257L-62 212Z',ink)
   path(orange,'M-126 150Q-52 146 38 207L76 179L120 232L93 270L151 456L9 303L-54 266Z',ink,5)
   path('#a52e23','M-99 163L18 212L43 235L100 215L71 243L-47 216L94 271L62 271L132 420L8 282Z')
   line(gold,5,'M-61 226L59 268L107 376M-87 152Q-2 177 29 198')
   path('#1b1123','M-22 344L185 242L205 279L-53 422Z','#8b4b3e',5)
   for(let i=0;i<5;i++)dot(gold,60+i*31,330-15*i,4)
   dot(gold,-147,208,12);dot('#985457',-144,210,7)
   // Black hair and broad hat brim behind the face.
   push(0,0,1,.076-.151*lift)
   path(ink,'M-306 -20Q-297 -101 -32 -137Q237 -169 285 -96C400 69 -169 143 -305 13Z','#a66658',4)
   path('#321b2b','M-304 -6C-287 -124 42 -170 254 -111Q-56 -145 -288 14Z')
   path('#261428','M-172 -49Q-143 -151 23 -132L155 -98L133 8L-94 101L-99 79L-119 99L-113 73L-164 75L-136 64L-175 37L-153 31L-195 -13Z',ink,5)
   path(skin,'M-113 1Q-93 -151 41 -125L124 -73L133 -15L128 43L105 102L71 153L54 158L-23 129L-89 75L-127 44Z',ink,4)
   path('#a64d42','M-101 -71L55 -130L121 -93L130 -18L72 -27L69 -9L-14 -45L-61 -32L-47 19L-68 -5L-72 64L-17 109L47 154L-46 108L-90 73L-116 25Z')
   path('#ffc079','M10 -43L95 -29L99 -6L124 -17L126 31L85 60L48 74L44 44Z')
   path('#ffda97','M127 -6L132 11Q122 98 71 150L107 77Z')
   path('#94433e','M82 15L100 57L69 77L82 58Z')
   line('#602535',2.3,'M79 36L89 59L75 69M50 89L81 95M59 102L67 104')
   path(ink,'M-40 -24Q5 -45 55 -1L22 -18ZM86 -7Q120 -27 132 -16Q107 -16 86 -7Z')
   // A moving catchlight in the amber iris.
   for(let s of [-1,1]){
    const open=.07+.93*E((t-.018)*4.8)
    push(s===-1?6:107,s===-1?8:15,s===-1?1:-.60,s===-1?.09:-.074,open)
    path(white,'M-35 -11Q11 -25 35 11Q-16 25 -35 -11Z')
    path('#ae6260','M-31 -8Q9 -25 31 10Q14 -5 -31 -8Z')
    const pos=(s===-1?-1:1)*(4+9*E((t-.2)*2.77))
    dot(ink,pos,2,15.8,16);dot('#82302d',pos,3,13.8,14)
    dot('#e07125',pos,7,12,9);dot(ink,pos,0,8,11)
    dot(pearl,pos+6*s,-6,4.4);dot(white,pos-7*s,9,2.3)
    path(ink,'M-46 -17Q2 -30 35 11Q11 -10 -29 -8L-18 9L-33 -3Z')
    line('#6b2936',1.7,'M-27 -20Q7 -28 27 -4M-21 13L-9 17L7 18')
    if(s===-1)glow(-5,-1,39,27,'#ff932b4e')
    pop()
   }
   path('#dd8156','M-77 4Q-108 -23 -127 9Q-143 45 -86 63L-67 45Z',ink,3)
   line('#87353d',4,'M-88 24Q-119 1 -117 24Q-116 46 -96 40L-98 50')
   path(ink,'M-118 6L-144 -52L-53 -141L79 -143L128 -95L132 -40L94 -74L105 -58L51 -101L20 -72L38 -108Q-5 -55 -48 -44L-24 -79L-70 -42L-72 31L-92 -3Z')
   path('#59324a','M-135 -46L-17 -126L-52 -86L-35 -93L-113 -44L-81 -54L-101 -31ZM2 -123L62 -127L30 -103L42 -120L-9 -81Z')
   // Plague doctor's hat, brass strap and double violet lenses.
   path('#2a182c','M-249 -75L-284 -197Q-196 -302 42 -266L135 -156L223 -127Q78 -133 -91 -99L-238 -53Z',ink,6)
   path(ink,'M-279 -186L-176 -243L-218 -171L-146 -238L-185 -119L-242 -93ZM-57 -252Q-41 -180 82 -150L32 -267Z')
   line('#ec985c',4,'M-275 -196Q-192 -288 24 -267M-247 -83Q-63 -189 175 -135')
   path('#723c3b','M-249 -117L-42 -178L-27 -141L-241 -85Z',ink)
   path('#26152a','M-42 -164Q64 -205 242 -138L324 -59Q194 -123 -7 -100Z',ink,5)
   line('#b87357',4,'M57 -156Q228 -162 310 -69')
   for(let i=0;i<5;i++)dot(gold,98+i*39,-124+2*i*i,4)
   for(let [x,y,r] of [[78,-181,42],[-22,-173,52]]){
    dot(ink,x,y,r+6);dot(gold,x,y,r);dot('#873c3a',x,y,r-5);dot('#43215e',x,y,r-12)
    poly('#a451c0',x-r*.67,y+4,x-7,y+10,x+r*.27,y-17,x+r*.58,y+19,x,y+r*.65)
    dot(pearl,x-r*.47,y-r*.33,5);dot(sun,x-r*.25,y-r*.49,3)
   }
   glow(-13,-7,242,217,'#ff751d26')
   pop()
   // A close foreshortened sleeve, bending at the elbow.
   push(-241,287,1,-.95+.53*lift)
   path('#42243a','M101 6L-57 66L-120 -52L-98 -164L-106 -293L85 -298L68 -189L98 -149L71 -68Z',ink,7)
   path(ink,'M-80 -241L-26 -112L6 -98L-22 -71L82 -133L44 -68L78 -31L-22 -3L69 16L-48 73L-115 -39Z')
   line('#be7053',6,'M-107 -238L-74 -108L-94 -65M-94 -28L-46 27M62 -188L93 -158L73 -94')
   path('#352031','M-122 -301L-111 -215Q-14 -159 94 -222L113 -321Z',ink,7)
   line(gold,4,'M-113 -225Q-19 -163 92 -232')
   dot(gold,-74,-237,11)
   path('#f4c284','M-99 -318L-91 -255Q-16 -217 81 -274L78 -354Z',ink,5)
   push(12,-375,.9,.45+.47*lift)
   rect('#753831',12,-245,11,186);rect('#ffd48b',12,-240,6,181)
   dot(orange,17,-245,10,14)
   // Only the hand is visible above the wrist.
   g.save();g.beginPath();g.rect(-126,-160,275,282);g.clip();fist();g.restore()
   fire(t,17,-244,.84+.13*beat,-.37)
   pop();pop()
 }
 function gaze(t){
   rect(gradient(0,900,'#27142e','#ba3332',ink))
   const z=1-E((t-.26)*1.01)
   rays(t,432,511,1-z)
   push(940-154*z,446-83*z,1.51+5.97*z,-.036-.063*z)
   doctor(t,E((t-.49)*1.92))
   pop()
   glow(384,545-t*131,583,514,'#ff692568')
   burst(t,374,514-t*144,1.37)
   fade(pearl,1-E(t*9))
   if(t>1.18){
    const f=E((t-1.18)*2.66)
    fire(t,370+420*f,131+480*f,.55+8*f,.89)
    fade(pearl,E((t-1.36)*6))
   }
 }

 function ring(c,r,w=5){
   g.beginPath();g.ellipse(0,0,r,r,0,0,PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function wheel(t){
   // A clock face turns into concentric tiers of lotus petals.
   const turn=.23*t+1.16*E(t*.69)
   push(0,0,.26+.74*E(t*1.17),turn)
   glow(0,0,550,550,'#ffac29a8')
   dot('#4a212f',0,0,262)
   for(let [r,w] of [[262,7],[249,3],[206,8],[182,3],[169,10],[106,6],[88,2]])ring(gold,r,w)
   ring(pearl,261,2)
   for(let j=0;j<60;j++){
    push(0,0,1,j*PI/30)
    rect(pearl,-1.5,241,3,12)
    if(j%5===0){
     path(gold,'M-7 -95L-12 -202L-32 -238L-9 -239L0 -291L9 -239L32 -238L12 -201L6 -95Z','#813a23')
     path('#b55320','M0 -100L-7 -207L0 -246L5 -210Z')
     dot(pearl,0,-233,7);dot(pearl,0,-122,4)
     dot('#9c4426',0,-182,13);dot(gold,0,-182,7)
     line(gold,5,'M11 -213Q40 -262 66 -223Q50 -201 34 -215Q30 -230 47 -229')
    }
    pop()
   }
   g.rotate(-turn*2.2)
   for(let j=0;j<12;j++){
     push(0,0,1,j*PI/6)
     path('#f69631','M0 -61Q-64 -107 -4 -160Q2 -132 22 -112Q43 -87 0 -61Z',pearl,2)
     path('#8f2924','M0 -67Q-31 -98 -7 -137L-3 -99Q6 -110 17 -101Q2 -97 0 -67Z')
     pop()
   }
   ring(pearl,37,6);ring(gold,30,8);dot(sun,0,0,22)
   pop()
 }
 function wing(t,side){
   // Each flight feather pivots and bends from a different socket.
   push(side*158,217,side,0,1)
   for(let layer=0;layer<3;layer++){
    const count=15-layer*2
    for(let i=count-1;i>=0;i--){
      const f=i/(count-1),spread=E((t-.26-f*.36-layer*.05)*1.14)
      const v=sin(5*t+i*.45+side*.3),theta=.97*(1-spread)+spread*(-.87+f*1.24+.08*v)
      push(173-151*f,6-105*(1-f),(.17+.83*spread)*(1-layer*.27),theta)
      const length=546+104*(1-f)-159*f*f+17*v
      const curve=-81+55*sin(3*t+i*.2)
      const tip=curve-71+v*14
      path(layer===0?'#67c3cf':layer===1?'#93f3e8':'#e1ffdd','M-62 7C56 -88 291 -82 '+length+' '+tip+'Q478 8 340 5L371 16Q237 37 129 39L177 53Q61 69 -62 7Z','#175368',3)
      path(layer===0?'#36869f':'#45b3c7','M-57 8Q161 -7 273 -21L233 -7Q373 -22 '+(length-39)+' '+(tip+34)+'Q407 8 198 17L242 29Q77 43 -57 8Z')
      path(pearl,'M16 1Q225 -30 '+(length-26)+' '+(tip+11)+'Q301 -24 16 1Z')
      line('#d7fff3',2.6,'M130 -15L183 -47M192 -21L224 -44M256 -35L276 -61')
      pop()
    }
   }
   pop()
 }
 function beads(x,y,n,r,theta=.3){
  push(x,y,1,theta)
  for(let i=0;i<n;i++){
   const X=(i-(n-1)*.5)*r*1.56,Y=6*cos(i*PI/n)
   dot(ink,X,Y,r+2);dot('#713522',X,Y,r);dot('#b65d1d',X+2,Y-3,r*.72);dot(gold,X+3,Y-5,r*.37)
  }
  pop()
 }
 function jivaka(t){
   const h=E((t-.13)*1.11),breath=sin(t*3),light='#ffbe63',shade='#93422b',mid='#cf7436'
   // The airborne gold ribbons frame his shoulders.
   for(let s of [-1,1]){
    push(130*s,252,s,.21*sin(t*3),1)
    const bend=99*sin(4*t+.1*s)
    path('#d97321','M0 10C343 -299 480 '+(141+bend)+' 678 '+(65+bend)+'C469 '+(211+bend)+' 350 -143 0 130Z',pearl,4)
    path('#ffcc43','M8 76Q262 -144 449 12Q183 -99 6 108Z')
    pop()
   }
   // Neck, trapezius, deltoids and chest.
   path(mid,'M-79 48Q-58 123 -173 134Q-269 135 -264 229L-198 312L-135 292L-113 565H148L166 327Q208 245 253 244L228 147Q134 139 85 98L64 32Z',ink,7)
   path(light,'M-244 187Q-209 127 -110 149L-75 105L-22 207L-155 174L-236 224ZM-174 209Q-91 160 -17 231L-6 290Q-99 321 -174 265Z')
   path(shade,'M-83 72L81 85L13 178L2 236L-51 159L-52 180L-78 136ZM-191 211L-160 275Q-75 311 -16 283L-74 321L-124 298L-104 354L-186 307Z')
   line('#5c2229',4,'M-19 203L-1 278M-151 203Q-82 169 -20 222M-116 267Q-77 290 -61 279')
   // Arm and herb sprig. The shoulder turns before the wrist extends.
   push(-193,203,1,.89-.97*h)
   path(mid,'M-5 -44Q-50 -88 -126 -26L-179 38L-136 100Q-48 111 29 39Z',ink,5)
   path('#e5a04f','M-61 -45L-23 -42L-103 27L-118 5Z')
   path(shade,'M-142 43L-67 26L-79 57L13 13L-3 65L-83 93Z')
   push(-119,57,1,-.58+.37*h)
   path(mid,'M-25 -206Q-76 -99 -51 -1L-26 37Q13 67 44 18Q77 -47 24 -203Z',ink,5)
   path(light,'M-30 -164Q-54 -54 -18 1L-4 -9L-14 -142Z')
   path(shade,'M12 -137L34 -108Q70 1 12 29L-3 -2L19 -34Z')
   push(0,-198,1,-.12*breath)
   line('#064543',8,'M-6 28Q29 -66 61 -204M13 -48L-39 -141M34 -89L93 -141')
   for(let i=0;i<9;i++){
    const side=i%2?1:-1
    push(8+i*6,-41-i*13,side*(1-i*.05),.11*breath,1)
    path('#247969','M0 2Q43 2 59 -56Q17 -48 0 2Z',ink,2)
    line('#c0eb7d',2,'M0 0L43 -37')
    pop()
   }
   for(let k=0;k<3;k++){
    const x=[-37,58,93][k],y=[-141,-201,-139][k]
    for(let j=0;j<10;j++){
     dot('#522969',x+sin(j*4)*7,y-j*4,10,8)
     dot('#c4a0ff',x-3+sin(j*4)*7,y-3-j*4,5,3)
    }
   }
   path(mid,'M-34 27L-41 -11L-15 -43L29 -38L49 -12L26 38Z',ink,5)
   for(let i=0;i<4;i++){
    push(-22-i*5,-37+i*13)
    path(light,'M-8 5L7 -5L35 0L48 17L31 14L8 11L-3 24L-15 21Z',ink,3)
    pop()
   }
   path(mid,'M37 28L46 -15Q41 -37 25 -30L8 -9Q14 1 30 -5L12 24Z',ink,3)
   beads(1,44,7,8,.05);beads(2,61,8,8,-.18)
   pop();pop();pop()
   // Peacock sash and its enamel gold-edged ocelli.
   path('#143d64','M67 105Q269 83 266 248L187 394L252 707L-216 619L-153 377Q91 334 67 105Z',ink,7)
   path('#1e9d96','M89 107Q142 228 -112 365Q155 321 119 144L157 109Z')
   path('#45d2ba','M155 140Q191 316 -147 381Q65 369 138 300L108 347Q209 266 155 140Z')
   line(gold,8,'M71 116Q87 306 -159 373L-185 421M164 105Q254 331 -141 425')
   for(let i=0;i<5;i++){
     const a=i*.41
     push(179*cos(a)-18,154+222*sin(a),1,.8*a)
     dot('#062944',0,0,17,28);dot(gold,0,0,15,22);dot('#198e94',0,0,13,17);dot('#3c2460',0,3,8,12)
     pop()
   }
   // Relaxed, upturned palm on the other arm.
   push(226,241,1,.45-.54*h)
   path(mid,'M-36 21L-23 -36Q61 -26 105 52L193 92L182 149Q35 150 -36 21Z',ink,6)
   path(light,'M-21 -21Q47 -12 109 72L179 103L99 93L58 55Z')
   path(shade,'M21 58L99 104L110 128L185 122L171 146Q81 147 21 58Z')
   path(mid,'M172 100L211 75L250 40Q269 41 259 57L237 82L279 75L307 45Q319 34 322 46L307 84Q284 125 229 135L175 143Z',ink,4)
   line(ink,4,'M254 99L279 96L304 64M260 117L284 109L313 76M219 97L233 83')
   beads(161,111,7,9,1.78);beads(181,113,7,8,1.7);pop()
   // Prayer beads and pendant.
   for(let i=0;i<=24;i++){
    const v=i/24,x=193*v-100,y=136+161*sin(PI*v)
    dot(ink,x,y,11);dot('#853d22',x,y,8);dot(gold,x-3,y-4,3)
   }
   dot(gold,-3,313,24);dot('#7b3125',-3,313,17);dot('#24b29a',-3,313,11)
   // Aloft, still at the centre of the moving wheel.
   push(0,14-27*h+2*breath,1,-.054+.036*h)
   dot('#1a1628',0,-108,57,45);dot('#363249',-7,-126,36,23)
   line(gold,10,'M-38 -97Q-3 -115 42 -95')
   path(ink,'M-107 -3Q-119 -114 -8 -110Q94 -124 99 -17Q116 42 168 55L117 56Q154 94 196 78Q179 132 89 109L153 156L52 121L0 144L-121 129L-195 156Q-175 140 -141 85L-203 99Q-108 44 -107 -3Z')
   path(mid,'M-82 -15Q-72 -94 -9 -73Q43 -108 84 -38L88 11L102 -7Q121 44 79 46L41 91L-47 94L-87 45Q-127 26 -98 -4L-80 13Z',ink,4)
   path(light,'M-67 -59L-9 -74L0 -10L-15 22L-71 5ZM14 -68L66 -54L48 -28L72 -34L52 14L21 13L38 50L5 38Z')
   path('#833124','M1 -16L17 27L2 40L-12 32L-1 25Z')
   for(let s of [-1,1]){
    push(0,0,s,0,1)
    path('#40394a','M9 -93Q99 -103 90 -18Q61 -60 9 -68L36 -60L9 -67ZM92 52Q109 97 169 87L130 99L158 115Q109 116 78 85Z')
    path(ink,'M9 -8L28 -10L71 -29L60 -6L48 3L20 3Z')
    const q=E((t-1.24)*4)
    if(q>0){
     push(39,2,1,0,q)
     path(pearl,'M-23 2Q-10 -12 20 -7L12 2Q-6 10 -23 2Z')
     dot(orange,-3,-2,8);dot(sun,-3,-3,5);pop()
     glow(39,3,81,26,'#ffd44899')
    }
    line('#702d28',3,'M23 14L49 12L65 2M37 18L50 17')
    dot(gold,92,41,8);dot(pearl,92,56,5)
    pop()
   }
   path(ink,'M-87 21L-55 66Q-17 24 0 43Q17 25 55 66L87 23L75 99L107 147L44 127L-1 179L-42 127L-91 147L-69 102Z')
   path('#463044','M-53 67L-16 44L-39 76L0 116L47 74L28 103L55 98L30 123L5 161L14 128L-15 142L-9 124Z')
   path('#c07b40','M-26 73L-6 63L19 67L27 72Z')
   path('#c23413','M-6 -68H6L4 -21L0 -9L-5 -21Z')
   dot(pearl,0,-28,5);pop()
 }

 function reveal(t){
   rect(gradient(0,900,'#100e2d','#442141','#180e28'))
   const s=E((t-1.38)/.94),w=E((t-.04)*2),final=E((t-2.33)*1.62)
   glow(800,409,975,672,'#2568afc9')
   rays(t,800,397,.55+.4*final,sky)
   const scale=2.19-.51*w-.815*s+.06*final
   push(800+231*final,395-77*s-7*sin(t*3),scale,-.036*(1-s))
   wheel(t)
   for(let side of [-1,1])wing(t,side)
   if(w>0){
     push(0,166*(1-w),1)
     g.globalAlpha=w
     jivaka(t)
     pop()
   }
   pop()
   if(t>1.24&&t<1.88){
     const s=E((t-1.24)*3.5)
     glow(800,370,938,18*E(s),'#fff1aaea')
     glow(800,370,880,187,'#ff8d3446')
   }
   burst(t+.4,856,382,1.14,sky)
   if(final>0){
     push(540,1243-594*final,1.34-.38*final,.21*(1-final))
     doctor(t,1);pop()
     burst(.2+t,305,324,1.08)
     glow(315,311,319,419,'#ff8b5140')
   }
   if(t>1.6){
    // Loose covert feathers over the two figures during the final hold.
    for(let i=0;i<28;i++){
      let a=(N(i)+t*.43)%1
      push(N(i+51)*1870-165+119*sin(t*3+i),1225-1576*a,.18+.87*N(i),t*2.24+i*1.3)
      path(i%4?sky:pearl,'M0 0Q-14 -13 -48 -4L-38 -13Q-61 -6 -94 25Q-38 14 0 0Z')
      line('#649cba',1,'M-90 23Q-24 -4 19 -2')
      pop()
    }
   }
   fade(pearl,1-E(t*4.9))
   if(t>4.1)fade(pearl,E((t-4.1)*3.6))
 }
 let frame,stopped=false,elapsed=0,last=0,cue=0
 const cues=[[1.12,'gasp'],[2.66,'chime'],[4.035,'gasp'],[5.11,'chime']]
 const shots=[[0,strike],[1.12,gaze],[2.66,reveal]]
 function stop(){stopped=true;cancelAnimationFrame(frame);skip.onclick=null}
 function finish(){if(!stopped){stop();finished()}}
 function tick(ms){
   if(stopped)return
   if(document.hidden||(typeof paused!=='undefined'&&paused)){last=ms;frame=requestAnimationFrame(tick);return}
   if(last&&ms-last<1000/30-2){frame=requestAnimationFrame(tick);return}
   elapsed+=last?Math.min(.09,(ms-last)/1000):0;last=ms
   if(elapsed>=7.04){finish();return}
   while(cue<cues.length&&elapsed>=cues[cue][0])sound.fx(cues[cue++][1])
   let k=shots.length-1
   while(elapsed<shots[k][0])k--
   const [start,shot]=shots[k]
   g.lineJoin='round';g.lineCap='round'
   shot(still?[.32,.76,elapsed>5.27?3.69:1.86][k]:elapsed-start)
   if(!still){
     rect(gradient(0,900,'#03020f7d','#03020f00','#03020f8f'))
   }
   rect(ink,0,0,1600,56);rect(ink,0,844,1600,56)
   frame=requestAnimationFrame(tick)
 }
 skip.onclick=finish
 tick(performance.now())
 return {stop,action:finish}
}
