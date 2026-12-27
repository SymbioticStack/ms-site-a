const marks=[0,6,10,16,22,27,33,38,47,54,61,67,73,80,86,93,100];
const names=['В студии','Записка','Первый вопрос','За плечо','Две модели','Внутрь экрана','Слои каталога','Сравнение','SKIN DEVICE','Мастер Безопасность','Услуги','Проверка','Демонстрации','Принципы','У покупателя','Контакт'];
const chapters=$('#chapters'), scenes=$$('.scene'), prefers=matchMedia('(prefers-reduced-motion:reduce)');
const targets=[0,8,14,19.5,24.8,29.9,35.6,42,50.5,58,64,70,76.5,83,91.7,100];
const ticks=$$('#ticks i');
const selector=['hero','paper','start','portal','portal','portal','portal','portal','work','work','tasks','engine','prints','author','end','end'];
let ch=-1,position=0,paintId=0,access=false,reading=false,route='',homePage=true,normalHeight=0,cleanVideo,vidReady=false;
const video=$('#engine video');
const hasSlowLink=!!(navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType));
let still=prefers.matches||hasSlowLink;
const pad=n=>String(n).padStart(2,'0');
chapters.innerHTML=names.map((name,i)=>'<button data-go="'+(i+1)+'"><span>'+pad(i+1)+'</span>'+name+'</button>').join('');
const actionButton=document.createElement('button');actionButton.id='motion';actionButton.className='textLink';menu.querySelector('.contents').append(actionButton);
function toggleMotion(){actionButton.textContent=still?'Включить движение':'Уменьшить движение';document.body.classList.toggle('still',still)}
toggleMotion();
actionButton.onclick=()=>{still=!still;toggleMotion();render(position);menu.close()};
prefers.addEventListener('change',()=>{still=prefers.matches;toggleMotion();if(homePage)render(position)});
SSForm.phone($('#tryPhone'),$('#trialError'));
$('#emptyTel').onclick=()=>{const field=$('#tryPhone');field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));field.focus()};
window.updatePhone=()=>{
 let n=pair.filter(Boolean).length, picked=pair.map((flag,i)=>flag?'Модель '+(i?'Б':'А'):'').filter(Boolean).join(' и ');
 $('#chosen').textContent=n?'Ваш выбор сохранился. '+picked+'.':'Вы сняли обе модели. Выбор пуст.';
 $('.mobileUI').innerHTML='<i class="mark"></i><h3>Чем отличаются<br>эти две модели?</h3><div class="phones">'+pair.map((flag,i)=>flag||!n?'<div><img src="'+asset('model'+i+'.webp')+'" alt="">Модель '+(i?'Б':'А')+'<br><b>'+facts[0][i+1]+'</b><br>'+facts[1][i+1]+'</div>':'').join('')+'</div><small>'+(n?'Ваш выбор':'Исходный пример')+'</small><button class="phoneEdit" data-go="8" aria-label="Изменить выбор моделей в каталоге">Изменить выбор</button>'
};
updatePhone();
const openMenu=()=>{opener=document.activeElement;menu.showModal();menuBtn.setAttribute('aria-expanded','true');menu.scrollTop=0};
menuBtn.onclick=openMenu;$('#track').onclick=openMenu;
for(const d of [menu,quick]){
 d.addEventListener('close',()=>{menuBtn.setAttribute('aria-expanded','false');if(opener?.isConnected&&!d.open&&!document.querySelector('dialog[open]'))opener.focus({preventScroll:true});opener=null});
 d.addEventListener('click',e=>{if(e.target.closest('.close')||e.target===d&&e.clientY>d.getBoundingClientRect().bottom){let backTo=opener;d.close();opener=null;backTo?.focus({preventScroll:true})}})
}
function hideDialogs(){opener=null;for(const d of [menu,quick])if(d.open)d.close()}
const tail=$('#afterFilm');
function inlineContact(){
 const narrow=homePage&&stage.clientWidth<=760;
 if(narrow&&contact.parentNode!==tail)tail.append(contact);
 if(!narrow&&contact.parentNode!==page)page.prepend(contact);
 tail.hidden=!narrow;contact.hidden=!narrow&&route!=='contact';
}
function dims(){
 inlineContact();
 const h=hh=stage.clientHeight,w=ww=stage.clientWidth;
 reading=h<565||w<335||parseFloat(getComputedStyle(document.documentElement).fontSize)>22;
 document.body.classList.toggle('compact',reading);
 normalHeight=film.offsetHeight-h;
}
function toMark(i,focus=true){
 let pct=targets[i];if(pct===undefined)return;scrollTo(0,Math.round(normalHeight*pct/100));render(pct);if(focus){const s=$('#'+selector[i]);s.tabIndex=-1;s.focus({preventScroll:true})}
}
$('#advance').onclick=()=>{
 const next=(ch+1)%16;
 if(still||!next)return toMark(next);
 scrollTo({top:Math.round(targets[next]*normalHeight/100),behavior:'smooth'})
};
const filmName='Symbiotic Stack — Сайты и каталоги для сложных продуктов';
function show(path,state){
 clearTimeout(writeTimer);cancelAnimationFrame(paintId);paintId=0;
 hideDialogs();if(dispose){dispose();dispose=null}
 if(activeVideo())clearVideo();
 release();
 route=path;homePage=!path||path.startsWith('story/');
 film.hidden=!homePage;page.hidden=homePage;contact.hidden=path!=='contact';main.hidden=!contact.hidden;inlineContact();
 if(homePage){
  document.title=filmName;ch=-1;dims();
  const chapter=Number(path.split('/')[1])-1;
  let pct=state?.p??targets[chapter]??0;
  scrollTo(0,Math.round(pct/100*normalHeight)+(!tail.hidden?state?.extra||0:0));render(pct);
  film.focus({preventScroll:true})
 }else{
  document.body.style.setProperty('--chrome','1');document.body.dataset.scene='page';document.body.dataset.mode='';renderPage(path);
  const title=page.querySelector('section:not([hidden]) h1')||main.querySelector('h1');
  document.title=(title?.innerText.replace(/\s+/g,' ')||'Раздел')+' — Symbiotic Stack';
  scrollTo(0,state?.y??0);
  page.focus({preventScroll:true})
 }
 if(state?.focus){const list=homePage?film:page;let el=list.querySelectorAll('a,button,input,summary,select')[state.focus-1];if(el)el.focus({preventScroll:true})}
}
function memory(el){
 const root=homePage?film:page;
 let focus=Array.from(root.querySelectorAll('a,button,input,summary,select')).indexOf(el)+1;
 const state={...history.state,p:homePage?position:undefined,extra:Math.max(0,scrollY-normalHeight),y:scrollY,focus};
 if(route==='projects')lastList=scrollY;
 history.replaceState(state,'');
}
function navigate(path,el,backRoute){
 if(el?.closest('dialog'))el=opener;
 memory(el);hideDialogs();
 if(backRoute!==undefined&&history.state?.from!==undefined&&(history.state.from===backRoute||backRoute===''&&history.state.from.startsWith('story/'))){history.back();return}
 let st={from:route};if(path==='projects'&&backRoute==='projects')st.y=lastList;
 if(!path&&backRoute==='')st.p=position;
 history.pushState(st,'','#/'+path);show(path,st)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(button?.hasAttribute('data-quick')){showQuick(+button.dataset.quick,button);return}
 if(button?.hasAttribute('data-go')){
  let i=Number(button.dataset.go)-1;
  if(homePage){hideDialogs();toMark(i)}else navigate('story/'+(i+1),button);
  return
 }
 const a=e.target.closest('a[href^="#/"]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 e.preventDefault();navigate(a.getAttribute('href').slice(2),a,a.dataset.return)
});
history.scrollRestoration='manual';
const fromHash=()=>location.hash.replace(/^#\/?/,'');
window.addEventListener('popstate',()=>show(fromHash(),history.state));
window.addEventListener('pagehide',()=>{memory(document.activeElement);release();clearVideo()});
window.addEventListener('pageshow',e=>{if(e.persisted)show(fromHash(),history.state)});
window.addEventListener('resize',()=>{
 if(!homePage)return;
 let p=position,extra=p>=99.99?max(0,scrollY-normalHeight):0;
 cancelAnimationFrame(paintId);paintId=0;dims();scrollTo(0,Math.round(p*normalHeight/100)+(tail.hidden?0:extra));render(p);
});
const activeVideo=()=>video.hasAttribute('src');
function clearVideo(){if(activeVideo()){video.pause();video.removeAttribute('src');video.load()}vidReady=false;video.hidden=true}
video.poster=asset('model1.webp');
video.addEventListener('loadeddata',()=>{vidReady=true;video.hidden=false;if(ch===11)detail((position-67)/6)});
video.addEventListener('error',()=>{vidReady=false;video.hidden=true;$('.detail').classList.add('unavailable');const im=$('.detail img');if(im)im.hidden=false});
function detail(t){
 const holder=$('.detail');
 if(!holder.querySelector('img')){let pic=new Image();pic.alt='Модель Б';pic.src=asset('model1.webp');holder.append(pic)}
 if(!still&&!activeVideo()&&!holder.classList.contains('unavailable')){video.preload='auto';video.src=asset('detail.mp4');video.load()}
 if(vidReady&&!still){let time=2.95*part(t,.02,.98);if(Math.abs(video.currentTime-time)>.022)video.currentTime=time}
 video.hidden=!vidReady||still;holder.querySelector('img').hidden=!video.hidden;
}
function transition(i){
 const scene=selector[i];let last=ch;
 ch=i;document.body.dataset.scene=i+1;document.body.dataset.mode=i>=2&&i<=5?'camera':'';
 for(const s of scenes){let show=s.id===scene||(scene==='start'&&s===portal)||(scene==='paper'&&s===hero);s.hidden=!show;s.inert=!show||s.id!==scene;s.style.opacity='';s.style.transform='';s.style.clipPath='';if(show)s.scrollTop=0}
 if((last===11||activeVideo())&&i!==11)clearVideo();
 if(i>7&&last<=7)release()
 if(scene==='work')work(i-8);
 $('.idx').textContent=pad(i+1);
 ticks.forEach((v,j)=>v.className=j===i?'now':j<i?'past':'');
 $('#track').setAttribute('aria-label','Глава '+(i+1)+' из 16. '+names[i]+'. Все главы');
 $('#scrollLabel').textContent=i===15?'К началу':i?'Дальше':'Начать историю';
 $('#advance').setAttribute('aria-label',i===15?'К началу':'Следующая глава');
 $('#skip').textContent=i===15?'К проектам':'Пропустить историю';$('#skip').append(skipIcon);
 if(i===14||i===15){const im=$('.handImage');if(!im.hasAttribute('src'))im.src=asset('buyer.webp')}
}
const skipIcon=$('#skip svg');
function spread(p){
 const x=still?0:part(p,33.05,35.04)*(1-part(p,35.84,37.98)),mobile=ww<=760;
 const box=$('.compare');
 $('.catalogHead').style.transform='translate3d(0,'+(-4.3*x)+'vh,0)';
 box.style.transform='scale('+(1-(mobile?.16:.18)*x)+') rotateY('+(-23*x)+'deg) rotateX('+(12*x)+'deg)';
 for(const [sel,z,dy,dx] of [['.goods',135,-1,-9],['.properties',0,2,2],['.switches',-142,7,13]]){
  const k=$(sel),depth=mobile?.43:1;
  k.style.transform='translate3d('+(dx*x)+'vw,'+(dy*x)+'vh,'+z*x*depth+'px)';
  k.style.background=x?'rgba(255,255,255,'+.94*x+')':'';
  k.style.boxShadow=x?'0 20px 70px rgba(28,38,50,'+.18*x+')':'';
 }
 $('.catalogHead h2').firstChild.nodeValue=p>=33&&p<37.95?'Что важно при выборе?':'Сравните сами';
}
const scenery=$('#scenery'),opening=$('#start'),sheet=$('#work'),closeUp=$('#end');
function release(){studio.off()}
function visible(el,v,active=false){
 el.hidden=!v;el.inert=!v||!active;
}
function render(p){
 if(!homePage||document.hidden)return;
 position=min(100,max(0,p));let i=0;while(i<15&&marks[i+1]<=position)i++;
 if(ch!==i)transition(i);
 const t=clamp((position-marks[i])/(marks[i+1]-marks[i]));
 p=still?targets[i]:position;
 const wide=ww/hh>=1.09;
 stage.style.setProperty('--progress',position+'%');
 let fade=still?1:1-part(p,1.3,4.35)*(1-part(p,30.5,33.2));
 document.body.style.setProperty('--chrome',String(fade));
 if(i<=7){
  visible(portal,true,i>=5);
  visible(hero,i===0&&p<4.02,i===0&&p<3.6);
  visible(opening,i===2||!still&&i===3&&p<16.45);
  visible($('#paper'),i===1,i===1);
  scenery.hidden=p>=32.4;
  studio.paint(p,ww,hh,still);
  if(i===0){
   const f=part(p,.55,3.98);
   hero.style.opacity=1-f;hero.style.transform='translate3d('+(-5*f)+'vw,'+(-3*f)+'vh,0)';
   $('.lead h1').style.letterSpacing=(-.049-.012*f)+'em'
  }
  if(!opening.hidden){
   const swap=still?1:part(p,11.86,14.05);
   const emerge=still?1:part(p,10.94,12.05)*(1-part(p,14.87,16.35));
   $('#start h2').style.transform='scale('+(1-.67*swap)+')';
   $('#start p').style.transform='translateY('+(-2.6*swap)+'vh) scale('+(.49+.51*swap)+')';
   opening.style.opacity=emerge;opening.style.transform='translate3d(0,'+(1-emerge)*3+'vh,0)'
  }
  const cap=still?(i===4?1:0):part(p,21.8,23.1)*(1-part(p,25.9,27.15));
  $('.focusTitle').style.opacity=cap;
  spread(p);
  portal.style.transform='';portal.style.clipPath='';
  if(p>44.95&&!still){
   const u=part(p,44.95,47);
   composeMiddle(8,47,0,still);sheet.inert=true;
   portal.style.transform='translateY('+(-10*u)+'vh) scale('+(1-u*.18)+')';
   sheet.style.clipPath='inset('+(100-100*u)+'% 0 0 0)';sheet.style.transform='translateY('+(1-u)*7+'vh)'
  }else sheet.hidden=true
 }
 if(i>=8&&i<=13){
  composeMiddle(i,p,t,still);
  if(i===13&&p>=84.32&&!still){
   closeUp.hidden=false;closeUp.inert=true;
   const f=part(p,84.32,86);
   $('#author').style.transform='scale('+(1-.13*f)+')';
   closeUp.style.clipPath='inset('+(48-48*f)+'% '+(50-50*f)+'% round '+(1-f)*3+'vw)'
  }else closeUp.hidden=true
 }
 if(i===14||i===15||i===13&&!closeUp.hidden){
  const hand=$('#hand'),narrow=innerWidth<=760;
  const a=still?1:part(p,86,92),b=still?(i===15?1:0):part(p,91,95);
  const scale=1+(1-a)*(narrow?1.86:2.99);
  const im=$('.handImage');if(!im.hasAttribute('src'))im.src=asset('buyer.webp');
  if(i>13)closeUp.style.clipPath='';
  hand.style.left=50+(narrow?0:24)*b+'%';hand.style.top=50+(narrow?17:0)*b+'%';
  hand.style.transform='scale('+scale+')';hand.style.maskImage=b?'':'none';
  const ask=$('#question');ask.hidden=b===0;ask.style.opacity=part(b,.45,1);
  ask.style.transform='translateY('+(4*(1-b))+'vh)';
  $('.mobileUI').style.transform='scale('+((.68+.32*a)) +')'
 }
}
let lastSave=-10000,writeTimer;
function rememberPosition(){
 if(!homePage)return;
 lastSave=performance.now();history.replaceState({...history.state,p:position,extra:max(0,scrollY-normalHeight)},'')
}
function draw(){
 paintId=0;if(!homePage)return;
 render(100*scrollY/max(1,normalHeight));
 clearTimeout(writeTimer);
 if(performance.now()-lastSave>350)rememberPosition();
 else writeTimer=setTimeout(rememberPosition,120)
}
window.addEventListener('scroll',()=>{if(homePage&&!paintId)paintId=requestAnimationFrame(draw)},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();video.pause()}else if(homePage){draw()}});
show(fromHash(),history.state);
