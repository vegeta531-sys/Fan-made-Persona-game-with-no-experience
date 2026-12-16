// Shop signs and the film share the scenery's depth buffer and camera transform.
// Text is typeset at the aspect ratio of its final surface, packed into one atlas.
const screenCentre=[-1.9,3.35,9.5],screenSize=[6.4,3.6]
function decalLayer(gl,program,signs,club){
 if(!signs.length&&!club)return null
 const layers=[],pass=gl.getUniformLocation(program,'pass')
 function add(vertices,canvas){
   const buffer=gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
   const tex=gl.createTexture()
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex)
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,canvas?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
   if(canvas){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);gl.generateMipmap(gl.TEXTURE_2D)}
   layers.push({buffer,tex,size:vertices.length/6,dynamic:!canvas})
 }
 function quad(pts,v,u,y,w,h){
   for(const i of [0,1,2,0,2,3])v.push(...pts[i],0,u+((i===1||i===2)?w:0),y+(i>1?h:0))
 }
 if(signs.length){
   const sheet=document.createElement('canvas'),cols=4,rows=2**Math.ceil(Math.log2(Math.ceil(signs.length/cols)))
   const cw=512,ch=Math.min(144,4096/rows,128)
   sheet.width=cw*cols;sheet.height=ch*rows
   const g=sheet.getContext('2d',{alpha:false}),v=[],colour=n=>'#'+(n&0xffffff).toString(16).padStart(6,'0')
   g.textAlign='center';g.textBaseline='middle'
   signs.forEach(({text,pts,w,h,bg,fg},i)=>{
    const l=i%cols*cw,t=Math.floor(i/cols)*ch
    g.save();g.fillStyle=colour(bg);g.fillRect(l,t,cw,ch)
    const a=text.split('\n'),s=ch*.72/a.length
    g.fillStyle=colour(fg);g.font='900 '+s+'px "Helvetica Neue",Arial,sans-serif'
    g.translate(l+cw*.5,t+ch*.54);g.scale(cw*h/(w*ch),1)
    a.forEach((line,j)=>g.fillText(line,0,(j-(a.length-1)*.5)*s*1.15,w/h*ch*.94))
    g.restore()
    quad(pts,v,(l+1)/sheet.width,(t+1)/sheet.height,(cw-2)/sheet.width,(ch-2)/sheet.height)
   })
   add(v,sheet)
 }
 if(club){
   const [x,y,z]=screenCentre,[w,h]=screenSize,v=[]
   quad([[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[x+a*w*.5,y+b*h*.5,z]),v,0,0,1,1)
   add(v,null)
 }
 let seen=-1
 return {render(draw,project){
   gl.uniform1i(pass,-1);gl.activeTexture(gl.TEXTURE0)
   for(const layer of layers){
     if(layer.dynamic&&!project)continue
     gl.bindTexture(gl.TEXTURE_2D,layer.tex)
     if(layer.dynamic&&seen!==project.serial){
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,project.sheet)
       seen=project.serial
     }
     draw(layer.buffer,layer.size)
   }
   gl.uniform1i(pass,0)
 },dispose(){for(const {buffer,tex} of layers){gl.deleteBuffer(buffer);gl.deleteTexture(tex)}}}
}
function aimCamera(x,y,z,tx,ty,tz){
 return {x,y,z,gap:0,yaw:Math.atan2(tx-x,tz-z),pitch:Math.atan2(y-ty,Math.hypot(tx-x,tz-z))}
}
const mixShot=(a,b,s)=>Object.fromEntries(Object.keys(b).map(k=>[k,a[k]+(b[k]-a[k])*s]))
const easeShot=u=>u*u*u*(10+u*(-15+6*u))

