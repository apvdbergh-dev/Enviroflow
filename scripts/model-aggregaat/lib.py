import bpy, bmesh, math, json, struct, gzip, sys, numpy as np
from mathutils import Vector, Matrix; from mathutils.bvhtree import BVHTree
pi=math.pi; PARTS={}; order=[]; cur=None
def part(n):
    global cur; PARTS[n]={}; order.append(n); cur=PARTS[n]
def rot(rx=0,ry=0,rz=0): return Matrix.Rotation(rx,4,'X')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rz,4,'Z')
def put(mat,bm,x=0,y=0,z=0,rx=0,ry=0,rz=0,sc=None):
    M=Matrix.Translation((x,y,z))@rot(rx,ry,rz)
    if sc: M=M@Matrix.Diagonal((*sc,1))
    bm.transform(M); cur.setdefault(mat,[]).append(bm); return bm
def rbox(w,h,d,r=.004,seg=2):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bm.transform(Matrix.Diagonal((w,h,d,1)))
    r=min(r,min(w,h,d)*.49); seg=1 if max(w,h,d)<.075 or r<.0045 else min(seg,3)
    if r>0: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES')
    return bm
AX={'y':Matrix.Identity(4),'x':Matrix.Rotation(-pi/2,4,'Z'),'z':Matrix.Rotation(pi/2,4,'X')}
def lathe(prof,axis='y',seg=28,a0=0):
    """prof: [(r,y)] van onder naar boven"""
    bm=bmesh.new(); rings=[]
    for r,y in prof:
        if r<1e-5: rings.append([bm.verts.new((0,y,0))])
        else: rings.append([bm.verts.new((r*math.cos(a0+i/seg*2*pi),y,r*math.sin(a0+i/seg*2*pi))) for i in range(seg)])
    for a,b in zip(rings,rings[1:]):
        for i in range(seg):
            j=(i+1)%seg
            if len(a)==1 and len(b)==1: continue
            if len(a)==1: bm.faces.new((a[0],b[i],b[j]))
            elif len(b)==1: bm.faces.new((a[j],a[i],b[0]))
            else: bm.faces.new((a[j],a[i],b[i],b[j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.transform(AX[axis]); return bm
def cyl(r,h,axis='y',b=.003,seg=24,r2=None):
    r2=r if r2 is None else r2; seg=seg if seg<=8 else min(seg,int(9+max(r,r2)*330)); b=min(b,r*.45,h*.45)
    if max(r,r2)<.012: return lathe([(0,-h/2),(r,-h/2),(r2,h/2),(0,h/2)],axis,min(seg,9))
    return lathe([(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r2,h/2-b),(r2-b,h/2),(0,h/2)],axis,seg)
def bolt(x,y,z,axis='y',s=1,r=.009,mat='zink'):
    """zeskantkop met ring; s = kant waar de kop naartoe wijst"""
    w=lathe([(r*1.55,0),(r*1.55,.0022),(r*.9,.0022)],axis,8); h=lathe([(r*1.15,.002),(r*1.15,.0095),(0,.0105)],axis,6)
    for bm in (w,h):
        if s<0: bm.transform({'y':Matrix.Rotation(pi,4,'X'),'x':Matrix.Rotation(pi,4,'Y'),'z':Matrix.Rotation(pi,4,'X')}[axis])
        put(mat,bm,x,y,z)
def spline(pts,n=30):
    P=[Vector(p) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out=[]; m=len(P)-3
    for k in range(n+1):
        t=k/n*m; i=min(int(t),m-1); u=t-i; a,b,c,d=P[i:i+4]
        out.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return out
def tube(pts,r,n=30,sides=10,fr=None,raw=False,cap=True):
    sides=min(sides,int(5+r*260)); n=n if fr or raw else max(6,int(n*.72))
    P=[Vector(p) for p in pts] if raw else spline(pts,n); bm=bmesh.new(); T=[(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized() for i in range(len(P))]
    N=T[0].orthogonal().normalized(); rings=[]
    for i,(p,t) in enumerate(zip(P,T)):
        N=(N-t*N.dot(t)).normalized(); B=t.cross(N); q=r*(fr(i/(len(P)-1),i) if fr else 1)
        rings.append([bm.verts.new(p+(N*math.cos(a/sides*2*pi)+B*math.sin(a/sides*2*pi))*q) for a in range(sides)])
    for a,b in zip(rings,rings[1:]):
        for i in range(sides): j=(i+1)%sides; bm.faces.new((a[i],a[j],b[j],b[i]))
    if cap: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    return bm
def corr(pts,r,n=70,sides=14,d=.12): return tube(pts,r,n,sides,fr=lambda t,i:1+d*(1 if i%2 else -1)*.5)
def clamp_(p,t,r,mat='zink'):
    """slangklem rond punt p met richting t"""
    t=Vector(t).normalized(); q=Vector((0,1,0)).rotation_difference(t).to_matrix().to_4x4(); M=Matrix.Translation(p)@q
    b=lathe([(r,-.006),(r+.0025,-.006),(r+.0025,.006),(r,.006)],'y',16); b.transform(M); cur.setdefault(mat,[]).append(b)
    b=rbox(.018,.012,.01,.002,1); b.transform(M@Matrix.Translation((0,0,r+.005))); cur.setdefault(mat,[]).append(b)
def extr(poly,depth,b=.004,axis='z',seg=2):
    """veelhoek in XY, uitgetrokken langs z (gecentreerd)"""
    bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,y,-depth/2)) for x,y in poly]); r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,0,depth)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if b: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.6],offset=b,segments=seg,profile=.5,affect='EDGES')
    if axis=='x': bm.transform(Matrix.Rotation(pi/2,4,'Y'))
    return bm
