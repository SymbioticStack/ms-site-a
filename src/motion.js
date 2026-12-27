/* One scene, one reversible camera. The CPU film is rendered by the same programs and gate. */
const studio=(()=>{
 const canvas=$('#studio'),poster=$('#poster'),breathe=$('#breathe'),reel=$('#reel');
 const notice=$('#scenery'),ctx=reel.getContext('2d',{alpha:false});
 let engine=null,method='loading',last=null,serial=0,raf=0,tick=-2,paused=false;
 const frac=(v,a,b)=>clamp((v-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
 let idlePhase=0;
 breathe.onerror=()=>{breathe.hidden=true};breathe.onplaying=()=>{breathe.hidden=false;breathe.classList.add('ready')};
 let bg='#f5f2eb';
 const get=async name=>{const r=await fetch(asset(name));if(!r.ok)throw Error('Missing '+name);return r.arrayBuffer()};
 async function unpack(raw){
  const u=new Uint8Array(raw);
  if(u[0]!==31||u[1]!==139)return raw;
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }
 const loadImage=async url=>{
  const image=new Image();image.src=url;await image.decode();return image
 };
 async function webgl(){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,powerPreference:'low-power',preserveDrawingBuffer:false});
  if(!gl||!('DecompressionStream' in window))throw Error('Frame mode');
  const program=gl.createProgram();
  function add(type,src){
   const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader)
  }
  add(gl.VERTEX_SHADER,/* VERTEX */'');add(gl.FRAGMENT_SHADER,/* FRAGMENT */'');
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const [bin,...art]=await Promise.all([get('atelier.bin').then(unpack),...['ink','ide','grain'].map(n=>loadImage(asset(n+'.webp')))]);
  const view=new DataView(bin),n=view.getUint32(0,true),m=view.getUint32(4,true),v=new Uint8Array(20*n),packed=new Uint8Array(bin,8,n*20);
  for(let k=0;k<20;k++)for(let j=0;j<n;j++)v[20*j+k]=packed[k*n+j];
  const indices=new Uint16Array(m*3),delta=new Int16Array(bin,8+20*n,m*3);
  for(let k=0,i=0;k<indices.length;k++){i+=delta[k];indices[k]=i}
  let off=8+20*n+m*6;
  function lightmap(){
   const size=view.getUint32(off,true),url=URL.createObjectURL(new Blob([new Uint8Array(bin,off+4,size)],{type:'image/webp'}));off+=size+4;
   return loadImage(url).finally(()=>URL.revokeObjectURL(url))
  }
  const maps=[...await Promise.all([lightmap(),lightmap()]),...art];
  const loc=n=>gl.getUniformLocation(program,n);
  const uniforms=Object.fromEntries(['eye','X','Y','F','gesture'].map(n=>[n,loc(n)]));
  for(const [type,buffer] of [[gl.ARRAY_BUFFER,v],[gl.ELEMENT_ARRAY_BUFFER,indices]]){
   gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,buffer,gl.STATIC_DRAW)
  }
  ;[[3,gl.SHORT,false,0],[3,gl.BYTE,true,6],[3,gl.UNSIGNED_BYTE,true,9],[4,gl.UNSIGNED_BYTE,false,12],[3,gl.UNSIGNED_BYTE,true,16]].forEach(([size,type,norm,offset],j)=>{
   gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,size,type,norm,20,offset)
  });
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  maps.forEach((im,k)=>{
   gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,k===4?gl.REPEAT:gl.CLAMP_TO_EDGE);
   if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
   gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(loc(['desk','floorMap','writing','toolsMap','wood'][k]),k)
  });
  gl.enable(gl.DEPTH_TEST);gl.clearColor(.96,.948,.923,1);
  if(gl.getError()!==gl.NO_ERROR)throw Error('Studio texture setup');
  return (pose,w,h,phase)=>{
   const ratio=Math.min(devicePixelRatio||1,2.25,Math.sqrt((w<780?1240000:2850000)/(w*h)));
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);gl.viewport(0,0,canvas.width,canvas.height)
   }
   for(const k of ['eye','X','Y','F'])gl.uniform3fv(uniforms[k],pose[k]);
   gl.uniform3f(uniforms.gesture,Math.sin(phase),.7*Math.sin(phase)+.25*Math.sin(phase*3),.73*Math.sin(2*phase)+.20*Math.sin(phase*3));
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  }
 }
 const bundles=new Map(),decoded=new Map(),loading=new Map();
 function obtain(tag,id){
  const group=Math.floor(id/20),key=tag+group;
  if(!bundles.has(key))bundles.set(key,get(key+'.bin').catch(()=>{bundles.delete(key);throw Error('Unavailable view')}));
  return bundles.get(key).then(buf=>{
   const at=id%20,cuts=new DataView(buf),base=(group===8?12:21)*4;
   return new Blob([buf.slice(base+cuts.getUint32(4*at,true),base+cuts.getUint32(4*at+4,true))],{type:'image/webp'})
  })
 }
 function want(tag,id){
  let key=tag+id;if(loading.has(key))return loading.get(key);if(decoded.has(key))return Promise.resolve(decoded.get(key));
  const read=id===0||id===170||id===50?loadImage(asset(key+'.webp')):obtain(tag,id).then(blob=>{
   const url=URL.createObjectURL(blob);return loadImage(url).finally(()=>URL.revokeObjectURL(url))
  });
  loading.set(key,read.then(img=>{
   decoded.set(key,img);
   if(decoded.size>13)decoded.delete(decoded.keys().next().value);
   return img
  }).finally(()=>loading.delete(key)));
  return loading.get(key)
 }
 const frameAt=p=>Math.round(p<=3.35?p*16/3.35:p<=7.5?16+34*(p-3.35)/4.15:p<=9.5?50:p<14.4?50+36*(p-9.5)/4.9:86+84*frac(p,14.4,22));
 const pointAt=k=>k<=16?k*3.35/16:k<=50?3.35+(k-16)*4.15/34:k<=86?9.5+(k-50)*4.9/36:14.4+(k-86)*7.6/84;
 function choose(which){
  if(notice.dataset.renderer!==which)notice.dataset.renderer=which;
 }
 function projected(cam,p,w,h,scale=1,shiftX=0,shiftY=0){
  const ready=p>=32.4,visible=p>=22||cam.eye[1]<.162&&p>=(cam.portrait?13.25:14.4);
  glass.hidden=!visible;
  surface.inert=p<32.4;
  if(!visible)return;
  if(ready){glass.style.transform='none';glass.style.opacity='1';glass.style.setProperty('--trimX','0px');glass.style.setProperty('--trimY','0px');surface.style.setProperty('--magnify',1);surface.style.setProperty('--room','0%');return}
  const a=w/h,rx=Math.min(1,a/(16/9)),ry=Math.min(1,(16/9)/a);
  const corners=[1,-1].flatMap(z=>[1,-1].map(x=>{
   let [X,Y]=cam.project(.365+.333*x*rx,.194,1.135+.1873125*z*ry);
   return [X*scale+shiftX,Y*scale+shiftY]
  }));
  const T=matrix(...corners,w,h);
  glass.style.transform='matrix3d('+T.join(',')+')';
  glass.style.opacity=String(part(.194-cam.eye[1],0,.055));
  glass.style.setProperty('--trimX',Math.max(0,w*(1/rx-1)/2-.45)+'px');
  glass.style.setProperty('--trimY',Math.max(0,h*(1/ry-1)/2-.45)+'px');
  surface.style.setProperty('--magnify',String(1+Math.min(.14,Math.max(0,.96-a))*(1-part(p,26.65,32.4))));
  surface.style.setProperty('--room',(Math.max(0,1-a)*140*(1-part(p,26.65,32.4)))+'%')
 }
 let lastId=-1,turn=1,currentKey='',painted='';
 function film(p,w,h,frozen){
  const tag=w/h<1.09?'p':'w',W=tag==='p'?576:1344,H=tag==='p'?1280:840;
  const id=frameAt(p),key=tag+id;
  if(id!==lastId){turn=id>lastId?1:-1;lastId=id}
  if(!id&&!frozen){
   if(breathe.dataset.source!==tag){breathe.classList.remove('ready');breathe.dataset.source=tag;breathe.src=asset(tag+'.mp4')}
   if(breathe.paused&&!document.hidden)breathe.play().catch(()=>{});
   choose('still');glass.hidden=true;currentKey=key;return
  }
  if(!breathe.paused)breathe.pause();
  currentKey=key;
  if(p>=32.4){projected(gate(32.4,w,h),p,w,h);return}
  if(!id){choose('cover');glass.hidden=true;return}
  const draw=(img,n=id)=>{
   if(currentKey!==key||w!==last?.[1]||h!==last?.[2]||method!=='film'||!last)return;
   const now=last[0];if(now>=32.4)return;
   const factor=Math.max(w/W,h/H);
   const screen=gate(22,W,H),unit=factor*H*screen.fy/1.51;
   const capEnd=Math.max(w/(.666*unit),h/(.374625*unit));
   const u=frac(now,26.65,32.4),cap=1/(1-(1-1/capEnd)*u*u*(3-2*u));
   let sw=W*factor,sh=H*factor;
   const dx=(w-sw)*lerp(.72,.5,part(n,0,45)),dy=(h-sh)*lerp(.75,.5,part(n,0,45));
   if(painted!==tag+n){reel.width=img.naturalWidth;reel.height=img.naturalHeight;ctx.drawImage(img,0,0);painted=tag+n}
   reel.style.width=sw+'px';reel.style.height=sh+'px';reel.style.left=dx+'px';reel.style.top=dy+'px';reel.style.transform='scale('+cap+')';
   projected(gate(pointAt(n),W,H),now,w,h,factor*cap,(w-sw*cap)/2,(h-sh*cap)/2);
   choose('reel')
  };
  if(decoded.has(key))draw(decoded.get(key));
  else{
   if(Math.abs(id-50)<4||id===170||!painted)glass.hidden=true;
   if(p>31.3){projected(gate(32.4,w,h),32.4,w,h);surface.inert=true}
   want(tag,id).then(im=>draw(im)).catch(()=>{
    const near=id<31?0:id<73?50:170;
    if(id!==near)want(tag,near).then(im=>draw(im,near)).catch(()=>choose('cover'));
    else if(id===170){choose('cover');projected(gate(32.4,w,h),32.4,w,h);surface.inert=true}
    else choose('cover')
   })
  }
  if(!frozen&&loading.size<7&&p<22)for(let k=1;k<=4;k++){
   let n=id+turn*k;if(n>=0&&n<=170&&!decoded.has(tag+n))want(tag,n).catch(()=>{})
  }
 }
 function paint(p,w,h,frozen){
  if(!w||!h)return;
  last=[p,w,h,frozen];
  if(p>=32.4){projected(gate(32.4,w,h),p,w,h);if(!breathe.paused)breathe.pause();currentKey='end';return}
  if(method==='film')return film(p,w,h,frozen);
  const pose=gate(p,w,h);
  if(method==='loading'){
   glass.hidden=p<20;if(p>=20)projected(pose,p,w,h);return
  }
  if(!p)idlePhase=performance.now()*.00196%(Math.PI*2);
  const time=frozen?0:(idlePhase>Math.PI?idlePhase-2*Math.PI:idlePhase)*(1-part(p,0,1.6))+p*.62;
  engine(pose,w,h,time);projected(pose,p,w,h);choose('gl');
  if(!frozen&&p<.1&&!document.hidden&&!raf)raf=requestAnimationFrame(idle)
 }
 function idle(t){
  raf=0;if(!last||last[0]>=.1||last[3]||document.hidden||filmElement.hidden||method!=='gl')return;
  if(t-tick<30){raf=requestAnimationFrame(idle);return}
  tick=t;paint(...last)
 }
 const filmElement=$('#film');
 function off(){last=null;currentKey='';cancelAnimationFrame(raf);raf=0;breathe.pause();glass.hidden=true}
 function fallback(){
  method='film';engine=null;
  if(last){
   const tag=last[1]/last[2]<1.09?'p':'w';
   if(!last[3]&&last[0]<32.4)for(const id of [50,170])want(tag,id).catch(()=>{});
   paint(...last)
  }
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 webgl().then(fn=>{engine=fn;method='gl';if(last)paint(...last)}).catch(fallback);
 return {paint,off}
})();
