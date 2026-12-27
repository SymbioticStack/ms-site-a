"""Sculpted porcelain atelier figure. Source coordinates in metres, Z up.
Use runpy.run_path('src/artist.py', init_globals={'mat':mat}) in Blender.
The four motion regions encode torso, headphones/head, pointer and typing.
"""
import bpy
from math import *
from mathutils import Vector as V, Euler

skin=mat('Biscuit','#E9DEC6',.59)
shirt=mat('Cotton','#FCFAF2',.87)
canvas=mat('Chore · cobalt twill','#1942AE',.82)
roll=mat('Chore · selvedge','#2553C6',.8)
pocket=mat('Chore · patch','#1E4AB9',.82)
hem=mat('Chore · piping','#0E318E',.8)
line=mat('Chore · thread','#5279DC',.83)
cer=mat('Snap · enamel','#212F54',.4,.33)
trouser=mat('Ecru denim','#CBBEA6',.95)
dark=mat('Black foam','#151619',.64)
black=mat('ABS','#222326',.29,.17)
silver=mat('Aluminium','#B1AEA7',.3,.82)
chrome=mat('Headphone yoke','#717579',.23,.9)
rubber=mat('Natural rubber','#DED8CA',.82)
rig=1
def put(name,material,verts,faces,smooth=True):
 m=bpy.data.meshes.new(name)
 m.from_pydata(verts,[],faces)
 m.materials.append(material)
 m.update()
 if smooth:m.polygons.foreach_set('use_smooth',[True]*len(faces))
 ob=bpy.data.objects.new('Atelier / '+name,m)
 bpy.context.collection.objects.link(ob)
 ob['rig']=rig
 return ob

def sweep(name,a,fn,rows,n,cap=True):
 vv=[fn(i,2*pi*j/n) for i in range(rows) for j in range(n)]
 ff=[(k+j,k+(j+1)%n,k+n+(j+1)%n,k+n+j) for k in range(0,(rows-1)*n,n) for j in range(n)]
 if cap:
  ff.extend((tuple(reversed(range(n))),tuple(range(len(vv)-n,len(vv)))))
 return put(name,a,vv,ff)
def panel(name,a,rows,flip=False):
 n=len(rows[0]);vv=sum(rows,[]);ff=[(k+j,k+j+1,k+n+j+1,k+n+j) for k in range(0,len(vv)-n,n) for j in range(n-1)]
 if flip:ff=[tuple(reversed(f)) for f in ff]
 return put(name,a,vv,ff)
def spl(k,steps=2):
 if steps==1:return k
 out=[]
 for i,p in enumerate(k[:-1]):
  l=k[max(0,i-1)];r=k[i+1];s=k[min(len(k)-1,i+2)]
  for j in range(steps):
   t=j/steps
   out.append([b+.5*t*(c-a+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a))) for a,b,c,d in zip(l,p,r,s)])
 return out+[k[-1]]
def path(name,a,ps,r,n=7,u=(1,0,0),power=1,fn=None):
 ps=[V(q) for q in ps]
 fixed=V(u);pairs=[]
 for i,p in enumerate(ps):
  d=(ps[min(i+1,len(ps)-1)]-ps[max(0,i-1)]).normalized()
  if abs(d.dot(fixed))>.994:fixed=V((0,0,1)) if abs(d.z)<.87 else V((0,1,0))
  v=d.cross(fixed).normalized()
  fixed=v.cross(d).normalized()
  rr=r[i] if isinstance(r,list) else r
  rx,ry=rr if isinstance(rr,tuple) else (rr,rr)
  pairs.append((p,fixed*rx,v*ry))
 def f(i,t):
  p,u,v=pairs[i];k=fn(i,t) if fn else 1
  return p+(u*sq(cos(t),power)+v*sq(sin(t),power))*k
 return sweep(name,a,f,len(ps),n)
def sq(v,e):return copysign(abs(v)**e,v)
def lathe(name,a,kk,n=24,power=1,fn=None,trans=None,steps=2):
 keys=spl(kk,steps)
 def f(i,t):
  x,y,z,w,d=keys[i]
  p=V((x+w*sq(cos(t),power),y+d*sq(sin(t),power),z))
  if fn:p=fn(p,t,i)
  return trans(p) if trans else p
 return sweep(name,a,f,len(keys),n)

