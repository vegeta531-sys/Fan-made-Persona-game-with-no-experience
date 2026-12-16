"""Retarget the face in the supplied FBX to the London doctor rig.

Only facial layers are read from the mesh. The two WebP slots share source UVs
but use independent face and eye colour treatments in the game's shader.
"""
from collections import Counter, defaultdict
import math
import shutil
import struct
from rose import ROOT, REFERENCES, load_fbx

SKIN = {'脸', '眉毛', '牙齿', '舌头', '口腔', '眼白'}
IRIS = {'眼睛'}
EXPRESSION = {'口角上げ': .10, 'びっくり': .21, 'にこり': .37}


def fit(p):
    x, d, h = p
    # World axes +Y up, +Z forward. Keep the gaze centred in the sockets
    # and widen the lower jaw to match the doctor's portrait.
    jaw = math.exp(-((h-1.528)/.032)**2)
    bridge = math.exp(-((h-1.560)/.011)**2)
    eyes = math.exp(-((h-1.596)/.011)**2)
    X = x * (1.155 - 26*x*x + .097*jaw)
    Y = 1.584 + 1.06*(h-1.50445) - .0018*bridge - .0015*eyes
    Z = .0478 - .941*d - (.0094*bridge+.0047*jaw)*min(1.,max(0.,-d/.044))
    # Fit underneath the swept forelock at both temples.
    crown = max(0., min(1., (Y-1.705)/.036))
    side = max(0., min(1., (abs(X)-.018)/.04))
    Z -= .014 * crown * side
    X *= 1. - .061 * crown * side
    return X,Y,Z


def normal(p,n):
    # Inverse-transpose via local tangent frames keeps the lid and
    # cheek normals smooth despite the non-uniform profile adjustment.
    def derivative(i):
        a,b=list(p),list(p)
        a[i]-=.00001
        b[i]+=.00001
        return [(j-k)*50000 for j,k in zip(fit(b),fit(a))]
    a,b,c = [derivative(i) for i in range(3)]
    z=n[1]/b[2]
    # X and Z both change with lateral distance and forehead height.
    x=(n[0]-z*a[2])/a[0]
    y=(n[2]-x*c[0]-z*c[2])/c[1]
    r=math.hypot(x,y,z) or 1.
    return x/r,y/r,z/r


def close_head(rows,indices,border):
    # Close the back of the front shell beneath the new hair and tuck the
    # underside into the neck. Ignore all other openings such as lips.
    adjacency=defaultdict(list)
    for (a,b),count in border.items():
        if count==1:
            adjacency[a].append(b)
            adjacency[b].append(a)
    loop=[min(adjacency,key=lambda p:p[2])]
    while True:
        choices=[p for p in adjacency[loop[-1]] if p not in loop]
        if not choices:
            break
        loop.append(max(choices,key=lambda p:p[0]))
    assert len(loop)==66 and loop[0] in adjacency[loop[-1]]
    rim=[fit(p) for p in loop]
    prev=None
    for r,z0 in ((1.,None),(1.,-.02),(.83,-.056),(.5,-.071)):
        start=len(rows)
        for x,y,z in rim:
            u,v = r*x, 1.673+r*(y-1.673)
            if z0 is not None:
                z=z0
                v+=.33*max(0.,1.64-y)
            n=(u,v-1.673,min(-.009,z))
            size=math.hypot(*n)
            rows.append((u,v,z,*(a/size for a in n),-4,.84,.15,2))
        if prev is not None:
            for i in range(len(loop)):
                j=(i+1)%len(loop)
                indices.extend((prev+i,start+i,prev+j,prev+j,start+i,start+j))
        prev=start
    tip=len(rows)
    rows.append((0,1.673,-.079,0,0,-1,-4,.84,.15,2))
    for i in range(len(loop)):
        indices.extend((prev+i,tip,prev+(i+1)%len(loop)))


