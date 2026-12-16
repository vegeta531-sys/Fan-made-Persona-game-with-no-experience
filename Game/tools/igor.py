"""Import the supplied T-pose OBJ with UVs and normals. Run python3 tools/igor.py PATH_TO_ZIP."""
from pathlib import Path
import sys, struct, zipfile, math
root=Path(__file__).resolve().parents[1]
def import_igor(file):
    pos,uv,norm,vertices,indices=[],[],[],[],[]
    material={'igorl_face_outline':14, 'igorl_hair_outline':5,'igorl_eye':15,'igorl_kubi:1':16,
              'body_suit':1,'body_suit_1':1,'body_kubi':1}
    # The original second eyeball pass is a duplicate shadow overlay. Our toon shader
    # computes the shadow. Keep the first eyeballs and both separate pupil meshes.
    with zipfile.ZipFile(file) as archive:
        for name,tex in [('Body','body01_512'),('Face','face01'),('Hair','hair01')]:
            (root/'art'/f'igor{name}.png').write_bytes(archive.read('Igor/igorl_t01_'+tex+'.png'))
        rows=archive.read('Igor/Igor.obj').decode('utf8').splitlines()
    lut={}
    def blend(a,b,f):
        if f<.001: return a
        if f>.999: return b
        return 16+a*16+b+f
    def bone(x,y,z):
        s=x>0
        x=abs(x)
        if mat in (14,15,16,5):return 2
        if name=='body_kubi':return blend(1,2,(z-.126)/.063)
        if y>1.36 and x>.158:
            if x<.5:return blend(1,11 if s else 9,(x-.158)/.126)
            if x<.8:return blend(11 if s else 9,12 if s else 10,(x-.53)/.101)
            return blend(12 if s else 10,15 if s else 14,(x-.906)/.063)
        if y<1.005:
            hip=6 if s else 3
            if y<.18:return blend(hip+2,hip+1,(y-.073)/.08)
            if y<.7:return blend(hip+1,hip,(y-.508)/.081)
            if z<-.122:return 0
            return blend(hip,0,(y-.817)/.157)
        return 1
    for row in rows:
        if not row.strip(): continue
        op,*rest=row.split()
        if op=='v':pos.append([float(v)*.01 for v in rest])
        if op=='vt':uv.append([float(rest[0]),1-float(rest[1])])
        if op=='vn':norm.append(list(map(float,rest)))
        if op=='usemtl':
            name=rest[0]
            mat=material.get(name)
        if op!='f' or not mat:continue
        tri=[]
        for ref in rest:
            key=(name,ref)
            if key not in lut:
                a,b,c=(int(i)-1 for i in ref.split('/'))
                x,y,z=pos[a]
                # Seat the pupil just above the white of the eye.
                if mat==16:z+=.00335
                geom=[x,y,z,*norm[c],-mat,*uv[b],bone(x,y,z)]
                assert len(geom)==10 and all(map(math.isfinite,geom))
                lut[key]=len(vertices)
                vertices.append(geom)
            tri.append(lut[key])
        for j in range(2,len(tri)):indices.extend((tri[0],tri[j-1],tri[j]))
    assert len(vertices)<65536 and len(indices)==6770*3
    with (root/'models'/'igor.mesh').open('wb') as out:
        out.write(struct.pack('<II',len(vertices),len(indices)))
        for group in vertices:out.write(struct.pack('<10f',*group))
        out.write(struct.pack('<%dH'%len(indices),*indices))
    print('Igor, %d vertices and %d triangles'%(len(vertices),len(indices)//3))
if __name__=='__main__': import_igor(sys.argv[1])