def stud(name,a,p,d,r,h=.003,n=12):
 p=V(p);d=V(d).normalized()
 path(name,a,[p-h*d,p,p+h*d],[r,r,r*.75],n,u=(0,0,1))

# Bent work jacket with the waist compressing against the thighs.
X=-.09
cut=[(.537,-.623,.167,.123),(.548,-.62,.181,.137),(.582,-.621,.19,.15),(.618,-.635,.195,.143),(.648,-.626,.19,.14),(.694,-.605,.205,.135),(.718,-.605,.211,.148),(.742,-.598,.208,.151),(.762,-.605,.202,.139),(.804,-.59,.195,.146),(.854,-.582,.198,.14),(.91,-.575,.21,.139),(.962,-.568,.222,.139),(1.016,-.562,.236,.13),(1.06,-.55,.222,.12),(1.087,-.536,.17,.103),(1.104,-.523,.103,.078),(1.106,-.522,.086,.07)]
def wrinkle(p,t,i):
 x,y,z=p
 ridge=(.0045*cos(9*t+z*2)+.0023*sin(16*t-z*6)+.0015*sin(23*t+z*7))*(.45+.55*abs(cos(t)))
 low=exp(-((z-.74)/.114)**2)
 w=ridge+low*.005*sin((z-.75)*103+3.1*cos(t)+sin(4*t))
 return V((x+w*cos(t),y+w*sin(t),z+low*(.014*cos(2*t+.36)+.012*sin(3*t-.2))))
lathe('Twill',canvas,[(X,y,z,w,d) for z,y,w,d in cut],40,.83,wrinkle)
lathe('Neck',skin,[(X,-.526,1.05,.072,.077),(X,-.514,1.108,.066,.071),(X,-.49,1.162,.059,.069),(X,-.466,1.21,.074,.081)],24)
# The facing and tee follow the front rather than floating off the chest.
sec=spl(cut,2)
def bod(x,z,h=.0):
 z0,y,w,d=min(sec,key=lambda a:abs(a[0]-z))
 for (za,ya,wa,da),(zb,yb,wb,db) in zip(sec,sec[1:]):
  if za<=z<=zb:
   f=(z-za)/(zb-za);y=ya+(yb-ya)*f;w=wa+(wb-wa)*f;d=da+(db-da)*f;break
 return (X+x,y+d*max(.001,1-abs(x/w)**(2/.83))**(.83/2)+h,z)
panel('Tee',shirt,[[bod(x*t,z,b) for x in [-1,-.60,0,.60,1]] for z,t,b in [(.873,.012,.01),(.923,.026,.01),(.986,.051,.01),(1.033,.062,.01),(1.064,.065,.01),(1.075,.069,.013),(1.085,.066,.015),(1.093,.059,.02),(1.097,.05,.01)]],True)
def rim(z,rad,dep,cy,angle):
 return (X+rad*cos(angle),cy+dep*sin(angle),z-.028*sin(angle))
