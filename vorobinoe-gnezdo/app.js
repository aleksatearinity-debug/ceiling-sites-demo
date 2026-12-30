const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const burger=$('.burger'),nav=$('#nav');
burger.addEventListener('click',()=>{const o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
const cover=$('.mapcover');
if(cover)cover.addEventListener('click',()=>cover.remove());
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>{
$$('.tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));
$$('.stage figure').forEach(f=>f.hidden=f.dataset.v!==b.dataset.v);
}));
const lb=$('.lb');
if(lb){
const big=$('img',lb);
$$('.shot').forEach(s=>s.addEventListener('click',()=>{const i=$('img',s);big.src=i.getAttribute('src');big.alt=i.alt;lb.hidden=false;$('button',lb).focus()}));
lb.addEventListener('click',e=>{if(e.target!==big)lb.hidden=true});
addEventListener('keydown',e=>{if(e.key==='Escape')lb.hidden=true});
}
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const quick=$('.quick');
if(quick){
const f=quick.elements.from,t=quick.elements.to;
const today=new Date();f.min=iso(add(today,1));t.min=iso(add(today,2));
f.addEventListener('change',()=>{const d=parse(f.value);if(d){t.min=iso(add(d,1));if(t.value&&t.value<=f.value)t.value=''}});
}
const months=$('.months');
if(months){
const form=$('#order'),err=$('.err',form);
const names=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const gen=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const today=new Date();today.setHours(0,0,0,0);
const busyRanges=[['2027-01-02','2027-01-06'],['2027-01-16','2027-01-18'],['2027-02-20','2027-02-23'],['2027-03-06','2027-03-08'],['2027-06-11','2027-06-20'],['2027-07-03','2027-07-12'],['2027-07-24','2027-08-01']];
const busy=d=>{const s=iso(d);return busyRanges.some(([a,b])=>s>=a&&s<b)};
const ny=d=>{const m=d.getMonth(),n=d.getDate();return(m===11&&n>=30)||(m===0&&n<=8)};
const clearBetween=(a,b)=>{for(let d=a;d<b;d=add(d,1))if(busy(d))return false;return true};
let from=null,to=null;
const q=new URLSearchParams(location.search);
const qf=parse(q.get('from')),qt=parse(q.get('to'));
const first=new Date(today.getFullYear(),today.getMonth(),1);
let view=new Date(first);
if(add(today,3).getMonth()!==today.getMonth())view=new Date(today.getFullYear(),today.getMonth()+1,1);
if(qf&&qf>today){
view=new Date(qf.getFullYear(),qf.getMonth(),1);
if(!busy(qf)){from=qf;if(qt&&qt>qf&&clearBetween(qf,qt))to=qt}
else err.textContent='Этот день занят, выберите другой';
if(from&&qt&&!to)err.textContent='Внутри этих дат есть занятые дни, выберите другие';
}
if(q.get('g'))form.elements.g.value=q.get('g');
if(q.get('banya'))form.elements.banya.checked=true;
const nights=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'ночь':a>=2&&a<=4&&(b<12||b>14)?'ночи':'ночей'};
const say=d=>`${d.getDate()} ${gen[d.getMonth()]}`;
const money=n=>n.toLocaleString('ru-RU');
function summary(){
const dates=$('.sum .dates'),total=$('.sum .total');
if(!from){dates.textContent='Даты пока не выбраны';total.textContent='9 000–13 000 ₽ за сутки';return}
if(!to){dates.textContent=`Заезд ${say(from)}`;total.textContent='Теперь отметьте день выезда';return}
const n=Math.round((to-from)/864e5);
let hol=false;for(let d=from;d<to;d=add(d,1))if(ny(d))hol=true;
dates.textContent=`${say(from)} – ${say(to)}, ${n} ${nights(n)}`;
total.textContent=hol?'Новогодние даты: цену назовут хозяева':`${money(9000*n)}–${money(13000*n)} ₽ за весь дом`;
}
function draw(){
months.textContent='';
for(let k=0;k<2;k++){
const m=new Date(view.getFullYear(),view.getMonth()+k,1),box=document.createElement('div');box.className='month';
box.innerHTML=`<h3>${names[m.getMonth()]} ${m.getFullYear()}</h3>`;
const g=document.createElement('div');g.className='grid';
['пн','вт','ср','чт','пт','сб','вс'].forEach(x=>{const s=document.createElement('span');s.textContent=x;g.append(s)});
for(let i=0;i<(m.getDay()+6)%7;i++)g.append(document.createElement('i'));
for(let d=m;d.getMonth()===m.getMonth();d=add(d,1)){
const b=document.createElement('button');b.type='button';b.className='day';b.textContent=d.getDate();b.dataset.d=iso(d);
const leaving=from&&!to&&d>from&&clearBetween(from,d);
if(d<=today)b.disabled=true;
else if(busy(d)&&!leaving){b.disabled=true;b.classList.add('busy')}
if((from&&iso(d)===iso(from))||(to&&iso(d)===iso(to)))b.classList.add('sel');
else if(from&&to&&d>from&&d<to)b.classList.add('in');
g.append(b);
}
box.append(g);months.append(box);
}
$('.prev').disabled=view<=first;
$('.next').disabled=view>=new Date(first.getFullYear()+1,first.getMonth(),1);
summary();
}
months.addEventListener('click',e=>{
const b=e.target.closest('.day');if(!b||b.disabled)return;
const d=parse(b.dataset.d);err.textContent='';
if(from&&!to&&d>from&&clearBetween(from,d))to=d;
else if(!busy(d)){from=d;to=null}
draw();
});
$('.prev').addEventListener('click',()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);draw()});
$('.next').addEventListener('click',()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);draw()});
form.addEventListener('submit',e=>{
e.preventDefault();
const el=form.elements;
if(!from||!to){err.textContent='Выберите в календаре день заезда и день выезда';return}
if(!el.name.value.trim()){err.textContent='Напишите, как вас зовут';el.name.focus();return}
if(el.phone.value.replace(/\D/g,'').length<10){err.textContent='Проверьте номер телефона';el.phone.focus();return}
if(!el.ok.checked){err.textContent='Отметьте согласие на обработку данных';return}
const extra=[el.banya.checked?'с баней':'',el.trip.value?`прогулка «${el.trip.value}»`:''].filter(Boolean).join(', ');
const done=$('.done');
$('.what',done).textContent=`${el.name.value.trim()}, ${$('.sum .dates').textContent}. Гостей: ${el.g.value}${extra?', '+extra:''}.`;
form.hidden=true;done.hidden=false;done.scrollIntoView({block:'center'});
});
draw();
}
