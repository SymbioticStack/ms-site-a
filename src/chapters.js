/* One aperture for both case studies. The mask, crop and text move in scroll space;
   the visitor can also scrub the original frames using the native range input. */
const composeMiddle=(()=>{
 const sheet=$('#work'), masks=[], copies=[], setups=[];
 const arrow='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M5 19 19 5M5 5h14v14"/></svg>';
 const knob='<svg aria-hidden="true" width="28" height="20" viewBox="0 0 30 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m10 4-6 6 6 6m10-12 6 6-6 6M4 10h22"/></svg>';
 const title=['SKIN <span>DEVICE</span>','Мастер <span>Безопасность</span>'];
 const text=['Я спроектировал каталог и карточки аппаратов для клиник. Связал выбор модели с обучением и сервисом.','Я разработал сайт о пожарной безопасности. На первом экране показал, как за фасадом здания устроены инженерные системы.'];
 function mount(){
  sheet.innerHTML='<div class="aperture workPic"></div><div class="accounts"></div>';
  for(const [k,project] of projects.entries()){
   const plate=document.createElement('div'), writing=document.createElement('div');
   plate.className='plate';writing.className='account workBody';
   plate.innerHTML='<div class="proof">'+imageAt(project,0)+'<div>'+imageAt(project,1)+'</div></div><div class="cutter" aria-hidden="true"><i>'+knob+'</i></div><input class="wipe" aria-label="'+project.name+'. '+project.views[0]+' и '+project.views[1]+'" type="range" min="0" max="100" step="1">';
   const tag='<div class="credit"><b>0'+(k+1)+'</b><i></i>'+project.kind+'</div>';
   writing.innerHTML=tag+'<h2>'+title[k]+'</h2><p>'+text[k]+'</p><div class="commands"><a class="openCase" href="#/'+caseId(project)+'">Открыть проект '+arrow+'</a><button type="button" class="textLink" data-quick="'+k+'">Быстрый просмотр</button></div>';
   sheet.querySelector('.aperture').append(plate);sheet.querySelector('.accounts').append(writing);
   masks.push(plate);copies.push(writing);
   const scrub=plate.querySelector('.wipe');
   const set=x=>{
    plate.style.setProperty('--pos',(x*100).toFixed(3)+'%');
    scrub.value=Math.round(x*100);
    scrub.setAttribute('aria-valuetext',project.views[1]+' '+scrub.value+'%');
   };
   const state={set,offset:null};
   scrub.oninput=()=>{state.offset=Number(scrub.value)/100;set(state.offset)};
   // The full image is the drag target. Keep the native slider for touch,
   // keyboard and assistive technology.
   function drag(e){
    const area=plate.getBoundingClientRect();
    state.offset=Math.max(0,Math.min(1,(e.clientX-area.left)/area.width));
    set(state.offset)
   }
   scrub.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch'||e.button!==0)return;
    e.preventDefault();scrub.focus({preventScroll:true});scrub.setPointerCapture(e.pointerId);drag(e)
   });
   scrub.addEventListener('pointermove',e=>{
    if(e.pointerType!=='touch'&&scrub.hasPointerCapture(e.pointerId))drag(e)
   });
   setups.push(state)
  }
 }
 work=k=>{
  if(!masks.length)mount();
  workNo=k;
  for(let n=0;n<2;n++)masks[n].inert=copies[n].inert=k!==n;
 };
 function projectSpread(p,k,still){
  if(!masks.length||workNo!==k)work(k);
  const wipe=still?k:part(p,52.95,55.05),inside=still?0:part(p,47,51);
  const takeover=still?0:Math.pow(Math.sin(Math.PI*wipe),2);
  sheet.querySelector('.aperture').style.transform='translateX('+(innerWidth<=760||innerWidth<=1.1*innerHeight?0:40* takeover)+'%)';
  masks[1].style.clipPath='inset(0 0 0 '+(100-100*wipe)+'%)';
  masks[0].style.visibility=wipe===1?'hidden':'';
  masks[1].style.visibility=wipe===0?'hidden':'';
  for(let n=0;n<2;n++){
   // Text travels as a unit. A project name never appears beside the other brief.
   const pen=still?Number(k===n):n?part(p,54,54.64):1-part(p,53.36,54);
   copies[n].style.opacity=pen;
   copies[n].style.transform='translate3d(0,'+((1-pen)*(n?5:-5))+'vh,0)';
   copies[n].style.visibility=pen?'':'hidden';
   const stop=still ? (n ? .53 : .57) : n ? .12+.76*part(p,55.35,59.83) : .06+.92*part(p,47.75,52.95);
   setups[n].set(setups[n].offset??stop);
   masks[n].querySelector('.cutter').style.opacity=Math.pow(Math.abs(wipe*2-1),2);
   if(!n)masks[n].style.setProperty('--zoom','scale('+(1+.035*(1-inside))+')');
  }
 }
 const asks=$('#tasks'), quality=$('#engine'), labs=$('#prints'), sign=$('#author');
 const headings=['Понять, как это устроено','Выбрать модель и заказать','Найти сайт и задать вопрос'];
 const descriptions=[
  'Для «Мастер Безопасность» я совместил фасад со схемой. Прокрутка показывает, где в здании проходят инженерные системы.',
  'Две похожие модели можно поставить рядом и увидеть только различия. Выбор сохраняется до конца истории.',
  'Связываю поисковую страницу с заявкой. Менеджер получает вместе с вопросом название модели, которую выбрал покупатель.'
 ];
 asks.querySelector('h2').innerHTML='Что нужно <br>вашему <em>покупателю?</em>';
 const details=Array.from(asks.querySelectorAll('details'));
 details.forEach((d,j)=>{
  d.querySelector('summary').textContent=headings[j];
  d.querySelectorAll('p')[1].textContent=descriptions[j];
  d.open=j===1;
 });
 quality.querySelector('h2').innerHTML='Что я проверяю<br><em>до запуска</em>';
 quality.querySelector('label').textContent='Попробуйте заменить цифру в середине';
 quality.querySelector('.by').lastChild.textContent='Работа с формой';
 const phone=quality.querySelector('#tryPhone');
 phone.addEventListener('focus',()=>{if(quality.scrollHeight>quality.clientHeight)quality.scrollTop=quality.scrollHeight});
 labs.querySelector('.by').lastChild.textContent='Демонстрации концепций на условных данных';
 labs.querySelector('h2').innerHTML='Лаборатория';
 const prints=Array.from(labs.querySelectorAll('.print'));
 const examples=['Рассмотреть деталь','Выбрать этаж и помещение','Изменить маршрут'];
 prints.forEach((b,j)=>{
  b.querySelector('span').textContent=examples[j];
  b.querySelector('h3').insertAdjacentHTML('beforeend',arrow);
 });
 sign.querySelector('p').textContent='Вместе с ИИ ищу варианты. Сам выбираю решение и отвечаю за него. Перед запуском прохожу путь покупателя от выбора модели до заявки.';
 const tracks=[sheet,asks,quality,labs,sign];
 const bars=Array.from(sign.querySelectorAll('.credo h2 span'));
 const mover=labs.querySelector('.triptych'),videoBlock=quality.querySelector('.detail');
 function setScene(k,active,visible){
  const scene=tracks[k];
  scene.hidden=!visible;
  scene.inert=k!==active;
  if(visible&&scene!==sheet){scene.style.transform='';scene.style.clipPath=''}
  if(visible&&scene===sheet&&active===0)scene.style.transform=''
 }
 return function composeMiddle(i,p,t,still){
  const n=Math.max(0,i-9),cut=[61,67,73,80];
  const cutIndex=still?-1:cut.findIndex((center)=>p>center-.94&&p<center+.94);
  for(let k=0;k<tracks.length;k++)setScene(k,n,n===k||cutIndex>=0&&(cutIndex===k||cutIndex+1===k));
  if(n===0||cutIndex===0)projectSpread(p,Math.min(i-8,1),still);
  if(n===2||cutIndex===1||cutIndex===2){
   const u=still ? .5 : Math.max(0,Math.min(1,(p-67)/6));
   detail(u);
   quality.style.setProperty('--shift',still?'0px':(9*Math.sin(u*Math.PI))+'px');
   videoBlock.style.setProperty('--inside',1.25-.25*part(u,.04,.48));
  }
  if(n===3||cutIndex===2||cutIndex===3){
   const u=still?1:part(p,72.05,75.2);
   mover.style.transform='translate3d('+(still?0:(1-u)*23-6*part(p,78.5,81))+'vw,0,0)';
   prints.forEach((b,j)=>b.style.setProperty('--kinetic',1+.09*(1-u)+.06*j*(1-u)));
   const dawn=still ? .3 : part(p,75,79.7);
   const light=labs.querySelector('.ex-light'),truck=labs.querySelector('.ex-truck');
   if(light)light.setAttribute('opacity',dawn);
   if(truck)truck.style.transform='translateX('+(-5+10*dawn)+'%)';
  }
  if(n===4||cutIndex===3){
   bars.forEach((b,j)=>{
    const ink=still?1:part(p,79.1+j*.35,82.5+j*.35);
    b.style.transform='translate3d('+(1-ink)*(11-12*j)+'vw,0,0)';
   });
  }
  if(cutIndex<0)return;
  const s=tracks[cutIndex],next=tracks[cutIndex+1],f=part(p,cut[cutIndex]-.94,cut[cutIndex]+.94);
  if(cutIndex===0){
   s.style.transform='translate3d('+(-15*f)+'vw,0,0)';
   next.style.clipPath='inset(0 0 0 '+(100-100*f)+'%)';
   next.style.transform='translate3d('+(1-f)*3+'vw,0,0)';
  }else if(cutIndex===1){
   s.style.transform='translate3d(0,'+(-11*f)+'vh,0)';
   next.style.clipPath='inset('+(100-100*f)+'% 0 0 0)';
   next.style.transform='translate3d(0,'+(1-f)*12+'vh,0)';
  }else if(cutIndex===2){
   s.style.transform='translate3d('+(-100*f)+'%,0,0)';
   next.style.transform='translate3d('+(100-100*f)+'%,0,0)';
  }else{
   s.style.transform='translate3d(0,'+(-100*f)+'%,0)';
   next.style.transform='translate3d(0,'+(100-100*f)+'%,0)';
  }
 }
})();
