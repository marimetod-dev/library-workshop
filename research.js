'use strict';
// Данные среды добавляются в черновик того же кейса. Ключи первоначальной версии сохранены.
const phases=['Уточнить проблему','Разобрать одну статью','Спроектировать мини-исследование','Сравнить решения','Проверка и сдача'];
const minutes=[30,55,90,60,35];
const methods=[
 ['Анкета','Составьте 5–7 нейтральных вопросов. Начните с реального опыта. Предусмотрите вопрос о барьере и хотя бы один открытый вопрос. Где уместно, дайте вариант «Не пользовался». Укажите варианты ответа и переход для тех, у кого нет опыта.',['Опыт использования','Задача человека','Возможный барьер','Следующий шаг','Открытый вопрос','Дополнительный вопрос','Дополнительный вопрос']],
 ['Короткое интервью','Подготовьте сценарий разговора об одном недавнем случае. Попросите восстановить ход событий. Для каждого вопроса предусмотрите нейтральное уточнение.',['Контекст и задача','Последовательность действий','Затруднение и обходной путь','Итог и уточнение']],
 ['Наблюдение','Составьте карточку одного эпизода. Задайте начало и конец наблюдения. Для каждой строки укажите видимое действие и способ записи, не приписывая человеку мотивы.',['Начало эпизода','Ключевое действие','Пауза или обращение за помощью','Критерий завершения']],
 ['Контент-анализ','Определите единицу анализа и правило отбора. Для каждого признака укажите, как кодировать его наличие, отсутствие или неоднозначность.',['Единица анализа','Первый признак','Второй признак','Проверка спорных случаев']],
 ['Пользовательский тест','Напишите задание без подсказки пути. Для каждого этапа определите наблюдаемый признак и способ фиксации. Укажите, когда тест завершён.',['Стартовая ситуация','Задание участнику','Ошибки и подсказки','Критерий успеха']]
];
const reviewItems=['В разборе статьи есть вопрос, метод, результат и границы вывода.','Метод отвечает на мой исследовательский вопрос.','Инструмент составлен и включён в лист.','Оба решения сопоставлены по одинаковым критериям.'];
const parts=[
 [['updated','Проблема и факты','Какие наблюдения из условия требуют объяснения? Используйте только данные своего кейса.'],['audience','Аудитория и барьер','Кому и на каком шаге трудно? Уточните вывод вторника.'],['unknown','Недостающие сведения','Что ещё нужно узнать до выбора решения?']],
 [['url','Ссылка на статью','https://…'],['citation','Выходные данные','Авторы, название статьи, журнал, год, номер, страницы или номер статьи'],['question','Вопрос авторов','Какую задачу решали авторы?'],['sample','Объект исследования','Кого или что изучали? Как отбирали участников или материалы?'],['evidence','Методы и данные','Какие данные использованы и как их анализировали?'],['finding','Результат и ограничение','Какой вывод следует из данных? Что осталось за пределами работы?'],['transfer','Перенос в кейс','Что применимо к вашему случаю? Что переносить нельзя и почему?']],
 [['ask','Один исследовательский вопрос','На какой вопрос нужно ответить до запуска?'],['hypothesis','Проверяемая гипотеза','Какую связь вы предполагаете обнаружить?'],['source','Аудитория или источник данных','Как отобрали бы участников или материалы?'],['method','Один метод',methods.map(m=>m[0])],['collect','Способ сбора','Как и где вы получили бы сопоставимые данные без личных сведений?'],['indicators','Один или два показателя','Выберите действие или число, по которому заметите изменение. Как его зафиксируете и с чем сравните?'],['refute','Условие пересмотра гипотезы','Какой результат заставит вас отказаться от объяснения?']],
 [['a','Вариант А','Как снять барьер первым способом?'],['b','Вариант Б','Что можно сделать иначе для этой же аудитории?'],['compare','Сравнение по четырём критериям','Для обоих вариантов сопоставьте пользу, доступность, ресурсы и риски.'],['choice','Предварительный выбор',['Вариант А','Вариант Б']],['why','Обоснование','Какой критерий оказался решающим и чем вы готовы поступиться?'],['reconsider','Условия пересмотра','Какие данные мини-исследования могут изменить выбор?']],
 [['fio','ФИО для рабочего листа','Фамилия, имя, отчество (при наличии)']]
];
const instrumentTitles=['Что хотим узнать','Вопрос или наблюдение','Как используем ответ'];
const sampleGuide='<details class="guide"><summary>Мини-пример · Аудиогид для первого визита</summary><p><b>Проблема.</b> По учебным данным за две недели было 240 просмотров страницы, 18 запусков и 6 полных прослушиваний. Семеро из 12 опрошенных назвали плеер неудобным. Неизвестно, прервали ли они прослушивание.</p><p><b>Из статьи.</b> Kuhar и Merčun сопоставили две анкеты и движения взгляда 30 участников при работе с двумя электронными библиотеками. Предыдущий опыт влияет на оценку интерфейса. Для гида можно сопоставить отзыв и действие. Переносить оценки других интерфейсов на наш плеер нельзя.</p><p><b>Проверка.</b> Находят ли новые посетители продолжение после паузы? Предполагаем, что кнопка малозаметна. В проекте теста учитываем долю самостоятельных продолжений. Если люди легко находят кнопку, но останавливаются на длинном фрагменте, пересмотрим гипотезу.</p><p><b>Строка протокола.</b> Заметность кнопки → «Продолжите маршрут после паузы», отмечаем необходимость подсказки → решаем, стоит ли менять обозначение.</p><p><b>Выбор.</b> Заметная кнопка сохраняет управление у слушателя и доступна редактору. Автопереход избавляет от нажатия, но требует разработчика и может помешать сделать паузу. Предварительно выбираем кнопку. Это проект проверки, результатов теста пока нет.</p></details>';
function storageNotice(){
 const w=$('warning');
 w.hidden=!memoryOnly||!route.number;
 if(!w.hidden){
  w.innerHTML='Браузер не сохраняет работу. До закрытия страницы скачайте резервную копию с ответами. <button class="link" type="button">Скачать резервную копию</button>';
  w.querySelector('button').onclick=()=>saveFile('Резервная_копия_Кейс_'+padCase()+'.json',JSON.stringify({number:route.number,caseId:caseId(),title:cases[route.number-1][0],...data()},null,2),'application/json');
 }
}
function padCase(){return String(route.number).padStart(2,'0')}
function saveFile(name,text,type='text/html'){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function options(name,title,values,val){
 return '<label>'+title+'<select required name="'+name+'"><option value="">Выберите вариант</option>'+values.map(v=>'<option '+(val===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
}
function inputFor([name,label,hint],value=data().draft[name]||''){
 label=fieldTitle(name,label);
 if(Array.isArray(hint))return options(name,label,hint,value);
 hint=cases[route.number-1][6][name]||hint;
 const short=['url','fio'].includes(name);
 const el=short?'<input type="'+(name==='url'?'url':'text')+'" name="'+name+'" value="'+esc(value)+'" placeholder="'+esc(hint)+'" required>':'<textarea rows="3" name="'+name+'" required>'+esc(value)+'</textarea>';
 return '<label>'+label+(short?'':'<span class="prompt">'+esc(hint)+'</span>')+el+'</label>';
}
function methodIndex(d){return methods.findIndex(m=>m[0]===d.method)}
function instrument(d){
 const m=methodIndex(d);
 if(m<0)return '';
 const [name,help,rows]=methods[m];
 const count=m?rows.length:Number(d.count||5);
 return '<h3>'+name+'</h3><p>'+help+'</p>'+(m?'':options('count','Число вопросов',['5','6','7'],String(count)))+
 rows.slice(0,count).map((text,r)=>'<fieldset class="method"><legend>'+(r+1)+'. '+text+'</legend>'+instrumentTitles.map((label,j)=>inputFor(['tool'+m+'_'+r+'_'+j,label,['Какой признак важен?',m===0?'Вопрос и варианты ответа':'Формулировка или правило фиксации','Как это повлияет на решение?'] [j]])).join('')+'</fieldset>').join('');
}
function articleBlock(){
 const d=data().draft,n=caseId();
 const indexes=papers.map((p,i)=>i).sort((a,b)=>Number(papers[b][8].includes(n))-Number(papers[a][8].includes(n)));
 return '<p>Выберите одну из шести статей или укажите свою. Ищите сходство с задачей вашей аудитории или подходящий метод проверки. Если авторы описывают практику, отделите описание от оценки эффекта.</p><label>Источник<select name="paper"><option value="">Своя статья</option>'+indexes.map(i=>'<option value="'+i+'" '+(String(i)===d.paper?'selected':'')+'>'+papers[i][1]+' · '+papers[i][7]+' · '+papers[i][2]+'</option>').join('')+'</select></label><div id="selected-paper">'+(papers[d.paper]?paperCard(papers[d.paper]):'')+'</div>';
}
function matrix(d){
 const m=methodIndex(d);if(m<0)return [];
 return methods[m][2].slice(0,m?4:Number(d.count||5)).map((title,r)=>[title,...instrumentTitles.map((_,j)=>d['tool'+m+'_'+r+'_'+j])]);
}
function definition(pairs){
 return '<dl>'+pairs.filter(([,a])=>!!a).map(([label,a])=>'<dt>'+esc(label)+'</dt><dd>'+esc(a)+'</dd>').join('')+'</dl>';
}
function phaseText(i,d){
 let text=definition(parts[i].map(([key,title])=>[fieldTitle(key,title),d[key]]));
 if(i===1&&/^https?:\/\//i.test(d.url)){
  const url=esc(d.url);
  text=text.replace('<dd>'+url+'</dd>',()=>'<dd><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+url+'</a></dd>');
 }
 if(i!==2)return text;
 return text+matrix(d).map(([title,...cells],i)=>'<h4>'+(i+1)+'. '+title+'</h4>'+definition(instrumentTitles.map((name,j)=>[name,cells[j]]))).join('');
}
function researchSummary(d){
 return phases.slice(0,4).map((phase,i)=>'<details><summary>'+phase+'</summary>'+phaseText(i,d)+'</details>').join('');
}
function renderResearch(root){
 const state=data(),s=state.saved,d=state.draft;
 const step=state.page??0;
 if(step===5&&s[2]?.research){
  const next=$('next-step');
  next.innerHTML='<div class="ready"><h3>Работа среды сохранена</h3><p><b>Кейс № '+route.number+' · '+esc(cases[route.number-1][0])+'</b></p><p>Скачайте один лист и отправьте его преподавателю вручную. Прикрепите файл к письму на <a href="mailto:mv.andreeva@agiki.ru">mv.andreeva@agiki.ru</a>.</p><button class="primary rose" id="mid">Скачать промежуточный лист</button><div role="status" id="download-note"></div><p>Для PDF откройте скачанный HTML-файл в браузере и выберите «Печать» → «Сохранить как PDF».</p><button id="edit-study" class="link">Изменить работу</button><div id="handoff"><p>В четверг составьте план запуска выбранного решения.</p><button id="thursday" class="primary rose">Далее: четверг</button></div></div>';
  function afterExport(){
   $('handoff').hidden=!state.midPrepared;
   $('mid').className=state.midPrepared?'link':'primary rose';
  }
  afterExport();
  $('mid').onclick=()=>{
   exportReport(false);state.midPrepared=true;persist();afterExport();
   $('thursday').scrollIntoView({block:'nearest'});
   $('thursday').focus({preventScroll:true});
  };
  $('thursday').onclick=()=>openDay(3);
  $('edit-study').onclick=()=>move(0);
  root.insertAdjacentHTML('beforeend',researchSummary(s[2].research));
  return;
 }
 function move(i){state.page=i;persist();work();$('study').scrollIntoView({block:'start'});$('study').focus({preventScroll:true})}
 const pos=Math.min(4,step);
 const intro=[
 'Сверьтесь с ответами за два дня. Уточните их с учётом того, что уже известно о барьере.',
 'Найдите в тексте основания для выводов авторов. Отметьте ограничения исследования.',
 'Выберите метод по вопросу. Анкета и интервью покажут опыт со слов людей, наблюдение и тест — их действия, контент-анализ — свойства материалов. Заполните шаблон для выбранного метода. Проводить исследование не нужно. Не указывайте личные данные участников и не придумывайте результаты.',
 'Предложите два способа снять один барьер. По каждому оцените пользу для человека, доступность, ресурсы и риски. Объясните, какой вариант стоит проверить первым.',
 'Просмотрите разделы листа и отметьте проверенные пункты. При необходимости вернитесь к предыдущим шагам.'
 ][pos];
 const progress=phases.map((p,i)=>'<button type="button" data-part="'+i+'" '+(i===pos?'aria-current="step"':'')+(i>(state.reached||0)?' disabled':'')+' aria-label="'+p+'">'+(i===4?'Проверка':i+1)+'</button>').join('');
 root.insertAdjacentHTML('beforeend','<div id="study" tabindex="-1"><h3>Самостоятельная работа · 6 академических часов</h3><p>Работайте индивидуально онлайн. Достаточно условий кейса и одной статьи. Созвоны, посещение библиотеки и сбор ответов не требуются.</p><div class="steps">'+progress+'</div><h3>'+phases[pos]+' · '+minutes[pos]+' мин</h3><p>'+intro+'</p>'+sampleGuide+'</div>');
 const aside=pos===0?before(2):pos===4?'':'<aside><h3>Ваши решения</h3>'+phases.slice(0,pos).map((p,i)=>'<details '+(i===0?'open':'')+'><summary>'+p+'</summary>'+phaseText(i,d)+'</details>').join('')+'</aside>';
 const controls=parts[pos].map(f=>inputFor(f)).join('');
 const checks=reviewItems.map((text,i)=>'<label class="tick"><input required type="checkbox" name="check'+i+'" '+(d['check'+i]?'checked':'')+'>'+text+'</label>').join('');
 root.insertAdjacentHTML('beforeend','<div class="'+(aside?'grid':'')+'"><form id="study-form" class="sheet" method="dialog" novalidate>'+(pos===1?articleBlock():'')+controls+(pos===2?'<div id="instrument">'+instrument(d)+'</div>':'')+(pos===4?researchSummary(d)+checks:'')+'<p class="notice" id="saved-hint" role="status"></p><div class="actions">'+(pos?'<button type="button" class="link" id="previous">Назад</button>':'')+'<button type="submit" class="primary">'+(pos===4?'Сохранить работу среды':'Далее · '+phases[pos+1].toLowerCase())+'</button></div></form>'+aside+'</div>');
 const form=$('study-form');
 $('study').querySelectorAll('button').forEach(b=>b.onclick=()=>move(+b.dataset.part));
 if(pos)$('previous').onclick=()=>move(pos-1);
 function record(){
  for(const el of form.elements)if(el.name){d[el.name]=el.type==='checkbox'?el.checked:el.value}
  persist();
 }
 form.oninput=e=>{
  const el=e.target;
  el.removeAttribute('aria-invalid');
  if(pos!==4){
   state.reached=pos;
   $('study').querySelectorAll('[data-part]').forEach(b=>b.disabled=Number(b.dataset.part)>pos);
   reviewItems.forEach((v,i)=>d['check'+i]=false);
  }
  if(el.name==='paper'){
   if(!d.paper){d.customUrl=d.url;d.customCitation=d.citation}
   const paper=papers[el.value];
   form.elements.url.value=paper?paper[5]:d.customUrl||'';
   form.elements.citation.value=paper?citation(paper):d.customCitation||'';
   $('selected-paper').innerHTML=paper?paperCard(paper):'';
  }
  record();
  if(el.name==='method'||el.name==='count'){
   $('instrument').innerHTML=instrument(d);
   if(el.name==='count')form.elements.count.focus({preventScroll:true});
  }
  $('saved-hint').textContent=memoryOnly?'Скачайте резервную копию до выхода.':'Черновик сохранён в этом браузере.';
 };
 form.onsubmit=e=>{
  e.preventDefault();
  for(const el of form.querySelectorAll('input,textarea,select')){
   if(!el.required)continue;
   const bad=el.type==='checkbox'?!el.checked:!el.value.trim();
   const badLink=el.name==='url'&&(!/^https?:\/\//i.test(el.value)||!el.validity.valid);
   if(bad||badLink){
    el.setAttribute('aria-invalid','true');el.setCustomValidity(badLink?'Вставьте полную ссылку, начиная с https://':el.type==='checkbox'?'Подтвердите проверку пункта.':'Заполните поле.');
    el.focus();el.reportValidity();el.setCustomValidity('');return;
   }
  }
  record();
  if(pos<4){state.reached=Math.max(state.reached||0,pos+1);move(pos+1);return}
  const research=Object.fromEntries(parts.flat().map(([name])=>[name,d[name]]));
  research.count=d.count||'5';
  matrix(d).forEach((row,i)=>instrumentTitles.forEach((t,j)=>{const k='tool'+methodIndex(d)+'_'+i+'_'+j;research[k]=d[k]}));
  if(s[2])state.history.push({step:2,item:s[2]});
  s[2]={...Object.fromEntries(parts[3].map(([key])=>[key,d[key]])),research,context:{...s[0],...s[1]}};
  state.midPrepared=false;state.page=5;persist();desk();work();align();$('mid').focus({preventScroll:true});
 };
}

// Автономный документ без скриптов и внешних ресурсов. Использует сохранённые версии.
function exportReport(final){
 const {saved:s,history}=data(),r=s[2].research,c=cases[route.number-1];
 const title=final?'Итоговый рабочий лист':'Промежуточный рабочий лист';
 const author=r?.fio?.trim()||'';
 const surname=author.split(/\s+/)[0].replace(/[^\p{L}-]/gu,'').slice(0,55);
 const name=title.replaceAll(' ','_')+'_Кейс_'+padCase()+(surname?'_'+surname:'');
 const part=(title,body)=>'<h2>'+esc(title)+'</h2>'+body;
 const section=k=>definition(pairs(k,s[k]));
 let body='<p class="course">Библиотека в работе · Менеджмент и маркетинг в БИД</p><h1>'+title+'</h1><p class="name">'+esc(author)+'</p><div class="info"><strong>Кейс № '+padCase()+' · '+esc(c[0])+'</strong>'+caseDescription(c)+'</div>';
 if(!final){
  const ctx=s[2].context;
  body+=part('Проблема, аудитория и барьер',phaseText(0,r))+'<h3>Исходные решения понедельника и вторника</h3>'+definition([...pairs(0,ctx),...pairs(1,ctx)]);
  body+=part('Разбор статьи',phaseText(1,r))+part('План мини-исследования и инструмент',phaseText(2,r))+part('Сравнение и предварительный выбор',phaseText(3,r));
 }else{
  body+=part('Аудитория и барьер',section(1))+part('Проблема и данные',section(0)+(r?'<h3>Уточнение после разбора</h3>'+phaseText(0,r):''));
  body+=part('Выбранное решение',section(2))+part('Запуск и продвижение','<h3>Первоначальный план</h3>'+section(3)+'<div class="info"><strong>Новое условие</strong><p>'+esc(c[2])+'</p></div><h3>Обновлённый план</h3>'+section(4));
  body+=part('Результаты пробного запуска','<p>'+esc(c[3])+'</p>'+c.slice(4,6).map(([h,a,b,l])=>'<div class="info"><strong>'+esc(h)+'</strong><p>До пробы — '+esc(a)+'<br>После — '+esc(b)+'</p><b>Ограничение</b> — '+esc(l)+'</div>').join(''));
  body+=part('Решение по итогам',section(5));
  if(history.length)body+=part('Предыдущие версии',history.map(({step,item})=>'<h3>'+titles[step]+'</h3>'+definition(pairs(step,item))).join(''));
 }
 const css='*{box-sizing:border-box}body{max-width:780px;padding:4vw;margin:auto;color:#20352c;font:17px/1.5 Arial,sans-serif;overflow-wrap:anywhere}h1,h2,h3,h4,dt{break-after:avoid;line-height:1.2;color:#144839}h2{border-top:1px solid #9db8aa;padding-top:1em;margin-top:1.4em}dt,.name,.course{font-weight:bold}dd{white-space:pre-wrap;margin:5px 0 16px}.info{padding:1em;border-left:4px solid #779b9d;background:#edf5f5;margin:1em 0;break-inside:avoid}.info p{margin:6px 0}h4{font-size:1.1em;color:#60446a;margin:22px 0 0}p,dd{orphans:3;widows:3}@page{size:A4;margin:18mm}@media print{body{padding:0;max-width:none;font-size:11pt}h1{font-size:20pt}h2{font-size:15pt}.info{padding:.7em}}';
 saveFile(name+'.html','<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(name)+'</title><style>'+css+'</style></head><body>'+body+'</body></html>');
 $('download-note').textContent=final?'Файл подготовлен. Чтобы сохранить PDF, откройте файл в браузере и выберите «Печать».':'Файл подготовлен. Проверьте загрузки и отправьте лист самостоятельно.';
}
