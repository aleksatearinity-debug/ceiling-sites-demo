(()=>{const S=window.SHIRE,$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const d=S.today,m=d.getUTCMonth(),n=d.getUTCDate(),w=d.getUTCDay(),k=m===11&&n===31?31:!m&&n<4?13:!m&&n<9?48:w&&w<6?1:w;
$$(`.ko-list [data-d="${k}"]`).forEach(e=>e.classList.add('ko-seg'));
$$('.ko-list h3').forEach(e=>e.textContent=e.textContent.replace(/ (в|до|с) /g,' $1\u00a0'));
const H='cubic-bezier(.6,0,.1,1)',run=(els,a,b,o)=>els.forEach(e=>e.animate([{strokeDashoffset:a},{strokeDashoffset:b}],{easing:H,fill:'backwards',...o}));
let was='ost';if(calm||!Element.prototype.animate)return;
$$('.ko-in').forEach(i=>i.addEventListener('change',()=>{const now=i.id;run($$(`.ko-put .d-${now}`),1,0,{duration:600});
$$(`.ko-l.d-${now}`).forEach(e=>e.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:650}));
$$(`.ko-put .d-${was}`).forEach(e=>{const c=e.cloneNode();c.removeAttribute('class');c.classList.add('ko-uh');e.after(c);c.animate([{strokeDashoffset:0},{strokeDashoffset:-1}],{duration:380,easing:H,fill:'both'}).onfinish=()=>c.remove()});
if(now==='avto')$$('.ko-sh').forEach(e=>e.animate([{transform:'rotate(-90deg)'},{transform:'rotate(-90deg)',offset:.35},{transform:'none'}],{duration:700,easing:H}));
was=now}));
run($$('.ko-put .d-ost'),1,0,{duration:420});run($$('.d-hv'),1,0,{duration:330,delay:370})
})();
