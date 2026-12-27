# Render the non-WebGL sequence with the very same GPU programs, including articulated motion.
from pathlib import Path
import math,sys,subprocess,os,time
wide=sys.argv[1]=='w'
root=Path('dist/assets')
tag='w' if wide else 'p'
w,h=(1344,840) if wide else (576,1280)
dir=Path('lab')/('roll'+tag);dir.mkdir(exist_ok=True)
prefix=Path('lab/gl.py').read_text().split('points=list(map')[0]
sys.argv=['render',w*2,h*2]
exec(prefix)
def save(pose,phase):
 for key in ['eye','X','Y','F']:G.glUniform3f(loc(key),*map(ct.c_float,pose[key]))
 G.glUniform3f(loc('gesture'),*map(ct.c_float,[math.sin(phase),math.sin(phase)*.7+math.sin(phase*3)*.25,math.sin(phase*2)*.73+math.sin(phase*3)*.20]))
 G.glClear(16640);G.glDrawElements(4,len(i),5125,None);check()
 arr=np.zeros((h,w,4),'u1');G.glReadPixels(0,0,w,h,6408,5121,ptr(arr.ctypes.data));check()
 return np.ascontiguousarray(arr[::-1,:,:]).tobytes()
def cmd():return ['ffmpeg','-loglevel','error','-y','-threads','2','-f','rawvideo','-s',f'{w}x{h}','-pix_fmt','rgba','-framerate','20','-i','-','-filter_threads','2','-vf','scale=iw/2:ih/2:flags=lanczos,format=yuv420p']
ts=[3.35*k/16 for k in range(16)]+[3.35+(7.50-3.35)*k/34 for k in range(34)]+[7.5]+[9.5+4.9*k/36 for k in range(1,37)]+[14.4+7.6*k/84 for k in range(1,85)]
poses=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify({ts}.map(p=>require('./src/view.js')(p,{w},{h}))))"]))
print('Started',tag,flush=True)
for k in [0,50,86,170,135,118]+[k for k in range(len(ts)) if k not in [0,50,86,170,135,118]]:
 fn=dir/f'{k}.webp'
 if fn.exists():continue
 raw=save(poses[k],ts[k]*.62)
 subprocess.run(cmd()+['-quality','94' if k in [0,50,170] else '83',str(fn)],input=raw,check=True)
 if k in [0,50,170]: (root/(tag+str(k)+'.webp')).write_bytes(fn.read_bytes())
 if k%20==0:print(tag,k,len(raw),fn.stat().st_size,flush=True)
# bundles of 20 views with independent offsets. Random access without a seek-dependent decoder.
for j in range(0,len(ts),20):
 frames=[(dir/f'{k}.webp').read_bytes() for k in range(j,min(j+20,len(ts)))]
 offsets=[int(n) for n in np.cumsum([0]+[len(f) for f in frames])]
 (root/f'{tag}{j//20}.bin').write_bytes(struct.pack(f'<{len(offsets)}I',*offsets)+b''.join(frames))
proc=subprocess.Popen(cmd()+['-an','-vcodec','libx264','-threads','3','-crf','15','-preset','veryfast','-movflags','+faststart',str(root/f'{tag}.mp4')],stdin=subprocess.PIPE)
for k in range(64):proc.stdin.write(save(poses[0],k*math.pi/32))
proc.stdin.close();assert proc.wait()==0
