(()=>{const S=window.SHIRE,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const n=S&&S.near('osmotr');if(n){const d=S.doctors[n.k];$('.ce-go .btn').href=S.link(n);$('[data-osmotr]').innerHTML=`<span>${d.name}, ${d.short},</span> <span>${S.when(n.i)} в\u00a0${S.hm(n.t)}</span>`}
const ls=$('.ce-ls'),inp=$('#ce-q'),x=$('.ce-x'),sp=$('.ce-sp'),net=$('.ce-net'),skolko=$('[data-skolko]'),nav=$('.ce-nav'),pole=$('.ce-pole');
const nrm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/(^|\s)([ab])(?=\d)/g,(m,a,b)=>a+(b==='a'?'а':'в')),slova=s=>nrm(s).split(/[^а-яa-z0-9.]+/).filter(Boolean);
const kor=t=>{if(t.length<4)return[t];let k=t.replace(/(ами|ями|ого|его|ому|ему|ыми|ими|ов|ев|ей|ой|ий|ый|ая|яя|ое|ее|ые|ие|ую|юю|ам|ям|ах|ях|ом|ем|[аяоеуюыиьй])$/,'');if(k.length<3||k.length<4&&/[ое]м$/.test(t))k=t;return[k,k.replace(/[ое]([кнц])$/,'$1'),k.replace(/([^аеиоуыэюя])([кнц])$/,'$1о$2'),k.replace(/([^аеиоуыэюя])([кнц])$/,'$1е$2')]};
const est=(w,K)=>w.some(a=>K.some(k=>a.startsWith(k))),LISHNIE=/^(зуб.*|цен.*|стои.*|стоматолог.*|скольк.*|почем|на|за|для|и|с|со|в|у|к|от|до|под|при|мне|нужн.*|хочу|надо|вс[ея].*|как.*)$/;
const G=$$('.ce-g').map(g=>({g,a:$(`a[href="#${g.id}"]`,nav),w:slova($('h3',g).textContent+' '+(g.dataset.s||'')),R:$$('dl>div',g).map(r=>{const dt=$('dt',r);return{r,dt,t:dt.textContent,w:slova(dt.textContent+' '+(r.dataset.s||'')+' '+$('dd',r).textContent.replace(/\D/g,'')),o:slova($('.ce-of',r).textContent)}})}));
const najti=s=>{let T=slova(/^[\d\s\u00a0]+$/.test(s)?s.replace(/\D/g,''):s);const V=T.filter(t=>!LISHNIE.test(t));if(V.length)T=V;T=T.map(kor);
const go=(f,vse='every')=>{const F=new Set;G.forEach(g=>g.R.forEach(r=>T[vse](K=>f(g,r,K))&&F.add(r)));return F},imya=(g,r,K)=>est(g.w,K)||est(r.w,K);
let F=go(imya);if(!F.size)F=go((g,r,K)=>imya(g,r,K)||est(r.o,K));if(!F.size&&T.length>1)F=go((g,r,K)=>K[0].length>3&&imya(g,r,K),'some');return{F,T}};
const EN="`qwertyuiop[]asdfghjkl;'zxcvbnm,.",RU='ёйцукенгшщзхъфывапролджэячсмитьбю',rus=s=>s.toLowerCase().replace(/./g,c=>{const i=EN.indexOf(c);return i<0?c:RU[i]});
let iskal=false;const pokaz=()=>{const s=inp.value.trim(),ishet=s.length>1;let o=ishet?najti(s):null;if(ishet&&!o.F.size&&/^[^а-яё]*[a-z][^а-яё]*$/i.test(s)){const p=najti(rus(s));if(p.F.size)o=p}
x.hidden=!inp.value;ls.classList.toggle('ce-ishet',ishet);let k=0;
G.forEach(g=>{let m=0;g.R.forEach(r=>{const da=!ishet||o.F.has(r);r.r.hidden=!da;m+=da;r.dt.textContent=r.t;if(ishet&&da&&est(r.w,o.T.flat()))r.dt.innerHTML=r.t.replace(/[А-Яа-яЁё]+/g,w=>est([nrm(w)],o.T.flat())?`<mark>${w}</mark>`:w)});g.g.hidden=!m;g.a.hidden=!m;k+=m});
net.hidden=!!k;skolko.textContent=ishet?k?'Найдено строк: '+k:net.textContent:'';
if(ishet||iskal){const tel=getComputedStyle(pole).position==='sticky',h=$('.top').offsetHeight,v=tel?h+pole.offsetHeight:h,y=(tel&&!ishet?nav:sp).getBoundingClientRect().top;if(y<v-4||y>(tel?v+4:innerHeight*.55))scrollTo({top:scrollY+y-v,behavior:'instant'})}iskal=ishet};
inp.addEventListener('input',pokaz);x.addEventListener('click',()=>{inp.value='';pokaz();inp.focus()});inp.addEventListener('keydown',e=>{if(e.key==='Escape'&&inp.value){inp.value='';pokaz()}});
$('.ce-f').addEventListener('submit',e=>{e.preventDefault();if(matchMedia('(pointer:coarse)').matches)inp.blur()});
if(inp.value)pokaz();
if('IntersectionObserver'in window){const vid=new Set,io=new IntersectionObserver(v=>{v.forEach(e=>vid[e.isIntersecting?'add':'delete'](e.target));const g=G.find(g=>vid.has(g.g));G.forEach(z=>z===g?z.a.setAttribute('aria-current','true'):z.a.removeAttribute('aria-current'))},{rootMargin:'-22% 0px -70% 0px'});G.forEach(g=>io.observe(g.g))}
})();
