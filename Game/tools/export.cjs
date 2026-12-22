// Export the same bound character meshes used by the browser. Node and macOS sips.
// No network, external libraries, FBX executables or modelling software are required.
const fs=require('node:fs'), path=require('node:path'), os=require('node:os'), cp=require('node:child_process'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'), temp=fs.mkdtempSync(path.join(os.tmpdir(),'london-cast-'))
const read=name=>fs.readFileSync(path.join(root,name))
const raw=id=>new Uint8Array(read('models/'+id+'.mesh')).buffer
const art={}
for(const file of fs.readdirSync(path.join(root,'models'))){
 if(file.endsWith('.mesh')){const id=file.slice(0,-5);art[id+'Model']=raw(id)}
}
const {castMesh,poseCast,castKeys:files}=new Function('art',read('source/character.js').toString()+'\nreturn {castMesh,poseCast,castKeys}')(art)
const names=['Doctor-Campus','Doctor-Undercroft','Doctor-Ward','Kit-Campus','Kit-Undercroft','Wren','Rose','Mina','Attendant','Sister','Alfie','Kofi','Vale','Senior','Igor','Rich-Girl-Empress']
assert.equal(names.length,files.length)
const joints=['Hips','Spine','Head','Thigh.R','Calf.R','Foot.R','Thigh.L','Calf.L','Foot.L','Arm.R','Forearm.R','Arm.L','Forearm.L','Coat','Scarf.A','Scarf.B']
const destination=path.join(root,'Cast')
fs.mkdirSync(destination,{recursive:true})
const jpeg=f=>['coat','johnny','winterAgent','varsityKit','ivorySentinel','silverScrubs','wrenRadio'].includes(f)
const texCache={}
function imageFile(f){
 if(texCache[f])return texCache[f]
 if(f.startsWith('igor')||f.endsWith('Normal')||f.endsWith('Roughness'))return texCache[f]=read('art/'+f+'.png')
 if(jpeg(f))return texCache[f]=read('art/'+f+'.jpg')
 const png=path.join(temp,f+'.png')
 cp.execFileSync('/usr/bin/sips',['-s','format','png',path.join(root,'art',f+'.webp'),'--out',png],{stdio:'ignore'})
 return texCache[f]=fs.readFileSync(png)
}
function quat(m){
 const x=m[0],y=m[5],z=m[10],sum=x+y+z
 let q
 if(sum>0){const t=Math.sqrt(1+sum)*2;q=[(m[6]-m[9])/t,(m[8]-m[2])/t,(m[1]-m[4])/t,t*.25]}
 else if(x>y&&x>z){const t=Math.sqrt(1+x-y-z)*2;q=[t*.25,(m[4]+m[1])/t,(m[2]+m[8])/t,(m[6]-m[9])/t]}
 else if(y>z){const t=Math.sqrt(1+y-x-z)*2;q=[(m[4]+m[1])/t,t*.25,(m[9]+m[6])/t,(m[8]-m[2])/t]}
 else{const t=Math.sqrt(1+z-x-y)*2;q=[(m[8]+m[2])/t,(m[9]+m[6])/t,t*.25,(m[1]-m[4])/t]}
 const l=Math.hypot(...q)
 return q.map(v=>v/l)
}
function glb(key,name){
 const skin=castMesh(key),{vertices:v,indices:I,scale}=skin
 assert(v.every(Number.isFinite)&&(I.BYTES_PER_ELEMENT===4||v.length/10<65536)&&I.every(i=>i<v.length/10))
 const woman=skin.girl,kit=key==='kit'||key==='wolf'
 let bin=[],size=0
 const g={asset:{version:'2.0',generator:'Lamplight cast tools'},extensionsUsed:['KHR_materials_unlit'],scene:0,scenes:[{nodes:[0,1]}],nodes:[{name,mesh:0,skin:0},{name:'Armature',children:joints.map((j,i)=>i+2)},...joints.map((joint,j)=>({name:key==='wren'&&j===13?'Pleats':key==='igor'&&j>13?(j===14?'Hand.R':'Hand.L'):skin.atlas&&woman&&j>13?(j===14?'Hair.R':'Hair.L'):joint}))],skins:[{skeleton:1,joints:joints.map((j,i)=>i+2)}],meshes:[{name,primitives:[]}],materials:[],images:[],textures:[],buffers:[],bufferViews:[],accessors:[],animations:[]}
 const put=(arr,val)=>arr.push(val)-1
 function view(bytes,target){
  const out=Buffer.from(bytes)
  const id=put(g.bufferViews,{buffer:0,byteOffset:size,byteLength:out.length,...target&&{target}})
  bin.push(out);size+=out.length
  if(size%4){const n=4-size%4;bin.push(Buffer.alloc(n));size+=n}
  return id
 }
 function acc(values,k=1,kind=5126,target=34962,range=false){
   const C=kind===5126?Float32Array:kind===5121?Uint8Array:kind===5125?Uint32Array:Uint16Array
   const array=new C(values)
   assert(array.every(Number.isFinite));assert(array.length%k===0)
   const e={bufferView:view(array.buffer,target),componentType:kind,count:values.length/k,type:['','SCALAR','VEC2','VEC3','VEC4'][k]}
   if(range){
    e.min=Array(k).fill(Infinity);e.max=Array(k).fill(-Infinity)
    for(let i=0;i<array.length;i++){const j=i%k;e.min[j]=Math.min(e.min[j],array[i]);e.max[j]=Math.max(e.max[j],array[i])}
   }
   return put(g.accessors,e)
 }
 const maps={}
 function material(tex){
   if(tex in maps)return maps[tex]
   const pbrMetallicRoughness={metallicFactor:0,roughnessFactor:.86}
   if(tex){
    const source=put(g.images,{bufferView:view(imageFile(tex)),mimeType:jpeg(tex)?'image/jpeg':'image/png'})
    pbrMetallicRoughness.baseColorTexture={index:put(g.textures,{source})}
   }
   return maps[tex]=put(g.materials,{name:tex||'Trim',pbrMetallicRoughness,extensions:{KHR_materials_unlit:{}},doubleSided:true,alphaMode:'MASK',alphaCutoff:.3})
 }
 // Each full-detail scan has one atlas and indexed UVs. Keep its vertex
 // and triangle order exactly, separate from the untextured story props.
 function exportScan(){
   const [nv,ni]=new Uint32Array(art[skin.atlas+'Model'],0,2)
   const texture=id=>{
     const source=put(g.images,{name:id,bufferView:view(imageFile(id)),mimeType:jpeg(id)?'image/jpeg':'image/png'})
     return {index:put(g.textures,{source})}
   }
   const paint=put(g.materials,{name:skin.atlas,doubleSided:true,
     pbrMetallicRoughness:{baseColorTexture:texture(skin.atlas),metallicRoughnessTexture:texture(skin.roughnessMap)},
     normalTexture:texture(skin.normalMap)})
   function primitive(first,count,indices,trim){
     const pos=new Float32Array(3*count),normal=new Float32Array(3*count)
     const joint=new Uint8Array(4*count),weight=new Float32Array(4*count)
     const surface=new Float32Array((trim?3:2)*count)
     for(let i=0;i<count;i++){
       const offset=(first+i)*10
       const j=v[offset+9],w=j%1
       joint[i*4]=j<16?j:Math.floor((j-16)/16)
       joint[i*4+1]=j<16?0:Math.floor(j)%16
       weight[i*4]=1-w;weight[i*4+1]=w
       const length=Math.hypot(v[offset+3],v[offset+4],v[offset+5])
       for(let a=0;a<3;a++){
         pos[i*3+a]=v[offset+a]*scale
         normal[i*3+a]=length?v[offset+3+a]/length:+(a===1)
         if(trim)surface[i*3+a]=Math.pow(v[offset+6+a],2.2)
       }
       if(!trim){surface[i*2]=v[offset+7];surface[i*2+1]=v[offset+8]}
     }
     assert(indices.every(id=>id<count))
     const attributes={POSITION:acc(pos,3,5126,34962,true),NORMAL:acc(normal,3),
       JOINTS_0:acc(joint,4,5121),WEIGHTS_0:acc(weight,4)}
     if(trim)attributes.COLOR_0=acc(surface,3)
     else attributes.TEXCOORD_0=acc(surface,2)
     g.meshes[0].primitives.push({attributes,indices:acc(indices,1,count>=65536?5125:5123,34963),material:trim?material(''):paint})
   }
   primitive(0,nv,I.subarray(0,ni),false)
   if(I.length>ni)primitive(nv,v.length/10-nv,I.subarray(ni).map(id=>id-nv),true)
   else delete g.extensionsUsed
 }
 function exportGroups(){
  const attrs={POSITION:[],NORMAL:[],JOINTS_0:[],WEIGHTS_0:[],COLOR_0:[],TEXCOORD_0:[]},groups=new Map()
  for(let t=0;t<I.length;t+=3){
    const a=I[t]*10,m=-v[a+6],avg=k=>(v[a+k]+v[I[t+1]*10+k]+v[I[t+2]*10+k])/3
    const x=avg(0),y=avg(1),z=avg(2)
    let tex='',colour=[1,1,1],project=false
    if(skin.atlas&&(m===2||m===3))tex=skin.atlas
    else if(key==='igor'){tex=m===1?'igorBody':m===5?'igorHair':'igorFace';if(m===16)colour=[.24,.24,.24]}
    else if(m===4||m===11){tex=skin.head?skin.head+'Face':woman?'PC079_01_face_bc':'c0001_t01_face01'}
    else if(m===5){
     tex=woman?'PC079_01_hair_bc':'c0001_t01_hair01'
     if(key==='rose'){tex='';colour=[.87,.77,.86]}
     if(kit){tex='';colour=[.36,.163,.108]}
    }else if(m===6)tex='c0001_t01_hand01'
    else if(m===7)tex=skin.head?skin.head+'Eye':'PC079_01_eye_bc'
    else if(m>0){
     tex=woman?'PC079_01_body_bc':'c0001_t01_body02B'
     if((key==='hero'||key==='mask')&&y>1.003&&y<1.53&&Math.abs(x)<.16&&(m===3||m===9)){
       project=true;tex='coat'
     }else if(m===8){tex='';colour=[.14,.129,.21]}
     else if(key==='kit'&&m===9){tex='';colour=[.97,.975,1]}
     else if(kit&&m===3&&y>.6){
       tex='';colour=key==='wolf'?[.24,.139,.266]:[.298,.143,.398]
       if(key==='kit'&&Math.abs(x)>.16&&Math.min(Math.abs(y-1.3),Math.abs(y-1.35))<.026)colour=[1,.47,.13]
     }else if(key==='ward'&&m===3&&y>.64){tex='';colour=[.09,.47,.54]}
    }
    if(m===4||m===6||m===10){
      if(key==='kofi')colour=[.64,.464,.408]
      else if(key==='senior')colour=[.82,.76,.73]
      else if(skin.head==='doctor')colour=m===4?[.936,.769,.633]:[.915,.852,.77]
      else if(skin.head==='kit'&&m===4)colour=[1,.94,.885]
      else if(key==='sister')colour=[.875,.737,.66]
      else if(key==='mina')colour=[1,.97,1]
    }else if(m===7){
      if(kit)colour=[.84,1,.756]
      else if(skin.head==='doctor')colour=[1,.72,.32]
      else if(key==='rose')colour=[.8,.984,1]
      else if(key==='att')colour=[1,.78,.33]
    }
    if(!groups.has(tex))groups.set(tex,{map:new Map(),ix:[]})
    const group=groups.get(tex)
    for(const i of I.subarray(t,t+3)){
     const lookup=i+'_'+(project&&z<0)+'_'+colour.join(':')
     if(!group.map.has(lookup)){
      const q=i*10,[X,Y,Z,nx,ny,nz,r,u,w,j]=v.subarray(q,q+10)
      const ix=attrs.POSITION.length/3;group.map.set(lookup,ix)
      attrs.POSITION.push(X*scale,Y*scale,Z*scale)
      let l=Math.hypot(nx,ny,nz)
      attrs.NORMAL.push(...(l?[nx/l,ny/l,nz/l]:[0,1,0]))
      const first=j<16?j:Math.floor((j-16)/16),second=j<16?0:Math.floor(j)%16,k=j<16?0:j%1
      assert(first<16&&second<16)
      attrs.JOINTS_0.push(first,second,0,0);attrs.WEIGHTS_0.push(1-k,k,0,0)
      let rgb=m<0?[r,u,w]:colour
      const light=.82+.18*Math.max(0,(ny*.6-nx*.38+nz*.44)/Math.max(1,l))
      attrs.COLOR_0.push(...rgb.map(c=>Math.pow(Math.max(0,Math.min(1,c*(m===4||m===7||m===11||skin.atlas&&(m===2||m===3)?1:light))),2.2)))
      if(project)attrs.TEXCOORD_0.push(((z<0?1:0)+Math.min(.98,Math.max(.02,.5+(z<0?1:-1)*X*2.45)))/2,((key==='mask'?1:0)+Math.min(.98,Math.max(.02,(1.54-Y)/.553)))/2)
      else attrs.TEXCOORD_0.push(...(m<0?[0,0]:[u,w]))
     }
     group.ix.push(group.map.get(lookup))
    }
  }
  const attr={}
  for(const [k,vv] of Object.entries(attrs)){
    const dims=k==='TEXCOORD_0'?2:k==='JOINTS_0'||k==='WEIGHTS_0'?4:3
    attr[k]=acc(vv,dims,k==='JOINTS_0'?5121:5126,34962,k==='POSITION')
  }
  for(const [tex,batch] of groups){
     assert(batch.ix.every(i=>i<65536))
     g.meshes[0].primitives.push({attributes:attr,indices:acc(batch.ix,1,5123,34963),material:material(tex)})
  }
 }
 if(skin.normalMap&&skin.roughnessMap)exportScan()
 else exportGroups()
 // Motion baked to flat, global-space joints with identity inverse bind matrices.
 for(const [label,duration,steps,effort,stance] of [['Idle',4,48,0,0],['Run',.565,24,1,0],['Battle',2,24,0,1],['Seated',4,48,0,0],['Speak',2,36,0,0]]){
   const times=[],channels=[],samplers=[],trans=joints.map(()=>[]),rot=joints.map(()=>[])
   for(let i=0;i<=steps;i++){
     times.push(duration*i/steps)
     const t=i===steps?0:i/steps
     const phase=t*2*Math.PI
     const direction=label==='Seated'?{seat:1}:label==='Speak'?{gesture:.82*Math.sin(phase*.5)**2,nod:.042*Math.sin(phase*2),turn:.122*Math.sin(phase)}:{}
     if(key==='igor'&&label==='Speak')Object.assign(direction,{seat:1,talk:.51+.41*Math.sin(phase*4)})
     const matrices=poseCast(key,0,0,0,phase,effort,duration*t,stance,0,direction)
     for(let j=0;j<16;j++){
       let m=matrices.slice(j*16,j*16+16)
       for(let a=0;a<12;a++)m[a]/=scale
       const translation=[m[12],m[13],m[14]],rotation=quat(m)
       if(i===0&&label==='Idle')Object.assign(g.nodes[j+2],{translation,rotation})
       trans[j].push(...translation);rot[j].push(...rotation)
     }
   }
   const time=acc(times,1,5126,0,true)
   for(let j=0;j<16;j++)for(const [path,values,width] of [['translation',trans[j],3],['rotation',rot[j],4]]){
     const sampler=put(samplers,{input:time,output:acc(values,width,5126,0),interpolation:'LINEAR'})
     channels.push({sampler,target:{node:j+2,path}})
   }
   g.animations.push({name:label,samplers,channels})
 }
 g.buffers.push({byteLength:size})
 const header=Buffer.alloc(20),bh=Buffer.alloc(8)
 let json=Buffer.from(JSON.stringify(g))
 if(json.length%4)json=Buffer.concat([json,Buffer.alloc(4-json.length%4,32)])
 const total=28+json.length+size
 header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(total,8);header.writeUInt32LE(json.length,12);header.write('JSON',16)
 bh.writeUInt32LE(size,0);bh.writeUInt32LE(0x004e4942,4)
 const result=Buffer.concat([header,json,bh,...bin]);assert.equal(result.length,total)
 fs.writeFileSync(path.join(destination,name+'.glb'),result)
 console.log(name,v.length/10,I.length/3,total)
}
try{files.forEach((key,i)=>{if(!process.argv[2]||process.argv[2]===key)glb(key,names[i])})}finally{fs.rmSync(temp,{recursive:true,force:true})}
