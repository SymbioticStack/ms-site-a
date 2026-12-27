/* Symbiotic Stack · автономные демонстрации. Размеры и данные условные. */
(() => {
  'use strict';
  let serial=0;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const clamp=(n,m=1)=>Math.max(0,Math.min(m,n));
  const tag=(d,c,more='')=>'<path d="'+d+'" fill="'+c+'" '+more+'/>';
  const svg=(body,desc='')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500" '+(desc?'role="img" aria-label="'+desc+'"':'aria-hidden="true"')+'>'+body+'</svg>';
  const stops=colors=>colors.split(' ').map((color,i,all)=>'<stop offset="'+(i/(all.length-1))+'" stop-color="#'+color+'"/>').join('');
  const grad=(id,colors,x=0,y=1)=>'<linearGradient id="'+id+'" x2="'+x+'" y2="'+y+'">'+stops(colors)+'</linearGradient>';
  const paint=id=>'url(#'+id+')';
  const picture=(title,body)=>svg(body,title);
  const state={
    industry:{angle:32,stock:false},
    development:{level:4,room:1,plan:false},
    logistics:{route:0,progress:0}
  };
  const makeId=()=>'exp'+(++serial)+'-';
  // Продольное сечение детали задано в миллиметрах, справа налево возвращаемся по стенке отверстия.
  const part=[[-59,15],[-60,16],[-60,68],[-58,70],[-46,70],[-44,68],[-44,50],[-41,47],[-24,47],[-23,48],[-23,51],[-21,53],[17,53],[19,51],[19,48],[20,47],[41,47],[44,50],[44,68],[46,70],[58,70],[60,68],[60,60],[59,59],[59,57],[60,56],[60,40],[62,38],[69,38],[70,37],[70,16],[69,15],[-59,15]];
  const blank=[[-70,0],[-70,75],[70,75],[70,0]];
  // Вращение сечения и ортографическая камера. Лицевая нормаль, свет софтбоксов, сортировка по глубине.
  function mesh(angle,stock,n) {
    const a=angle*Math.PI/180, ca=Math.cos(a), sa=Math.sin(a);
    const roll=.39, cr=Math.cos(roll), sr=Math.sin(roll), scale=2.3;
    const project=(x,y,z)=>[400+scale*((ca*x-sa*z)*cr+y*sr),240+scale*(-(ca*x-sa*z)*sr+y*cr),x*sa+z*ca];
    const section=stock?blank:part;
    const rings=section.map(([x,r])=>Array.from({length:n},(_,j)=>{
      const t=2*Math.PI*j/n;return project(x,r*Math.cos(t),r*Math.sin(t));
    }));
    const faces=[];
    for (let i=0;i<section.length-1;i++){
      const [x,r]=section[i], [u,v]=section[i+1];
      const len=Math.hypot(u-x,v-r), axial=(r-v)/len,radial=(u-x)/len;
      for(let j=0;j<n;j++){
        const t=2*Math.PI*(j+.5)/n;
        const nz=axial*sa+ca*radial*Math.sin(t);
        if(nz<.00001)continue;
        const nx=axial*ca-sa*radial*Math.sin(t),ny=radial*Math.cos(t);
        const key=clamp(-.48*nx-.79*ny+.38*nz);
        const reflection=clamp(.24-.76*ny+.11*nz-.16*nx)+.72*Math.exp(-Math.pow((ny+.5*nx+.19)/.19,2))+.48*Math.exp(-Math.pow((ny+.32*nx-.83)/.095,2));
        const spin=.5+.5*Math.cos(t*2.0+.7);
        let lum=stock?65+106*key+30*reflection:42+56*key+116*reflection;
        if(!radial) lum=stock?125+18*spin:115+58*spin+34*key+24*Math.sin(t*5);
        if(!stock&&(i===31||i===23))lum*=.4;
        if(!stock&&[6,7,8,15,16,17].includes(i))lum*=.82;
        const c=clamp(Math.round(lum),242);
        const tone=!stock&&[10,11,12,13,14].includes(i)?
          [Math.round(c*.10),Math.round(c*.33),Math.min(255,32+Math.round(.85*c))]:
          stock?[c,c-3,c-9]:[c-5,c,c+4];
        const k=(j+1)%n, p=[rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j]];
        faces.push({z:p.reduce((s,v)=>s+v[2],0),p,c:'rgb('+tone.join(',')+')'});
      }
    }
    return faces.sort((u,v)=>u.z-v.z);
  }
  function backdrop(){
    const id=makeId();return '<defs>'+grad(id,'d9d8d3 eae8e2 f5f3ed',.2,.9)+'<radialGradient id="'+id+'sh"><stop stop-color="#3b3630" stop-opacity=".4"/><stop offset="1" stop-color="#756659" stop-opacity="0"/></radialGradient></defs><rect width="800" height="500" fill="'+paint(id)+'"/><ellipse cx="407" cy="419" rx="259" ry="38" fill="'+paint(id+'sh')+'"/>';
  }
  function vectorPart(angle=32,stock=false){
    return mesh(angle,stock,36).map(({p,c})=>'<path d="M'+p.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join('L')+'Z" fill="'+c+'" stroke="'+c+'" stroke-width=".8"/>').join('');
  }
  const options=(label,key,list)=>'<div class="ex-choices" role="group" aria-label="'+label+'">'+list.map(([val,str])=>'<button type="button" data-ex="'+key+'" value="'+val+'">'+str+'</button>').join('')+'</div>';
  const range=(title,max)=>'<label class="ex-range">'+title+' <output></output><input type="range" min="0" max="'+max+'" aria-label="'+title+'"></label>';
  const info=rows=>'<dl class="ex-info">'+rows.map(([t,v])=>'<div><dt>'+t+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>';
  const pad=i=>String(i).padStart(2,'0');
  function mount(el,slug) {
    const s=state[slug];
    if(!s)return;
    const $=q=>el.querySelector(q);
    const on=(q,fn)=>$(q).addEventListener('input',fn);
    const press=()=>el.querySelectorAll('button[data-ex]').forEach(b=>b.setAttribute('aria-pressed',String(+s[b.dataset.ex]===+b.value)));
    const build=(visual,controls)=>{el.innerHTML='<div class="ex-scene"><div class="ex-view">'+visual+'</div><div class="ex-controls">'+controls+'</div></div>'};
    let frame=0;
    let update;
    if(slug==='industry') {
      build(svg(backdrop())+'<canvas width="1120" height="700" aria-hidden="true"></canvas>',
        options('Стадия производства','stock',[[1,'Заготовка'],[0,'Деталь']])+range('Угол поворота',360)+'<div class="ex-reading" aria-live="polite"></div><details class="ex-pass"><summary>Паспорт детали</summary>'+info([['Материал','Сталь'],['Фланец','Ø 140 мм'],['Отверстие','Ø 30 мм'],['Длина','130 мм']])+'<p>Учебная модель. Размеры условные.</p></details>');
      const canvas=$('canvas'), input=$('input');
      let ctx;
      try {ctx=canvas.getContext('2d')} catch {ctx=null}
      if(!ctx)canvas.hidden=true;
      const draw=()=>{
        input.value=s.angle;
        input.setAttribute('aria-valuetext',s.angle+'°');
        $('output').textContent=s.angle+'°';
        if(!ctx){
          $('.ex-view svg').innerHTML=backdrop()+vectorPart(s.angle,s.stock);
          return;
        }
        ctx.setTransform(1.4,0,0,1.4,0,0);
        ctx.clearRect(0,0,800,500);
        ctx.lineWidth=.8;
        ctx.lineJoin='round';
        for(const {p,c} of mesh(s.angle,s.stock,88)){
          ctx.beginPath();for(const [x,y] of p) ctx.lineTo(x,y);
          ctx.closePath();ctx.fillStyle=ctx.strokeStyle=c;ctx.fill();ctx.stroke();
        }
      };
      canvas.addEventListener('contextlost',event=>{
        event.preventDefault();ctx=null;canvas.hidden=true;draw();
      });
      canvas.addEventListener('contextrestored',()=>{
        ctx=canvas.getContext('2d');
        if(ctx){$('.ex-view svg').innerHTML=backdrop();canvas.hidden=false;draw()}
      });
      const turn=a=>{s.angle=a;cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)};
      on('input',()=>turn(+input.value));
      let grab=null;
      canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;grab=[e.clientX,s.angle];canvas.setPointerCapture(e.pointerId)});
      canvas.addEventListener('pointermove',e=>{if(grab&&canvas.hasPointerCapture(e.pointerId))turn((grab[1]+Math.round((e.clientX-grab[0])*300/canvas.clientWidth)%360+360)%360)});
      canvas.addEventListener('lostpointercapture',()=>grab=null);
      update=()=>{
        $('.ex-reading').innerHTML=s.stock?'<h2>Круглый прокат</h2><p>Стальной цилиндр Ø 150 мм длиной 140 мм. Из него вытачивают втулку.</p>':'<h2>Фланцевая втулка</h2><p>Поверните деталь, чтобы увидеть сквозное отверстие. Синим отмечен центральный поясок.</p>';
        press();draw();
      };
    } else if(slug==='development'){
      build('', '<p>Этаж</p>'+options('Этаж','level',[2,3,4,5,6].map(n=>[n,n]))+'<p>Помещение</p>'+options('Помещение','room',[[0,'А'],[1,'Б'],[2,'В']])+'<div class="ex-reading" aria-live="polite"></div>'+options('Вид','plan',[[0,'Фасад'],[1,'План']]));
      update=()=>{
        $('.ex-view').innerHTML=s.plan?plan(s.room):building(s.level,s.room);
        $('.ex-reading').innerHTML='<h2>'+['А','Б','В'][s.room]+'–'+s.level+' · '+[42,56,70][s.room]+' м²</h2><p>'+['Спальня и кухня, окна на запад.','Кухня-гостиная и спальня, окна во двор.','Две спальни и кухня-гостиная, окна на восток.'][s.room]+'</p>';
        press();
      };
    } else {
      build('', '<p>Пункт назначения</p>'+options('Пункт назначения','route',[[0,'Порт'],[1,'Склад']])+range('Ход рейса',100)+'<div class="ex-reading"></div><button type="button" class="ex-trip"></button>');
      const input=$('input'), trip=$('.ex-trip'), clock=$('output');
      let light,mark,truck,remaining;
      function paintTrip(){
        const p=s.progress/100, mins=180+Math.round(p*(s.route?240:180)),km=s.route?280:210;
        input.value=s.progress;
        const time=pad(Math.floor(mins/60))+':'+pad(mins%60);
        clock.textContent=time;
        remaining.textContent=Math.round(km*(1-p))+' км';
        input.setAttribute('aria-valuetext',time+', осталось '+remaining.textContent);
        light.style.opacity=clamp((p-.18)/.77);
        mark.setAttribute('stroke-dasharray',routeDistance(s.route)*p+' 900');
        truck.setAttribute('transform','translate('+(-180+p*340)+' 0)');
        const label=p===1?'Вернуть ночь':'К рассвету';
        if(trip.textContent!==label)trip.textContent=label;
      }
      clock.setAttribute('aria-live','off');
      const stop=()=>cancelAnimationFrame(frame);
      on('input',()=>{stop();s.progress=+input.value;paintTrip()});
      trip.addEventListener('click',()=>{
        stop();
        const from=s.progress,target=from===100?0:100;
        if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){s.progress=target;paintTrip();return}
        let start;
        function tick(time){
          if(start===undefined)start=time;
          const p=clamp((time-start)/1850);
          const value=Math.round(from+(target-from)*p*p*(3-2*p));
          if(value!==s.progress){s.progress=value;paintTrip()}
          if(p<1)frame=requestAnimationFrame(tick);
        }
        frame=requestAnimationFrame(tick);
      });
      update=()=>{
        stop();
        $('.ex-view').innerHTML=haul(s.route);
        light=$('.ex-light');mark=$('.ex-mark');truck=$('.ex-truck');
        $('.ex-reading').innerHTML='<h2>Терминал — '+(s.route?'склад':'порт')+'</h2>'+info([['Длина маршрута',s.route?'280 км':'210 км'],['До разгрузки',''],['Прибытие',s.route?'07:00':'06:00']]);
        remaining=$('.ex-reading .ex-info div:nth-child(2) dd');
        press();paintTrip();
      };
    }
    const choose=e=>{
      const b=e.target.closest('button[data-ex]');
      if(!b)return;
      const k=b.dataset.ex;
      if(k==='room')s.plan=1;
      if(k==='level')s.plan=0;
      if(k==='route'&&s.route!==+b.value)s.progress=0;
      s[k]=+b.value;update();
    };
    el.addEventListener('click',choose);update();
    return ()=>{cancelAnimationFrame(frame);el.removeEventListener('click',choose);el.replaceChildren()};
  }
  function building(level=4,room=1) {
    const id=makeId(), sky=id+'sky',glass=id+'glass',wall=id+'wall',shade=id+'shade';
    // Перспективная вертикаль остаётся прямой. Поворот задан парой косых проекций.
    const tree=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+
      tag('M-3 0L-1 -85L-15 -122L0 -95L3 -173L5 -85L27 -116L6 -73L5 0Z','#414032')+
      repeat(21,i=>'<ellipse cx="'+(Math.sin(i*9.7)*24)+'" cy="'+(-67-7*i)+'" rx="'+(28+12*Math.sin(i))+'" ry="'+(35+8*Math.cos(i))+'" fill="'+['#424735','#525b42','#666942','#808156','#656a43'][i%5]+'" opacity=".94"/>')+'</g>';
    const bay=(i,j,near)=>{
      const x=j*166,y=-(i+1)*62;
      const active=near&&level===i+1,unit=active&&j===room;
      return '<g transform="translate('+x+' '+y+')">'+
        '<rect width="166" height="62" fill="'+paint(near?wall:shade)+'"/>'+
        '<rect x="11" y="6" width="147" height="47" fill="'+paint(glass)+'"/>'+
        tag('M11 6h147v11H46L11 37Z','#172a3d','opacity=".49"')+
        repeat(5,n=>'<path d="M'+(12+n*36)+' 6v47" stroke="#262f32" stroke-width="2.25"/>')+
        tag('M14 9h20l-7 41H14Z',i%2?'#e4ddd0':'#bcc6bc','opacity=".44"')+
        tag('M50 49V37h27v12M87 49V44h26v5','#253333','opacity=".76"')+
        (j===1||i%2===0?'<path d="M0 41H166V54H0Z" fill="#709394" opacity=".45"/><path d="M-1 40H168M10 40V55M85 40V55M155 40V55" stroke="#252e2d" stroke-width="1.6"/>':'')+
        tag('M0 54H166V62H0Z',near?'#eee5d3':'#ab9f8c')+
        tag('M0 54L8 49H166V54Z',near?'#d7c6ad':'#716a5f')+
        (active?'<rect x="1" y="1" width="164" height="60" fill="#1747bc" fill-opacity="'+(unit?.79:.22)+'" stroke="#1747bc" stroke-width="2"/>':'')+
        (unit?'<text x="82" y="41" fill="white" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="29">'+['А','Б','В'][j]+'–'+level+'</text>':'')+'</g>';
    };
    return picture('Фасад, '+level+' этаж, помещение '+['А','Б','В'][room],
      '<defs>'+grad(sky,'9cb7ca d8e0de f9eddb')+grad(glass,'526a76 879c9f 2b4149',.65,1)+grad(wall,'d5bfa2 f9f0e2 f0e2cf',1,0)+grad(shade,'998f83 ad9f8d',1,0)+'</defs>'+
      '<rect width="800" height="500" fill="'+paint(sky)+'"/>'+
      tag('M0 280H74V230H133V440H0M800 295H711V214H686V438H800','#b5b4aa','opacity=".54"')+
      tag('M0 404H800V500H0Z','#d4caba')+tag('M0 432L546 402L800 414V467L527 449L0 467Z','#aa9f90')+
      '<g transform="translate(590 443) skewY(-6)">'+
        repeat(6,i=>bay(i,0,false))+'<rect y="-381" width="166" height="9" fill="#9e917c"/>'+
      '</g><g transform="translate(92 405) skewY(4.37)">'+
      repeat(6,i=>repeat(3,j=>bay(i,j,true)))+
      '<rect y="-381" width="498" height="9" fill="#e1cfb7"/>'+
      tag('M0 -381H498V-378H0Z','#fff9ed')+
      tag('M0 0H142L325 -381H0Z','#2e353c','opacity=".08"')+
      '</g>'+tag('M95 500L282 420H317L213 500Z','#eae2d4')+
      tree(25,439,1.35)+tree(94,419,.71)+tree(739,434,.75)+tree(791,466,1.31)+tree(687,460,.39)+tree(627,448,.29)+
      '<path d="M0 487H800" stroke="#b3a996" stroke-width="3"/>');
  }

  function plan(room){
    const W=[350,400,500][room],H=[300,350,350][room],split=W-155,top=H-140;
    const bed=(x,y)=>'<g transform="translate('+x+' '+y+')" stroke="#777873" fill="none" stroke-width="1.8"><rect width="85" height="108"/><path d="M3 32H82M7 6H39V24H7ZM46 6H78V24H46Z"/></g>';
    const sizes=['7 × 6','8 × 7','10 × 7'];
    return picture('План помещения '+['А','Б','В'][room]+', '+sizes[room]+' метров',
      '<rect width="800" height="500" fill="#e5e3db"/><g transform="translate('+(400-W/2)+' '+(243-H/2)+')">'+
      '<rect width="'+W+'" height="'+H+'" fill="#f7f5ef" stroke="#282d2c" stroke-width="10"/>'+
      '<g stroke="#85877e" stroke-width="1.5" fill="none">'+
      '<rect x="'+(W-53)+'" y="'+(top+12)+'" width="36" height="70" rx="14"/>'+
      '<path d="M'+(W-58)+' '+(H-45)+'h42v29h-42ZM15 '+(H-19)+'v-96h28v96Z"/>'+
      '<circle cx="98" cy="'+(H-67)+'" r="32"/>'+
      repeat(4,i=>'<circle cx="'+(98+45*Math.sin(Math.PI/2*i))+'" cy="'+(H-67+45*Math.cos(Math.PI/2*i))+'" r="9"/>')+
      '<path d="M36 29H68V135H36ZM45 29V135M45 65H68M45 99H68"/><ellipse cx="106" cy="82" rx="17" ry="33"/>'+
      '</g>'+bed(split+33,17)+(room===2?bed(176,17):'')+
      '<g stroke="#292f30" stroke-width="6" fill="none">'+
      '<path d="M'+split+' 0V'+top+'h34m43 0H'+W+'M'+split+' '+top+'v32m0 43V'+H+'"/>'+
      (room===2?'<path d="M149 0V'+top+'h46m44 0H'+split+'"/>':'')+
      '</g><g stroke="#1747bc" stroke-width="2" fill="none">'+
      '<path d="M'+(split+34)+' '+top+'v-43a43 43 0 0 1 43 43M'+split+' '+(top+32)+'h43a43 43 0 0 1 -43 43'+
      (room===2?'M195 '+top+'v-43a43 43 0 0 1 43 43':'')+'"/>'+
      '<path d="M'+(split-78)+' '+H+'v-48a48 48 0 0 1 48 48"/>'+
      '<path d="M'+(split-78)+' '+H+'h48" stroke="#f7f5ef" stroke-width="12"/>'+
      '<path d="M0 -15V-30M0 -22H'+W+'M'+W+' -15V-30"/>'+
      '</g><path d="M36 0h82M'+(W-120)+' 0h85'+(room===2?'M184 0h110':'')+'" stroke="#8eb2dc" stroke-width="10"/>'+
      '<text font-size="25" font-family="sans-serif" text-anchor="middle" x="'+W/2+'" y="'+(H+45)+'" fill="#1747bc">'+sizes[room]+' м</text></g>');
  }
  function lorry(){
    const id=makeId(),tire=id+'tire',chrome=id+'metal';
    return '<defs>'+grad(id,'fbfcfa b5bdc0 e6e6e1',.18,1)+grad(chrome,'8f989e dbdfdc 56616e',.3,1)+
      '<g id="'+tire+'"><circle r="18" fill="#12171b"/><circle r="13" fill="#373946"/><circle r="11" fill="'+paint(chrome)+'"/><circle r="5" fill="#495255"/>'+
      repeat(8,i=>'<circle cx="'+(8*Math.sin(i*Math.PI/4))+'" cy="'+(8*Math.cos(i*Math.PI/4))+'" r="1.25" fill="#363839"/>')+'</g></defs>'+
      '<ellipse cx="407" cy="425" rx="211" ry="7" fill="#080d17" opacity=".57"/>'+
      tag('M583 401L777 417L708 425L582 406Z','#fff2c7','opacity=".42"')+
      tag('M206 393H586V408H206Z','#161d26')+tag('M211 305H495V394H211Z',paint(id))+
      repeat(65,i=>'<path d="M'+(215+4.25*i)+' 309V389" stroke="#778491" opacity=".38" stroke-width="1"/>')+
      '<rect x="212" y="307" width="281" height="84" fill="none" stroke="#f4efe7" stroke-width="2"/>'+
      tag('M336 344h31l-9 13h-31zm39 0h31l-9 13h-31z','#1747bc')+
      tag('M501 390V306H538Q559 306 568 334L576 366L587 373V408H578A23 23 0 0 0 532 408H507Z','#1949b3')+
      tag('M508 337H565L572 364H523L508 358Z','#182839')+
      tag('M511 340H560L549 354H518Z','#4a6780')+
      tag('M508 306H540Q557 306 564 326H549L539 318H508Z','#396bd0')+
      tag('M508 364H538L566 375L553 380H509Z','#2855ae')+
      tag('M572 386H588V397H579Z','#091933')+
      tag('M579 398H588V404H581Z','#fff8d9')+
      '<rect x="469" y="393" width="50" height="19" fill="'+paint(chrome)+'" rx="3"/>'+
      '<path d="M211 397H219M256 397H261M329 397H334M397 397H402M454 397H459" stroke="#f8a450" stroke-width="3"/>'+
      repeat(5,i=>'<use href="#'+tire+'" x="'+[239,276,313,442,555][i]+'" y="408"/>');
  }

  function landscape(day,route){
    const id=makeId(), hill=id+'hill',road=id+'road';
    const colors=day?['#a4898e','#796f77','#5d616a','#444b55','#333e48']:['#30466a','#202f4b','#182338','#111a30','#10182c'];
    return '<defs>'+grad(id,day?'738fb1 c5c3c4 ffc08b fbe6c5':'061021 162645 304a72 696b88',0,.66)+
      grad(hill,day?'c08f7e 7b6f74':'24344f 152539')+
      grad(road,day?'716c6a 4f525a 373b42':'171c2a 22293a 151e2f')+
      '<radialGradient id="'+id+'glow"><stop stop-color="#fff5cd" stop-opacity=".85"/><stop offset="1" stop-color="#ffdc99" stop-opacity="0"/></radialGradient></defs>'+
      '<rect width="800" height="500" fill="'+paint(id)+'"/>'+
      (day?'<circle cx="602" cy="234" r="152" fill="'+paint(id+'glow')+'"/><circle cx="602" cy="234" r="35" fill="#fffada"/>':
        repeat(86,i=>'<circle cx="'+((97*i+34)%800)+'" cy="'+((i*i*39+12)%248)+'" r="'+(.42+(i%7)*.14)+'" opacity="'+(.25+i%5*.1)+'" fill="#fff8f1"/>')+'<circle cx="598" cy="184" r="17" fill="#fff9ee"/>')+
      tag('M0 217L50 237L150 188L191 215L277 194L325 218L339 213L391 240L467 209L489 220L530 206L576 248L651 269L688 227L711 221L760 184L800 210V342H0Z',colors[0])+
      tag('M0 212L87 246L154 256L239 225L302 257L400 234L429 205L471 231L481 227L530 257L621 290L714 227L765 246L800 228V355H0Z',paint(hill))+
      tag('M357 245L400 234L429 205L471 231L449 227L438 228L430 216L421 233L414 227L412 233Z',day?'#efc8b3':'#4c6281')+
      tag('M0 242L99 269L194 262L319 301L433 272L518 281L593 307L740 259L800 248V362H0Z',colors[2])+
      (route?repeat(4,i=>'<g transform="translate('+(40+177*i)+' '+(256+i*6)+') scale('+(1-.09*i)+')" fill="'+colors[3]+'">'+
        tag('M-3 100L-1 0H1L3 100ZM-1 0L-8 -51L3 -11L3 -2ZM0 -1L10 3L47 20L5 12ZM0 0L-31 34L-10 3Z',colors[3])+'</g>'):
        repeat(3,i=>'<g transform="translate('+(58+284*i)+' '+(248-i*4)+')" stroke="'+colors[3]+'" fill="none"><path d="M0 114V22H15V114M-20 21H104V24H-20ZM0 22L5 1L92 22M74 24V52M76 24V54" stroke-width="2.5"/><path d="M-1 30L15 41L-1 52L15 63L-1 74L15 85" stroke-width="3"/></g>'))+
      repeat(35,i=>'<rect x="'+(i*23)+'" y="'+(314+18*Math.sin(i*53))+'" width="25" height="100" fill="'+colors[3]+'"/>')+
      (day?'':repeat(100,i=>'<rect x="'+(i*61%800)+'" y="'+(331+i*23%27)+'" width="'+(1+i%3)+'" height="1.5" opacity=".7" fill="#ffc16c"/>'))+
      tag('M0 356L100 343L245 350L400 377L610 356L800 352V420H0Z',colors[4])+
      '<path d="M0 377H800" stroke="'+(day?'#b0a698':'#4c5265')+'" stroke-width="5"/>'+
      repeat(21,i=>'<path d="M'+40*i+' 378v23" stroke="'+colors[3]+'" stroke-width="4"/>')+
      tag('M0 391H800V500H0Z',paint(road))+
      '<path d="M0 398H800M0 484H800" stroke="#ede7d6" stroke-width="3" opacity=".49"/><path d="M0 452H800" stroke="#e6ddd1" stroke-width="5" stroke-dasharray="90 54" opacity=".65"/>';
  }
  const routeDistance=route=>route?677:662;
  function haul(route=0,thumb=false){
    const line=route?'M84 135H222C262 135 255 68 303 68H456C497 68 490 108 526 108H716':'M84 135H279C312 135 316 97 347 97H450C493 97 487 145 536 145H716';
    return picture('Грузовой рейс от терминала до '+(route?'склада':'порта'),
      landscape(false,route)+'<g class="ex-light" opacity="'+(thumb?.21:0)+'">'+landscape(true,route)+'</g>'+
      tag(line,'none','stroke="#213653" stroke-width="10" opacity=".63"')+
      tag(line,'none','stroke="#d2dfeb" stroke-width="3" stroke-dasharray="5 6"')+
      tag(line,'none','class="ex-mark" stroke="#f6f9ff" stroke-width="5" stroke-dasharray="'+(thumb?360:0)+' 900"')+
      '<g fill="#153d9a" stroke="#fff" stroke-width="4"><circle cx="84" cy="135" r="9"/><circle cx="716" cy="'+(route?108:145)+'" r="9"/></g>'+
      '<g class="ex-truck">'+lorry()+'</g>');
  }

  function thumb(slug){
    if(slug==='industry')return svg(backdrop()+vectorPart());
    if(slug==='development')return building();
    return haul(0,true);
  }
  window.Exhibits={mount,thumb};
})();
