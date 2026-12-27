const projects=[
 {id:'skin-device',name:'SKIN DEVICE',kind:'Каталог оборудования',industry:'Косметология',url:'https://skin-device.ru/',imgs:['skin-device-live-hero.jpg','skin-device-live-catalog.jpg'],alt:['Главная SKIN DEVICE с контуром аппарата','Карточки аппаратов и фильтры каталога SKIN DEVICE'],
 body:'Как подобрать аппарат для клиники, если у моделей похожие названия?',
 role:'Я спроектировал каталог и карточки косметологического оборудования. Связал выбор аппарата с обучением и сервисом.',
 solution:'Покупатель переходит от категории к моделям, проверяет параметры в карточке и может оставить заявку. Фильтры помогают сузить список. Для быстрого знакомства с аппаратом предусмотрел краткий просмотр.',
 result:'На сайте можно открыть каталог, найти нужное оборудование и перейти к обращению. На снимках показаны главная и каталог проекта.',
 views:['Главная','Каталог']},
 {id:'master-security',name:'Мастер Безопасность',kind:'Сайт инженерной компании',industry:'Пожарная безопасность',url:'https://mb-krd.online/',imgs:['master-security-live-scene-building.jpg','master-security-live-scene-xray.jpg'],alt:['Стеклянный фасад здания в вечернем свете','Инженерная схема за фасадом здания'],
 body:'Что защищает здание, когда с улицы виден лишь фасад?',
 role:'Я разработал сайт о пожарной безопасности. В первом экране показал, где в здании проходят инженерные системы.',
 solution:'На месте фотографии появляется схема. Посетитель видит, что скрыто за фасадом, выбирает услугу и может запросить расчёт для своего объекта.',
 result:'На странице есть отдельные направления работ и порядок расчёта от заявки до оценки объекта и сметы. Переключите снимки, чтобы рассмотреть обе фазы заставки.',
 views:['Фасад','Схема']}
];
const tasks=[
 ['Объяснить продукт','Коммерческий сайт, UX/UI, интерактивная презентация, 3D и анимация.','Чтобы объяснить устройство системы, показываю её за фасадом здания. Для точной схемы нужны чертежи и проверка инженера.','Посмотреть здание','projects/master-security'],
 ['Выбрать и заказать','Интернет-магазин, сложный каталог, индивидуальный интерфейс.','Если модели отличаются двумя параметрами, оставляю их рядом. Сначала сверяю названия, единицы измерения и данные о товарах.','Сравнить модели','story/8'],
 ['Найти и обработать обращение','SEO/GEO, интеграции, автоматизация, цифровые продукты с ИИ.','Например, можно передать в отдел продаж выбранную модель вместе с вопросом. Сперва нужно согласовать поля и доступы. Позиции в поиске я не гарантирую.','Обсудить задачу','contact']
];
const samples=[['industry','Производство','От заготовки до детали'],['development','Недвижимость','От фасада до планировки'],['logistics','Логистика','От ночи до рассвета']];
const label=s=>'<div class="by"><i class="mark"></i>'+s+'</div>';
const link=(slug,s,cls='textLink')=>'<a class="'+cls+'" href="#/'+slug+'">'+s+'</a>';
const discussion=()=>link('contact','Обсудить похожую задачу','action');
const imageAt=(p,i)=>'<img src="'+asset(p.imgs[i])+'" alt="'+p.alt[i]+'">';
const shots=(p,i=0)=>'<figure class="screenGrab">'+imageAt(p,i)+'</figure>';
const caseId=p=>'projects/'+p.id;
const gallery=()=>samples.map(([slug,name,lead])=>'<a class="print" href="#/lab/'+slug+'"><div>'+Exhibits.thumb(slug)+'</div><h3>'+name+'</h3><span>Демонстрация концепции</span></a>').join('');
const serve=(i)=>'<details name="jobs" '+(!i?'open':'')+'><summary>'+tasks[i][0]+'</summary><div><p>'+tasks[i][1]+'</p><p>'+tasks[i][2]+'</p>'+link(tasks[i][4],tasks[i][3])+'</div></details>';
$('#serviceList').innerHTML=tasks.map((v,i)=>serve(i)).join('')+link('services','Все услуги');
$('#prints .triptych').innerHTML=gallery();
const main=$('#inner'),menu=$('#menu'),menuBtn=$('#menuBtn');
const quick=document.createElement('dialog');quick.id='quick';quick.setAttribute('aria-labelledby','quickTitle');document.body.append(quick);
const back=(where,text)=>'<a class="textLink" data-return="'+where+'" href="#/'+where+'">'+text+'</a>';
let filters={type:'Все проекты',q:''},dispose,opener,lastList=0,workNo=-1;
function applyFilter(){
 let found=0;
 $$('.listing').forEach((el,i)=>{const p=projects[i];el.hidden=!(filters.type==='Все проекты'||p.kind===filters.type)||![p.name,p.kind,p.industry].join(' ').toLowerCase().includes(filters.q.trim().toLowerCase());if(!el.hidden)found++});
 $('#empty').hidden=!!found;$('#found').textContent=found?'Найдено проектов — '+found:'';
}
function renderProjects(){
 main.innerHTML=label('Портфолио')+'<h1>Избранные <em>проекты</em></h1><div class="filters"><label>Тип проекта<select id="type">'+['Все проекты',...projects.map(p=>p.kind)].map(x=>'<option>'+x+'</option>').join('')+'</select></label><label>Поиск по проектам<input id="search" type="search" placeholder="Название или отрасль"></label><button class="textLink" id="clearSearch">Сбросить фильтры</button></div><p id="found" role="status"></p><p id="empty" role="status" hidden>По этим условиям ничего нет. <button class="textLink">Сбросить фильтры</button></p>'+
 projects.map((p,i)=>'<article class="listing"><a href="#/'+caseId(p)+'" tabindex="-1" aria-hidden="true">'+shots(p)+'</a><div>'+label(p.industry)+'<h2>'+link(caseId(p),p.name,'titleLink')+'</h2><p>'+p.kind+'</p><div class="commands">'+link(caseId(p),'Открыть проект','action')+'<button class="textLink" data-quick="'+i+'">Быстрый просмотр</button></div></div></article>').join('')+'<div class="commands">'+link('lab','Смотреть демонстрации')+back('','Вернуться к истории')+'</div>';
 const type=$('#type'),q=$('#search');type.value=filters.type;q.value=filters.q;
 type.onchange=()=>{filters.type=type.value;applyFilter()};q.oninput=()=>{filters.q=q.value;applyFilter()};$('#clearSearch').onclick=$('#empty button').onclick=()=>{filters={type:'Все проекты',q:''};type.value=filters.type;q.value='';applyFilter();q.focus()};
 applyFilter()
}
function renderCase(p){
 main.innerHTML='<article class="case">'+back('projects','Вернуться к проектам')+'<h1>'+p.name+'</h1><div class="feature"><figure class="liveShot">'+imageAt(p,0)+'<figcaption>'+p.views.map((s,i)=>'<button data-still="'+i+'" aria-pressed="'+(!i)+'">'+s+'</button>').join('')+'</figcaption></figure><div>'+label(p.industry)+'<h2>'+p.body+'</h2><p>'+p.role+'</p></div></div><div class="caseNote"><section><h2>Как это работает</h2><p>'+p.solution+'</p></section><section><h2>Что можно проверить</h2><p>'+p.result+'</p><a class="textLink" href="'+p.url+'" rel="noreferrer noopener" target="_blank">Сайт проекта · '+new URL(p.url).hostname+'</a></section></div><div class="commands">'+discussion()+back('projects','Вернуться к проектам')+'</div></article>';
 $$('[data-still]').forEach((el,i)=>el.onclick=()=>{$('.liveShot img').src=asset(p.imgs[i]);$('.liveShot img').alt=p.alt[i];$$('[data-still]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))})
}
function work(i){
 if(workNo===i)return;
 workNo=i;const p=projects[i];
 $('#work').innerHTML='<div class="workPic">'+shots(p,i?0:1)+(i?shots(p,1):'')+'</div><div class="workBody">'+label(p.industry)+'<h2>'+p.name+'</h2><p>'+p.role+'</p><div class="commands">'+link(caseId(p),'Открыть проект','action')+'<button class="textLink" data-quick="'+i+'">Быстрый просмотр</button></div></div>';
}
function showQuick(i,button){
 const p=projects[i];opener=button;
 quick.innerHTML='<button autofocus aria-label="Закрыть просмотр" class="close"></button><div class="feature">'+shots(p,1)+'<div>'+label(p.kind)+'<h2 id="quickTitle">'+p.name+'</h2><p>'+p.role+'</p>'+link(caseId(p),'Открыть проект','action')+'</div></div>';button.focus({preventScroll:true});quick.showModal();
}
function renderPage(path){
 const p=projects.find(p=>caseId(p)===path),sample=samples.find(([s])=>'lab/'+s===path);main.innerHTML='';
 if(path==='contact'){SSForm.mount($('#contactForm'));return}
 if(path==='projects'){renderProjects();return}
 if(p){renderCase(p);return}
 if(path==='services')main.innerHTML=label('Услуги')+'<h1>Задачи <em>бизнеса</em></h1><div class="editorial">'+tasks.map(([name,what,how,cta,slug])=>'<section><h2>'+name+'</h2><div><h3>'+what+'</h3><p>'+how+'</p>'+link(slug,cta)+'</div></section>').join('')+'</div>'+discussion();
 else if(path==='solutions')main.innerHTML=label('Решения')+'<h1>Что выбирает <em>покупатель?</em></h1><div class="editorial">'+[
 ['Оборудование для клиники','Параметры, обучение, сервис. Собираю их вокруг конкретного аппарата, чтобы покупателю было проще задать вопрос по модели.','projects/skin-device','Каталог SKIN DEVICE'],
 ['Поставки и опт','Для похожих товаров важнее всего различия. Откройте пример с двумя колонками и оставьте только разные характеристики.','story/8','Сравнить колонки'],
 ['Строительство и девелопмент','Чтобы выбрать помещение, нужно связать фасад с этажом и планом. В примере меняются вид, площадь и номер помещения.','lab/development','Выбрать помещение'],
 ['Производство','Покажите заказчику материал и готовую деталь. Размеры и паспорт можно проверить на том же экране.','lab/industry','Рассмотреть деталь'],
 ['Логистика','Куда приедет машина при смене адреса? В примере посетитель сам меняет пункт назначения и видит новый путь.','lab/logistics','Изменить маршрут']
 ].map(([title,p,s,t])=>'<section><h2>'+title+'</h2><div><p>'+p+'</p>'+link(s,t)+'</div></section>').join('')+'</div>'+discussion();
 else if(path==='about')main.innerHTML=label('Основатель Symbiotic Stack')+'<h1>Руслан <em>Каримов</em></h1><div class="feature about"><figure><img src="'+asset('w0.webp')+'" alt="Светлая студия с нейтральной фигурой"><figcaption>Постановочный макет студии</figcaption></figure><div><h2>Как я работаю</h2><p>Начинаю с вопроса покупателя. Что ему нужно узнать, прежде чем выбрать модель или запросить расчёт?</p><p>Собираю один рабочий фрагмент. Вместе с ИИ ищу варианты, проверяю их на компьютере и в узком окне. Сам принимаю решения и отвечаю за результат.</p>'+link('projects','Посмотреть проекты','action')+'</div></div><div class="editorial">'+[['Искусство.','Что человек запомнит, когда закроет сайт?'],['Инженерия.','Сможет ли он с телефона сделать то, ради чего пришёл?'],['Интеллект.','Где ИИ расширяет выбор и как проверить результат?']].map(([a,b])=>'<section><h2>'+a+'</h2><p>'+b+'</p></section>').join('')+'</div>'+link('contact','Обсудить проект','action');
 else if(path==='lab')main.innerHTML=label('Демонстрации на условных данных')+'<h1>Лаборатория</h1><div class="triptych">'+gallery()+'</div><div class="commands">'+link('story/8','Сравнить две модели')+link('solutions','Решения по отраслям')+'</div>';
 else if(sample){main.innerHTML=back('lab','Вернуться в лабораторию')+'<h1 class="demoTitle">'+sample[2]+'</h1>'+label('Демонстрация концепции · условные данные')+'<div id="exhibit"></div><div class="commands">'+discussion()+back('','Вернуться к истории')+'</div>';dispose=Exhibits.mount($('#exhibit'),sample[0])}
 else main.innerHTML='<h1>Страница не найдена</h1>'+link('projects','Вернуться к проектам');
}