lathe('Tee ribbing',shirt,[(X,-.515,1.072,.075,.102),(X,-.515,1.084,.078,.099),(X,-.515,1.107,.075,.092),(X,-.515,1.113,.069,.083)],28,.88,lambda p,t,i:p+V((0,0,-.013*sin(t))))
for side in [-1,1]:
 S=side
 def face(x,z,h=.015):return bod(S*x,z,h)
 panel('Placket',pocket,[[face(width+j,z,h) for j,h in [(0,.016),(.002,.019),(.024,.017),(.036,.004)]] for width,z in [(-.003,.682),(-.003,.724),(-.003,.743),(-.003,.76),(0,.805),(0,.873),(.019,.925),(.043,.99),(.057,1.032),(.063,1.066)]],S==1)
 lapel=[
 [(.047,1.01,.026),(.063,.994,.024),(.086,.972,.023),(.087,.972,.019)],
 [(.05,1.043,.031),(.068,1.025,.034),(.084,1.01,.029),(.109,.997,.019)],
 [(.059,1.074,.028),(.077,1.059,.03),(.102,1.044,.025),(.132,1.03,.014)],
 [(.067,1.108,.017),(.079,1.103,.021),(.101,1.09,.018),(.155,1.066,-.005)]]
 panel('Collar',roll,[[face(x,z,h) for x,z,h in row] for row in lapel],S==1)
 for rimrow,inner in [(lapel[0],True),([r[-1] for r in lapel],True),(lapel[-1],False),([r[0] for r in lapel],False)]:
  panel('Lapel turn',pocket,[[face(x,z,h if j else -.009) for x,z,h in rimrow] for j in [1,0]],(S==1)==inner)
 path('Collar tip',line,[face(x,z,h+.0009) for x,z,h in [(.05,1.014,.026),(.065,.998,.024),(.086,.978,.023),(.128,1.03,.015),(.15,1.065,.009)]],.00095,5,(0,1,0))
 for z1,z2,name,color,extent in [(.801,.923,'Gusset',pocket,.009),(.899,.932,'Pocket flap',roll,.016)]:
  xs=[(.057,.009),(.066,0),(.103,-.002),(.138,-.004),(.146,.004)]
  mid=(z1+z2)/2
  panel(name,color,[[face(x,z+dz,thickness) for x,dz in xs] for z,thickness in [(z1,-.005),(z1,extent),(mid,extent),(z2,extent),(z2,-.005)]],S==1)
  for si in [0,-1]:
   x,dz=xs[si]
   panel(name+' facing',color,[[face(x,z+dz,h) for h in [-.005,extent]] for z in [z1,mid,z2]],(S==1)==(si==0))
  path('Topstitch',line,[face(x-.003 if x>.104 else x+.003,z1+dz+.004,extent+.0009) for x,dz in xs],.00078,5,(0,1,0))
 stud('Pocket snap',cer,face(.099,.913,.018),(S*.29,1,0),.0055)
 if S>0:
  for dx in [0,.013]:
   path('Atelier mark',shirt,[face(.091+dx,.851,.012),face(.084+dx,.873,.012)],.0029,5,(0,1,0))
for z in [.713,.791,.867]:
 stud('Press stud',cer,bod(.008,z,.021),(0,1,0),.0065)
 stud('Press stud centre',silver,bod(.008,z,.024),(0,1,0),.0025,.001)
ts=[pi*.23-1.46*pi*j/38 for j in range(39)]
def stand(i,t):
 x,y,z=rim([1.051,1.061,1.123,1.127][i],[.102,.115,.096,.082][i],[.107,.12,.099,.085][i],-.521,t)
 return x,y+.022*max(0,sin(t)),z
panel('Collar stand',roll,[[stand(i,t) for t in ts] for i in range(4)],True)
panel('Collar lining',hem,[[stand(i,t) for t in ts] for i in [3,0]],True)

