"""Symbiotic Stack. Metres, Z up. Geometry for the continuous shot."""
import bpy as b,math as m,runpy,random as R,os,struct
from mathutils import Vector as V, Euler
b.ops.wm.read_factory_settings(use_empty=True)
R.seed(194);pi=m.pi
def mat(name,rgbHexString,roughness=.6,metal=.0,kind=0):
 a=b.data.materials.new(name);rgb=bytes.fromhex(rgbHexString[1:])
 a['colour']=list(rgb);a['r']=round(roughness*255);a['m']=round(metal*255);a['type']=kind
 a.diffuse_color=tuple((u/255)**2.2 for u in rgb)+(1,)
 return a
milk=mat('Opal','#f9f6ec');al=mat('Sandblasted','#bbb9b6',.4,.74);nick=mat('Anodised','#747372',.36,.63)
edge=mat('Rim','#e1e2df',.3,.9);metal=mat('Chrome','#c2c1be',.1,.99)
ink=mat('Graphite','#181a1d',.29,.17);rubber=mat('Rubber','#28282a',.67)
blue=mat('Klein','#1642ba',.35);brass=mat('Patina','#b28b56',.32,.82)
walnut=mat('Walnut','#835137',.5,.04,1);oak=mat('Ash edge','#c18d59',.5,.0,1)
ash=mat('Oak','#c7a582',.64,.0,2);ground=mat('Microcement','#e5dbcb',.8,.0,3)
wall=mat('Plaster','#f1ebe2',.9,.0,4);paper=mat('Vellum','#fffbf2',.85,.0,5)
lcd=mat('Monitor','#faf8f3',.25,0,6);second=mat('Edit','#20272b',.15,0,7)
key=mat('ABS','#efefeb',.42);foam=mat('Leather','#232428',.61,0,8)
stitch=mat('Seam','#494a4b',.5);coffee=mat('Crema','#552911',.12,.12)
def obj(o,a,r=0):
 o.data.materials.append(a);o.name='SS '+a.name
 if r:
  f=o.modifiers.new('Edges','BEVEL');f.width=r;f.segments=3 if r>.0029 else 2
  o.modifiers.new('Normals','WEIGHTED_NORMAL')
 return o
def cube(p,s,a,r=0,rot=(0,0,0)):
 b.ops.mesh.primitive_cube_add(size=1,location=p);o=b.context.object
 for v in o.data.vertices:
  for j in range(3):v.co[j]*=s[j]
 o.rotation_euler=rot;return obj(o,a,r)
def tube(p,q,r,a,rr=None,N=20,bevel=0):
 d=V(q)-V(p)
 b.ops.mesh.primitive_cone_add(vertices=N,radius1=r,radius2=r if rr==None else rr,depth=d.length,location=V(p)+.5*d)
 o=b.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
 return obj(o,a,bevel)
def ring(p,r,w,a,rot=(0,0,0),N=32):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,major_segments=N,minor_segments=8,location=p,rotation=rot)
 o=b.context.object
 for f in o.data.polygons:f.use_smooth=True
 return obj(o,a)
