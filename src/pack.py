import numpy as np, struct,gzip,subprocess
f=open('lab/vertices','rb');n,m=struct.unpack('<II',f.read(8))
a=np.fromfile(f,dtype='6f4,8u1',count=n);i=np.fromfile(f,dtype='<u4')
g=open('lab/light','rb');vis=np.fromfile(g,dtype=np.uint8,count=n*3).reshape(n,3)
b=np.zeros((n,20),'u1')
b[:,0:6]=np.round(a['f0'][:,:3]*5200).astype('<i2').view('u1')
b[:,6:9]=np.round(a['f0'][:,3:6]*127).astype('i1').view('u1')
b[:,9:16]=a['f1'][:,:7];b[:,16:19]=vis
delta=np.diff(i.astype('i4'),prepend=0);assert np.max(np.abs(delta))<32768
raw=struct.pack('<II',n,m)+b.T.tobytes()+delta.astype('<i2').tobytes()
for j,w in enumerate([1024,512]):
 rgb=g.read(w*512*3)
 img=subprocess.check_output(['ffmpeg','-loglevel','error','-threads','2','-f','rawvideo','-s',f'{w}x512','-pix_fmt','rgb24','-i','-','-frames:v','1','-vf','gblur=sigma=1.38','-c:v','libwebp','-quality','92','-f','webp','-'],input=rgb)
 raw+=struct.pack('<I',len(img))+img
res=gzip.compress(raw,6,mtime=0);open('dist/assets/atelier.bin','wb').write(res);print(len(raw),len(res))
