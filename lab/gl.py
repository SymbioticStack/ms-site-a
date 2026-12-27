import os,ctypes as ct,sys,numpy as np,subprocess,struct,json
os.environ['EGL_PLATFORM']='surfaceless'
E=ct.CDLL('libEGL.so.1');G=ct.CDLL('libGLESv2.so.2')
def vec(*a):return (ct.c_int*len(a))(*a)
def ptr(x):return ct.c_void_p(x)
for fn in [E.eglGetDisplay,E.eglCreateContext,E.eglCreatePbufferSurface,G.glGetString]:fn.restype=ct.c_void_p
display=ptr(E.eglGetDisplay(None));assert E.eglInitialize(display,None,None)
a=vec(0x3033,1,0x3040,64,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038)
cfg=ct.c_void_p();n=ct.c_int()
assert E.eglChooseConfig(display,a,ct.byref(cfg),1,ct.byref(n)) and n.value
ctx=ptr(E.eglCreateContext(display,cfg,None,vec(0x3098,3,0x3038)))
assert E.eglMakeCurrent(display,None,None,ctx)
def check():
 e=G.glGetError()
 if e:raise RuntimeError(hex(e))
w,h=map(int,sys.argv[1:3])
def new(func):
 t=ct.c_uint();func(1,ct.byref(t));return t.value
def shader(t,path):
 s=G.glCreateShader(t);code=ct.c_char_p(open(path,'rb').read());G.glShaderSource(s,1,ct.byref(code),None);G.glCompileShader(s);log=ct.create_string_buffer(1024);G.glGetShaderInfoLog(s,1024,None,log);print(log.value) if log.value else None;return s
prog=G.glCreateProgram();G.glAttachShader(prog,shader(0x8B31,'src/studio.vert'));G.glAttachShader(prog,shader(0x8B30,'src/studio.frag'));G.glLinkProgram(prog);G.glUseProgram(prog);check()
vao=new(G.glGenVertexArrays);G.glBindVertexArray(vao)
f=open('lab/vertices','rb');n,m=struct.unpack('<II',f.read(8))
a=np.fromfile(f,dtype='6f4,8u1',count=n);i=np.fromfile(f,dtype='<u4')
g=open('lab/light','rb');vis=np.fromfile(g,dtype=np.uint8,count=n*3).reshape(n,3)
b=np.zeros((n,20),'u1');b[:,0:6]=np.round(a['f0'][:,:3]*5200).astype('<i2').view('u1')
b[:,6:9]=np.round(a['f0'][:,3:6]*127).astype('i1').view('u1')
b[:,9:16]=a['f1'][:,:7];b[:,16:19]=vis
for typ,data in [(34962,b),(34963,i)]:
 G.glBindBuffer(typ,new(G.glGenBuffers));G.glBufferData(typ,data.nbytes,ptr(data.ctypes.data),35044)
for j,(size,ty,no,off) in enumerate([(3,5122,0,0),(3,5120,1,6),(3,5121,1,9),(4,5121,0,12),(3,5121,1,16)]):
 G.glEnableVertexAttribArray(j);G.glVertexAttribPointer(j,size,ty,no,20,ptr(off))
def loc(k):return G.glGetUniformLocation(prog,k.encode())
for j,(name,ww,hh,filename) in enumerate([('desk',1024,512,''),('floorMap',512,512,''),('writing',1024,696,'ink'),('toolsMap',1024,576,'ide'),('wood',1024,1024,'grain')]):
 G.glActiveTexture(33984+j);t=new(G.glGenTextures);G.glBindTexture(3553,t)
 raw=g.read(ww*hh*3) if not filename else open('lab/'+filename+'.rgba','rb').read()
 fmt=6408 if filename else 6407
 G.glTexImage2D(3553,0,fmt,ww,hh,0,fmt,5121,ct.c_char_p(raw));G.glGenerateMipmap(3553)
 G.glUniform1i(loc(name),j);check()
fb=new(G.glGenFramebuffers);G.glBindFramebuffer(36160,fb)
for a1,fmt in [(36064,32856),(36096,33190)]:
 buf=new(G.glGenRenderbuffers);G.glBindRenderbuffer(36161,buf)
 G.glRenderbufferStorage(36161,fmt,w,h);G.glFramebufferRenderbuffer(36160,a1,36161,buf);check()
assert G.glCheckFramebufferStatus(36160)==36053
G.glClearColor(*map(ct.c_float,[.961,.946,.917,1]));G.glViewport(0,0,w,h);G.glEnable(2929);check()
points=list(map(float,sys.argv[3:]))
cam=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify({points}.map(p=>require('./src/view.js')(p,{w},{h}))))"]))
for info,p in zip(cam,sys.argv[3:]):
 for name in ['eye','X','Y','F']:G.glUniform3f(loc(name),*map(ct.c_float,info[name]))
 G.glClear(16640);G.glDrawElements(4,len(i),5125,None);check()
 arr=np.zeros((h,w,4),'u1');G.glReadPixels(0,0,w,h,6408,5121,ptr(arr.ctypes.data));check()
 np.ascontiguousarray(arr[::-1,:,:3]).tofile('lab/shot.rgb')
 subprocess.check_call(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-s',f'{w}x{h}','-pix_fmt','rgb24','-i','lab/shot.rgb','-frames:v','1','-q:v','2',f'lab/shot{w}-{p}.jpg'])
