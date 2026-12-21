'use strict';
const byId=id=>document.getElementById(id);
const tabs=[...document.querySelectorAll('[role=tab]')];
const pin=document.querySelector('.pin');
const program=byId('program');
const quiz=byId('quiz');
const draft=byId('draft');
const fields=[...draft.querySelectorAll('textarea')];
const storageKey='bid-classroom:mon:v1';
let progress={caseSolved:false,plan:false}, available=true;
try{
  const local=JSON.parse(localStorage.getItem(storageKey)||'{}');
  for(const field of fields) if(typeof local.draft?.[field.name]==='string')field.value=local.draft[field.name];
  progress.caseSolved=local.caseSolved===true;
  progress.plan=local.plan===true;
  if(fields.some(f=>f.value)) byId('save').textContent='Черновик восстановлен в этом браузере.';
}catch{available=false;byId('save').textContent='Хранилище недоступно. Скачайте лист до закрытия страницы.'}
function save(){
  try{
    localStorage.setItem(storageKey,JSON.stringify({...progress,draft:Object.fromEntries(new FormData(draft))}));
    available=true;
  }catch{available=false}
}
function selectTab(name,focus=false,fromButton=false){
  const sticky=pin.getBoundingClientRect().top<=1;
  for(const tab of tabs){
    const panel=byId(tab.getAttribute('aria-controls'));
    const selected=panel.id===name;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex=selected?0:-1;
    panel.hidden=!selected;
  }
  if(focus) byId('t-'+name).focus({preventScroll:true});
  if(sticky||fromButton)window.scrollTo(0,pin.previousElementSibling.getBoundingClientRect().bottom+scrollY);
}
tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>selectTab(tab.getAttribute('aria-controls'),true));
  tab.addEventListener('keydown',e=>{
    const j={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];
    if(typeof j==='number'){e.preventDefault();tabs[j].click()}
  });
});
selectTab('theory');
byId('to-case').onclick=()=>selectTab('case',true,true);
byId('menu').onclick=()=>{
  byId('skill').textContent=[
    progress.caseSolved?'Вы отличили измеренную явку от предположения о её причине и выбрали способ проверки.':'Задача дня — отличить факт от гипотезы и выбрать способ её проверки.',
    progress.plan?'Вы составили план изменения услуги на две недели.':''
  ].join(' ');
  program.showModal();
};
byId('close').onclick=()=>program.close();
byId('monday').onclick=()=>{program.close();byId('t-theory').click();window.scrollTo(0,0)};
program.addEventListener('click',e=>{if(e.target===program){
  const r=program.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)program.close();
}});
const feedback={
  fact:{
    cause:'Семь человек из двенадцати назвали время неудобным. Мы не знаем, все ли опрошенные пропустили консультацию. Причину неявки ещё нужно проверить.',
    demand:'240 — число просмотров. Один человек мог открыть объявление несколько раз. Для расчёта явки сравните пришедших с записавшимися. По этим данным нельзя судить о ненужности услуги.',
    right:'Верно. Пришли 6 из 18, то есть около 33 %. Низкая явка измерена. Ответы 7 из 12 опрошенных подсказывают гипотезу о расписании, но не доказывают причину неявки.'
  },
  test:{
    many:'Если изменить сразу три условия, будет трудно понять, какое из них повлияло на явку. Выберите одно изменение.',
    views:'Просмотры показывают интерес к объявлению. Для проверки расписания нужно изменить время и сравнить посещаемость среди записавшихся.',
    right:'Верно. Меняем одно условие и сравниваем явку за равные периоды. Даже если доля выросла, одной проверки недостаточно для уверенного вывода о причине.'
  }
};
const groups=[...quiz.querySelectorAll('fieldset')], result=byId('result');
quiz.addEventListener('change',e=>{
  e.target.closest('fieldset').querySelector('.feedback').textContent='';
  result.hidden=true;
});
quiz.onsubmit=e=>{
  e.preventDefault();
  let firstIssue=null;
  for(const group of groups){
    const chosen=group.querySelector('input:checked');
    const ok=chosen?.value==='right';
    const note=group.querySelector('.feedback');
    note.textContent=chosen?feedback[chosen.name][chosen.value]:'Выберите один вариант ответа.';
    note.classList.toggle('ok',ok);
    if(!ok&&!firstIssue)firstIssue=group;
  }
  result.hidden=false;
  result.classList.toggle('ok',!firstIssue);
  if(!firstIssue){
    progress.caseSolved=true;save();
    result.textContent='Вы отделили факт от гипотезы и выбрали способ проверки. Откройте «Практику», чтобы составить собственный план.';
    result.focus({preventScroll:true});
    result.scrollIntoView({block:'center'});
  }else{
    result.textContent='Прочитайте пояснения к ответам и попробуйте ещё раз.';
    (firstIssue.querySelector('input:checked')||firstIssue.querySelector('input')).focus({preventScroll:true});
    firstIssue.scrollIntoView({block:'start'});
  }
};
const statusLine=byId('download-status');
draft.addEventListener('input',e=>{
  e.target.removeAttribute('aria-invalid');
  statusLine.textContent='';
  save();
  byId('save').textContent=available?'Черновик сохранён только в этом браузере.':'Сохранение недоступно. Скачайте лист до закрытия страницы.';
});
draft.onsubmit=e=>{
  e.preventDefault();
  for(const field of fields){
    if(!field.value.trim()){
      field.setAttribute('aria-invalid','true');
      field.setCustomValidity('Заполните поле «'+field.labels[0].textContent.trim()+'».');
      field.focus();field.reportValidity();field.setCustomValidity('');
      return;
    }
  }
  const lines=fields.map(f=>f.labels[0].textContent.trim()+'\r\n'+f.value.trim().replace(/\r?\n/g,'\r\n'));
  const content=['Библиотека в работе','Менеджмент и маркетинг в БИД','Понедельник · Управляем библиотечной услугой','Бронирование мест для групповой работы','',lines.join('\r\n\r\n')].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff',content],{type:'text/plain;charset=utf-8'}));
  a.download='БИД — рабочий лист — понедельник.txt';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  progress.plan=true;save();
  statusLine.textContent='Рабочий лист подготовлен в формате TXT. Ответы никуда не отправлены.';
};
