# Blender 4.3 / Cycles / metre space. Run from MS-SITE-A.
import bpy as b, math as m, os, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene; sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=False
sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=1; sc.cycles.glossy_bounces=2
sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB'
sc.render.threads_mode='FIXED';sc.render.threads=7
sc.world=b.data.worlds.new('North');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.82,.81,.76,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.68
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
def mat(n,c,rough=.43,met=0,emit=0):
 a=b.data.materials.new(n);a.use_nodes=True; bs=a.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*c,1)),('Roughness',rough),('Metallic',met),('Emission Color',(*c,1)),('Emission Strength',emit)]:bs.inputs[k].default_value=v
 return a
milk=mat('kaolin',(.83,.78,.67));oak=mat('oak',(.57,.39,.245));dark=mat('graphite',(.016,.017,.021));steel=mat('chamfer',(.55,.53,.49),.22,.93);al=mat('silver',(.49,.47,.44),.36,.62)
blue=mat('ultramarine',(.013,.04,.235),.7);edge=mat('canvas',(.021,.065,.36),.81);ink=mat('ink',(.009,.039,.41));paper=mat('cotton',(.91,.89,.83))
panel=mat('diffuser',(.85,.84,.78),.39,0,.39); black=mat('glass',(.004,.006,.009),.15,.42); line=mat('line',(.31,.30,.28))
coffee=mat('tea',(.04,.023,.011))
def end(a,name,bevel=0):
 o=b.context.object;o.name=name;o.data.materials.append(a)
 if bevel:
  mod=o.modifiers.new('roll','BEVEL');mod.width=bevel;mod.segments=4
  o.modifiers.new('normals','WEIGHTED_NORMAL')
 return o
def box(p,d,a=milk,r=.004,rot=0,n='piece'):
 b.ops.mesh.primitive_cube_add(size=1,location=p);o=b.context.object;o.dimensions=d;b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.z=rot
 return end(a,n,r)
def ell(p,d,a=milk,n='clay'):
 b.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=24,location=p);b.context.object.scale=d;b.ops.object.shade_smooth()
 return end(a,n)
def tube(p,q,r,a=steel,rt=None):
 v=Vector(q)-Vector(p);b.ops.mesh.primitive_cone_add(vertices=36,radius1=r,radius2=r if rt==None else rt,depth=v.length,location=Vector(p)+v*.5)
 b.context.object.rotation_euler=v.to_track_quat('Z','Y').to_euler()
 return end(a,'turned',min(.0015,r/3))
def limb(p,q,r,a=milk):
 v=Vector(q)-Vector(p);o=ell(Vector(p)+v*.5,(r,r,v.length*.5+r*.56),a);o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
def ring(p,r,t,a,rot=(0,0,0)):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=64,minor_segments=12,location=p,rotation=rot);b.ops.object.shade_smooth();return end(a,'rim')
def light(p,q,e,w,c):
 b.ops.object.light_add(type='AREA',location=p);o=b.context.object;o.data.energy=e;o.data.size=w;o.data.color=c;o.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler()
light((-2.2,-1.8,3.8),(0,0,1),235,2.4,(1,.89,.75));light((1,1.9,3.5),(0,-.8,1),110,1.9,(1,.94,.87))
b.ops.object.light_add(type='CAMERA' if False else 'SUN');sun=b.context.object;sun.rotation_euler=(Vector((.85,1.2,-.68))).to_track_quat('-Z','Y').to_euler();sun.data.energy=2.35;sun.data.color=(1,.806,.62);sun.data.angle=.11
b.ops.object.camera_add();cam=sc.camera=b.context.object;cam.data.lens=40;cam.data.sensor_width=36;cam.data.clip_start=.01
def pose(p,q):
 cam.location=p;cam.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();b.context.view_layer.update()
def render(n,w,h,s):
 sc.cycles.samples=s;sc.render.resolution_x=w;sc.render.resolution_y=h
 sc.render.filepath=os.path.abspath('renders/'+n+'.png');b.ops.render.render(write_still=True)
