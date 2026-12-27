const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs'),sharp=require('sharp');
GlobalFonts.registerFromPath('lab/note.ttf','Pen');GlobalFonts.registerFromPath('lab/manrope.ttf','Book');
const make=(name,w,h,draw)=>{let canvas=createCanvas(w,h),c=canvas.getContext('2d');draw(c,w,h); fs.writeFileSync('lab/'+name+'.rgba',c.getImageData(0,0,w,h).data);return sharp(canvas.toBuffer('image/png')).webp({quality:name==="grain"?60:95,alphaQuality:100}).toFile('dist/assets/'+name+'.webp')};
make('ink',1024,696,(c,w,h)=>{
 c.fillStyle='#1747bc';c.transform(1,0,-.32,1,37,0);for(let x of [100,136])c.fillRect(x,104,23,71);
 c.resetTransform();c.translate(83,362);c.rotate(-.048);
 c.fillStyle='#152a45';c.font='108px Pen';
 c.fillText('Чем отличаются',0,0,875);c.fillText('эти две модели?',85,123,798);
 c.beginPath();c.moveTo(407,151);c.quadraticCurveTo(576,135,800,154);c.lineWidth=5;c.strokeStyle='#1747bc';c.stroke()
});
make('ide',1024,576,(c,w,h)=>{
 c.fillStyle='#15171e';c.fillRect(0,0,w,h);
 const text=(x,y,s,f='#cad4e1',font='15px monospace')=>{c.font=font;c.fillStyle=f;c.fillText(s,x,y)};
 c.fillStyle='#21232a';c.fillRect(0,0,177,h);c.fillRect(0,0,w,41);
 for(let i=0;i<3;i++){c.fillStyle=['#dc6857','#eac567','#79c579'][i];c.beginPath();c.arc(22+17*i,21,5,0,7);c.fill()}
 text(211,27,'compare.tsx     ×');text(437,27,'catalog.css','#7a818a');text(15,76,'CATALOG','#8195aa');
 '▾  src|   ▸ assets|   ▸ fonts|   ▾ ui|     ▫ card.ts|     ▫ detail.ts|     ▫ compare.tsx|     ▫ main.tsx|   ▸ tests|   ▸ types|   ▫ data.json|   ▫ index.html'.split('|').forEach((s,i)=>text(14,110+24*i,s,i===6?'#86b5ff':'#afb9c2','13px monospace'));
 const lines=[`import { useState } from 'react'`,`import { Item, Attribute } from './types'`,'', 'export function Compare({ products, attributes }) {','  const [selected, setSelected] = useState(products)','  const [onlyDiff, filter] = useState(false)','', '  const visible = attributes.filter(({ key }) => {','    const values = selected.map(item => item[key])','    return !onlyDiff || new Set(values).size > 1','  })','','  return (','    <section className="specs">','      <ProductList data={selected} onChange={setSelected} />','      <Switcher checked={onlyDiff} onChange={filter} />','      <Properties items={selected} fields={visible} />','    </section>','  )','}'];
 lines.forEach((s,i)=>{let x=235,y=81+22*i;text(190,y,String(i+1).padStart(2),'#575d6c');for(let z of s.split(/([{}=<>\[\]().,]|\s+)/g)){text(x,y,z,/^(import|return|function|const|export|from)$/.test(z)?'#ba91ec':/^[A-Z]|^use/.test(z)?'#e5ba79':/^[a-z]/.test(z)?'#80c5ed':'#cecfd5');x+=c.measureText(z).width}});
 c.fillStyle='#204cac';c.fillRect(0,548,1024,28);text(20,568,'⑂ main    ✓  0','white');text(830,568,'UTF-8   TypeScript','white')
});
let state=6720,rand=()=>((state=(state*16807)%2147483647)/2147483647);
make('grain',1024,1024,(c,w,h)=>{
 let d=c.getImageData(0,0,w,h),a=d.data;
 let strips=Array.from({length:1024},()=>rand()-.5);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let u=x/1024*6.283,v=y/1024*6.283, t=y+6*Math.sin(u+v*5)*Math.cos(3*v)+2*Math.cos(v*37+u);
 let b=131+12*Math.sin(v*18)+8*Math.sin(v*11)+21*Math.sin(t*.42)+11*Math.cos(t*2.7)+strips[(Math.round(t)+1024)%1024]*36+36*(rand()-.5);
 let j=4*(x+y*w);a[j]=a[j+1]=a[j+2]=b;a[j+3]=255
 }c.putImageData(d,0,0)
})
