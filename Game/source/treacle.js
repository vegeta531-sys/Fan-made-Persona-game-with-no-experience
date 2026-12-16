// Treacle. Sculpt in millimetres so the lid edges and little tufts stay legible
// in close-up. The skull, ears, brush and scarf have separate idle motion.
function treacle({turn,reset,face,shadow},x,z,t){
 const {sin,cos,PI,abs,max,min}=Math,side=[-1,1],tau=2*PI
 const fox=0xde6125,ginger=0xf07d2a,rust=0xa03d1d,cream=0xffe8c7,
       umber=0x392430,ink=0x1d1122,violet=0x73377d,plum=0x39193f
 const breath=sin(t*2.15),rise=5*breath,flick=sin(t*2.66)
 const mix=(a,b,w)=>a+(b-a)*w
 // Local pose is separate from the world transform shared with the scenery.
 let map=([a,b,c])=>[a*.001,b*.001,c*.001]
 const draw=(tone,f,...p)=>face(tone,f,...p.map(map))
 function ringShape(tone,rows,n=12){
   let prev
   for(const [y,w,d,a,c] of rows){
     const ring=[]
     for(let i=0;i<n;i++){
       let ang=tau*i/n
       ring.push([a+w*cos(ang),y,c+d*sin(ang)])
     }
     if(prev)for(let i=0;i<n;i++){
       const j=(i+1)%n
       draw(tone,.865+.166*cos(tau*(i+.5)/n+2.1),prev[i],prev[j],ring[j],ring[i])
     }
     prev=ring
   }
   draw(tone,1.07,...prev)
 }
 function lock(tone,a,b,c,tip){
   draw(tone,1.06,a,b,tip)
   draw(tone,.77,b,c,tip)
   draw(tone,.59,c,a,tip)
 }
 const tuft=(tone,s,u,v,w,i,j,k,r)=>lock(tone,[s*u,v+r,w+r],[s*u,v,w-r],[s*u,v-r,w+r],[s*i,j,k])
 shadow(x-.037,z+.007,.307,.223,0x1c0e24)
 turn(x,0,z,-.17)
 // Brush. Each station is perpendicular to the tangent of the curl.
 const wag=flick*18+sin(t*1.22)*23
 const path=[[-66,108,129,33],[-152,82,107,54],[-210,89,90,65],[-255,115,69,74],
             [-284,168,52,84],[-295,221,60,93],[-296,274,69,101],[-280+wag*.36,348,92,99],
             [-242+wag*.69,421,114,82],[-196+wag,473+flick*8,126,54],[-150+wag,493+flick*12,133,26],[-106+wag,496+flick*14,144,1]]
 let prev
 for(let j=0;j<path.length;j++){
   const [a,b,c,r]=path[j],l=path[max(j-1,0)],h=path[min(path.length-1,j+1)]
   const ang=Math.atan2(h[1]-l[1],h[0]-l[0]),ring=[]
   for(let i=0;i<12;i++){
     const q=i*tau/12,u=r*cos(q),d=(j===7?(i%2?36:-26):0)
     ring.push([a-u*sin(ang)+d*cos(ang),b+u*cos(ang)+d*sin(ang),c+sin(q)*r*.9])
   }
   if(prev)for(let i=0;i<12;i++){
     const k=(i+1)%12
     draw(j>=8?cream:fox,.85-.2*sin((i+.5)*tau/12+.63),prev[i],prev[k],ring[k],ring[i])
   }
   prev=ring
 }
 tuft(fox,-1,354,211,50,399,299,52,35)
 tuft(cream,-1,264-wag*.69,454,107,199-wag,517,134,25)
 tuft(cream,-1,215-wag*.77,449,101,159-wag,435,112,24)
 // Sitting posture. The hind limbs fold round the haunches and plant a
 // second pair of paws just behind the forefeet.
 ringShape(fox,[[36,87,96,0,56],[105,153,161,0,56],[200,140,152,0,41],[285,124,145,0,2],[375+rise,119,119,0,-29],[481+rise,79,81,0,-47]],14)
 ringShape(cream,[[181,4,5,0,-128],[251,54,35,0,-117],[325,96,58,0,-117],[405+rise,97,61,0,-96],[525+rise,71,65,0,-67]],14)
 for(let s of side){
   ringShape(fox,[[40,42,75,s*113,50],[74,65,111,s*117,47],[145,77,119,s*122,48],[197,59,90,s*124,30],[241,26,50,s*110,10]])
   tuft(fox,s,153,172,21,199,139,10,35)
   tuft(fox,s,99,305,8,159,260,51,48)
   tuft(ginger,s,92,373,-10,150,337,4,29)
   ringShape(umber,[[47,29,29,s*62,-144],[109,28,33,s*65,-131],[187,34,41,s*68,-111],[210,31,38,s*69,-98]],10)
   ringShape(fox,[[177,41,47,s*69,-111],[228,43,53,s*75,-94],[295,48,60,s*77,-78],[337,39,40,s*73,-74]],10)
   tuft(fox,s,85,207,-126,89,138,-152,35)
   tuft(fox,s,56,199,-135,47,155,-161,24)
   for(let rear of [0,1]){
     let a=s*(rear?139:62),c=rear?-56:-157+s*9
     ringShape(umber,[[22,43,55,a,c],[33,45,60,a,c],[57,40,48,a,c+5],[72,26,32,a,c+14]],10)
     for(let toe of [-1,0,1]){
       let u=a+toe*23,v=c-43+abs(toe)*7
       ringShape(0x402b37,[[22,16,24,u,v],[40,17,26,u,v],[54,12,16,u,v+6],[57,4,7,u,v+10]],7)
     }
   }
   tuft(cream,s,49,324,-140,49,254,-175,37)
   tuft(cream,s,71,337,-118,106,286,-151,33)
   tuft(cream,s,89,372,-92,135,336,-112,32)
 }
 lock(cream,[-35,313,-166],[14,322,-186],[49,309,-169],[-6,233,-167])
 // Doubled knitted loop, rib seams and the striped fringed end.
 const scarfPoint=(i,y,r)=>[r*cos(i),y+rise+15*cos(i+.16)+15*sin(i),.94*r*sin(i)-53]
 for(let row=0;row<2;row++){
   const ribs=row?[[414,134],[423,158],[451,163],[475,143],[489,113],[473,94]]:[[376,122],[393,149],[411,155],[440,143]]
   let last
   for(let j=0;j<=32;j++){
     const a=j*tau/32,ring=ribs.map(([v,r])=>scarfPoint(a+(v-438)*.0016,v,r))
     if(last)for(let k=1;k<ring.length;k++)draw(row?violet:0x612968,(.8+.2*cos(a+2.1))*(k===1?.7:k>=4?1.18:1),last[k-1],ring[k-1],ring[k],last[k])
     for(let k=1;k<ring.length;k++){
       const [v,r]=ribs[k],[v0,r0]=ribs[k-1]
       draw(plum,.92,ring[k-1],ring[k],scarfPoint(a+(v-438)*.0016+.024,v,r+1),scarfPoint(a+(v0-438)*.0016+.024,v0,r0+1))
     }
     last=ring
   }
 }
 const end=(u,v,d=0)=>[94+v*.26+u+sin(t*2)*v*.027,436-v+rise-u*.19,-151-40*sin(v*.012)+u*.21+d]
 for(let i=0;i<6;i++){
   const a=i*17-51,b=a+17,rows=[0,52,102,150,160,173,183,205]
   for(let j=1;j<rows.length;j++){
     const u=rows[j-1],v=rows[j]
     draw(j===4||j===6?0xdf83cb:violet,.86+i*.026,end(a,u),end(b,u),end(b,v),end(a,v))
     draw(plum,.83,end(a,u,-1),end(a+2,u,-1),end(a+2,v,-1),end(a,v,-1))
   }
   let len=236+6*sin(i*3.7+t)
   draw(0x582356,1,end(a,205),end(b-4,205),end(b-4,len),end(a,len))
 }
 // A turned head with breathing, small tilts, attentive swivel and blink.
 const yaw=.134+.165*sin(t*1.28)+.051*sin(t*3.55)
 turn(x+.01,.001*rise-.014,z-.064,yaw)
 const tilt=.046*sin(t*1.5)+.069*cos(t*.76),ct=cos(tilt),st=sin(tilt),nod=.08+.035*sin(t*2.05)
 map=([a,b,c])=>[(a*ct-(b-566)*st)*.001,(566+(b-566)*ct+a*st-c*nod)*.001,(c+(b-566)*nod)*.001]
 // Shape the mask and muzzle with a longitudinal profile. Each station
 // stores width and front depths at five fractions of the half-width.
 const head=[
   [504,42,-146,-142,-117,-83,-42,9],
   [519,84,-186,-178,-133,-83,-26,59],
   [539,117,-205,-188,-141,-89,-36,85],
   [557,142,-194,-155,-111,-86,-43,117],
   [580,148,-157,-126,-108,-79,-41,128],
   [608,151,-134,-122,-110,-83,-44,134],
   [638,147,-119,-114,-104,-76,-40,135],
   [668,133,-99,-94,-86,-65,-31,117],
   [699,95,-67,-63,-57,-44,-23,89],
   [716,45,-27,-24,-22,-17,-10,49],
   [723,7,3,4,5,6,7,16]
 ]
 const span=[0,.25,.5,.75,.93,1]
 function maskDepth(a,b){
   let j=1
   while(j<head.length-1&&head[j][0]<b)j++
   const h=head[j],l=head[j-1],p=(b-l[0])/(h[0]-l[0]),u=abs(a)/mix(l[1],h[1],p)
   let k=1
   while(k<5&&span[k]<u)k++
   const at=i=>i===5?0:mix(l[i+2],h[i+2],p)
   return mix(at(k-1),at(k),(u-span[k-1])/(span[k]-span[k-1]))
 }
 const blink=1-.95*max(0,(cos(t*1.815+1.4)-.99)*100)
 for(let s of side){
   let row
   for(let j=0;j<head.length;j++){
     const h=head[j],v=h[0],w=h[1],r=h[7]
     const cur=span.map((u,k)=>[s*w*u,v+(j===4?[-24,-14,-7,0,8,14][k]:0),k===5?0:h[k+2]+(j===4?[-39,-12,-3,0,-1,0][k]:0)])
     cur.push([s*w*.87,v,r*.52],[s*w*.5,v,r*.86],[0,v,r])
     if(row)for(let k=1;k<cur.length;k++){
       const light=(1.04-.042*k)*(s===1?.96:1.05)
       draw(j<=4&&k<6?cream:fox,light*(j===1?.74:1),row[k-1],row[k],cur[k],cur[k-1])
     }
     row=cur
   }
   // Ear pinnae with a recessed pink lining, black points and fluffy edges.
   const twitch=sin(t*3.42+s)*4+s*27*Math.pow(max(0,cos(t*2.42+1.47*s)),18)
   const ear=(a,b,c)=>[s*(a+twitch*max(0,b-685)/163),b,c+max(0,b-685)*twitch*.0027]
   const rim=[[40,693,-24],[76,751,-19],[145,848,-6],[154,852,-4],[161,794,-14],[157,729,-22],[135,646,-36],[80,649,-29]].map(p=>ear(...p))
   const middle=ear(117,722,48)
   for(let i=0;i<rim.length;i++){
     const j=(i+1)%rim.length
     draw(i===1||i===2||i===3?umber:rust,.86,rim[i],rim[j],ear(120,730,9))
     draw(i===1||i===2||i===3?umber:fox,.78,rim[i],rim[j],middle)
   }
   const patch=(tone,...p)=>draw(tone,1,...p.map(v=>ear(...v)))
   patch(umber,[78,744,-23],[145,848,-6],[154,852,-4],[161,794,-14],[153,730,-33])
   patch(ginger,[39,685,-39],[110,777,-21],[105,751,-30],[123,763,-30],[139,661,-43])
   patch(0xdd9e7e,[75,706,-38],[146,822,-18],[152,765,-31],[129,684,-51])
   patch(cream,[104,687,-46],[145,811,-24],[149,736,-42],[127,675,-53])
   for(let [a,b] of [[141,765],[145,733],[142,701],[130,670]])lock(cream,ear(95,b-67,-54),ear(103,b-39,-75),ear(125,b-57,-53),ear(a,b,-51))
   // Brushed cheek tufts and a pale bib.
   for(let [a,b,c,u,v,w,r] of [[120,651,-11,163,688,-28,33],[120,623,-35,172,633,-37,33],[128,593,-33,188,605,-38,42],[114,562,-37,165,534,-39,35]])
     tuft(fox,s,a,b,c,u,v,w,r)
   for(let [a,b,c,u,v,w,r] of [[111,566,-63,172,578,-58,27],[109,552,-63,156,538,-67,26],[93,543,-78,130,512,-86,21],[77,535,-83,98,506,-101,18]])
     tuft(cream,s,a,b,c,u,v,w,r)
   // Draw the eyelids directly along the cheek, layering the iris, lash
   // and glints on the same surface so they stay attached in profile.
   const on=(a,b,d)=>[a*s,b,maskDepth(a,b)-d]
   const patchOn=(tone,d,...points)=>draw(tone,1,...points.map(([a,b])=>on(a,b,d)))
   const eye=(a,b,d)=>on(a,606+(a-73)*.206+b*blink,d)
   const strip=(tone,d,cols)=>{
     for(let j=1;j<cols.length;j++){
       const [a,l,h]=cols[j-1],[b,m,n]=cols[j]
       draw(tone,1,eye(a,l,d),eye(a,h,d),eye(b,n,d),eye(b,m,d))
     }
   }
   strip(ink,3,[[33,0,0],[47,-12,14],[64,-17,20],[84,-16,20],[101,-10,14],[116,4,8],[124,14,14]])
   strip(0xfff3df,4,[[36,0,0],[48,-10,9],[65,-15,13],[84,-14,13],[99,-8,9],[110,5,6]])
   strip(0x582619,5,[[52,0,10],[57,-10,12],[67,-15,13],[79,-14,13],[87,-8,13],[90,3,12]])
   strip(0xeb8727,6,[[56,-4,1],[62,-11,3],[74,-13,4],[82,-10,4],[87,-5,3]])
   strip(ink,7,[[64,1,6],[69,-6,11],[75,-7,12],[79,-2,8],[81,4,5]])
   strip(0xfff9de,8,[[78,5,8],[81,3,12],[86,3,12],[89,5,8]])
   strip(0xffdf80,7,[[63,-8,-5],[69,-11,-8],[75,-9,-7]])
   patchOn(0x612420,4,[31,632],[43,644],[70,651],[98,646],[72,646],[45,638])
   patchOn(ink,4,[99,627],[116,635],[106,625])
   const lips=[[0,526],[13,524],[27,524],[39,526],[51,532],[57,533]]
   for(let i=1;i<lips.length;i++){
     const [a,b]=lips[i-1],[c,d]=lips[i]
     patchOn(umber,3,[a,b],[a,b+2.5],[c,d+2.5],[c,d])
   }
 }
 ringShape(0x281b24,[[532,3,4,0,-206],[544,14,12,0,-204],[550,15,12,0,-201],[554,9,7,0,-199]],10)
 draw(0xb5887c,1,[-12,549,-211],[-7,552,-210],[4,552,-210],[-6,549,-214])
 lock(ginger,[-39,691,-79],[14,707,-58],[27,675,-100],[-55,741,-31])
 lock(fox,[47,681,-92],[1,701,-75],[70,661,-91],[28,626,-133])
 draw(0xffbd75,1,[-38,658,-102],[-9,676,-94],[-17,663,-104],[3,670,-100],[-13,655,-109])
 reset()
}
