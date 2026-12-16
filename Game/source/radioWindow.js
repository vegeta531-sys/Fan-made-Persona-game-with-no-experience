// The rumour. New cels, adapted from the project's Navigator design.
// All positions on the figure are in drawing space, before shot composition.
function radioWindow(g,seconds){
 const {sin,cos,PI,floor}=Math,t=floor(seconds*24)/24
 const e=(a,b,x=t)=>{const v=clamp((x-a)/(b-a),0,1);return v*v*(3-2*v)}
 const pulse=(a,b,c)=>e(a,b)-e(b,c)
 const n=i=>Math.abs(sin(i*345.7)*1539.37)%1
 const ink='#170f24',skin='#e5a285',shade='#a0575e',dusk='#553747',peach='#ffd2ae',lav='#a46493'
 function color(gr,stops){stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));return gr}
 const lin=(x,y,u,v,...s)=>color(g.createLinearGradient(x,y,u,v),s)
 const glow=(x,y,r,col)=>rect(color(g.createRadialGradient(x,y,0,x,y,r),[col,col.slice(0,7)+'00']),x-r,y-r,r*2,r*2)
 function rect(c,x,y,w,h,r=0){g.fillStyle=c;if(!r)g.fillRect(x,y,w,h);else{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}}
 function push(x=0,y=0,ang=0,s=1,h=s){g.save();g.translate(x,y);g.rotate(ang);g.scale(s,h)}
 const pop=()=>g.restore()
 function oval(c,x,y,w,h=w,a=0){g.beginPath();g.ellipse(x,y,w,h,a,0,2*PI);g.fillStyle=c;g.fill()}
 function p(c,d,b=0,l=ink){let path=new Path2D(d);if(c){g.fillStyle=c;g.fill(path)}if(b){g.lineWidth=b;g.strokeStyle=l;g.stroke(path)}}
 const line=(d,w=1,c=ink)=>p(null,d,w,c)
 const flash=e(.55,1.03)-e(3.54,4.02),raise=e(.74,1.11)+.12*pulse(1,1.16,1.43)-e(3.32,3.87)
 const look=e(.64,.8)-e(3.1,3.26),read=e(3.14,3.42)
 const blink=pulse(.79,.87,.99)+pulse(3.32,3.4,3.54)+pulse(5.26,5.34,5.48)
 const gust=sin(t*5)*.6+sin(t*9)*.36+6*pulse(.72,1.12,1.69)-4*pulse(1.33,1.72,2.19)+3*pulse(3.37,3.76,4.32)
 const lift=e(3.51,4.39),tap=pulse(4.65,4.8,4.96)+pulse(5.13,5.24,5.37)+pulse(5.61,5.69,5.92)
 const train=floor(24*t)*39-1030
 function room(){
   rect(lin(0,0,140,740,'#090921','#502853','#171226'),-80,-50,1500,820)
   for(let i=0;i<21;i++){
     const x=i*76-54*t,y=195+186*n(i)
     rect('#211633',x,y,78,313)
     rect('#171127',x+18,y-28,14,29)
     for(let k=0;k<10;k++)if(n(i+k*81)>.44){
       const X=x+14+(k%2)*30,Y=y+19+floor(k/2)*37
       rect(k%3?'#ee937a':'#b589ae',X,Y,14,21)
       glow(X+8,Y+8,25,'#ff86555a')
     }
   }
   glow(963,295,421,'#844ca9ba')
   if(t<4.12)for(let j=0;j<5;j++){
     let x=train-462*j
     rect('#170e25',x,102,451,418,23)
     rect('#60243d',x,130,450,19);rect('#a44647',x,401,451,65)
     for(let k=0;k<4;k++){
       let u=x+18+105*k
       rect(lin(u,193,u,388,'#e6825f','#ffe598','#d88c6e'),u,185,93,193,9)
       if(n(k+j*4)>.27){
         oval('#604055',u+54,295,25,30,.2)
         oval('#553451',u+52,358,42,50,-.15)
       }
       rect('#ffe6ba94',u,198,93,5)
       glow(u+47,227,122,'#ffb05e73')
     }
     rect('#1d1025',x,367,451,20)
   }
   for(let j=0;j<6;j++){
     let x=j*376-57-t*16
     rect('#171126',x,-80,44,920);rect('#492842',x+37,-80,5,920)
     rect('#151024',x-331,16,336,45)
   }
   rect('#281934',0,488,1360,360)
   rect('#08091d',0,473,1400,31)
   rect('#965474',0,476,1400,3)
   for(let k=0;k<206;k++){
     let x=1400*n(k)-t*15,y=(762*n(k+90)+t*(9+34*n(k+56)))%745
     oval('#ffd7ce38',x,y,n(k+4)*2,2+6*n(k+3),.06)
   }
   push(1227-31*t,443,-.03)
   p('#140d20','M-132 14H18V194H-132Z');p('#0e0a1c','M-152 -101H27L55 36H-180Z')
   line('M-148 -95H22L46 27H-172',4,'#67324c')
   rect('#403954',-161,39,189,43)
   for(let i=0;i<14;i++)rect('#160f24',-155+i*13,44,7,29)
   pop()
   // Hot light through the window. Each pane wipes over her independently.
   rect('#29173a4a',-100,-100,1510,1050)
 }
 function eye(x,y,a,s,near){
   push(x,y,a,s,1)
   const z=(1-blink)*(.78+.22*raise+.12*pulse(.71,.93,1.38)-.04*read)
   const b=6*(1-z),pupilX=-4+14*look+6*read-2*e(4.68,4.8)+3*e(5.1,5.21)
   p('#b16869','M-31 -14Q-5 -28 25 -15L34 -4Q9 -18 -31 -6Z')
   line('M-29 -9Q-7 -24 18 -15M-27 -8Q-19 -14 -8 -15',.84,'#542536')
   push(0,10*(1-z),0,1,Math.max(.04,z))
   const edge='M-30 -4C-20 -11 9 -17 21 -9L31 1Q9 15 -12 13Q-21 10 -30 -4Z'
   g.save();g.clip(new Path2D(edge))
   rect(lin(0,-12,0,16,'#96707e','#ffe3cb','#fff4df'),-36,-22,72,44)
   push(pupilX,-2+5*(1-raise)+read*3,0,.96-.1*raise,1)
   oval('#291521',0,0,16.7,18)
   oval(lin(0,-6,1,17,'#29131e','#93401f','#f38a40','#ffcd71'),0,0,15.15,16.2)
   for(let i=0;i<19;i++){
     push(0,0,i*.31)
     line('M0 9L1 14',.68,i%3?'#50213160':'#f9c176a0')
     pop()
   }
   oval('#160d17',0,0,6.8-.7*raise,9)
   p('#ffcf9379','M-10 7Q0 18 12 7Q7 16 -2 15Q-9 14 -10 7')
   oval('#ffe9c7',-10,2,1.5);oval('#fff6c9',6,10,1.7,.9)
   pop()
   rect('#56274262',-34,-18,69,17)
   if(flash){
     g.globalAlpha=flash*.84
     for(let i=0;i<4;i++){
       const u=(t*68+i*17)%68-34
       rect('#ffd59a',u,-5,9,4,.5)
     }
     g.globalAlpha=1
   }
   oval('#fff9e7',pupilX+6,-6,3.5,2.6,-.4)
   oval('#fff9e7',pupilX+11,-3,1,.96)
   g.restore()
   p(ink,'M-32 -4C-17 -15 10 -18 22 -10L32 1L20 -6Q0 -13 -25 -2L-22 4L-37 -7L-28 -6L-36 -12Z')
   p(ink,'M-28 -6L-33 -15Q-29 -10 -19 -9L-24 -17L-14 -11Z')
   line('M-22 7Q-14 16 5 12M-17 11L-19 14M-12 13L-12 15',.99)
   line('M0 13L11 11',.77,'#fff4e5')
   pop()
   if(z<.3)line('M-35 4Q-19 16 15 10L29 8',3,ink)
   line('M-16 18Q-9 20 -2 18',.55,'#91424d')
   push(0,-26-raise*3,near?.16*read:-.1*read)
   p('#3b1a30','M-33 5Q-4 -6 18 -2L32 2Q8 1 -3 2Z')
   pop();pop()
 }
 function hair(){
   const aub=lin(335,17,296,254,'#7c4767','#593354','#331936')
   p(aub,'M115 223Q155 5 312 14C412 14 491 129 497 213Q531 285 483 334Q502 301 492 276Q480 346 431 364Q472 325 454 257L449 181L440 203L434 184L419 205L413 179L406 208L391 205L373 184L379 205L363 198L368 217L354 218L336 196L345 222L313 190L320 224L300 224L285 210L284 229L272 207L280 242L258 232Q268 296 307 312Q270 309 249 279L240 267Q248 309 290 326Q255 324 210 272Z',2)
   p('#29172f','M440 150Q474 217 451 292L474 260L458 302L485 278Q473 322 447 346Q499 317 493 250Q489 189 440 150')
   p('#3d203c','M216 162Q246 213 251 226L238 190Q257 240 279 242L272 221L280 237L259 228L273 241Q267 269 298 308L266 280L279 303Q244 276 237 245L208 217Z')
   for(let [x,y,d] of [[302,225,28],[335,215,23],[370,211,34],[405,204,24],[430,200,25],[454,195,38]]){
     push(x-d,y-62,-gust*.003)
     p('#261328','M0 0Q'+(d*.35)+' 39 '+d+' 62Q'+(d*.55)+' 47 0 0')
     pop()
   }
   p('#331d36','M229 119Q246 78 289 55Q271 79 229 119M209 189Q207 141 237 83Q217 142 227 182Z')
   p('#cc789c','M143 145L164 115L160 133L177 113L165 140L198 119L184 143L185 132L160 149L156 139ZM226 137L242 120L239 137L254 128L248 150L246 136L233 154L235 136ZM281 120L292 141L292 129L303 147L298 122L290 127ZM306 112L337 142L328 124L348 137L334 115L363 131L352 114L376 126L362 104L367 116L343 106L349 117L326 108L332 122ZM391 100L403 117L401 107L429 122L407 97L409 107Z')
   p('#ffd1b495','M164 134L196 116L183 129L188 124ZM285 122L294 140L293 129ZM342 112L356 122L352 121L369 125L356 120Z')
   line('M119 210Q135 81 244 29M267 24Q325 2 387 41M405 51Q467 99 489 178',2.5,'#efa87e')
   let w=gust
   push(184,114,.004*w);g.translate(-184,-114)
   p(lin(116,176,198,368,'#713b62','#4b2648','#21142c'),'M164 108Q105 179 104 273C103 315 129 336 157 346Q131 327 134 290Q150 364 234 372Q185 341 184 289Q198 374 276 373Q222 347 214 257Q219 312 267 319Q222 281 222 166Q174 263 196 315Q161 237 207 154Q164 198 154 266Q133 199 181 120Z')
   p('#33203a','M153 164Q119 247 149 303Q136 260 153 218L161 187Q153 219 163 247Q163 201 181 156Q169 213 176 240Q170 300 220 365Q139 335 145 290L134 255L135 309Q103 257 153 164Z')
   line('M159 121Q89 230 119 313M149 181Q102 314 182 350M198 173Q142 317 245 375M214 208Q197 293 276 325',1.55)
   line('M122 194Q103 251 109 281M120 285Q120 311 138 329M186 333Q203 364 234 369',2,'#e38471')
   pop()
   push(472,161,-gust*.013)
   p('#49223d','M0 0Q96 152 -33 193Q20 158 18 98Q18 131 -25 155Q19 120 0 0Z',1.5)
   line('M15 29Q87 148 -11 188M22 59Q38 128 -22 178',1.6)
   pop()
 }
 function head(){
   p('#241329','M149 160Q210 32 328 39Q478 54 484 245Q495 385 382 354Q145 432 120 265Z',2)
   const face='M204 169Q277 39 407 120Q461 161 456 253L454 291Q453 313 443 329L415 385Q409 398 393 394Q313 372 256 327Q217 320 205 292Q186 276 199 249Z'
   p(lin(293,173,400,398,'#b86772',skin,'#f4b991'),face,1.95)
   g.save();g.clip(new Path2D(face))
   p('#ab5967','M195 162L410 61L454 167L450 206L444 194L432 209L433 198L417 214L416 192L406 213L388 211L364 192L385 218L365 204L376 225L359 221L339 205L346 224L326 211L318 234L285 230L277 244L261 246L311 325L269 308L285 334L225 332Z')
   p('#ffbd86','M455 305L447 325L412 387L403 392L419 362L443 320L451 299Z')
   washLight()
   g.restore()
   // Ear with three silver rings.
   p('#d48c74','M240 268Q214 240 205 256Q194 281 224 307Q249 323 262 318L244 291Z',1.45)
   p('#864451','M211 265Q221 250 239 281Q221 271 225 284L243 303Q228 305 219 291Q224 273 211 265')
   line('M212 270Q218 252 236 274M237 281Q218 281 239 295',1)
   for(let [x,y,s] of [[207,268,.62],[232,312,.86],[249,321,.92]]){
     push(x,y,-.17,s,1);oval(ink,0,0,5,9);oval('#bcb1ae',1,-1,4,8);oval('#fff4cf',0,-5,2,3);pop()
   }
   // Slight parallax across the cheek in the turn towards the window.
   push(look*5,-raise*1.4)
   eye(320,262,-.155,1,true);eye(428,237,-.42,.68,false)
   p('#ad5c5c','M408 276Q413 292 423 301L406 316Q413 314 418 316Q416 312 428 303Z')
   line('M407 277Q417 295 426 301L421 308M400 314L405 313L409 315',.97,'#522333')
   p('#ffe0ac','M401 294L406 292L413 301Z')
   const lips=2.5*pulse(.7,1.21,3.86)+1.1*pulse(4.12,4.51,4.98)
   push(395,340,-.19)
   p('#c46663','M-21 0Q-11 -5 3 -3Q13 -6 19 -3Q13 3 7 5Q-1 8 -9 3Z')
   p('#481d2d','M-21 0Q-4 -3 19 -4Q8 '+lips+' -21 0Z',.78)
   line('M-23 0L-16 0M-8 4L2 4',1,'#ffd7b8')
   p('#984f53','M-3 11L10 8L4 13Z')
   pop()
   for(let i=0;i<5;i++)line('M'+(312+i*4)+' 288l-3 5',.7,'#c46a6280')
   pop()
   hair()
   if(flash>.05){
     g.save();g.globalCompositeOperation='screen';g.globalAlpha=.26*flash
     glow(449,205,196,'#ffaf68fa')
     g.restore()
   }
 }
 function washLight(){
   g.globalAlpha=.42*lift
   p('#ffe7d3','M228 329L303 345L325 340L340 309L374 318L395 296L400 326L424 313L411 321L441 317L462 281L453 415H251Z')
   g.globalAlpha=1
 }
 function headphones(x,y,d,s){
   push(x,y,d,s,1)
   oval(ink,0,0,57,70);oval('#3d1f40',-1,0,54,67)
   oval('#24162e',8,3,42,59)
   oval('#81415e',-7,-2,49,64)
   oval('#ea8541',-10,-2,47,63)
   oval(lin(-63,-64,41,79,'#935775','#48264e','#120f24'),-15,-2,47,63)
   oval('#1c1124',-22,0,39,52)
   oval(s>0?lin(-35,0,0,47,'#f68038','#ac4029'):'#36203e',-24,-1,36,48)
   line('M-54 -31Q-42 -57 -17 -48M-13 -63Q13 -60 28 -33',2,'#ffb278')
   pop()
 }
 function body(){
   p(lin(31,541,533,661,'#3c2634','#201528','#191325'),'M-96 985L30 661Q42 547 113 529L215 438L423 497Q538 528 558 601L622 772L674 987Z',3)
   p('#100c1d','M70 635L107 720L103 592L208 743L199 587L269 708L248 570L343 674L352 924L242 758L205 900L92 826Z')
   p('#552d40','M32 657Q45 555 124 536L137 554Q51 585 32 657M125 573Q184 573 211 684Q189 593 125 573')
   p('#da5e25','M277 505L457 523L528 740L509 946L389 928L362 646Z',2)
   p('#833337','M459 586L479 706L459 813L420 861L482 675L438 755Z')
   p('#ae4624','M75 559Q25 502 98 467L122 407Q156 371 269 385L395 423Q540 501 477 561L410 583L281 545Q146 451 75 559Z',3)
   p('#f47a2b','M69 525Q50 484 111 466L122 408Q158 376 252 384Q177 399 228 455L313 518L254 506L146 479L170 468Z')
   p('#672539','M131 419Q163 396 253 392L254 473Q183 422 131 419M148 452L238 492L231 463Z')
   line('M121 402Q157 376 253 381M58 514Q55 482 108 463L120 412',3,'#ffc064')
   p(shade,'M274 301L385 367L356 456L406 560L250 432Z',2)
   p('#e59671','M274 309L347 411L362 441L301 407L258 439Z')
   p('#572839','M274 310L382 369L365 428L327 407Z')
   p('#331432','M239 462Q170 375 264 373L262 412Q226 409 278 439Z',2)
   headphones(423,486,.27,-.89)
   headphones(303,480,-.47,1)
   for(let [x,y] of [[362,554],[431,558]]){
     push(x,y,-.25+.01*gust)
     oval(ink,0,0,6);rect('#79353c',-4,0,9,147,4);rect('#fba655',-3,0,4,131,3)
     rect('#c47853',-4,127,9,22,2);rect('#ffddb1',-3,127,3,21);pop()
   }
   // Weighted swinging enamel charm.
   push(280,524,.14*sin(t*3)+gust*.028)
   line('M0 0V43',2,'#ffc574')
   for(let i=0;i<5;i++)oval('#482446',0,6+i*7,2)
   p('#e98934','M-17 52L-20 35L-8 43Q0 40 6 43L17 34L16 52Q17 68 0 68Q-18 67 -17 52Z',2)
   oval(ink,-7,53,2,3);oval(ink,7,53,2,3)
   line('M-4 60L0 58L4 60',1.4)
   pop()
   line('M91 554Q189 528 213 670M296 568L364 608L411 883M344 560L387 582L425 576',2)
 }
 function hand(){
   // Right hand lifting the phone and free index finger tapping the screen.
   push(622-31*lift,776-308*lift+4*sin(5*t),-.67+.31*lift)
   p('#8b4645','M-75 114Q-71 47 -66 18L-78 -31Q-75 -47 -63 -40L-31 -15L23 23L76 60L51 105L-3 131L-16 186L-128 139Z',2)
   rect('#070c1d',-49,-110,109,218,15);rect('#604560',-46,-110,105,213,12)
   rect('#281c38',-42,-107,101,206,11);rect('#ffc394',-48,-98,3,176)
   rect('#151127',23,-101,32,56,8)
   for(let i=0;i<2;i++){oval('#71445e',38,-86+i*24,11);oval('#111226',38,-86+i*24,8);oval('#ddc3aa',35,-89+i*24,2)}
   oval('#4f2b4c',7,-5,14,14)
   for(let j=0;j<3;j++){
     push(58,4+j*28,.06+j*.06,1-j*.07)
     p(skin,'M13 12Q17 -10 0 -9L-28 -10Q-50 -1 -32 10L-6 14L-4 19Z',2)
     p('#f4c2a1','M4 -7L-25 -7L-34 -2L-21 0L-17 6L3 6Z')
     pop()
   }
   pop()
   g.save();g.beginPath();g.moveTo(0,0);g.lineTo(365,0);g.lineTo(671,720);g.lineTo(0,720);g.closePath();g.clip()
   push(335+47*lift+20*tap,821-307*lift+9*tap,-.25+.11*tap)
   p('#21142a','M-51 230L-106 128L4 77L66 143L88 258Z',3)
   p(skin,'M-24 109L6 63L29 7L62 -13L140 -35Q156 -35 151 -25L127 -14L87 3L91 12L124 8L144 16Q161 27 145 36L131 41L134 52L120 71L85 89L60 93L28 140Z',2)
   p('#a45a55','M-9 112L50 72L89 56L99 42L132 28L141 36L132 42L132 52L111 73L67 91L28 140Z')
   p('#ffdfaf','M29 9L60 -12L143 -34L136 -28L70 -9L46 8Z')
   line('M87 3L62 15L50 36M60 56L78 37L123 26L144 36M64 73L88 54L131 42M123 -25L123 -17',1.3,'#6a3446')
   p('#38223b','M-93 106L-31 81L54 142L21 188L-17 156Z',2)
   pop();g.restore()
 }
 function figure(){
   push(0,3*sin(2*t)+3*read)
   body()
   push(297+raise*4+lift*6,373-10*raise+3*lift,.16-.21*raise+.029*lift+.01*sin(4*t))
   g.translate(-297,-373)
   head()
   pop()
   hand()
   pop()
 }
 function desk(){
   p('#130f20','M782 728L935 333Q940 316 970 316H1453V790Z',3)
   p('#2c2236','M794 728L947 334Q950 329 965 329H1330V801Z')
   line('M788 722L940 334Q944 321 966 321H1323',4,'#ca8282')
   line('M948 338L828 645',3,'#785063')
   glow(1084,659,263,'#55295080')
   oval('#18122a',1129,545,60,48)
   p('#e48d45','M1112 578L1128 546L1120 540L1138 509L1134 534L1146 537Z')
   rect('#0f0d1c',-20,693,1500,61)
   rect('#74354a',0,693,1450,3)
   // Radio mic and its metal suspension.
   push(176-24*t,426,.24)
   rect('#0b0a18',-81,-269,151,285,75)
   for(let j=0;j<20;j++)rect('#482542',-77,-208+j*9,140,3,2)
   rect('#090715',-60,-83,125,113,19);oval('#fa6e3b',33,-45,6)
   glow(33,-45,37,'#ff352b9e')
   line('M-105 -86L-105 28L-16 80L88 23L88 -87M-16 81L-16 373',21,'#0c0917')
   line('M90 -87L90 22L-5 75',3,'#ad5b66')
   pop()
 }
 function schedule(){
   rect(lin(0,0,0,720,'#15132c','#663454'),0,0,1280,720)
   for(let i=0;i<74;i++)glow(n(i)*1280,n(i*7)*720,21+n(i+14)*50,i%2?'#fea3565a':'#ed7d7842')
   const a=e(5.87,7.92),v=e(6.54,6.71)
   push(638+20*a,354-58*a,.19-.06*a,1.06+.13*a)
   p('#9b5352','M-408 550Q-410 305 -359 209L-352 -44Q-356 -98 -323 -102Q-279 -98 -285 38L-188 166V532Z',4)
   rect('#f9b879',-316,-670,632,1310,74)
   rect('#130d23',-311,-670,622,1310,70)
   rect(lin(0,-261,67,411,'#34203b','#191528','#442146'),-284,-655,568,1281,60)
   for(let i=0;i<4;i++)rect('#ebc8d227',-223,-463+39*i,i===3?249:443,15,7)
   rect('#fff4df',-251,-219,502,385,27)
   function text(s,y,size,c,face='Helvetica Neue, Arial'){
     g.textAlign='center';g.font='600 '+size+'px '+face;g.fillStyle=c;g.fillText(s,0,y)
   }
   text('Intake 2026',-259,40,'#fcdbac')
   text('Schedule message',-149,30,ink)
   text('Tue, 1 September',-92,27,'#895460')
   text('08:15',9,87,ink,'Menlo,monospace')
   rect(v?'#2d665b':'#57315e',-195,42,390,96,45)
   text(v?'Scheduled':'Confirm',104,31,'#fff5db')
   if(v)glow(36,81,154,'#ffcf7950')
   p('#ffd3b315','M-284 -390L284 -74V-151L-284 -487Z')
   const z=e(5.9,6.54)-e(6.57,7.09)
   push(352-263*z,222-130*z,.08*e(6.41,6.59))
   p('#d38973','M323 256L69 83Q-102 9 -35 -46Q-15 -62 31 -53L263 46L392 83Z',4)
   p('#f8b68a','M-30 -38Q-17 -58 32 -51L247 46L212 80L91 33L43 35Z')
   p('#fbd2ad','M0 -39Q-33 -30 -23 1L35 31Q58 20 71 -21Z',2,'#9d5b5b')
   line('M129 -4L117 23L118 51M137 25L132 38',2,'#9c5354')
   pop();pop()
 }
 g.save();g.lineCap=g.lineJoin='round'
 rect(ink,0,0,1280,720)
 g.save()
 if(t>=5.875){schedule()}else if(t<1.875){
   room()
   push(157+t*54,13,-.022,1.05+t*.045);figure();pop();desk()
 }else if(t<3.5){
   const z=5.21-.53*e(1.875,3.56)
   push(608,371,.135,z)
   g.translate(-331+(t-2.5)*11,-251)
   push(290,340,.013*sin(4*t));g.translate(-290,-340);head();pop();pop()
 }else{
   room()
   const z=1.72-.57*e(3.5,4.84)
   push(605-125*e(3.5,5.4),328-91*e(3.5,4.97),0,z)
   g.translate(-302,-253);figure();pop()
   push(0,160);desk();pop()
 }
 g.restore()
 g.globalCompositeOperation='screen'
 if(t<3.65){
   glow(1780-375*t,282,791,'#ff784354')
   for(let i=0;i<3;i++){
     const x=1270-(775*t+i*530)%1590
     rect(lin(x-92,0,x+94,0,'#ffb64400','#f6926433','#ffca5c00'),x-95,0,195,720)
   }
 }
 if(lift&&t<5.875)glow(810,468,378,'#827bdf58')
 for(let i=0;i<54;i++)oval('#ffeac564',(n(i+6)*1340-63*t+1313)%1313,724*n(i+115)-10*t,2.3*n(i+25))
 g.globalCompositeOperation='source-over'
 rect(color(g.createRadialGradient(646,366,262,646,366,811),['#12072700','#09052587']),0,0,1280,720)
 rect('rgba(12,8,25,'+e(7.68,8)+')',0,0,1280,720)
 g.restore()
}