def cuts(a,b,extra=(),step=.09):
    s=sorted({round(v,5) for v in (a,b,*extra)}); o=[]
    for p,q in zip(s,s[1:]):
        n=max(1,round((q-p)/step)); o+=[p+(q-p)*i/n for i in range(n)]
    return o+[s[-1]]
def sheet(w,h,th=.012,holes=(),b=.003,step=.13,ch=0):
    """plaat in XY met rechthoekige gaten (x0,y0,x1,y1), voorkant op z=+th/2"""
    X=cuts(-w/2,w/2,[v for o in holes for v in (o[0],o[2])],step); Y=cuts(-h/2,h/2,[v for o in holes for v in (o[1],o[3])],step); bm=bmesh.new(); V=[[bm.verts.new((x,y,-th/2)) for y in Y] for x in X]; fs=[]
    for i in range(len(X)-1):
        for j in range(len(Y)-1):
            cx,cy=(X[i]+X[i+1])/2,(Y[j]+Y[j+1])/2
            if any(o[0]<cx<o[2] and o[1]<cy<o[3] for o in holes): continue
            fs.append(bm.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1])))
    for v in [v for v in bm.verts if not v.link_faces]: bm.verts.remove(v)
    r=bmesh.ops.extrude_face_region(bm,geom=fs); bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,0,th)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    if b: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.6],offset=b,segments=1,profile=.5,affect='EDGES')
    return bm
def grid(fn,nu,nv,flip=False):
    bm=bmesh.new(); V=[[bm.verts.new(fn(i/nu,j/nv)) for j in range(nv+1)] for i in range(nu+1)]
    for i in range(nu):
        for j in range(nv):
            q=(V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]); bm.faces.new(q[::-1] if flip else q)
    return bm
def scoop(w,h,d):
    """geperste ventilatiekieuw: plaatwerk dat onderaan naar buiten staat"""
    f=lambda u,v:((u-.5)*w,-h*v,d*math.sin(v*pi/2)*(1-abs(2*u-1)**8)); a=grid(f,10,3,True); return a
def scoops(w,h,d,n,pitch,x,y,z,s=1,mat='lak'):
    for i in range(n):
        yy=y+(n-1)*pitch/2-i*pitch+h/2
        put(mat,scoop(w,h,d),x,yy,z,ry=0 if s>0 else pi); b=grid(lambda u,v:((u-.5)*w*.985,-h+.0015,v*d*.97*(1-abs(2*u-1)**8)),10,1); put('zwart',b,x,yy,z,ry=0 if s>0 else pi)
