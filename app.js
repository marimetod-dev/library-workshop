'use strict';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]));
const labels=['Диагноз сохранён','Аудитория выбрана','Решение выбрано','План обновлён','Пилот оценён'];
const objects=['Блокнот','Лупа','Закладка','Календарь','Папка проекта'];
const tasks=[
 [['problem','Проблема и данные','Что произошло? Приведите числа и укажите, с чем их сравниваете.'],['guess','Гипотеза','Что могло помешать людям? Чего пока нельзя утверждать?'],['goal','Цель','Какой результат важен для человека и что вы будете измерять?']],
 [['people','Аудитория','Кому, в какой ситуации и зачем нужна услуга?'],['barrier','Барьер','На каком шаге возникает затруднение? Уточните гипотезу понедельника.'],['test','Способ проверки','Что и у кого вы бы проверили? Какие данные опровергнут гипотезу?']],
 [['a','Вариант А','Как снять барьер первым способом?'],['b','Вариант Б','Что можно сделать иначе?'],['compare','Сравнение','Сопоставьте пользу, затраты и риски обоих вариантов.'],['choice','Выбранное решение',['Вариант А','Вариант Б']],['why','Обоснование выбора','Почему этот критерий для вас решающий? Чем придётся поступиться?']],
 [['start','План запуска','Какие шаги выполните за две недели? Кто отвечает и в какие сроки?'],['promo','Продвижение','Сформулируйте приглашение, назовите канал и следующий шаг для аудитории.'],['resources','Ресурсы','Что потребуется и какие есть ограничения?'],['measure','Показатели','Что посчитаете до и после? Назовите исходное и целевое значения.']],
 [['changed','Обновлённое решение','Что сохраните и что измените в выбранном решении?'],['reason','Почему план меняется','Как новое условие повлияло на выбор?'],['launch','Запуск и продвижение после изменения','Укажите действие, ответственного, сроки, канал и ресурсы.'],['metric','Показатели обновлённого плана','Какие показатели останутся сопоставимыми и что придётся уточнить?']],
 [['interpret','Оценка двух показателей','Что изменилось? Сопоставьте обе карточки с вашей целью.'],['limit','Ограничения вывода','Чего эти данные не доказывают? Как это влияет на оценку вашего плана?'],['decision','Решение по итогам',['Продолжить','Изменить','Остановить']],['argument','Обоснование и следующий шаг','Почему вы так решили? Какие данные могут изменить решение?']]
];
const titles=['Диагноз','Аудитория и барьер','Сравнение решений','Первоначальный план','Скорректированный план','Оценка пилота'];
const buttons=['Сохранить диагноз','Сохранить аудиторию','Сохранить решение','Сохранить первый план','Сохранить обновлённый план','Сохранить оценку пилота'];
const key='library-workshop:week1:v1';
let memoryOnly=false;
function load(k,def){try{return JSON.parse(localStorage.getItem(key+k))??def}catch{memoryOnly=true;return def}}
function put(k,value){try{localStorage.setItem(key+k,JSON.stringify(value))}catch{memoryOnly=true}}
const route=load(':route',{number:0,day:0,tab:'theory'});
const cache={};
function data(){
 const n=route.number;
 return cache[n]??=load(':case'+n,{draft:{},saved:{},history:[]});
}
function persist(){put(':case'+route.number,data());storageNotice()}
function storeRoute(){put(':route',route)}
function course(){
 $('days').innerHTML=days.map(([day,title],i)=>'<button data-day="'+i+'" '+(i===route.day?'aria-current="true"':'')+'><b>'+day+'</b>'+title+
 (route.number&&data().saved[[0,1,2,4,5][i]]?'<small>'+labels[i]+'</small>':'')+'</button>').join('');
 $('program').showModal();
}
$('days').onclick=e=>{const b=e.target.closest('button');if(b){$('program').close();openDay(Number(b.dataset.day))}};
$('menu').onclick=course;
$('literature').onclick=()=>$('reading').showModal();
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('button').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d&&!(e.clientX>=d.getBoundingClientRect().left&&e.clientX<=d.getBoundingClientRect().right&&e.clientY>=d.getBoundingClientRect().top&&e.clientY<=d.getBoundingClientRect().bottom))d.close()};
});
function desk(){
 const saved=route.number?data().saved:{};
 const stages=[0,1,2,4,5].map((s,i)=>saved[s]?i:-1).filter(i=>i>=0);
 $('desk').hidden=!stages.length;
 $('desk').innerHTML=stages.length?'<b>Кейс № '+route.number+' · '+labels[stages.at(-1)]+'</b><div class="tools">'+stages.map(i=>'<span class="tool i'+i+'" role="img" aria-label="'+objects[i]+'" title="'+objects[i]+'"></span>').join('')+'</div>':'';
}
const tabs=[...document.querySelectorAll('[role=tab]')];
const pin=document.querySelector('.pin');
function align(){window.scrollTo(0,document.querySelector(".hero").getBoundingClientRect().bottom+scrollY)}
function select(name,focus=false,advance=false){
 const stuck=pin.getBoundingClientRect().top<2;
 route.tab=name;
 tabs.forEach(b=>{
   const id=b.getAttribute('aria-controls'), current=id===name;
   b.setAttribute('aria-selected',String(current));b.tabIndex=current?0:-1;$(id).hidden=!current;
 });
 if(focus)$('t-'+name).focus({preventScroll:true});
 if(advance||stuck&&focus)align();
 storeRoute();
}
tabs.forEach((b,i)=>{
 b.onclick=()=>select(b.getAttribute('aria-controls'),true);
 b.onkeydown=e=>{const j={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];if(typeof j==='number'){e.preventDefault();tabs[j].click()}};
});
$('to-case').onclick=()=>select('case',true,true);
function openDay(i,tab='theory'){
 route.day=i;
 const [day,title,aim,headline,themes,example,intro,q,options,correct]=days[i];
 $('day').textContent=day+'  /  Модуль 0'+(i+1);
 $('title').textContent=title;
 $('subtitle').textContent=aim;
 $('lecture').innerHTML=i?'<h2>'+headline+'</h2><div class="lessons">'+themes.map(([h,a,b],j)=>'<article><h3><span><svg aria-hidden="true"><use href="#'+['target','stack','list'][j]+'"/></svg></span>'+h+'</h3><p>'+a+'</p><p>'+b+'</p></article>').join('')+'</div>':$('base').innerHTML;
 if(i===2)$('lecture').insertAdjacentHTML('afterbegin','<h2>От проблемы к решению</h2><p class="scenario">Уточните проблему (30 мин), разберите одну статью (55 мин), спроектируйте мини-исследование (90 мин) и сравните решения (60 мин). Оставьте 35 минут на проверку и отправку одного отчёта. Все этапы выполняются индивидуально онлайн.</p><details class="guide"><summary>Как выбрать метод проверки</summary><p>Чтобы узнать, как часто встречается затруднение у опрошенных, составьте анкету. Чтобы восстановить один случай в деталях, подготовьте интервью. Наблюдение фиксирует действия в обычной ситуации, а пользовательский тест показывает, как люди справляются с заданием в заданных условиях.</p><p>Контент-анализ подходит, если вы сравниваете тексты, страницы или обращения по общим признакам. Укажите, что считаете одной единицей и как поступите со спорными случаями.</p><p>Проверьте границы вывода. Ответы людей говорят об их опыте, описания сайтов — о доступных функциях. Ни один показатель сам по себе не объясняет причину затруднения. Оценивается обоснование вашего выбора.</p></details>');
 $('demo').innerHTML=i?'<h2>'+example+'</h2><p>'+intro+'</p>':$('demo-guide').innerHTML;
 $('example').open=false;
 $('sample').innerHTML=$('model').innerHTML;
 $('example').hidden=i!==0;
 $('questions').innerHTML='';
 question(i? [q,options,correct]:monday[0],0);
 desk();work();select(tab);window.scrollTo(0,0);
}
function question([q,options,correct],step){
 const box=document.createElement('fieldset');
 box.innerHTML='<legend>'+q+'</legend>'+options.map(([txt],i)=>'<label><input type="radio" name="answer'+step+'" value="'+i+'">'+txt+'</label>').join('')+
 (!route.day&&!step?'<details class="hint"><summary>Подсказка</summary><p>Отделите статистику прослушиваний от ответов опроса. Известно ли, кто именно прервал прослушивание?</p></details>':'')+
 '<div class="feedback" aria-live="polite"></div><div class="actions"><button class="primary">Проверить ответ</button></div>';
 $('questions').append(box);
 const note=box.querySelector('.feedback'),btn=box.querySelector('button');
 box.onchange=()=>{note.textContent='';box.className=''};
 btn.onclick=()=>{
  const selected=box.querySelector(':checked');
  if(!selected){note.textContent='Выберите вариант ответа.';box.querySelector('input').focus();return}
  const index=Number(selected.value),ok=index===correct;
  box.className=ok?'checked correct':'checked';
  note.classList.toggle('ok',ok);
  note.innerHTML='<b>'+(ok?'Верно':'Неверно. Попробуйте ещё раз')+'</b>'+options[index][1];
  if(ok){
   box.querySelectorAll('input').forEach(r=>r.disabled=true);
   if(!route.day&&!step){
    btn.parentElement.remove();question(monday[1],1);
   }else{
    btn.textContent='Открыть назначенный кейс';
    btn.onclick=()=>select('practice',true,true);
   }
  }
  note.scrollIntoView({block:'start'});
 };
}
cases.forEach(([title],i)=>$('number').add(new Option('№ '+(i+1)+' · '+title,i+1)));
$('number').value=String(route.number||'');
$('number').onchange=()=>{
 route.number=Number($('number').value);storeRoute();desk();work();
 if(route.number)align();
};
function stageNow(){return [0,1,2,data().saved[3]?4:3,5][route.day]}
function field([name,label,placeholder]){
 const value=data().draft[name]||'';
 const input=Array.isArray(placeholder)?'<select name="'+name+'" required><option value="">Выберите вариант</option>'+placeholder.map(t=>'<option '+(value===t?'selected':'')+'>'+t+'</option>').join('')+'</select>':'<textarea name="'+name+'" rows="3" required placeholder="'+placeholder+'">'+esc(value)+'</textarea>';
 return '<label>'+label+input+'</label>';
}
function pairs(k,item){
 return tasks[k].map(([key,title])=>[title,item[key]]).concat(Number(k)===2&&item.reconsider?[['Когда изменить выбор',item.reconsider]]:[]);
}
function before(k){
 const {saved,history}=data();
 let out='';
 for(let i=k-1;i>=0;i--){
  if(!saved[i])continue;
  const show=k===2||i===k-1||(k===4&&i===2);
  out+='<details '+(show?'open':'')+'><summary>'+titles[i]+'</summary><dl>'+pairs(i,saved[i]).map(([a,b])=>'<dt>'+a+'</dt><dd>'+esc(b)+'</dd>').join('')+'</dl></details>';
 }
 if(history.length)out+='<details><summary>Предыдущие версии</summary>'+history.map(({step,item})=>'<b>'+titles[step]+'</b><dl>'+pairs(step,item).map(([a,b])=>'<dt>'+a+'</dt><dd>'+esc(b)+'</dd>').join('')+'</dl>').join('')+'</details>';
 return out?'<aside><h3>Ваши решения</h3>'+out+'</aside>':'';
}
function cards(c){
 return '<h3>Результаты пробного запуска</h3><p>'+c[3]+'</p><div class="two">'+c.slice(4).map(([title,was,now,limit])=>'<div class="pilot"><b>'+title+'</b><p>До пробы — '+was+'<br>После — '+now+'</p><p>'+limit+'</p></div>').join('')+'</div><p>Это учебный сценарий. Если ваш план отличается, укажите, какие выводы можно применить к нему.</p>';
}
function work(){
 const root=$('work'),n=route.number;
 storageNotice();
 $('next-step').innerHTML='';
 if(!n){root.innerHTML='';return}
 const c=cases[n-1],s=data().saved,k=stageNow();
 root.innerHTML='<div class="caseintro"><h2>№ '+n+' · '+c[0]+'</h2><p>'+c[1]+'</p>'+(k===0?'<p>Данные вымышлены. Для работы достаточно условий кейса.</p>':'')+'</div>';
 const missing=[0,1,2,3,4].find(j=>j<k&&!s[j]);
 if(missing!==undefined){
  const day=Math.min(3,missing);
  root.insertAdjacentHTML('beforeend','<p>Для этого этапа сохраните предыдущий шаг по кейсу № '+n+' — «'+titles[missing]+'».</p><button class="primary" id="back">'+days[day][0]+' · '+titles[missing]+'</button>');
  $('back').onclick=()=>{openDay(day,'practice');align()};return;
 }
 if(k===2){renderResearch(root);return}
 if(k===3 && !s[2]?.research && !s[3]){
  root.insertAdjacentHTML('beforeend','<p>Ваш выбор сохранён в прежней версии. Дополните его исследованием среды, чтобы подготовить план.</p><button class="primary" id="resume">Дополнить работу среды</button>');
  $('resume').onclick=()=>{openDay(2,'practice');align()};return;
 }
 if(k>=4)root.insertAdjacentHTML('beforeend','<div class="constraint"><b>'+(k===4?'Новое условие: скорректируйте план':'Условие запуска')+'</b><p>'+c[2]+'</p></div>');
 if(k===5)root.insertAdjacentHTML('beforeend',cards(c));
 const aside=before(k);
 root.insertAdjacentHTML('beforeend','<div class="'+(aside?'grid':'')+'"><form id="project" class="sheet" method="dialog" novalidate><h3>'+titles[k]+'</h3>'+tasks[k].map(field).join('')+
 '<p class="notice" role="status" id="storage"></p><div id="actions"></div></form>'+aside+'</div>');
 const form=root.querySelector('form');
 const current=()=>Object.fromEntries(new FormData(form));
 function isSaved(){return s[k]&&tasks[k].every(([key])=>s[k][key]===data().draft[key])}
 function actions(){
  const done=isSaved();
  const next=done?(k===5?'Скачать итоговый рабочий лист':'Далее · '+days[route.day+1][0]):buttons[k];
  const main='<div class="actions"><button form="project" class="primary" type="submit">'+next+'</button></div>';
  const hint=['На сегодня всё. Завтра откройте этот же кейс: Вторник → Практика','В среду продолжите этот же кейс. По итогам самостоятельной работы отправьте промежуточный отчёт преподавателю'];
  $('next-step').innerHTML=done?(hint[k]?'<div class="handover">'+main+'<p>'+hint[k]+'</p></div>':main):'';
  if(done&&k===0)$('next-step').querySelector('button').classList.add('rose');
  $('actions').innerHTML=done?'':main;
 }
 function status(msg){
  $('storage').className='notice'+(memoryOnly?' error':'');
  $('storage').textContent=memoryOnly?'Ответы доступны только до закрытия страницы.':msg;
 }
 actions();status(isSaved()?labels[route.day]:k===4?'Первый план сохранён. Сравните с ним новое решение.':'Черновик хранится только в этом браузере.');
 form.oninput=e=>{
  e.target.removeAttribute('aria-invalid');
  Object.assign(data().draft,current());persist();actions();status(isSaved()?labels[route.day]:'Черновик сохранён в этом браузере.');
 };
 form.onsubmit=e=>{
  e.preventDefault();
  if(isSaved()){
   if(k===5)exportReport(true);else openDay(route.day+1);
   return;
  }
  for(const f of form.querySelectorAll('textarea,select')){
   if(!f.value.trim()){
    f.setAttribute('aria-invalid','true');f.setCustomValidity('Заполните поле, чтобы сохранить решение.');f.focus();f.reportValidity();f.setCustomValidity('');return;
   }
  }
  const answer=current();
  if(s[k])data().history.push({step:k,item:s[k]});
  s[k]=answer;Object.assign(data().draft,answer);persist();desk();
  if(k===3){work();$('work').querySelector('.constraint').scrollIntoView({block:'start'});return}
  work();align();
  $('next-step').querySelector('button')?.focus({preventScroll:true});
 };
}
openDay(route.day,route.tab);
