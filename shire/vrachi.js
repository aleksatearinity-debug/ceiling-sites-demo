(()=>{const S=window.SHIRE,NB=S.NB,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],TEL=`<a class="nb" href="tel:+74842000032">+7${NB}4842${NB}00-00-32</a>`;
const na=i=>'на'+NB+S.when(i).replace(/^во?\s/,'').replace(' ',NB);
S.six().forEach((d,j)=>{const li=$(`.vr-spis [data-k="${d.k}"]`),z=$('.vr-z',li),t=$(`.vr-t[data-k="${d.k}"]`);
if(d.i==null){z.textContent=d.when;z.href='tel:+74842000032';const p=document.createElement('p');p.className='vr-t vr-net';p.innerHTML='Свободного времени пока нет. Позвоните, подберём: '+TEL;t.replaceWith(p);return}
const h=S.hm(d.t);z.href=t.href=S.link(d);z.innerHTML=`<span class="vh">Ближайшее время </span>${d.when.replace(' ',NB)} в${NB}<b>${h}</b>`;
t.innerHTML=`<span>Записаться <br>${na(d.i)}, </span><b>${h}</b>`;t.setAttribute('aria-label',`Записаться ${na(d.i)}, ${h}, ${d.full}`);
if(!j){$('.vr-on').classList.remove('vr-on');li.classList.add('vr-ran','vr-on');t.classList.add('vr-ran')}});
const r=S.days('osmotr',1)[0].i,st=S.state.text,dej=/дежурный/i.test(st);
if(dej||/^Закрыто до/.test(st)){const p=$('[data-prazd]');p.innerHTML=`${st}${dej?(/звоните/.test(st)?'':', звоните')+': '+TEL:''}. По записи принимаем с${NB}${S.day(r).getUTCDate()}${NB}${S.MN[S.day(r).getUTCMonth()]}.`;p.hidden=false}
const ul=$('.vr-spis'),on=e=>{const li=e.target.closest('li');if(!li||li.classList.contains('vr-on'))return;$('.vr-on',ul).classList.remove('vr-on');li.classList.add('vr-on')};
ul.addEventListener('pointerover',on);ul.addEventListener('focusin',on);
const T=S.today,w=T.getUTCDay(),m=T.getUTCMonth(),n=T.getUTCDate(),tab=$('.vr-ned table'),work=S.shift(0).length>0;
$('.vr-nov').hidden=!(m===11&&n>19||!m&&n<9);
$$('tbody tr',tab).forEach(tr=>$$('td',tr).forEach(td=>{const k=tr.dataset.k,h=+td.dataset.d===w&&S.work(k,0);if(h)td.textContent=h[0]+'–'+h[1];if($('.vh',td))return;let i=(td.dataset.d-w+7)%7;while(i<60&&!S.free(k,i).length)i+=7;const p=S.near('',i,k);td.innerHTML=`<a href="${p?S.link(p):'zapis.html#kto='+k}">${td.textContent}</a>`}));
if(work)$$(`[data-d="${w}"]`,tab).forEach(e=>{e.classList.add('vr-seg');if(e.tagName==='TH')e.insertAdjacentHTML('afterbegin','<b>сегодня</b> ')});
const dni=$('.vr-dni'),pick=d=>{$$('button',dni).forEach(b=>b.setAttribute('aria-pressed',b.dataset.d==d));$$('[data-d]',tab).forEach(e=>e.classList.toggle('vr-da',e.dataset.d==d))};
dni.innerHTML=[1,2,3,4,5,6].map(d=>`<button type="button" data-d="${d}" aria-label="${S.WD[d]}, ${S.DN[d]}${work&&d===w?', сегодня':''}"${work&&d===w?' class="vr-seg"':''}>${S.WD[d]}</button>`).join('');dni.hidden=false;
dni.addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(b.dataset.d)});pick(work?w:S.day(r).getUTCDay());
})();