def ring_plate(half,r,th,seg=40):
    """vierkante plaat met rond gat (YZ-vlak, dikte langs x)"""
    bm=bmesh.new(); A=[];B=[]
    for i in range(seg):
        a=i/seg*2*pi+pi/seg; c,s=math.cos(a),math.sin(a); k=half/max(abs(c),abs(s)); A.append(bm.verts.new((0,r*c,r*s))); B.append(bm.verts.new((0,k*c,k*s)))
    fs=[bm.faces.new((A[i],A[(i+1)%seg],B[(i+1)%seg],B[i])) for i in range(seg)]; r_=bmesh.ops.extrude_face_region(bm,geom=fs); bmesh.ops.translate(bm,verts=[v for v in r_['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(th,0,0)); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); return bm
# ---------------- wegschrijven ----------------
def save(path,ao_dist=.22,ndir=28):
    rng=np.random.default_rng(3); D=rng.normal(size=(ndir,3)); D/=np.linalg.norm(D,axis=1)[:,None]; D=[Vector(x) for x in D]; head=[]; blob=[]; tot=0; scale={}
    for pn in order:
        G=[]; av=[];af=[]; prep=[]
        for mat,bms in PARTS[pn].items():
            V=[];F=[]
            for bm in bms:
                bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.verts.index_update(); o=len(V); V+=[v.co.copy() for v in bm.verts]; F+=[[o+v.index for v in f.verts] for f in bm.faces if f.calc_area()>1e-10]; bm.free()
            prep.append((mat,V,F)); o=len(av); av+=V; af+=[[o+i for i in f] for f in F] if mat!='glas' else []
        scale[pn]=max(abs(c) for v in av for c in v)*1.0001; bvh=BVHTree.FromPolygons(av,af)
        for mat,V,F in prep:
            v=np.array([tuple(x) for x in V]); f=np.array(F); n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); ar=np.linalg.norm(n,axis=1); u=n/np.maximum(ar,1e-12)[:,None]; inc=[[] for _ in V]
            for i,t in enumerate(F):
                for k in t: inc[k].append(i)
            P=[];N=[];A=[];I=[]; key={}; lim=math.cos(math.radians(46)); cache={}
            for i,t in enumerate(F):
                for k in t:
                    fs=[j for j in inc[k] if u[j]@u[i]>lim]; kk=(k,tuple(fs))
                    if kk not in key:
                        m=(n[fs]).sum(0); m=m/max(np.linalg.norm(m),1e-12); key[kk]=len(P); P.append(v[k]); N.append(m); nn=Vector(m); hit=to=0; p=V[k]+nn*.0025
                        for d in D:
                            c=d.dot(nn)
                            if c<.1: continue
                            to+=c; h=bvh.ray_cast(p,d,ao_dist)
                            if h[0]: hit+=c*(1-(h[3]/ao_dist)*.75)
                        A.append(max(.12,1-hit/max(to,1e-6)))
                    I.append(key[kk])
            P=np.array(P);N=np.array(N); assert len(P)<65536; ps=scale[pn]
            q=np.round(P/ps*4095).astype(int); dq=np.diff(q,axis=0,prepend=np.zeros((1,3),int)); zz=np.where(dq>=0,dq*2,-dq*2-1).astype('<u2').T
            nq=np.round(N*60).astype(int); dn=(np.diff(nq,axis=0,prepend=np.zeros((1,3),int))&255).astype('u1').T
            aq=np.round(np.array(A)*31).astype(int); da=(np.diff(aq,prepend=0)&255).astype('u1')
            code=[];h=0
            for k in I:
                code.append(h-k)
                if k==h: h+=1
            ic=np.array(code,'<u2'); G.append([mat,len(P),len(I)]); blob.append((zz,ic,dn,da)); tot+=len(I)//3
        head.append([pn,round(scale[pn],5),G]); print(pn,sum(g[2] for g in G)//3,end=' ')
    H=json.dumps({'p':head},separators=(',',':')).encode(); H+=b' '*((4-len(H)%4)%4); out=struct.pack('<I',len(H))+H
    for k in range(4):     # soort bij soort en byte bij byte: comprimeert veel beter
        for by in ((0,1) if k<2 else (None,)):
            for b in blob: a=b[k]; out+=a.tobytes() if by is None else ((a>>(8*by))&255).astype('u1').tobytes()
    z=gzip.compress(out,9,mtime=0); open(path,'wb').write(z); print('totaal',tot,'driehoeken',len(out)//1024,'KB →',len(z)//1024,'KB')
