(()=>{const S=window.SHIRE;if(!S)return;const NB=S.NB,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const IM='январь,февраль,март,апрель,май,июнь,июль,август,сентябрь,октябрь,ноябрь,декабрь'.split(','),TEL=`<a class="nb" href="tel:+74842000032">+7${NB}4842${NB}00-00-32</a>`;
$$('.le-v').forEach(v=>{const p=S.near(v.dataset.w||'',0,v.dataset.k),t=$('p',v),b=$('.btn',v);
if(!p){t.innerHTML+=`. Свободного времени пока нет. Позвоните, подберём: ${TEL}`;b.remove();return}
const w=S.when(p.i).replace(' ',NB),h=S.hm(p.t);
b.href=S.link(p);b.textContent=`Записаться на${NB}${p.i?w.replace(/^во?\s/,'')+', ':''}${h}`;if(p.i)v.classList.add(p.i==1?'z':'d');b.setAttribute('aria-label',b.textContent+', '+S.doctors[p.k].full)});
const mes=(why,k)=>{const p=S.near(why,0,k),d=S.day(p?p.i:0),m=d.getUTCMonth()+d.getUTCFullYear()*12;return n=>[IM[(m+n)%12],Math.floor((m+n)/12)]};
const im=mes('net','valeev'),br=mes('krivo','lunev');
[[0],[1],[2,3,4,5,6],[7]].forEach((a,i)=>{const e=document.createElement('p');e.className='le-m';e.setAttribute('aria-hidden','true');e.innerHTML=a.map(n=>`<span>${im(n)[0]}</span>`).join('');$$('.le-vre>li')[i].prepend(e)});
const p1=S.near('net',0,'valeev');if(p1)$('.le-u h3').insertAdjacentHTML('beforeend',`<a href="${S.link(p1)}">${S.when(p1.i).replace(' ',NB)} в${NB}<i>${S.hm(p1.t)}</i></a>`);
$('.le-god').insertAdjacentHTML('beforeend',[0,18,24].map(n=>`<span aria-hidden="true">${br(n).join(NB)}</span>`).join(''));
$$('.le-sl a').forEach((e,i)=>e.style.setProperty('--i',i));$$('.le-god i').forEach((e,i)=>e.style.setProperty('--i',i));
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver'in window)$$('.le-vre,.le-god').forEach(e=>{if(e.getBoundingClientRect().top<innerHeight)return;e.classList.add('zhd');new IntersectionObserver((v,o)=>{if(v[0].isIntersecting){e.classList.replace('zhd','risuy');o.disconnect()}},{threshold:.25}).observe(e)});
})();
