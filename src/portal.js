'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const min=Math.min,max=Math.max,clamp=x=>max(0,min(1,x)),ease=x=>x*x*x*(x*(x*6-15)+10),part=(v,x,y)=>ease(clamp((v-x)/(y-x)));
const film=$('#film'),stage=$('#stage'),hero=$('#hero'),portal=$('#portal'),surface=$('#surface'),glass=$('#glass'),page=$('#page'),contact=$('#contact');

const asset=p=>window.portable?.[p]||'assets/'+p;
let pair=[true,true],only=false;
try{const saved=JSON.parse(sessionStorage.getItem('ms-a-choice'));if(saved?.length===3){pair=saved.slice(0,2);only=saved[2]}}catch{}
const facts=[['Мощность','40 Вт','80 Вт'],['Высота','24 см','32 см'],['Вход','XLR','XLR']];
function selection(){
 try{sessionStorage.setItem('ms-a-choice',JSON.stringify([...pair,only]))}catch{}
 const both=pair.every(Boolean);
 $$('[data-pick]').forEach((el,i)=>el.setAttribute('aria-pressed',String(pair[i])));
 const diff=$('#diff');diff.disabled=!both; diff.setAttribute('aria-pressed',String(only&&both));
 $('#resetPair').disabled=both;
 $('.properties').innerHTML=pair.some(Boolean)?facts.filter(([k,a,b])=>!both||!only||a!==b).map(([k,a,b])=>'<div class="spec '+(both&&a!==b?'change':'')+'"><strong>'+k+'</strong><span>'+(pair[0]?a:'—')+'</span><span>'+(pair[1]?b:'—')+'</span></div>').join(''):'<p>Выберите модели для сравнения.</p>';
 diff.title=both?'':'Для сравнения нужны две модели';
 if(!both&&pair.some(Boolean))$('.properties').insertAdjacentHTML('beforeend','<p class="need">Для сравнения выберите вторую модель.</p>');
 if(window.updatePhone)window.updatePhone()
}
$$('[data-pick]').forEach((el,i)=>el.onclick=()=>{pair[i]=!pair[i];selection()});
$$('.goods img').forEach(im=>im.onclick=()=>im.nextElementSibling.click());
$('#diff').onclick=()=>{only=!only;selection()};$('#resetPair').onclick=()=>{pair=[true,true];only=false;selection()};selection();
function matrix(a,b,c,d,w,h){
 let [x,y]=a,dx=b[0]-d[0],dy=b[1]-d[1],ex=c[0]-d[0],ey=c[1]-d[1],
 sx=x-b[0]-c[0]+d[0],sy=y-b[1]-c[1]+d[1],det=dx*ey-dy*ex,
 u=(sx*ey-sy*ex)/det,v=(dx*sy-dy*sx)/det;
 return [(b[0]-x+u*b[0])/w,(b[1]-y+u*b[1])/w,0,u/w,(c[0]-x+v*c[0])/h,(c[1]-y+v*c[1])/h,0,v/h,0,0,1,0,x,y,0,1]
}
let ww=0,hh=0;
