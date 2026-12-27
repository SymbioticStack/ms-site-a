'use strict';
// Math only. No browser, raster comparison, asset loading, or GPU is involved.
// The camera coordinates and CSS matrix come from the build sources, not a second implementation.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const gate=require('../src/view.js');
const src=name=>fs.readFileSync(path.resolve(__dirname,'../src/'+name),'utf8');
const motion=src('motion.js'),portal=src('portal.js');
assert.match(motion,/\bcapEnd\b/,'Expected the revised film endpoint');
function excerpt(source,first,after){
 const i=source.indexOf(first),j=source.indexOf(after,i+first.length);
 assert(i>=0&&j>i,'Missing production section '+first);return source.slice(i,j)
}
const testCode=[
 excerpt(portal,'const min=','const film='),
 excerpt(portal,'function matrix','let ww='),
 excerpt(motion,'const frac=','let bg='),
 excerpt(motion,'const frameAt=','function idle(')
].join('\n');
const point=(x,y)=>[x,y];
const display=(w,h)=>[point(0,0),point(w,0),point(0,h),point(w,h)];
const delta=(a,b)=>a.map(([x,y],j)=>Math.hypot(x-b[j][0],y-b[j][1]));
// Physical image plane is 666 mm x 374.625 mm. Preserve its aspect and use the
// largest inscribed viewport rectangle. Camera faces along +Y at the handoff.
function screenCorners(p,w,h){
 const cam=gate(p,w,h), height=Math.min(.374625,.666*h/w), width=height*w/h;
 return display(w,h).map(([x,y])=>{
  const [u,v,z]=cam.project(.365+width*(.5-x/w),.194,1.135+height*(.5-y/h));
  assert(z>0);return point(u,v)
 });
}
function makeProjector(w,h,mode){
 const style=()=>({setProperty(k,v){this[k]=v}});
 const context={gate,method:mode,engine(){},last:null,ctx:{drawImage(){}},loading:new Map(),
  decoded:new Map([['w170',{naturalWidth:1344,naturalHeight:840}],['p170',{naturalWidth:576,naturalHeight:1280}]]),
  notice:{dataset:{}},breathe:{paused:true},reel:{style:style()},glass:{style:style()},surface:{style:style()}};
 vm.runInNewContext(testCode,context,{filename:'projection-production-sections.js'});
 return p=>{
   context.paint(p,w,h,true);
   const {glass,surface}=context,css=glass.style.transform;
   assert(!glass.hidden);
   if(p>=32.4){
    assert.equal(css,'none');assert.equal(Number(surface.style['--magnify']),1);
    return display(w,h);
   }
   assert.match(css,/^matrix3d\(/);
   if(mode==='film')assert.equal(context.notice.dataset.renderer,'reel');
   const m=css.slice(9,-1).split(',').map(Number);
   assert.equal(m.length,16);assert(m.every(Number.isFinite));
   const mag=Number(surface.style['--magnify']);
   return display(w,h).map(([x0,y0])=>{
     const x=w/2+(x0-w/2)*mag,y=h/2+(y0-h/2)*mag,den=m[3]*x+m[7]*y+m[15];
     return [(m[0]*x+m[4]*y+m[12])/den,(m[1]*x+m[5]*y+m[13])/den]
   })
 }
}
const threshold=32.4,tolerance=2;
let peak=0;
for(const [w,h] of [[1440,900],[360,800]]){
 const ideal=display(w,h),exact=Math.max(...delta(screenCorners(threshold,w,h),ideal));
 assert(exact<1e-8);
 const travel=h*17; // film height 18 full viewports, minus one viewport
 const before=100*(Math.ceil(threshold*travel/100)-1)/travel;
 for(const mode of ['gl','film']){
  const sample=makeProjector(w,h,mode);
  // One increasing and one decreasing sequence using the same stateful projector.
  sample(26.65);
  const a=sample(before),f=sample(threshold-.001),b=sample(threshold);
  sample(threshold+.01);
  const c=sample(threshold),r=sample(threshold-.001),d=sample(before);
  const forward=delta(f,b),reverse=delta(c,r);
  const adjacent=Math.max(...delta(a,b),...delta(c,d));
  const history=Math.max(...delta(a,d),...delta(f,r),...delta(b,c));
  const reprojection=Math.max(...delta(screenCorners(before,w,h),a));
  const max=Math.max(...forward,...reverse,adjacent,history,reprojection);
  const fmt=errors=>errors.map(x=>+x.toFixed(7));
  console.log(JSON.stringify({size:[w,h],mode,unit:'CSS px',corners:'TL TR BL BR',forward:fmt(forward),reverse:fmt(reverse),
         precedingScrollP:+before.toFixed(7),adjacent:+adjacent.toFixed(7),reprojection:+reprojection.toFixed(7),history:+history.toFixed(7),pass:max<=tolerance}));
  peak=Math.max(peak,max)
 }
}
assert(peak<=tolerance,'Projection exceeds '+tolerance+' CSS px');
console.log('PASS | max '+peak.toFixed(7)+' CSS px | geometry only');