arg=sys.argv[sys.argv.index('--')+1:]
if arg[0]=='products':
 sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
 for i in range(2):
  a=al if not i else dark;w=.48 if not i else .56;h=.56 if not i else .70
  box((0,0,h*.5+.027),(w,.39,h),a,.045)
  box((0,0,.027),(w-.06,.34,.048),black,.015)
  for z,r in [(.21 if not i else .245,w*.34),(h-.093,w*.105)]:
   def cy(y,l,rad,c):tube((0,y,z),(0,y-l,z),rad,c)
   cy(-.185,.018,r,black);cy(-.201,.008,.94*r,steel);cy(-.208,.006,.93*r,dark)
   ring((0,-.214,z),r*.815,r*.087,black,(m.pi/2,0,0))
   tube((0,-.214,z),(0,-.235,z),r*.76,blue if i else line,r*.36)
   ell((0,-.235,z),(.32*r,.05,.32*r),black)
  for x in [-.013,.002]:box((x,-.197,h*.5+.074),(.008,.003,.018),edge,.001)
  for j in range(6):box((w/2,.095-j*.022,h-.09),(.002,.011,.1),dark,.001)
  pose((.89,-1.87,.88),(0,0,.374));cam.data.lens=77
  render('model'+str(i),520,520,14)
  for o in list(sc.objects):
   if o.type=='MESH':b.data.objects.remove(o,do_unlink=True)
 sys.exit()
box((0,0,-.06),(12,12,.12),milk)
for side in [-1,1]:
 box((0,side*3.1,2.5),(12,.09,5),milk)
 box((side*3.6,0,2.5),(.1,10,5),paper)
# studio window and gobos
for i in range(9):box((-4,-1+i*.82,3.2),(.07,.06,4),dark)
for i in range(4):box((-4,.2,2+i*.9),(.08,7,.055),dark)
for i in range(3):box((-1.4+i*.62,-1.85,2.85),(.127,.12,3.8),milk)
for i in range(13):box((2.7+.05*m.sin(i),1+i*.15,1.6),(.2,.2,3.2),paper,.075)
box((0,0,.736),(1.85,.85,.034),oak,.009)
for x in [-.78,.78]:
 for j in [-1,1]: tube((x,j*.36,.018),(x,j*.25,.723),.014)
 tube((x,-.36,.018),(x,.36,.018),.014)
for x in [-.362,.418]:
 box((x,.212,.76),(.216,.2,.012),al,.006)
 box((x,.236,.918),(.116,.025,.32),al,.012)
 box((x,.20,1.117),(.752,.043,.436),al,.014)
 box((x,.1765,1.117),(.748,.009,.432),black,.007)
 box((x,.1717,1.117),(.72,.002,.405),panel,.0009)
 if x<0:
  for j in range(2):
   box((x-.312+.025*j,.169,1.285),(.017,.001,.005),ink,.0002)
   u=x+(-1 if j==0 else 1)*.142
   box((u,.169,1.142),(.078,.002,.105),al if not j else dark,.001)
   for z,r in [(1.126,.028),(1.172,.011)]:tube((u,.17,z),(u,.166,z),r,black)
   for k in range(4):box((u,.169,1.054-k*.021),(.105-k%2*.04,.001,.004),dark,.0004)
 else:
  box((x,.169,1.117),(.72,.002,.405),dark)
  for k in range(16):
   for j in range(3):box((x-.28+.127*j+.025*m.sin(k),.166,1.29-k*.022),(.08+.045*m.cos(j*k),.001,.005),edge if j==1 else al,.0005)
box((-.02,-.209,.765),(.415,.141,.02),al,.007)
for i in range(15):
 for j in range(5):box((-.2+i*.026,-.257+j*.024,.779),(.022,.021,.007),paper,.002)
ell((.32,-.176,.768),(.042,.063,.021))
for x,y in [(-.686,-.048)]:
 tube((x,y,.754),(x,y,.844),.045,milk)
 tube((x,y,.843),(x,y,.845),.04,coffee);ring((x,y,.846),.043,.003,milk);ring((x-.047,y,.804),.025,.006,milk,(m.pi/2,0,0))