def doctor_mesh(fbx):
    objects=fbx.get('Objects')
    mesh,=[g for g in objects.items('Geometry') if g.values[-1]=='Mesh']
    model,=[m for m in objects.items('Model') if m.values[-1]=='Mesh']
    names={m.values[0]:m.values[1].split('.')[0] for m in objects.items('Material')}
    slots=[names[c.values[1]] for c in fbx.get('Connections').items('C')
           if c.values[0]=='OO' and c.values[2]==model.values[0] and c.values[1] in names]
    assert (SKIN | IRIS).issubset(slots)
    xyz=list(mesh.value('Vertices'))
    for shape in objects.items('Geometry'):
        if shape.values[1] not in EXPRESSION:
            continue
        w=EXPRESSION[shape.values[1]]
        offsets=shape.value('Vertices')
        for j,i in enumerate(shape.value('Indexes')):
            for k in range(3):
                xyz[3*i+k]+=w*offsets[3*j+k]
    norms=mesh.get('LayerElementNormal')
    uv=mesh.get('LayerElementUV')
    materials=mesh.get('LayerElementMaterial')
    assert materials.value('MappingInformationType')=='ByPolygon'
    for layer in (norms,uv):
        assert layer.value('MappingInformationType')=='ByPolygonVertex'
        assert layer.value('ReferenceInformationType')=='IndexToDirect'
    mat=materials.value('Materials')
    normal_values,ni=norms.value('Normals'),norms.value('NormalsIndex')
    uv_values,ti=uv.value('UV'),uv.value('UVIndex')
    rows,indices,lookup=[],[],{}
    boundary=Counter()
    poly,points=[],[]
    polygon=0
    for j,index in enumerate(mesh.value('PolygonVertexIndex')):
        name=slots[mat[polygon]]
        if name in SKIN or name in IRIS:
            i=index if index>=0 else ~index
            p=xyz[3*i:3*i+3]
            n=normal_values[3*ni[j]:3*ni[j]+3]
            u,v=uv_values[2*ti[j]:2*ti[j]+2]
            # A common eyelid tint on both sides of the doctor's face.
            if name in ('脸','眉毛') and u>.5 and .108<1-v<.727:
                u=1-u
            x,y,z = fit(p)
            if name in IRIS and 1-v<.718:
                # Catchlights use their own little islands. Bring the reflection
                # to the upper iris without moving the gaze.
                centre=.0335 if x>0 else -.0463
                x += .0023
                y = 1.6809 + (y-1.6778)*1.55
                z += .00125 - math.copysign(.00065,centre)
                u,v=.064,.32
            row=(x,y,z,*normal(p,n),-7 if name in IRIS else -4,u,1-v,2)
            if row not in lookup:
                lookup[row]=len(rows)
                rows.append(row)
            poly.append(lookup[row])
            points.append(tuple(round(c,6) for c in p))
        if index<0:
            if name=='脸':
                for a,b in zip(points,points[1:]+points[:1]):
                    boundary[tuple(sorted((a,b)))]+=1
            for i in range(2,len(poly)):
                indices.extend((poly[0],poly[i-1],poly[i]))
            polygon+=1
            poly,points=[],[]
    assert polygon==len(mat)
    close_head(rows,indices,boundary)
    return rows,indices


def build():
    rows,indices=doctor_mesh(load_fbx(REFERENCES/'Dan Heng.fbx'))
    assert len(rows)<65536 and 0<=min(indices)<=max(indices)<len(rows)
    assert all(math.isfinite(c) for v in rows for c in v)
    assert all(abs(x)<.087 and 1.583<y<1.76 and -.081<z<.11 for x,y,z,*_ in rows)
    assert all(0<=v[7]<=1 and 0<=v[8]<=1 and v[9]==2 for v in rows)
    assert all(abs(math.hypot(*v[3:6])-1)<.0001 for v in rows)
    with (ROOT/'models'/'doctor.mesh').open('wb') as f:
        f.write(struct.pack('<II',len(rows),len(indices)))
        for v in rows:
            f.write(struct.pack('<10f',*v))
        f.write(struct.pack('<%dH'%len(indices),*indices))
    for name in ('doctorFace.webp','doctorEye.webp'):
        shutil.copyfile(REFERENCES/'脸(1).webp',ROOT/'art'/name)
    print('Doctor',len(rows),'vertices',len(indices)//3,'triangles')


if __name__=='__main__':
    build()