# Oval sleeves are eased into the shoulders. The radial ridges concentrate on the bent elbow.
for S in [1,-1]:
 rig=3 if S==1 else 4
 mx=.275 if S==1 else -.157
 x=X+S*.202
 elbow=x+S*.058
 sy=-.216 if S==1 else -.231
 def cp(f):return elbow+(mx-elbow)*f
 seq=[(x-S*.045,-.558,1.064,.02,.031),(x-S*.019,-.56,1.056,.051,.072),(x,-.561,1.034,.067,.093),(x+S*.009,-.558,.997,.081,.101),(x+S*.024,-.555,.945,.083,.093),(x+S*.034,-.548,.91,.079,.086),(x+S*.038,-.542,.889,.078,.09),(x+S*.045,-.535,.866,.076,.085),(elbow,-.529,.829,.082,.084),(cp(.033),-.516,.8,.079,.08),(cp(.122),-.485,.793,.078,.074),(cp(.229),-.45,.806,.076,.058),(cp(.337),-.414,.819,.071,.059),(cp(.465),-.392,.821,.067,.057),(cp(.486),-.376,.82,.071,.061),(cp(.545),-.356,.821,.068,.064),(cp(.599),-.347,.821,.063,.059),(cp(.66),-.334,.817,.065,.06),(cp(.715),-.318,.815,.061,.052),(cp(.762),-.304,.812,.047,.042)]
 r=spl(seq,2)
 def fold(i,t):
  k=exp(-((i-20)/11)**2)
  return 1+(.015+.042*k)*(cos(5*t+i*.25)+.38*cos(9*t-i*.29))+.073*sin(1.12*i+2.6*cos(t+.44)+.74*sin(2*t))*k+.018*sin(1.34*i+sin(t)*2+.22*S)
 def sleeve(i,t,h=0):
  a,b,c,w,d=r[i];v=max(0,min(1,(i-12.5)/11))
  rot=v*v*(3-2*v)*1.715
  k=fold(i,t)
  xj=a+(w*k+h)*cos(t)
  rj=(d*k+h)*sin(t)
  yj=b-rj*cos(rot);zj=c-rj*sin(rot)
  if -.476<yj and zj<.763:
   u=min(1,(yj+.476)/.045)
   zj+=u*(.763-zj)*.95
  return V((xj,yj,zj))
 sweep('Sleeve',canvas,sleeve,len(r),32)
 for foldidx in [5,6]:
  path('Armseye',hem if foldidx==5 else pocket,[sleeve(foldidx,2*pi*k/32,.00065) for k in range(33)],.00125,5,(0,0,1))
 path('Underarm seam',hem,[sleeve(i,-.31 if S>0 else pi+.31,.0001) for i in range(5,37)],.0011,5,(0,1,0))
 c0=V((cp(.74),-.316,.813));c1=V((cp(.87),sy-.061,.809))
 path('Cuff',roll,[c0,c0.lerp(c1,.12),c0.lerp(c1,.92),c1],[(.059,.046),(.062,.049),(.054,.039),(.049,.038)],24,power=.87)
 for ratio in [.175,.815]:
  path('Cuff seam',line,[c0.lerp(c1,ratio)+V([(.061-.009*ratio)*sq(cos(t),.87),-(.061-.009*ratio)*sq(cos(t),.87)*(c1.x-c0.x)/.058,-(.049-.01*ratio)*sq(sin(t),.87)]) for t in [a*pi/12 for a in range(25)]],.00093,5,(0,1,0))
 stud('Cuff rivet',silver,c0.lerp(c1,.56)+V((.042*S,0,.029)),(.7*S,0,.72),.005)
 path('Forearm',skin,[(cp(.68),-.327,.811),c1,(mx,sy-.018,.798)],[(.045,.031),(.038,.027),(.035,.021)],16)
 # Fold the palms over the mouse, arch the fingers of the other hand over keys.
 cz=.805 if S==1 else .798
 path('Palm',skin,[(mx-.012*S,sy-.076,cz+.003),(mx,sy-.045,cz),(mx,sy-.013,cz+.003),(mx+.001*S,sy+.015,cz+.003),(mx+.001*S,sy+.029,cz-.003)],[(.032,.021),(.038,.023),(.044,.023),(.043,.019),(.035,.012)],18,power=.86)
 for j in range(4):
  x0=mx+S*(j-1.52)*.0196
  length=[.055,.061,.055,.041][j] if S==1 else [.072,.077,.064,.05][j]
  dy=.0 if S==1 else .003*sin(j*2.7)
  p0=V((x0,sy+.01,cz+.005))
  pt=spl([tuple(p0),(x0,sy+.023,cz+.007),(x0+.003*S*(j-1.5),sy+length*.64,cz+(.003 if S==1 else .012)+dy),(x0+.006*S*(j-1.5),sy+length*.91,cz-.01+dy),(x0+.007*S*(j-1.5),sy+length,.784+(j==1)*.005+dy),(x0+.007*S*(j-1.5),sy+length-.001,.78+dy)],2)
  path('Finger',skin,pt,[.0108,.0106,.0102,.0101,.0099,.0094,.009,.0088,.0086,.007,.004],9)
 path('Thumb',skin,spl([(mx-.017*S,sy-.049,cz-.006),(mx-.032*S,sy-.031,cz-.004),(mx-.045*S,sy-.015,cz-.013),(mx-.051*S,sy+.01,.779),(mx-.05*S,sy+.018,.777)],2),[.019,.019,.018,.016,.014,.013,.012,.011,.007],10)

