// Gaslight. Seven shots on a single, skippable film clock. Draw the action
// on twos and move rain and camera between cels. All coordinates are 1600×900.
function coldOpen(container,finished){
 const canvas=document.createElement('canvas'),skip=document.createElement('button')
 canvas.width=1600;canvas.height=900;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%'
 canvas.setAttribute('aria-label','Whitechapel in 1888. Footsteps in the rain. A woman runs under a dying gas lamp. A gloved hand reaches for her.')
 skip.style.cssText='position:absolute;bottom:0;right:1rem;height:3.6rem;padding:0 1.4rem;font-size:1.12rem;font-weight:600;letter-spacing:.17rem;color:#f0dcc8'
 skip.textContent='Skip   ▸▸';skip.setAttribute('aria-label','Skip')
 container.replaceChildren(canvas,skip)
 const g=canvas.getContext('2d',{alpha:false}),{sin,cos,PI,abs,floor}=Math,still=typeof prefs!=='undefined'&&prefs.motion
 const black='#080717',night='#171328',blue='#373152',gold='#ffb669',milk='#fff0ce',cherry='#9a3546'
 const unit=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=unit(x),x*x*(3-2*x))
 const noise=i=>{const f=sin(43.132*i+33.71)*39817.29;return f-floor(f)}
 function enter(x=0,y=0,s=1,a=0,sy=s){g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(s,sy)}
 function leave(){g.restore()}
 function rect(c,x=0,y=0,w=1600,h=900){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(c,x,y,w,h=w){
   g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fillStyle=c;g.fill()
 }
 function path(c,d,edge,w=3){
   const p=new Path2D(d)
   if(c){g.fillStyle=c;g.fill(p)}
   if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke(p)}
 }
 function line(c,w,d){path(null,d,c,w)}
 function poly(c,...p){
   g.beginPath();g.moveTo(p[0],p[1])
   for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
   g.fillStyle=c;g.fill()
 }
 function blend(a,b,...colors){
   const f=g.createLinearGradient(0,a,0,b)
   colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c))
   return f
 }
 function glow(x,y,w,h,c){
   enter(x,y,w,0,h)
   const f=g.createRadialGradient(0,0,0,0,0,1)
   f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00')
   rect(f,-1,-1,2,2);leave()
 }
 function veil(c,v){if(v>0){g.save();g.globalAlpha=unit(v);rect(c);leave()}}
 function rain(t,speed=0){
   g.beginPath()
   for(let i=0;i<157;i++){
    const r=noise(i+11),x=(noise(i)*2500+200000-(194+speed)*t)%1950-90,y=(noise(i+734)*1360+(698+530*r)*t)%1100-70
    g.moveTo(x,y);g.lineTo(x-(14+speed*.024)*r,y+48*r)
   }
   g.lineWidth=1.6;g.strokeStyle='#c5d0fc44';g.stroke()
 }
 function mist(t,y,a){
   g.save();g.globalAlpha=a
   for(let i=0;i<9;i++){
    const x=(noise(i)*2480+t*(27+i*4))%2600-500
    glow(x,y-86*noise(i+20),420+260*noise(i+109),45+i*11,i%3?'#beb0df66':'#ffbd9b4d')
   }
   g.restore()
 }
 // The hands here, in the contract scene and at the clock gate tell the same time.
 function steeple(x,y){
   enter(x,y)
   const stone='#373048'
   rect(stone,-67,-64,134,988)
   poly(stone,-81,-63,-50,-100,0,-209,50,-100,81,-63)
   rect(stone,-2,-234,4,58);rect(stone,-12,-221,24,4)
   for(const i of [-1,1]){
    rect(stone,i*68-8,-85,16,958)
    poly(stone,i*68-10,-85,i*68,-137,i*68+10,-85)
    rect('#524260',i*66-3,-61,6,955)
   }
   for(const h of [-66,66,72])rect('#28203c',-80,h,160,5)
   dot('#24192c',0,0,52);dot('#f6b86d',0,0,46);dot('#cb775b',0,0,41);dot('#ffe4a5',0,0,34)
   for(let i=0;i<12;i++){enter(0,0,1,i*PI/6);rect(stone,-1.5,-43,3,10);leave()}
   for(let [rad,l] of [[17*PI/30,34],[11.283*PI/6,26]]){
     enter(0,0,1,rad);poly(black,-3,8,-2,-l+5,0,-l,3,-l+5,3,8);leave()
   }
   for(let i=-1;i<=1;i++){rect('#241935',i*28-9,103,18,83);dot('#241935',i*28,103,9,17)}
   glow(0,0,115,106,'#ffbb5b64');leave()
 }
 function street(){
   rect(blend(-40,750,'#15142f','#51466c','#bb807a','#201831'),-180,-40,1960,1020)
   glow(856,550,600,355,'#ffb66a8e')
   for(let i=0;i<31;i++){
    const x=i*65-145,y=430-noise(20+i)*127
    rect('#554560',x,y,94,255)
    rect('#554560',x+35,y-36,16,49)
    poly('#554560',x,y,x+43,y-57,x+86,y)
   }
   steeple(883,303)
   const road=blend(525,900,'#be847a','#514769','#18172b','#100e21')
   rect(road,-180,525,1960,510)
   for(let s of [-1,1]){
     enter(872,529,s,0,1)
     for(let i=0;i<9;i++){
      const x=60*1.41**i,k=x*.0088,w=.47*x,h=-k*(168+noise(i+s*22)*120)
      const a=i<2?'#45334c':i<5?'#2f223e':i<7?'#211931':night
      poly(a,x,h,x+w,h*1.47,x+w,18*k,x,12*k)
      rect(a,x,h,k*24,164*k)
      rect(a,x+w*.77,h*1.36-k*31,15*k,k*86)
      rect(a,x+w*.77-1*k,h*1.36-k*33,17*k,k*4)
      for(let j=0;j<3;j++){
        let y=-47-j*57
        for(let l=0;l<3;l++){
         const b=x+k*(l*17+2),e=b+k*8,u=b*.0088,v=e*.0088
         const lit=noise(i*120+j*26+l+s*213)>.71,tint=lit?'#d4825a':'#120f23'
         poly(tint,b,y*u,e,y*v,e,(y+28)*v,b,(y+28)*u)
         rect(a,(b+e)*.5,y*v,k,35*v)
         poly(a,b,(y+8)*u,e,(y+8)*v,e,(y+10)*v,b,(y+10)*u)
         poly('#523852',b-k,(y+28)*u,e+k,(y+28)*v,e+k,(y+30)*v,b-k,(y+30)*u)
         if(lit)glow((b+e)*.5,(y+13)*u,11*k,25*k,'#ff974048')
        }
       }
      poly('#533951',x,h,x+w,h*1.47,x+w,h*1.47+2*k,x,h+2*k)
      poly('#553951',x,-63*k,x+w,-93*k,x+w,-89*k,x,-60*k)
      rect('#100d1c',x,0,w,k*14)
     }
     poly(night,70,9,1150,146,1150,450)
     poly('#786181',70,12,1130,412,1130,445)
     leave()
   }
   for(let i=0;i<280;i++){
    let t=noise(i+406),x=820+1550*(noise(i+91)-.45),y=534+t*t*436
    rect(i%7?'#bc9ece39':'#15122e',x,y,(5+72*noise(141+i))*(t+.23),1+3*t)
    if(i<120)rect('#ffb97482',850+78*t*(2*noise(i)-1),y,34*t,2)
   }
   for(let i=0;i<8;i++){
     enter(836+i*26,260,1.3,.06*i)
     line('#231530',1.6,'M-934 -408Q0 263 920 -260');leave()
   }
   glow(868,507,315,175,'#d3927180')
 }
 // Victorian lantern with iron crown, lit panes, burners and ladder stops.
 function lamp(x,y,k,light){
   enter(x,y,k)
   glow(0,32,316,305,light?'#ff9c4d74':'#46487344')
   if(light)poly(blend(30,540,'#ffbd6b40','#ffb16612','#ffb16600'),-51,48,-316,541,381,541,51,48)
   rect(black,-12,65,24,1100);rect('#492e44',-11,67,4,1100)
   for(let [h,w] of [[114,32],[126,21],[139,17],[408,21],[414,25],[419,27],[501,33]])rect(black,-w,h,w*2,6)
   rect(black,-25,421,50,575)
   rect(black,-85,144,170,6)
   for(let s of [-1,1]){
    dot(black,86*s,147,8)
    enter(0,0,s,0,1);line(black,5,'M6 203Q15 157 52 147C27 122 25 169 49 164');leave()
   }
   path(black,'M-63 -63L-32 78L-19 97H19L32 78L63 -63L21 -107H-21Z')
   rect(black,-68,-65,136,9);rect(black,-29,-104,58,7)
   dot(black,0,-113,10,13);poly(black,-7,-114,0,-151,7,-114)
   path(light?blend(-61,70,'#ff8f44','#fff0ac','#ffb154'):'#34324a','M-55 -53H53L25 68H-25Z')
   path(black,'M-14 -56L-7 71H-13L-22 -56ZM-34 67L-21 114H21L34 67Z')
   path('#ab6151','M-58 -67L-22 -98H-17L-25 -67ZM-64 -62H11L-53 -59ZM-20 87L-27 71H13Z')
   line('#65334a',3,'M9 66V31M-2 33H18')
   if(light){
    glow(10,0,53,59,'#fff5cd');path('#fffde2','M1 30Q-7 19 9 -25C6 1 36 13 16 30Z')
    glow(7,0,143,145,'#ffb35980')
   }
   leave()
 }
 function type(t,size,x,y,c,spacing=4,font='Georgia',align='left'){
   g.font=size+'px '+font;g.fillStyle=c;g.textAlign=align;g.letterSpacing=spacing+'px';g.fillText(t,x,y)
 }
 function establish(t){
   const lit=still||![6,7,14,29,30,34].includes(floor(t*10))
   enter(860,530,1+.04*t);g.translate(-860,-530)
   street()
   lamp(748,471,.22,true);lamp(1034,423,.32,true);lamp(557,380,.54,true)
   mist(t,560,1)
   lamp(1208+14*t,298-9*t,1.32,lit)
   for(let i=0;i<56;i++){
    let u=noise(56+i)
    rect(lit?'#ef955496':'#9d90ba74',1118+128*noise(200+i),683+u*178,25+39*noise(515+i),1.4+u*2)
   }
   mist(t+23,738,.65)
   leave();rain(t)
   rect(blend(384,912,'#0c071100','#09071acb','#09071afb'),0,384,1600,531)
   enter(130,650-14*ease(t/4))
   g.globalAlpha=ease((t-.46)*1.8)*ease((4.02-t)*2.1)
   type('LONDON   /   31 AUG 1888',23,7,-57,gold,7,'Helvetica Neue, Arial')
   type('Whitechapel',97,0,51,milk,1)
   leave()
   veil(black,1-ease(t*1.35))
 }

 // Layers of railings and distant lit windows travel on different planes.
 function chase(t,low=false){
   rect(blend(0,900,'#111326','#614365','#302743'))
   enter(0,low?-182:42)
   for(let i=0;i<9;i++){
    const x=i*319-t*518%319-319
    rect(i%3?'#261931':'#1e1830',x,-130,302,882)
    rect('#52314a',x+7,-96,7,861)
    for(let j=0;j<2;j++){
     let y=j*353+34
     rect(black,x+33,y,230,299)
     for(let u=0;u<2;u++)for(let v=0;v<3;v++){
      const lit=(i+floor(t*518/319)+j*3)%5<2
      rect(lit?'#ca7053':'#42304e',x+41+104*u,y+8+92*v,90,81)
      if(lit)glow(x+84+104*u,y+46+92*v,196,213,'#fca46048')
     }
     rect('#472c49',x+23,y+296,262,18)
    }
   }
   for(let i=0;i<19;i++){
    const x=i*109-t*1180%109-122
    rect('#120f22',x,435,13,286);poly(black,x-12,435,x+5,369,x+25,435)
    dot(black,x+6,451,12,8)
   }
   rect(black,-100,472,1830,9);rect(black,-100,671,1830,26)
   mist(t,650,1);leave()
   glow(1920-(t*1172)%2440,264,440,701,'#ffc16ab2')
   if(!low)for(let i=0;i<61;i++){
    const x=(noise(i)*3000+29600-2695*t)%2490-504
    rect(i%2?'#fbd3a52e':'#0a081645',x,62+noise(i+11)*784,48+275*noise(i+20),2+i%6)
   }
 }
 function wetPaving(t){
   rect(blend(484,884,'#40324e','#937893','#28243d','#0c0d22'),0,484,1600,469)
   rect('#17132b',0,490,1600,17)
   for(let i=0;i<150;i++){
    const a=noise(i),b=noise(i+80),x=(a*2590+29000-t*1130*(.76+b*.5))%2330-400
    rect(i%5?'#24244181':'#eec79baa',x,519+342*b,26+241*noise(i+165),1+(i%4)*2.5)
   }
   for(let i=0;i<22;i++){
    let x=1522-t*1115%2240+178*(noise(9+i)-.5)
    rect('#ffbb75ac',x,549+noise(i)*257,144,2+i%6)
   }
 }
 function heel(t,far){
   // In contact the planted boot moves at the same speed as the paving.
   const u=(t/.554+(far?.5:0))%1
   const sweep=ease((u-.35)/.65),rise=ease((u-.28)/.275)*ease((1-u)/.42)
   const x=1014-618*u+618*sweep-310*rise
   const a=1.19*rise-.13*sin(PI*unit((u-.74)/.26))
   const y=642-128*rise-144*Math.max(0,sin(a))
   const rim=far?'#624052':'#ffa466'
   poly(far?black:night,x-29,y-5,x+70,y,1088,143,803,133)
   dot('#0a0b2059',x+28,729,214-72*rise,15)
   enter(x,y,1,a)
   path(far?'#110e21':'#2a1d33','M-110 -334Q-37 -369 64 -325Q87 -225 54 -107Q37 -39 98 -10Q172 8 185 42Q200 81 146 83L90 83Q63 77 30 52Q17 40 -2 44L-8 83H-57Q-37 37 -59 3Q-71 -14 -42 -55Z',black,7)
   path(black,'M-92 -293Q-48 -256 -43 -202L-8 -30L-36 -44Q-13 -21 4 -16L-32 -9Q33 -4 70 36Q100 64 174 58L187 71L114 81Q79 84 46 56Q-19 14 -7 79H-56L-50 25Q-77 -30 -46 -54Z')
   path(far?blue:'#784255','M12 -305L52 -300Q75 -231 38 -105Q35 -40 102 -6C45 -10 25 -33 21 -76Q39 -218 12 -305Z')
   path(rim,'M73 -14Q124 -3 151 16Q103 2 73 -14ZM156 16Q188 29 178 51L168 37ZM-43 -56L-18 -18L-46 -34Z')
   line(rim,4,'M-42 -319L-15 -119Q-8 -54 17 -37M20 -8Q76 2 72 40M-11 23Q9 15 46 33')
   for(let j=0;j<6;j++){
    dot(rim,11,-169+24*j,4)
    line(black,5,'M11 '+(-169+24*j)+'l33 -9')
   }
   if(!far)line('#ffc283',3,'M-57 79H-9M63 62Q128 98 183 65M65 -207L45 -103Q42 -51 69 -31')
   leave()
   if(u<.57){
    const k=u/.57
    enter(1014-u*618,725)
    g.globalAlpha=1-k
    for(let i=0;i<23;i++){
     const s=i%2?1:-1,d=75+k*(160*noise(i)+160),h=k*(1-k)*(580*noise(i+3)+50)
     poly(i%3?'#e4ccdf':'#a2a3ce',s*d,-h,s*(d-15),-h+8,s*(d-58),-h+59)
    }
    dot('#e6d6dc',88,0,136+86*k,6)
    leave()
   }
 }
 function feet(time){
   const t=floor(time*15)/15
   const step=2*PI*t/.277
   chase(time,true);wetPaving(time)
   heel(t,true);heel(t,false)
   enter(928,347-32*cos(step-2),1,.075*sin(step))
   path('#30182f','M-719 -531H159L289 33Q253 3 191 52Q131 89 117 83Q74 91 47 143Q10 167 -66 103Q-105 183 -222 85Q-288 113 -378 53Q-470 62 -585 12Q-669 33 -745 -30Z',black,6)
   path('#651e36','M-755 -521H201C144 -223 311 -95 302 21C263 1 197 34 166 74Q141 63 103 52Q44 16 -21 92Q-147 39 -195 80Q-278 27 -366 39L-491 -16Q-647 32 -799 -95Z',black,7)
   path('#a63943','M110 -474Q131 -193 265 -72L304 4L238 21Q227 -35 173 -65Q142 -100 91 -256Q88 -153 125 -54Q90 -79 28 -207L75 -34Q-48 -181 -81 -428Z')
   path('#21162c','M-816 -96Q-426 -63 -165 -474Q-294 -174 -501 -43Q-294 -114 -133 -371Q-224 -121 -338 -44Q-227 -119 -117 -259Q-179 -55 -289 44L-469 -11L-614 -4Z')
   path('#351631','M-81 -343Q-194 -101 -225 -12L-106 -61L-172 45L-42 34L-79 20L-12 -3L22 17Q-80 -117 -81 -343Z')
   line('#d36551',7,'M-640 -56Q-555 -23 -494 -40L-361 1Q-313 -19 -192 47Q-123 16 -19 56Q45 -13 153 38Q209 -16 294 -12')
   line(gold,4,'M161 40Q220 -12 298 -7M135 -242Q246 -138 275 -83')
   leave()
   rain(time,1240)
   const pole=2860-time*2210
   rect(black,pole,0,187,900)
   rect('#41273a',pole+153,0,9,900)
 }

 // Wind pulls the pins out of the woman's bun. The ringlets and the
 // earring have different lag from her stride. Pose is drawn in profile.
 function portrait(time){
   const t=floor(time*15)/15
   const step=2*PI*t/.277,u=sin(step),v=sin(step*.5)
   const ink='#1a1024',skin='#ffc592',hair='#29172c',umber='#602238'
   chase(time)
   enter(947-84*time,405+24*u,1.08+.21*time,.04*u-.034)
   // Silk train, long curls and the torn hair ribbon.
   for(let j=0;j<4;j++){
     enter(-191,-57+j*28,1-.1*j,-.025*sin(7*t+j))
     const a=89*sin(t*8-j)
     path(j%2?umber:'#281329','M40 -90 C-259 -66 -242 '+a+' -502 39 Q-659 91 -910 '+(-11-a)+' Q-644 81 -494 66 C-320 67 -199 196 12 71Z',ink,4)
     line(j%2?'#cb4f43':'#7f2d40',3,'M-7 -65 C-259 -24 -242 '+a+' -502 51')
     leave()
   }
   enter(-292,-77,1,.12*sin(6*t))
   path('#a33041','M30 -70Q-88 -3 -231 -19Q-480 -39 -681 -113Q-538 -24 -495 -11L-606 21Q-148 50 52 -3Z',ink)
   path('#e15f46','M-19 -29Q-190 24 -420 -28L-392 -32Q-179 -1 -87 -18Z')
   leave()
   path('#872d42','M-151 124L-56 159Q-70 246 178 313L346 747H-908Q-623 303 -322 247Z',ink,5)
   path('#301932','M-167 155Q-179 302 -69 326L-117 420L69 528L-478 592Q-399 384 -229 274L-319 254Z')
   // Upturned collar and a row of ivory pleats.
   path('#c65c4e','M-67 53Q-102 191 -159 264Q-62 340 65 283Q28 204 52 127Z',ink)
   path('#723142','M-77 140Q-14 177 43 166L46 242L-84 202Z')
   path('#f9dab3','M-210 120Q-143 167 -125 170L-94 168L-75 191L-43 185L-14 206L23 191L50 200L54 227L84 215L91 256L121 244L106 298L173 339L-124 480Z',ink,4)
   path('#ac6c68','M-165 191L36 278L-2 217L52 275L52 229L73 299L101 255L91 318L29 393L-136 343Z')
   line('#86384a',4,'M54 283L92 301M47 289L89 309M-119 219L-28 236')
   path(cherry,'M-95 302L175 367L286 575L52 558L-152 389Z',ink,4)
   path('#451831','M-207 169Q-92 193 27 286L-12 319L74 374L-48 406L-216 263Z',ink)
   // Distinctive brooch. An orange match flame in a gilt bezel.
   enter(101,326,1,-.38)
   dot(ink,0,0,39,49);dot('#e9985b',0,0,35,46);dot('#733142',0,0,29,41)
   path(milk,'M-14 19Q-19 0 2 -28Q2 -9 13 -13Q14 6 8 16Q9 7 -2 2Q-4 18 -14 19')
   dot(milk,-14,-22,4);leave()
   // Cheek and jaw, lit by the lantern.
   path(skin,'M-154 -186C-81 -279 108 -252 168 -186Q209 -151 190 -74L185 -24L202 19L258 62Q263 72 225 81L219 95L200 105L202 123L212 127L199 136Q205 173 178 192Q114 222 31 184L-21 150L-63 129L-118 107Q-214 39 -154 -186Z',ink,4)
   path('#d86e58','M-139 -120L56 -223L125 -168L164 -184L151 -137L187 -99L84 -49L148 -120L71 -98L81 -68Q14 -25 -14 52L46 -12Q-10 94 -33 116L20 174Q0 159 -14 153Q76 208 154 196L68 204L-92 132L-155 100Z')
   path('#a8464b','M-112 15L-50 -36Q-97 76 -58 115L-12 158Q-53 113 -104 119Z')
   path('#f99169','M174 12Q174 43 200 67L220 58L214 73L195 82L206 93L237 74L215 71L193 64Z')
   path('#fff1be','M192 -133L186 -19L208 25L256 62L244 62L192 30L177 -20ZM211 138Q208 201 118 198L176 181Q196 171 198 140Z')
   path('#e87559','M201 136Q219 91 196 99Q162 103 155 135Q163 124 193 136Z')
   path('#3a1326','M218 96Q180 93 157 133Q182 118 206 126L202 109Z')
   path(milk,'M180 107L214 98L207 104Z')
   line(ink,2,'M207 136Q197 144 181 142M209 80L199 76')
   for(let i=0;i<5;i++)line('#ef966b',2,'M'+(46+i*9)+' '+(66-i*4)+'l23 -16')
   // Brow, eye opening and weighted lashes.
   path(ink,'M12 -68Q36 -94 104 -99Q156 -103 172 -117Q164 -96 96 -89Q31 -80 12 -68Z')
   enter(110,-7,1,0,1-.95*ease(1-abs(t-.91)*12))
   path('#fff0d8','M-71 11Q-30 -58 58 -22L45 15Q9 60 -71 11Z')
   path('#c98682','M-71 11Q-30 -58 58 -22L56 -6Q16 -35 -71 11Z')
   const h=22-24*ease((t-1.58)*4)
   dot('#442139',h,1,23,34);dot('#8e4a38',h+1,3,19,30)
   path('#dfa146','M'+(h-15)+' 13q12 14 31 -4q-6 35 -31 4')
   dot(ink,h+3,-4,13,23);dot('#fffcf2',h-7,-11,8);dot(milk,h+10,16,4)
   path(ink,'M-78 18L-95 -8L-75 1L-86 -25L-63 -10Q-11 -62 63 -22Q-24 -45 -78 18Z')
   line('#7e3640',2,'M-65 -16Q-17 -65 52 -30M-50 34Q-5 62 33 30')
   path(ink,'M-42 32L-59 38L-48 28L-57 23L-13 40Z')
   leave()
   dot('#ffefcb',71,42,13,3)
   const tear=ease((t-1.36)*1.22)
   if(tear>0){
    enter(66-143*tear,43+6*tear-69*tear**3,1-.33*tear,.98*tear**2)
    dot('#ffedca',0,0,6,4)
    path('#ffefca96','M-5 1Q-9 -5 43 -4Q8 -1 -5 5Z')
    leave()
   }
   path('#fde6bb','M50 43Q16 38 -26 27Q26 49 53 48Z')
   // The loose waves are separate cels from the face.
   path(hair,'M-107 108Q-138 179 -255 210Q-198 176 -209 158Q-259 200 -326 165L-270 161Q-382 143 -361 56Q-493 -5 -414 -102Q-461 -220 -307 -219Q-190 -352 -33 -323C43 -350 175 -277 220 -186Q258 -115 186 -53L195 -127Q116 -180 35 -75L-18 -16Q22 -79 10 -97Q-17 -37 -65 8Q-116 38 -107 108Z',ink,5)
   path(umber,'M-432 -84Q-391 -142 -244 -97Q-298 -145 -225 -218Q-247 -131 -176 -100Q-211 -218 -66 -276Q-68 -285 -187 -231C-71 -319 52 -300 146 -239Q72 -278 -20 -239L53 -251Q-155 -161 -97 -46L-178 14L-233 -70L-315 -54Z')
   path('#9e3942','M-164 -156L-154 -224L-143 -216L-133 -233L-120 -226Q-109 -255 -69 -250L-114 -195L-118 -204L-139 -166L-138 -187ZM-369 -178Q-293 -206 -244 -151L-249 -117L-269 -135L-278 -129L-310 -155L-310 -147Z')
   path('#802c3c','M-93 -9C-89 -215 96 -292 170 -199Q143 -189 107 -208Q24 -207 -93 -9')
   path('#e95f47','M99 -280Q175 -242 207 -174Q170 -222 145 -218L151 -232L109 -244L122 -252Z')
   line('#ff9751',4,'M52 -305Q198 -261 219 -174M-50 -285Q-9 -306 40 -298')
   // An amber earring swings below her ear while her head bobs.
   path('#e99671','M-55 48Q-93 -25 -130 -5Q-162 18 -128 71Q-122 90 -84 91L-64 84Z',ink,3)
   line('#8c3a47',4,'M-67 46Q-104 -22 -130 17Q-135 38 -116 51M-111 31Q-93 52 -116 56L-94 70')
   enter(-100,85,1,.37+.24*sin(9*t))
   dot(milk,0,0,10);dot(gold,1,2,6)
   line(gold,3,'M0 4V40')
   path('#f9a647','M0 32Q-27 62 -3 83Q21 66 0 32Z',ink,2)
   path(milk,'M0 41L-4 64L-9 65Z')
   leave()
   // Forelock and two wind-blown strands.
   enter(113,-192,1,.05*u)
   path(hair,'M-24 -17C10 -95 169 -1 119 74Q95 114 51 100Q114 83 79 28Q90 75 34 78Q68 53 52 27Q-13 -9 -67 82Q-42 7 -24 -17Z')
   path('#cd5440','M20 -47Q153 -18 110 68L116 19L99 18L89 -2L90 13L72 -17L36 -22Z')
   line('#ffb962',3,'M47 -41Q169 2 111 85')
   leave()
   path(hair,'M91 -177Q-38 -60 -60 54C-87 202 70 198 84 139C88 184 38 208 -19 179Q-84 142 -85 51Q-78 -137 91 -177Z')
   line(ink,3,'M86 -184Q-21 -54 -32 67Q-46 137 7 151M28 -198Q-125 -136 -158 -29M-249 -184Q-458 -306 -546 -181')
   line('#b74641',4,'M-53 -41Q-88 35 -59 110M-90 -92Q-36 -184 38 -188')
   // The near sleeve drives through the foreground.
   enter(-120+62*v,285-45*cos(step/2),1,-.52*v)
   path('#8b263a','M-324 88Q-264 -20 -181 -47Q-75 -86 -5 -9Q56 67 18 168L153 400L-296 453Z',ink,6)
   path('#411830','M-321 52Q-182 -22 -124 -1Q-152 48 -75 118Q-35 153 -20 86L-20 209L54 334L-375 627Z')
   line('#da614b',6,'M-133 -51Q-10 -64 13 43')
   leave();leave()
   rain(time+1,1440)
   glow(1367,383,558,462,'#ff98442f')
   // Passing foreground railing masks the cut.
   const bar=2227-1263*time
   rect(black,bar,0,127,900)
 }

 function dyingLight(t){
   rect(blend(32,838,'#100e2c','#493657','#e28763'))
   const lit=still?t<.66:t<.34||t>.44&&t<.57||t>.64&&t<.69
   enter(733,385,1+.106*t,-.28+.036*t)
   steeple(493,174)
   for(let i=0;i<6;i++){
    const x=i*110-711
    poly('#221d39',x,-138-i*26,x+123,-193-i*16,x+121,1284,x,1223)
    rect('#17142f',x+43,-274-i*17,42,178)
    for(let j=0;j<6;j++){
     rect((j+i)%7?'#121128':'#ffa367',x+12,-64+j*153,76,120)
     rect(night,x+44,-64+j*153,7,120)
     rect(night,x+11,-12+j*153,76,6)
    }
   }
   line(black,7,'M-1094 -321Q-264 169 943 -269M-1144 -294Q-198 152 943 -269')
   mist(t,381,.9)
   lamp(4,37,3.27,lit);leave()
   rain(t)
   if(!lit)veil('#040416',.58)
   veil(black,ease((t-.82)*5))
 }
 // A hand reflected in the pupil, then seen directly in the reverse angle.
 // Finger lengths, abduction and flex are driven separately as the palm turns.
 function glove(open){
   const ink='#070717',leather='#241d36',fold='#47304b'
   path(ink,'M-132 248L-131 161Q-205 104 -197 8L-186 -130L-121 -154L-107 -206L-23 -213L4 -224L98 -194L153 -100Q187 47 105 169L118 255Z')
   for(let [x,y,angle,bend,len,width] of [[113,-76,.34,.36,.75,.78],[-146,-105,-.31,.27,.76,.84],[38,-136,.11,.17,1.04,.99],[-62,-132,-.13,.21,.99,.98]]){
    const curl=1-open
    enter(x,y,width,angle*(.71+open*.59)+bend*curl,len*(1-.34*curl))
    path(ink,'M-47 46L-51 -35L-45 -111L-49 -146L-43 -195L-38 -276Q-37 -317 -2 -322Q41 -318 42 -280L45 -192L52 -151L47 -104L56 21L44 60Z',ink,4)
    path(leather,'M-38 29Q-40 5 -37 -39L-24 -99L-33 -135L-34 -171L-20 -180L-30 -222L-25 -286Q-23 -311 13 -309L1 -292L-1 -222L7 -201L16 -216L3 -176L24 -182L-16 -155L-1 -150L25 -161L4 -136L15 -98L-5 -39L-2 13Z')
    path(fold,'M-39 -141L-32 -158L-38 -187L-33 -278L-26 -294L-18 -292L-19 -233L-12 -207L-24 -186L-15 -166ZM-42 -47L-25 -84L-37 -112L-25 -118L-18 -77L-30 -39Z')
    path('#e89761','M-45 -182L-38 -274Q-34 -321 5 -319L-19 -303L-32 -274L-35 -234L-39 -218ZM-49 -135L-44 -151L-39 -120L-45 -114Z')
    line('#9c5760',3,'M-29 -190L-16 -196M-43 -159L-33 -165L-27 -161M-38 -101L-35 -88')
    leave()
   }
   path(leather,'M-165 -95L-97 -117L-84 -78L-49 -120L-17 -97L37 -124L21 -96L94 -101L132 -50L88 -41L122 -27L114 9Q42 -3 -26 97L44 -20L-94 62Z')
   path(fold,'M-112 -73L-12 -94L2 -74L67 -94L14 -45L-27 -66L-142 -32Z')
   line('#100c25',8,'M66 -94Q37 -56 82 -47M26 -87L-33 -36M-96 -74L-89 -62M-156 73Q-29 -4 109 16')
   enter(66,67,1,-.06+.17*open)
   path(ink,'M-76 115Q-23 2 48 -43L94 -83Q100 -136 149 -154L219 -189Q253 -201 258 -173L251 -141Q213 -105 207 -68L164 37Q136 112 61 119Z',ink,5)
   path(leather,'M-9 67Q-4 28 88 -57L105 -94L133 -130L203 -170L225 -165L159 -113L144 -49L113 -28L159 -21L126 9L70 19L35 82Z')
   path(fold,'M73 -38L100 -83L126 -121L194 -168L172 -138L132 -97L120 -61L124 -46Z')
   line('#da7e57',5,'M71 -61L93 -82Q110 -141 161 -158L222 -189')
   leave()
   path('#131224','M-136 151Q-48 195 110 154L140 281H-170Z')
   line('#4d3552',8,'M-126 169Q-82 203 49 194M-90 96Q-96 125 -55 144L13 158')
   // A pale cuff and oil-black coat sleeve.
   path('#a57275','M-146 208Q-62 255 120 211L141 304L-152 358Z',ink,6)
   path('#fcbd80','M-146 212L-47 239L-101 240L-122 291L-138 275Z')
   path(ink,'M-186 259Q-82 316 163 247L351 1234H-318Z',ink,8)
   path(leather,'M-185 266L-48 296L-130 301L-188 545L-110 470L-206 842L-264 1001Z')
   line('#cb725b',6,'M-180 260L-210 527')
 }
 function eye(t){
   const dark='#241024',brow='#69243a',skin='#f8a875'
   const look=ease((t-.65)*3.6),blink=ease(t*4.2),panic=ease((t-1.47)*1.58)
   rect(skin)
   enter(818,466,1+.12*t+.32*panic,-.118+.036*t)
   // Slanting shadow of the fringe across the cheek.
   rect(blend(-370,371,brow,'#e28262','#ffcc8f'),-1200,-591,2320,1220)
   path('#9f3946','M-985 -595L1141 -611L566 -389L191 -250L192 -304L-251 -123L-78 -332L-552 -63L-615 372L-961 644Z')
   path('#d96652','M-610 -55L-707 329L-368 91L-380 242L-173 143L-165 193L82 131L-229 204L-359 259L-432 229Z')
   line('#c3564f',5,'M-374 -160Q-143 -337 257 -172M-275 -251Q-92 -339 94 -271M-283 184Q-37 314 252 177')
   path(dark,'M-564 -256Q-381 -286 -179 -285Q50 -284 421 -435Q169 -262 -168 -251Z')
   enter(-5,58-58*blink,1,0,.02+.98*blink)
   const almond='M-443 -106Q-285 -227 -47 -199Q311 -192 421 83Q302 77 216 154Q-94 293 -302 121L-392 29Z'
   path('#fff8e3',almond)
   g.save();g.clip(new Path2D(almond))
   path('#eaac99','M-483 -217Q-32 -457 462 -39L461 119Q245 -111 -53 -93Q-218 -100 -435 32Z')
   // Moving iris under the lid. The reflected palm overtakes the lamp.
   enter(118-167*look+2*sin(t*27),-16+19*look,.98-.15*panic,0,(.98-.15*panic)/(.02+.98*blink))
   dot(dark,0,0,188,229);dot(blend(-114,210,'#3b1b31','#74303b','#d27041','#fbb44f'),0,0,176,218)
   for(let i=0;i<53;i++){
    enter(0,0,1,i*2*PI/53)
    poly(i%3?'#ffba6036':'#7a193963',-2,95+67*noise(i),5,178,11,127)
    leave()
   }
   path('#ffa341','M-132 75Q-12 205 130 68Q59 185 -2 184Q-91 178 -132 75Z')
   dot('#171126',0,0,107-27*panic,166-34*panic)
   dot('#0a091b',0,-20,74-23*panic,113-33*panic)
   enter(-46,-48,.38-.15*look)
   lamp(0,0,1,true)
   leave()
   if(t>.7){
    enter(-61+63*look,153-98*panic,.07+.14*look+.17*panic,-.29)
    glove(look);leave()
   }
   dot(milk,-87,-89,39,34);dot(milk,-133,-55,13)
   dot('#fffcb6',79,105,24,14);dot(milk,45,130,12,8);dot(milk,130,43,8)
   line('#f4e3d0',5,'M82 -105Q123 -72 129 -36')
   leave()
   g.restore()
   path(black,'M-482 -48L-560 -151Q-485 -117 -439 -126Q-514 -181 -524 -235Q-449 -184 -402 -174L-429 -227L-363 -197Q-58 -297 172 -172L151 -176Q350 -101 425 92L392 58Q196 -217 -74 -180Q-248 -190 -384 -67L-296 130L-402 33L-481 28L-415 17L-512 -8L-432 -11Z')
   path(dark,'M-339 94Q-239 209 -28 213L-226 193L-286 218L-269 181L-349 195L-308 165L-405 153L-338 143ZM418 84L309 111L367 78Z')
   line(brow,5,'M88 190L217 153M223 155L271 125')
   leave()
   if(t>.28){
    const y=150+200*ease((t-.76)/1.8)
    enter(-315-13*look,y,1)
    path('#fbe5c095','M-27 -6Q3 -21 15 -74Q4 -16 21 26Q8 58 -11 39Q-26 24 -27 -6Z')
    line('#fff4d6',4,'M-14 30Q-26 18 -20 -9')
    dot(milk,8,17,9)
    leave()
   }
   for(let i=0;i<9;i++)line('#dd7354',3,'M'+(-252+i*30)+' '+(263+i*3)+'l-44 35')
   path('#441531','M-1063 648L-988 -694H-188Q-351 -573 -502 -323Q-284 -528 -104 -471Q-482 -322 -578 -101Q-626 199 -453 535Q-638 333 -672 139L-699 638Z')
   path(dark,'M-765 602Q-434 96 -719 -301L-752 -77Q-601 254 -765 602ZM-660 41Q-504 -333 -266 -409Q-457 -274 -660 41Z')
   line(brow,12,'M-233 -536Q-656 -202 -450 286')
   leave()
   veil(black,1-ease(t*7))
 }
 function reach(t){
   const u=ease(t*.82),v=ease((t-1.48)*1.62)
   rect(blend(-128,796,'#211633','#634064','#f39a74'))
   glow(726,334,873,663,'#ffc77b9e')
   enter(794,311,1+.13*t,.22)
   lamp(-15,-4,1.51,true);mist(t,341,.85);leave()
   rain(t+4)
   enter(1232-394*u,1184-622*u+65*v,.72+.31*u+4.69*v,-.71+.4*u-.14*v)
   glove(.65+.35*u-.8*v);leave()
   veil('#03030c',ease((t-1.88)*3.8))
 }
 function nextCentury(t){
   rect('#04040c')
   const wipe=unit(t/1.14)
   // A new pulse arrives exactly where the lamp went out.
   if(t<1.8){
    enter(0,442)
    g.globalAlpha=1-ease((t-.95)/.71)
    g.beginPath();g.rect(0,-222,wipe*1790,413);g.clip()
    line('#69e4df',3,'M0 0H619Q662 0 672 -16Q688 -39 714 -4L746 0L764 28L798 -153L817 87L839 -11L866 0Q919 -37 944 0H1690')
    glow(wipe*1790,0,94,56,'#a4ffff7d')
    leave()
   }
   enter(800,450,1+.025*t)
   g.globalAlpha=ease((t-.92)*2.18)*ease((3.34-t)*2)
   type('2026',137,12,20,'#e5efff',26,'Georgia','center')
   type('BANGKOK',26,5,97,'#8ad6db',12,'Helvetica Neue, Arial','center')
   leave()
 }
 // The timeline and the audio share one clock. Pauses never skip a shot.
 let frame,stopped=false,elapsed=0,last=0,cue=0
 const cues=[[0,'lamp'],[4.1,'steps'],[6.6,'steps'],[9.1,'lamp'],[10.32,'gasp'],[13.04,'gasp'],[15.35,'beep'],[16.7,'beep'],[17.95,'beep']]
 const cuts=[[0,establish],[4.1,feet],[6.6,portrait],[9.1,dyingLight],[10.1,eye],[12.65,reach],[14.95,nextCentury]]
 function stop(){stopped=true;cancelAnimationFrame(frame);skip.onclick=null}
 function finish(){if(!stopped){stop();finished()}}
 function playFrame(ms){
   if(stopped)return
   if(document.hidden||(typeof paused!=='undefined'&&paused)){last=ms;frame=requestAnimationFrame(playFrame);return}
   if(last&&ms-last<1000/30-2){frame=requestAnimationFrame(playFrame);return}
   elapsed+=last?Math.min(.09,(ms-last)/1000):0;last=ms
   if(elapsed>=18.29){finish();return}
   while(cue<cues.length&&elapsed>=cues[cue][0])sound.fx(cues[cue++][1])
   let i=cuts.length-1
   while(elapsed<cuts[i][0])i--
   const [start,shot]=cuts[i],t=elapsed-start
   g.lineJoin='round';g.lineCap='round'
   // Reduced-motion preserves every shot with a held pose.
   const held=[1.91,.2,.44,.2,1.29,1.37]
   shot(still&&i<held.length?held[i]:t)
   if(i<6){
    const shade=g.createRadialGradient(824,429,346,824,429,964)
    shade.addColorStop(0,'#02031400');shade.addColorStop(1,'#030217af')
    rect(shade)
   }
   rect('#03030a',0,0,1600,60);rect('#03030a',0,840,1600,60)
   frame=requestAnimationFrame(playFrame)
 }
 skip.onclick=finish
 playFrame(performance.now())
 return {stop,action:finish}
}
