"""Convert the two supplied XPS 2.15 meshes into portable skin data. Python stdlib only."""
from pathlib import Path
import struct,io,math,sys,json,zipfile
ROOT=Path(__file__).resolve().parents[1]
src=ROOT.parent/'Model-References'
def source(key):
    with zipfile.ZipFile(src/('joker beta.zip' if key=='doc' else 'Kotone.zip')) as arc:
        fp=io.BytesIO(arc.read('xps.xps'))
    def read(form):
        return struct.unpack('<'+form,fp.read(struct.calcsize('<'+form)))
    def u32():return read('I')[0]
    def name():
        n=read('B')[0]
        if n>127:n=(n&127)+128*read('B')[0]
        return fp.read(n).decode('utf-8',errors='replace')
    assert read('IHH')==(323232,2,15)
    name()
    size=u32()
    name();name();name()
    fp.read(size*4)
    n=u32()
    assert n<1600,n
    bones=[(name(),*read('h3f')) for _ in range(n)]
    count=u32()
    meshes=[]
    for _ in range(count):
        m=name();uv=u32();nt=u32()
        assert nt<100,(m[:25],uv,nt,fp.tell())
        textures=[(name(),u32()) for _ in range(nt)]
        nv=u32()
        assert nv<500000 and uv<5,(nv,uv)
        data=[read('6f4B'+str(uv*2)+'f4H4f') for i in range(nv)]
        nt=u32()
        assert nt<500000,(nt,m,nv,uv,fp.tell())
        triangles=[read('3I') for i in range(nt)]
        meshes.append((m,textures,data,triangles))
    return bones,meshes
if __name__=='__main__' and '--info' in sys.argv:
 for key in ['doc','nav']:
    b,ms=source(key)
    for i,(m,tex,v,tri) in enumerate(ms):
        if 'weapon' in m.lower() or 'gun' in m.lower() or 'holster' in m.lower():continue
        print(i,m,tex[:1],len(v),len(tri),[(round(min(j[c] for j in v),3),round(max(j[c] for j in v),3)) for c in (0,1,2,10,11)])
    print('bones',len(b),[(i,o[0],[round(t,3) for t in o[2:]]) for i,o in enumerate(b) if any(a in o[0].lower() for a in ['elbow','upperarm','forearm','wrist','shoulder','thigh','knee','calf','ankle','head','neck','spine','foot'])][:34])

# Retarget only the costume, hands, hair and face groups. No third party importer is required.
def retarget(key):
    b,meshes=source(key)
    guy=key=='doc'
    scale=1.842/(2.234 if guy else 1.650)
    origin_z=.069 if guy else .012
    material=({2:4,3:11,4:4,5:11,6:4,7:4,8:4,9:5,10:5,11:6,12:3,13:8,14:9,15:10,17:4,18:3}
              if guy else {0:3,1:12,5:7,6:4,8:5})
    def which(i):
        if guy:
            if 44<=i<=67:return 9 if i<=46 else 10
            if 72<=i<=95:return 11 if i<=74 else 12
            if i in (7,9,10,11):return 3
            if i in (8,15,16,17):return 6
            if i in (12,18):return 4 if i==12 else 7
            if i in (13,14,19,20):return 5 if i<19 else 8
            if i>=99:return 2
            if 22<=i<=39:return 13 if i%3==0 else 1
            return 1 if i>=6 else 0
        if 131<=i<=166:return 11 if i in (131,160,161,162,163,164,165,166) else 12
        if 168<=i<=200:return 9 if i in (168,199,200) else 10
        if 24<=i<130:return 2
        if i in (3,10,11):return 6
        if i in (12,19,20):return 3
        if i in (13,17,18):return 4
        if i in (4,7,8):return 7
        if i in (5,6,9):return 8
        if i in (14,15,16):return 5
        if i>=251:return 13
        return 1 if i>=21 else 0
    rows=[];triangles=[]
    for mi,mat in material.items():
        m,_,v,tri=meshes[mi]
        base=len(rows)
        for vertex in v:
            X,Y,Z,NX,NY,NZ=vertex[:6]
            W={}
            for bi,w in zip(vertex[-8:-4],vertex[-4:]):
                if w>0:
                    j=which(bi)
                    W[j]=W.get(j,0)+w
            if mat in (4,5,7,11):W={2:1.}
            if not W:W={0:1.}
            x,y,z=X,Y,Z
            nx,ny,nz=NX,NY,NZ
            # Apply weighted rest-pose correction before ordinary forward kinematics.
            side=1 if X>0 else -1
            sx,sy,sz=b[(72 if side==1 else 44) if guy else (131 if side==1 else 168)][2:]
            arm=sum(W.get(i,0) for i in range(9,13))
            angle=-side*(1.399 if guy else .676)*arm
            co,si=math.cos(angle),math.sin(angle)
            x=sx+(X-sx)*co-(Y-sy)*si+side*.018*arm
            y=sy+(Y-sy)*co+(X-sx)*si
            nx=NX*co-NY*si;ny=NX*si+NY*co
            if guy and mat==6:
                # Relax the extended fingers slightly.
                x-=side*max(0,abs(X)-.897)**2*1.7
            if (guy and mi==12 and Y<1.46 and Y>.66) or (not guy and 13 in W):
                h=max(0,min(1,((1.46-Y)/.29 if guy else (1.01-Y)/.34)))
                if guy or W.get(13,0)>.15:
                    stride=3 if side==-1 else 6
                    W={1:1-h,13:h*.57,stride:.43*h}
            joints=sorted(W.items(),key=lambda p:-p[1])
            (j,w),(other,w2)=(joints+[(0,0)])[:2]
            code=j if w2<.001 else 16+16*j+other+w2/(w2+w)
            u,v=vertex[10:12]
            rows.append((x*scale,y*scale,(Z+origin_z)*scale,nx,ny,nz,-mat,u,v,code))
        for a,c,d in tri:triangles.extend([base+a,base+c,base+d])
    assert len(rows)<65536 and max(triangles)<len(rows)
    dst=ROOT/'models'
    dst.mkdir(exist_ok=True)
    with (dst/(key+'.mesh')).open('wb') as f:
        f.write(struct.pack('<2I',len(rows),len(triangles)))
        for row in rows:f.write(struct.pack('<10f',*row))
        f.write(struct.pack('<%dH'%len(triangles),*triangles))
    print(key,len(rows),'vertices,',len(triangles)//3,'triangles')
if __name__=='__main__' and '--info' not in sys.argv:
    for key in ('doc','nav'):retarget(key)
    for f in src.glob('*.webp'):
        if f.name.startswith(('PC079_01_body','PC079_01_face','PC079_01_eye','PC079_01_hair','c0001_t01_')):
            (ROOT/'art'/f.name).write_bytes(f.read_bytes())

