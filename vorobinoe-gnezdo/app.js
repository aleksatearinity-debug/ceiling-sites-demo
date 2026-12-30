const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const burger=$('.burger'),nav=$('#nav');
burger.addEventListener('click',()=>{const o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
const map=$('.map');
if(map&&'IntersectionObserver' in window){
const io=new IntersectionObserver(e=>{
if(!e[0].isIntersecting)return;
io.disconnect();
const s=document.createElement('script');s.src='https://api-maps.yandex.ru/2.1/?lang=ru_RU';
s.onload=()=>window.ymaps&&ymaps.ready(()=>{
const at=map.dataset.at.split(',').map(Number);
const m=new ymaps.Map($('.live',map),{center:[62.06,35.235],zoom:12,controls:['zoomControl']},{suppressMapOpenBlock:true,yandexMapDisablePoiInteractivity:true});
m.behaviors.disable('scrollZoom');
if(matchMedia('(pointer:coarse)').matches)m.behaviors.disable('drag');
m.geoObjects.add(new ymaps.Placemark(at,{hintContent:'Воробьиное гнездо'},{preset:'islands#redIcon'}));
map.classList.add('on');
});
document.head.append(s);
},{rootMargin:'300px'});
io.observe(map);
}
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');burger.setAttribute('aria-expanded',false)}));
const lb=$('.lb'),shots=$$('.shot');
if(shots.length){
const big=$('img',lb),cap=$('p',lb);let at=0;
const show=n=>{at=(n+shots.length)%shots.length;const i=$('img',shots[at]);big.src=i.getAttribute('src');big.alt=i.alt;cap.textContent=shots[at].nextElementSibling.textContent};
const shut=()=>{lb.hidden=true;shots[at].focus({preventScroll:true})};
shots.forEach((s,n)=>s.addEventListener('click',()=>{show(n);lb.hidden=false;$('.lx',lb).focus()}));
$('.lp',lb).addEventListener('click',()=>show(at-1));
$('.ln',lb).addEventListener('click',()=>show(at+1));
$('.lx',lb).addEventListener('click',shut);
lb.addEventListener('click',e=>{if(e.target===lb)shut()});
let x0=0;lb.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)show(at+(d<0?1:-1))});
addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')shut();if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)});
}
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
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
const first=new Date(today.getFullYear(),today.getMonth(),1);
let view=new Date(first);
if(add(today,3).getMonth()!==today.getMonth())view=new Date(today.getFullYear(),today.getMonth()+1,1);
const nights=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'ночь':a>=2&&a<=4&&(b<12||b>14)?'ночи':'ночей'};
const say=d=>`${d.getDate()} ${gen[d.getMonth()]}`;
const money=n=>n.toLocaleString('ru-RU');
const send=$('[type=submit]',form);
const trip=form.elements.trip,none=trip.options[0],fish=[...trip.options].find(o=>o.text.startsWith('Рыбалка'));
const boat=d=>d.getMonth()>=4&&d.getMonth()<=9;
function trips(){
const ice=!!from&&!boat(from)&&!(to&&boat(to));
const early=!!to&&to.getMonth()<6&&!ice;
[...trip.options].slice(1).forEach(o=>o.hidden=o.disabled=ice||(early&&o===fish));
if(trip.selectedOptions[0]?.disabled)trip.value='';
none.text=ice?'Катер не ходит':'Без прогулки';
trip.disabled=ice;
}
function summary(){
trips();
send.textContent=from&&to?`Отправить заявку на ${from.getMonth()===to.getMonth()?from.getDate():say(from)}–${say(to)}`:'Отправить заявку';
const dates=$('.sum .dates'),total=$('.sum .total');
if(!from){dates.textContent='Даты пока не выбраны';total.textContent='Отметьте в календаре заезд и выезд';return}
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
