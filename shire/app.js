(()=>{const S=window.SHIRE,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const st=S.state,TEL='tel:+74842000032',cap=s=>s[0].toUpperCase()+s.slice(1);$$('[data-open]').forEach(e=>e.textContent=st.duty&&e.closest('.foot')?st.text.replace(/^Сегодня д/,'Д').replace(', звоните',''):st.text);
$$('[data-ostro]').forEach(e=>{const h=st.duty&&st.open?`Острая боль? ${st.text.replace(/звоните/,`<a href="${TEL}">звоните</a>`)}.`:st.open?`Острая боль? <a href="${TEL}">Звоните</a> или <a href="https://max.ru">пишите</a>, ${st.urgent}.`:`Острая боль? ${cap(st.urgent).replace(/звоните/,`<a href="${TEL}">звоните</a>`)}.`;e.innerHTML=e.dataset.ostro==='bez'?h.replace(/<a href="tel:[^>]*>(.*?)<\/a>/g,'$1'):h});
setTimeout(()=>document.documentElement.classList.remove('vhod'),1400);
const mes=S.today.getUTCMonth(),chi=S.today.getUTCDate();if(mes!==11&&(mes||chi>8))$$('[data-ng]').forEach(e=>e.remove());
const M=$('#menu'),mb=$('.top .mb');if(M&&M.showModal){mb.setAttribute('role','button');mb.addEventListener('click',e=>{e.preventDefault();M.showModal()});mb.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();M.showModal()}});M.addEventListener('click',e=>{if(e.target.closest('.mb,a'))M.close()})}
const top=$('#top'),sign=$('.vyv .sign');if(!sign)top.classList.add('sm');else if('IntersectionObserver'in window)new IntersectionObserver(v=>top.classList.toggle('sm',!v[0].isIntersecting),{rootMargin:'-56px 0px 0px 0px'}).observe(sign)
})();