# Anonymous clay study. Simple brow and cheek planes with the nose sculpted into the profile.
rig=2
turn=Euler((radians(-8.1),radians(-2.2),radians(-19.8))).to_matrix()
def head(p):return V((X+.011,-.448,1.279))+turn@V(p)
def profile(p,t,i):
 x,y,z=p
 if y>0:
  def d(rx,a,b):return exp(-((x/rx)**2+((z-a)/b)**2))
  p.y+=.0205*d(.013,-.039,.014)+.0087*d(.013,-.019,.025)+.0045*d(.059,.004,.013)-.0039*d(.049,-.015,.014)+.0023*d(.025,-.065,.017)
 return p
headR=[(-.129,.066,.007,.008),(-.125,.064,.03,.021),(-.113,.047,.052,.044),(-.09,.026,.067,.068),(-.075,.015,.072,.077),(-.05,.002,.078,.093),(-.04,-.003,.081,.099),(-.034,-.006,.082,.101),(-.017,-.009,.086,.102),(.004,-.009,.087,.102),(.037,-.01,.087,.102),(.071,-.011,.081,.094),(.097,-.011,.063,.071),(.114,-.013,.03,.038),(.118,-.012,.003,.006)]
lathe('Contour',skin,[(0,y,z,w,d) for z,y,w,d in headR],56,.89,profile,head)
def hp(name,a,pts,r,n=10,u=(1,0,0),power=1):
 return path(name,a,[head(p) for p in pts],r,n,turn@V(u),power)
def band(theta):
 return (.112*sin(theta),-.016+.004*cos(theta),.021+.118*cos(theta))
ts=[-pi*.497+pi*.994*j/42 for j in range(43)]
hp('Padded headband',dark,[band(t) for t in ts],[(.016+.005*cos(t)**2,.0078+.0025*cos(t)**3) for t in ts],12,(0,1,0),.55)
for s in [-1,1]:
 def H(x,y,z):return head((s*x,y-.016,z-.027))
 def cups(name,a,profile,n=36):
  path(name,a,[H(x,0,0) for x,h in profile],[(h*.895,h) for x,h in profile],n,turn@V((0,1,0)),.87)
 cups('Ear cushion',dark,[(.076,.042),(.078,.05),(.083,.055),(.091,.057),(.097,.055),(.101,.052),(.103,.047)])
 cups('Ear cup',black,[(.096,.051),(.1,.056),(.108,.055),(.115,.05),(.121,.042),(.124,.032),(.125,.024)])
 cups('Isolation ring',chrome,[(.103,.0552),(.104,.0558),(.106,.0558),(.107,.0553)])
 cups('Alloy shell',silver,[(.121,.044),(.124,.044),(.127,.04),(.13,.027)])
 cups('Driver',black,[(.129,.031),(.131,.031),(.1317,.006)])
 cups('Inset',chrome,[(.1318,.018),(.1325,.018),(.1328,.017)])
 cups('Recess',dark,[(.1329,.016),(.1335,.0156)])
 for k in [-1,1]:
  path('Mark',silver,[H(.1337,-.002+k*.0034,-.007),H(.1337,.002+k*.0034,.007)],.00145,6,turn@V((1,0,0)))
  f=V((0,k,0)); stud('Rotation joint',silver,H(.102,.050*k,.004),turn@f,.008,.003)
  path('Yoke',chrome,[H(.105,y*k,z) for y,z in spl([(.053,.002),(.053,.017),(.047,.031),(.025,.046),(.008,.05)],3)],(.0027,.004),8,turn@V((1,0,0)),.7)
 path('Slider',chrome,[H(.105,0,.048),H(.106,0,.073)],(.0035,.009),10,turn@V((1,0,0)),.5)
 path('Headband clip',black,[H(.112,0,h) for h in [.051,.054,.072,.074]],[(.008,.016),(.0095,.017),(.009,.017),(.008,.016)],10,turn@V((1,0,0)),.46)
 stud('Stud',chrome,H(.121,0,.062),turn@V((s,0,0)),.003,.001)