def ball(p,s,a,N=20):
 b.ops.mesh.primitive_uv_sphere_add(segments=N,ring_count=N//2,location=p);o=b.context.object;o.scale=s
 for f in o.data.polygons:f.use_smooth=True
 return obj(o,a)
def wire(ps,w,a):
 c=b.data.curves.new('Bend','CURVE');c.dimensions='3D';c.resolution_u=4;c.bevel_depth=w;c.bevel_resolution=1
 s=c.splines.new('BEZIER');s.bezier_points.add(len(ps)-1)
 for p,k in zip(ps,s.bezier_points):
  k.co=p;k.handle_left_type=k.handle_right_type='AUTO'
 o=b.data.objects.new('Bend',c);b.context.collection.objects.link(o);return obj(o,a)
def mesh(p,f,a,smooth=True):
 d=b.data.meshes.new('Shell');d.from_pydata(p,[],f);d.update()
 for i in d.polygons:i.use_smooth=smooth
 o=b.data.objects.new('Shell',d);b.context.collection.objects.link(o);return obj(o,a)
# Seamless photography wall, soft framed daylight.
cube((0,0,6.12),(12,12,.09),wall)
cube((0,0,-.045),(12,12,.09),ground)
for s in [-1,1]:
 cube((s*5.2,0,3.0),(.08,12,6.2),wall)
 cube((0,s*5.2,3.0),(12,.08,6.2),wall)
# Ply and oak edge, cantilever and cable trough, tubular steel sled base
cube((0,0,.732),(2.10,.86,.04),ash,.009)
cube((0,0,.712),(2.083,.846,.004),oak,.0019)
cube((0,.027,.692),(1.864,.457,.035),ink,.008)
for s in [-1,1]:
 x=.839*s
 wire([(x,.22,.71),(x,.23,.632),(x+.076*s,.358,.087),(x+.08*s,.336,.026),(x+.08*s,.260,.016),(x+.08*s,-.26,.016),(x+.08*s,-.336,.026),(x+.076*s,-.358,.087),(x,-.23,.632),(x,-.22,.71)],.0155,metal)
 for t in [-1,1]:
  cube((x,t*.219,.693),(.117,.083,.035),nick,.008)
  tube((x+s*.08,t*.235,0),(x+s*.08,t*.235,.018),.024,rubber,bevel=.004)
  tube((x,t*.228,.642),(x,t*.222,.681),.017,ink)
 tube((x,-.229,.646),(x,.229,.646),.011,metal)
# Dual aluminium displays. Screen origin is also the origin of the browser UI.
for j,x in enumerate([.365,-.327]):
 y=.20;z=1.135
 cube((x,.224,.758),(.226,.218,.012),al,.0055)
 cube((x,.22,.764),(.18,.187,.003),edge,.001)
 cube((x,.257,.95),(.122,.032,.376),al,.012)
 cube((x,.257,1.077),(.098,.047,.142),nick,.013)
 cube((x,y+.025,z),(.686,.044,.396),al,.017)
 cube((x,y+.044,z),(.605,.021,.325),al,.01)
 cube((x,y+.003,z),(.688,.015,.398),ink,.007)
 cube((x,y-.005,z),(.666,.002,.374625),second if j else lcd,.0009)
 for i in range(2):
  cube((x-.013+i*.023,y+.0559,z+.051),(.012,.002,.043),nick,.0008,(0,.29,0))
 for i in range(24):cube((x+.098+i*.007,y+.055,z-.123),(.003,.001,.012),nick)
 wire([(x-.064,.253,.97),(x-.065,.267,.886),(x-.086,.317,.810),(x-.109,.372,.761),(.03,.383,.765),(.034,.37,.756)],.0038,rubber)
 ball((x,.195,1.327),(.002,.003,.0017),nick,12)
tube((.034,.37,.752),(.034,.37,.757),.023,nick)
# Laptop-height keyboard, two-tone keycaps and optical mouse
cube((-.037,-.228,.758),(.416,.146,.012),al,.005)
cube((-.037,-.228,.765),(.412,.142,.006),ink,.0025)
for j in range(6):
 for i in range(18):
  if j==0 and 4<i<10:continue
  wide=6 if j==0 and i==4 else 1
  X=-.230+i*.0226+(wide-1)*.0113
  cube((X,-.284+j*.022,.770),(.0226*wide-.002,.0198,.006),blue if i==0 and j==5 else key if 0<j<5 and i<14 or wide==6 else al,.0015)
  if wide==1 and j>0:cube((X,-.281+j*.022,.7731),(.003,.001,.00025),nick)
ball((.230,-.216,.763),(.034,.059,.022),milk)['rig']=3
# Coffee, graphite pencil, A6 paper. No swaps for the close-up.
def cup(x,y):
 tube((x,y,.752),(x,y,.849),.042,milk,.049,56,.002)
 tube((x,y,.849),(x,y,.850),.043,coffee,.044,64)
 ring((x,y,.849),.047,.0024,milk,N=56);ring((x,y,.850),.042,.0009,walnut,N=56)
 wire([(x+.036,y,.835),(x+.075,y,.831),(x+.079,y,.804),(x+.065,y,.784),(x+.035,y,.779)],.006,milk)
cup(.825,.04)
A=-.405;C=(.791,-.222);D=(.244,.166)
def off(x,y,z):return (C[0]+x*m.cos(A)-y*m.sin(A),C[1]+x*m.sin(A)+y*m.cos(A),z)
for k in range(3):cube(off(0,0,.7524+.00076*k),(*D,.00076),paper if k==2 else milk,.00025,(0,0,A+(2-k)*.015))
for i,(y,Y,r,R1,a) in enumerate([(-.097,-.086,.004,.004,metal),(-.086,-.063,.004,.004,blue),(-.063,-.060,.0043,.0043,metal),(-.06,.048,.004,.004,ink),(.048,.065,.004,.0013,oak),(.065,.069,.0013,.00022,ink)]):
 tube(off(.144,y,.7563),off(.144,Y,.7563),r,a,R1,12)
# Indexed art books and a task lamp on the opposite end
covers=[ink,blue,milk]
for i in range(3):
 x=-.846;y=-.206;z=.752+i*.028;rot=(0,0,[-.14,.085,-.034][i]);a=covers[i]
 cube((x,y,z+.014),(.238,.29,.024),milk,.002,rot)
 for k in [.002,.026]:cube((x,y,z+k),(.245,.292,.004),a,.0015,rot)
 cube((x+.118,y+.118*m.sin(rot[2]),z+.014),(.009,.293,.026),a,.003,rot)
for i in range(2):cube((-.9+i*.017,-.15,.837),(.011,.09,.001),blue,0,(0,0,.22))
x=-.92
tube((x,.261,.752),(x,.261,.779),.093,ink,.083,40,.006)
for o in [-.013,.013]:
 tube((x+o,.245,.762),(x+o,.36,1.165),.006,ink)
 tube((x+o,.36,1.165),(x+o,-.076,1.41),.005,ink)
for y,z in [(.36,1.165),(.245,.8),(-.076,1.41)]:tube((x-.028,y,z),(x+.028,y,z),.014,brass)
tube((x,-.076,1.41),(x,-.121,1.36),.022,ink)
tube((x,-.121,1.36),(x+.048,-.178,1.239),.051,ink,.112,42,.003)
tube((x+.048,-.178,1.239),(x+.049,-.179,1.237),.106,milk,.106,42)
# Studio chair. Ribbed leather, polished aluminium.
x=-.09
tube((x,-.63,.085),(x,-.63,.427),.026,metal)
tube((x,-.63,.085),(x,-.63,.26),.04,ink)
for i in range(5):
 a=2*pi*i/5;X=x+.321*m.cos(a);Y=-.63+.321*m.sin(a)
 tube((x,-.63,.128),(X,Y,.072),.026,metal,.015)
 tube((X,Y,.041),(X,Y,.078),.012,ink)
 tube((X-.025,Y,.034),(X+.025,Y,.034),.034,rubber,N=18,bevel=.004)
 tube((X-.026,Y,.034),(X+.026,Y,.034),.014,nick)
cube((x,-.641,.42),(.516,.463,.068),foam,.031)
cube((x,-.866,.703),(.494,.056,.58),foam,.027,(.144,0,0))
for i in range(12):
 cube((x,-.824-i*.0064,.474+i*.044),(.485,.043,.046),foam,.018,(.144,0,0))
for j in [-1,1]:
 X=x+.249*j
 wire([(X,-.40,.41),(X,-.76,.398),(X,-.854,.461),(X,-.877,.646),(X,-.918,.974)],.013,metal)
 wire([(X,-.776,.423),(X,-.828,.568),(X,-.787,.652),(X,-.529,.646),(X,-.483,.576),(X,-.478,.41)],.011,metal)
 cube((X,-.657,.657),(.044,.27,.028),ink,.012)
if os.path.exists('src/artist.py') and not os.getenv('EMPTY'):
 before=set(b.context.scene.objects)
 runpy.run_path('src/artist.py',init_globals={'mat':mat})
 for o in set(b.context.scene.objects)-before:
  o.location.x-=.045
# Export indexed geometry, material tags & skin groups
dg=b.context.evaluated_depsgraph_get();b.context.view_layer.update()
data=[];indices=[];tab={}
for o in list(b.context.scene.objects):
 if o.type not in ['MESH','CURVE','SURFACE','FONT']:continue
 q=o.evaluated_get(dg);d=q.to_mesh();d.calc_loop_triangles();M=q.matrix_world;N=M.to_3x3().inverted_safe().transposed()
 pos=[tuple(M@v.co) for v in d.vertices]
 normals=[tuple((N@u.vector).normalized()) for u in d.corner_normals]
 attrs=[]
 for mat1 in d.materials:
  a=mat1 or milk;attrs.append((*a.get('colour',[217,211,197]),a.get('type',0),a.get('r',150),a.get('m',0),int(o.get('rig',0)),0))
 if not attrs:attrs=[(218,215,207,0,150,0,0,0)]
 for f in d.loop_triangles:
  meta=attrs[f.material_index]
  for i,l in zip(f.vertices,f.loops):
   n=normals[l];P=pos[i];k=P+tuple(round(x*127) for x in n)+meta
   if k not in tab:tab[k]=len(data);data.append(struct.pack('<6f8B',*P,*n,*meta))
   indices.append(tab[k])
 q.to_mesh_clear()
with open('lab/vertices','wb') as f:
 f.write(struct.pack('<II',len(data),len(indices)//3));f.write(b''.join(data));f.write(struct.pack('<%dI'%len(indices),*indices))
print(len(data),len(indices)//3,'geometry')