box((-.536,-.273,.755),(.19,.132,.002),paper,.001,.15)
for i in range(2):box((-.595+.031*i,-.308+.005*i,.7564),(.024,.005,.0004),ink,.0002,.15)
tube((-.41,-.313,.759),(-.39,-.138,.759),.004,dark)
# figure, head incl. modelling planes, curled fingers, collared blue workwear
x=.074
box((x,-.599,.46),(.48,.428,.071),dark,.03)
box((x,-.825,.769),(.44,.043,.555),dark,.021).rotation_euler.x=.17
tube((x,-.60,.07),(x,-.60,.44),.032)
for i in range(5):
 v=i*m.pi*.4
 p=(x+.314*m.cos(v),-.6+.314*m.sin(v),.065);tube((x,-.6,.128),p,.019);ell((p[0],p[1],.035),(.028,.03,.033),dark)
for j in [-1,1]:
 u=x+.12*j
 limb((u,-.61,.564),(u,-.118,.512),.097,paper);limb((u,-.11,.53),(u,.012,.101),.08,paper);ell((u,.075,.068),(.068,.156,.064))
ell((x,-.567,.787),(.225,.151,.30),blue).rotation_euler.x=-.19
ell((x,-.54,.928),(.264,.142,.144),blue)
tube((x,-.533,1.009),(x-.015,-.475,1.13),.074,milk)
tube((x,-.542,1.01),(x,-.526,1.083),.117,edge,.089)
for j in [-1,1]:
 u=x+.21*j
 limb((u,-.53,.975),(u+.06*j,-.484,.75),.084,blue)
 v=(.319,-.189,.811) if j==1 else (-.113,-.229,.813)
 w=(u+.06*j,-.484,.75)
 limb(w,v,.065,blue)
 a=Vector(w).lerp(Vector(v),.82);tube(a,v,.059,edge,.048)
 for i in [.15,.28,.59]: 
  a=Vector(w).lerp(Vector(v),i);limb(a,a+Vector((.001,.015,.003)),.067,blue)
 ell(v,(.047,.07,.029))
 for k in range(4):
  a=Vector(v)+Vector((.017*(k-1.6),.037,.001));limb(a,a+Vector((-.005,.048,-.018)),.009)
 limb(Vector(v)+Vector((-.022*j,0,0)),Vector(v)+Vector((-.058*j,.038,-.012)),.012)
before=set(sc.objects)
ell((x-.018,-.457,1.18),(.099,.122,.136)).rotation_euler.x=-.19
ell((x-.021,-.425,1.13),(.081,.085,.081))
ell((x-.035,-.345,1.145),(.016,.022,.03))
for j in [-1,1]:ell((x-.018+j*.097,-.46,1.158),(.012,.019,.032))
b.ops.object.select_all(action='DESELECT')
for o in set(sc.objects)-before:o.select_set(True)
b.ops.object.join();head=b.context.object;b.ops.object.transform_apply(location=False,rotation=False,scale=True)
head.data.remesh_voxel_size=.004;b.ops.object.voxel_remesh()
m1=head.modifiers.new('plaster','SMOOTH');m1.factor=.94;m1.iterations=18;b.ops.object.shade_smooth()
# Arc ends exactly on the normal of the primary display
cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=4.8
def arc(i):
 t=i/100;ang=m.radians(-150*(1-t));d=1.48-.134*t
 q=Vector((-.362+.255*(1-t)+.338*m.exp(-((t-.815)/.105)**2)*min(1,(1-t)*10),.17-.24*(1-t),1.117-.075*(1-t)))
 p=q+Vector((d*m.sin(ang),-d*m.cos(ang),.188*(1-t)))
 pose(p,q);cam.data.dof.focus_distance=(p-q).length
 sc.render.resolution_x=960;sc.render.resolution_y=600
 def proj(x,z):
  v=world_to_camera_view(sc,cam,Vector((x,.1707,z)));return [round(v[0],8),round(1-v[1],8)]
 return dict(id=i,angle=round(m.degrees(ang),2),camera=list(p),aim=list(q),screen=[proj(x,z) for z in [1.3195,.9145] for x in [-.722,-.002]])
poses=[arc(i) for i in range(101)]
json.dump(poses,open('src/camera.json','w'),indent=1)
for k in arg:
 i=int(k);arc(i)
 if i==100 and 'SMALL' not in os.environ:render('f100',1600,1000,16)
 else:render('f%03d'%i,944,590,4)