# Loose straight trousers, bent asymmetrically. The outer seam trails through the knee.
rig=1
for S in [1,-1]:
 x=X+.107*S
 knee=x+.024*S
 heel=knee+.015*S
 shift=.038 if S>0 else -.049
 z=.555 if S>0 else .533
 seq=[(x,-.752,.554,.061,.061),(x,-.704,.558,.095,.089),(x,-.58,.557,.102,.107),(x,-.48,.555,.102,.104),(x,-.422,.559,.101,.101),(x+.012*S,-.332,.562,.098,.097),(x+.019*S,-.256,z,.094,.084),(knee,-.185,z-.01,.094,.083),(knee,-.149,z-.035,.095,.088),(knee,-.131,z-.088,.092,.084),(knee,-.126,z-.135,.089,.082),(knee,-.12+shift*.2,.36,.086,.076),(knee+.007*S,-.11+shift*.4,.275,.081,.078),(heel,-.099+shift,.23,.077,.074),(heel,-.092+shift,.202,.078,.077),(heel,-.081+shift,.175,.075,.071),(heel,-.086+shift,.152,.073,.075),(heel,-.084+shift,.128,.077,.071),(heel,-.086+shift,.12,.074,.069)]
 q=spl(seq,2)
 def crease(i,t):return 1+.038*cos(6*t+.083*i)+.014*cos(10*t+.092*i)+.059*(exp(-((i-17)/4)**2)+exp(-((i-29)/5)**2))*sin(i*1.53+3*cos(t))
 path('Brushed cotton',trouser,[p[:3] for p in q],[(p[3],p[4]) for p in q],24,power=.91,fn=crease)
 path('Cuffed hem',rubber,[(heel,-.084+shift,.172),(heel,-.084+shift,.167),(heel,-.084+shift,.132),(heel,-.084+shift,.126)],[(.079,.077),(.081,.078),(.081,.078),(.077,.076)],24,power=.91)
 path('Crew sock',shirt,[(heel,-.084+shift,.071),(heel,-.086+shift,.144)],.048,20)
 # Low-cut leather training shoes, toe-cap, tongue and laces.
 cy=-.085+shift
 angle=.1*S
 def foot(a,b,c):return V((heel+a*cos(angle)+b*sin(angle),cy+b*cos(angle)-a*sin(angle),c))
 def shoe(name,a,keys):
  path(name,a,[foot(0,y,h) for y,h,rx,rz in keys],[(rx,rz) for y,h,rx,rz in keys],22,(cos(angle),-sin(angle),0),.67)
 shoe('Welt',rubber,[(-.07,.028,.026,.018),(-.063,.028,.047,.02),(-.045,.027,.059,.022),(.028,.026,.06,.021),(.087,.025,.068,.021),(.135,.025,.071,.02),(.18,.033,.062,.019),(.209,.044,.036,.014),(.213,.046,.017,.011)])
 shoe('Vamp',shirt,[(-.065,.073,.03,.044),(-.048,.074,.055,.048),(-.017,.074,.057,.044),(.02,.076,.059,.043),(.049,.079,.06,.051),(.072,.077,.063,.05),(.107,.066,.064,.039),(.134,.061,.066,.029),(.165,.062,.064,.027),(.19,.064,.05,.024),(.205,.063,.027,.017),(.209,.06,.009,.009)])
 for j in range(5):
  fy=.067+.014*j
  fh=.13-.008*j
  path('Laces',rubber,[foot(S*a,fy+.006*sin(a*22),fh-(a/.044)**2*.012) for a in [-.044,-.026,0,.026,.044]],.0033,6,(0,1,0))
 for j in [-1,1]:
  path('Heel detail',trouser,[foot(.059*j,y,z) for y,z in [(-.042,.051),(-.014,.06),(.003,.101)]],.0032,6)
