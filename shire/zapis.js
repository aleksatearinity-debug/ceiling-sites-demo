(()=>{let S=window.SHIRE;const H=document.documentElement;if(!S){H.classList.remove('js');return}
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],NB=S.NB,W=S.why,D=S.doctors,Q=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TEL=`<a href="tel:+74842000032">+7${NB}4842${NB}00-00-32</a>`,cap=s=>s[0].toUpperCase()+s.slice(1);
const nb=s=>s.split(' ').reduce((a,w)=>a+(/(^|[\s«])([а-яё]{1,2}|\d+)$/i.test(a)||/^[–₽]/.test(w)?NB:' ')+w).replace(/([а-яё])-(?=[а-яё])/gi,'$1\u2011'),esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const U={kim:['Анны Ким','Анну Ким'],serova:['Ольги Серовой','Ольгу Серову'],valeev:['Тимура Валеева','Тимура Валеева'],lunev:['Павла Лунёва','Павла Лунёва'],gurieva:['Марии Гурьевой','Марию Гурьеву'],koval:['Светланы Коваль','Светлану Коваль']};
const SOV={bolit:'С этим к Анне Сергеевне Ким, терапевту.',kusok:'С этим к Анне Сергеевне Ким, терапевту.',udalit:'С этим к Тимуру Рашидовичу Валееву, хирургу.',net:'С этим к Тимуру Рашидовичу Валееву, имплантологу, или к Ольге Николаевне Серовой, она ставит коронки и протезы.',desny:'С этим к Светлане Игоревне Коваль, гигиенисту.',krivo:'С этим к Павлу Андреевичу Лунёву, ортодонту.',rbolit:'С этим к Марии Дмитриевне Гурьевой, детскому стоматологу.',rebenok:'С этим к Марии Дмитриевне Гурьевой, детскому стоматологу.',osmotr:'Посмотрит Анна Сергеевна Ким или Ольга Николаевна Серова.',drugoe:'Если не знаете, к кому идти, записывайтесь на осмотр. Врач посмотрит и скажет, кто вам нужен.'};
const CENA={koval:['чистка 6 200 ₽','Чистка стоит 6 200 ₽.'],lunev:['приём 1 500 ₽','Приём ортодонта стоит 1 500 ₽.'],gurieva:['приём 900 ₽','Приём детского стоматолога стоит 900 ₽.'],'':['осмотр 900 ₽','Осмотр со снимком стоит 900 ₽. Если начнёте лечение в тот же день, осмотр бесплатный.']},cena=k=>CENA[k]||CENA[''];
const VN=['воскресенье','понедельник','вторник','среду','четверг','пятницу','субботу'],dat=i=>S.day(i).getUTCDate()+NB+S.MN[S.day(i).getUTCMonth()],dn=i=>S.DN[S.day(i).getUTCDay()];
const kratko=i=>i<2||i>6?S.when(i):S.WD[S.day(i).getUTCDay()]+NB+S.day(i).getUTCDate();
const na=o=>(o.i?(o.i===1?'завтра':o.i<7?VN[S.day(o.i).getUTCDay()]:dat(o.i))+', ':'')+S.hm(o.t),vo=o=>S.when(o.i)+' в'+NB+S.hm(o.t);
let st={};const treats=k=>!!W[st.why]&&W[st.why].who.includes(k),wk=k=>treats(k)?st.why:W.osmotr.who.includes(k)?'osmotr':undefined;
const grp=()=>st.k?[st.k]:W[st.why]?W[st.why].who:st.why?W.osmotr.who:[],dw=()=>st.k?wk(st.k):W[st.why]?st.why:st.why?'osmotr':undefined;
const offer=k=>S.near(wk(k),st.day?st.i:0,k),best=()=>grp().map(offer).filter(Boolean).sort((a,b)=>a.i-b.i||a.t-b.t)[0];
const cur=()=>{if(st.i!=null)return st.i;const b=best();return b?b.i:S.show??S.days('',1)[0].i};
const mimo=()=>st.k&&W[st.why]&&!treats(st.k)?S.miss(st.why,st.day?st.i:0,st.k):null;
const F={n:$('#fn'),p:$('#fp'),c:$('#fc'),a:$('#fa')},ready=()=>F.n.value.trim()&&dig(F.p.value).length===10&&F.a.checked;
const step=()=>!st.k&&!st.why?1:!st.k?2:st.t==null?3:ready()?5:4;
const box=$('#za'),left=$('.za-l'),lin=$('.za-lin'),form=$('#za-f'),dni=$('.za-dni'),vre=$('.za-vre'),live=$('#za-gol');
const list=(el,sig,html)=>{if(el.dataset.sig!==sig){el.dataset.sig=sig;el.innerHTML=html()}},say=(el,t)=>{el.hidden=!t;if(t&&el.innerHTML!==t)el.innerHTML=t};
const over=()=>{const h=S.hours(S.today),d=S.today,m=d.getUTCMonth(),n=d.getUTCDate(),duty=S.state.duty,jan=' По записи принимаем с 9 января.',shut=h&&S.now>=h[1];
  if(m===11&&n===31&&!shut)return S.show?'Сегодня принимаем до 15:00, свободного времени уже нет.':'Сегодня принимаем до 15:00.';
  if(m===11&&n===31||!m&&n<4)return'До 4 января закрыто. По записи принимаем с 9 января, выбрать время можно уже сейчас.';
  if(duty&&!shut)return(S.now<h[0]?'Сегодня дежурный врач с 10:00 до 17:00, звоните.':'Сегодня дежурный врач до 17:00, звоните.')+jan;
  if(duty&&n<8)return'Завтра дежурный врач с 10:00 до 17:00, звоните.'+jan;
  if(!d.getUTCDay())return'По воскресеньям не работаем, показываем ближайшие дни.';
  if(shut)return'Сегодня уже закрыто, показываем ближайшие дни.';
  const g=S.miss(dw(),0,st.k);if(!st.day&&st.t==null&&grp().length&&cur()&&g)return g.text+'.';
  return S.show?'На сегодня записи уже нет, показываем ближайшие дни.':''};
const photo=k=>{const p=$('.za-ph');if(p.dataset.k===(k||''))return;p.dataset.k=k||'';$$('.za-li',p).forEach(x=>x.dataset.k!==k&&k?0:x.remove());if(!k)return;const im=new Image();im.className='za-li nov';im.dataset.k=k;im.alt=D[k].name;im.sizes='46vw';im.srcset=[520,800].map(w=>`img/lico-${k}-${w}.webp ${w}w`).join(', ');im.src=`img/lico-${k}-800.webp`;
  const put=()=>{if(p.dataset.k!==k)return;p.append(im);setTimeout(()=>$$('.za-li',p).slice(0,-1).forEach(x=>x.remove()),400)};im.decode?im.decode().then(put,put):put()};
const paint=()=>{const n=step();form.classList.toggle('gotov',n===5);const el=n===5?$('.za-go'):$(`#za-${n} h2`),a=lin.getBoundingClientRect(),b=el.getBoundingClientRect();if(a.height)lin.style.setProperty('--k',Math.min(1,(b.bottom-a.top)/a.height).toFixed(4))};
const draw=()=>{const b=best(),i=cur(),on=st.t!=null,g=grp(),me=on?st:b;
  $$('.za-o').forEach(l=>{const x=$('input',l),c=x.value===st.why;x.checked=c;l.classList.toggle('on',c)});
  const mi=mimo();$('#za-sov').textContent=mi?mi.text+'.':nb(SOV[st.why]||SOV.drugoe);btns('#za-km',mi&&mi.k?[{...mi,who:1}]:[]);$('#za-vse').hidden=!W[st.why]||!!st.all;
  $$('.za-d').forEach(l=>{const k=l.dataset.k,c=k===st.k,o=c&&on?st:offer(k),d=D[k];$('input',l).checked=c;l.classList.toggle('sam',c);l.classList.toggle('on',c&&on);const ne=!!W[st.why]&&!st.all&&!c&&!treats(k);l.classList.toggle('ne',ne);$('input',l).disabled=ne;
    const h=o?`<em>${kratko(o.i)}</em>${S.hm(o.t)}`:'';const t=$('.za-t',l);if(t.innerHTML!==h)t.innerHTML=h;$('input',l).setAttribute('aria-label',`${d.name}, ${d.role}`+(o?`, ${vo(o)}`:''))});
  const vr=$('.za-vr');W[st.why]&&!st.all?vr.dataset.n=$$('.za-d:not(.ne)',vr).length:delete vr.dataset.n;
  const far=S.days(dw(),6,st.k).every(x=>x.i<i),N=st.more||far?14:6,days=S.days(dw(),N,st.k);
  list(dni,JSON.stringify(days.map(x=>[x.i,x.ok])),()=>days.map(x=>`<label class="za-x${x.ok?'':' net'}"><input type="radio" name="d" value="${x.i}"><b>${x.label}</b><small>${!x.ok?(g.some(k=>S.work(k,x.i))?'мест нет':'нет приёма'):x.i<2?dat(x.i):S.MN[S.day(x.i).getUTCMonth()]}</small></label>`).join(''));
  $$('.za-x',dni).forEach(l=>{const x=$('input',l),c=+x.value===i;x.checked=c;l.classList.toggle('on',c)});$('#za-esh').hidden=N>6;
  say($('#za-nd'),nb(over()));const zv=a=>`<a href="tel:+74842000032">${a}</a>`;
  say($('#za-nb'),/bolit/.test(st.why)&&me&&me.i>1?S.state.bol.replace(/звоните/i,zv):'');
  const T=g.flatMap(k=>S.times(wk(k),k,i,6).map(t=>({k,i,t}))).sort((a,b)=>a.t-b.t).slice(0,6),two=g.length>1;
  list(vre,JSON.stringify([i,T,two]),()=>T.map(o=>`<label class="za-x"><input type="radio" name="t" value="${o.k}|${o.t}"><b>${S.hm(o.t)}</b>${two?`<small>${D[o.k].name}</small>`:''}</label>`).join(''));
  $$('.za-x',vre).forEach(l=>{const x=$('input',l),c=on&&x.value===st.k+'|'+st.t;x.checked=c;l.classList.toggle('on',c)});
  let nt=st.note||'',kn=st.kn||[];if(!nt&&!g.length)nt='Сначала выберите врача.';
  else if(g.length&&!T.length){const m=S.miss(dw(),i,st.k);nt=(nt?nt+' ':'')+(m&&m.i!=null?m.text+'.':`Свободного времени пока нет. Позвоните, подберём: ${TEL}`);if(m&&m.i!=null)kn=[m];if(st.k&&treats(st.k))kn=kn.concat(W[st.why].who.filter(k=>k!==st.k).flatMap(k=>S.times(st.why,k,i,1).map(t=>({k,i,t,who:1}))))}
  say($('#za-nt'),nb(nt));btns('#za-kn',kn);
  const bar=$('#za-bar');bar.classList.toggle('pusto',!on);if(on){const d=D[st.k];bar.innerHTML=`<span class="dk">${cap(dn(st.i))}, ${dat(st.i)}, ${S.hm(st.t)}. ${d.full}, ${d.short}.</span><b class="mo">${S.hm(st.t)}</b><span class="mo">${kratko(st.i)}, ${d.name}<small>${skolko(st.k)}</small></span><i class="mo"><img src="img/lico-${st.k}-260.webp" width="1000" height="1600" alt=""></i><button type="button">Выбрать другое время</button>`}
  $('#za-ce').textContent=nb(cena(me&&me.k)[1]);$('#za-go').textContent=on?'Записаться на'+NB+na(st):'Записаться';
  $('#fcl').textContent=st.why?'Что нам стоит знать':'Что беспокоит?';F.c.placeholder=st.why?'аллергия, беременность':'болит по ночам';$('#fnl').textContent=st.k==='gurieva'?'Имя ребёнка':'Имя';
  panel(me||(!st.why&&!st.k?S.near('osmotr'):me),on);paint();
  const lt=on?`Ваш приём: ${D[st.k].full}, ${D[st.k].short}, ${vo(st)}. ${skolko(st.k)}.`:(st.why?SOV[st.why]+' ':'')+(b?`Ближайшее время ${vo(b)}.`:'');if(live.textContent!==lt&&lt)live.textContent=lt;
  const u=S.link({why:st.why,k:st.k,i:on||st.day?st.i:-1,t:st.t}).split('#')[1];adres(u);mem('vybor',u?'#'+u:null)};
const adres=u=>{try{history.replaceState(null,'',location.pathname+location.search+(u?'#'+u:''))}catch(e){}};
const btns=(id,a)=>{const el=$(id);el.hidden=!a.length;list(el,JSON.stringify(a.map(o=>[o.k,o.i,o.t])),()=>a.map(o=>`<button type="button" class="btn" data-o="${o.k}|${o.i}|${o.t}">Выбрать ${o.who?U[o.k][1]+', ':''}${na(o)}</button>`).join(''))};
const row=()=>$(`.za-o [value="${st.why}"]`).parentNode;const dl=k=>wk(k)?W[wk(k)].len:{45:'сорок пять минут',60:'около часа',90:'часа полтора'}[D[k].step*60],skolko=k=>nb(`${cap(dl(k))}, ${treats(k)?W[st.why].pr:cena(k)[0]}`);
const panel=(o,on)=>{photo(o&&o.k);const v=$('.za-vz'),s=$('.za-sl');if(!panel.pusto)panel.pusto=s.innerHTML;
  if(!o){v.innerHTML='';const k=st.k;s.innerHTML=k?`<p><b>${D[k].full}</b></p><p>Свободного времени пока нет. Позвоните, подберём: ${TEL}</p>`:panel.pusto;return}
  const d=D[o.k],kogda=o.i<7?S.when(o.i)+', '+dat(o.i):dat(o.i)+', '+dn(o.i),h=on?`<p><em>${kogda}</em>${S.hm(o.t)}</p>`:`<button type="button" data-o="${o.k}|${o.i}|${o.t}"><em>${!st.why&&!st.k?'ближайший осмотр':'ближайшее'} ${kogda}</em> ${S.hm(o.t)} <u>Выбрать</u></button>`;
  if(v.dataset.h!==h){v.dataset.h=h;v.innerHTML=h}
  const z=mimo(),x=z?`<p>${z.text}.${z.k?` <button type="button" class="za-lk" data-o="${z.k}|${z.i}|${z.t}">Выбрать ${U[z.k][1]}, ${na(z)}</button>`:''}</p>`:'';
  s.innerHTML=`<p><b>${d.full}</b><br>${d.role}</p><p>${W[st.why]?$('b',row()).textContent+'. ':''}${z?'':skolko(o.k)}</p>${x}`};
const head=()=>$('#top').offsetHeight,room=()=>innerHeight-head()-24,bot=e=>e.getBoundingClientRect().bottom,up=e=>e.getBoundingClientRect().top;
const look=(A,B,now)=>{A=$(A);B=$(B);const t=up(A)-head()-8,z=bot(B)-innerHeight+16+(innerWidth<1024&&B.id!=='za-4'?$('#za-bar').offsetHeight:0),y=now?Math.min(t,Math.max(z,0)):Math.min(t,z);if(y>4||now&&y<0)scrollBy({top:y,behavior:now||calm?'instant':'smooth'})};
const show=(n,was,now)=>n===2?look('#za-2','#za-3',now):n===3?look(innerWidth<1024?'#za-3':'#za-2','#za-3',now):look(bot(was<3?F.n:$('#za-4'))-up($('#za-3'))<room()?'#za-3':'#za-bar','#za-4',now);
let hand=false;addEventListener('pointerdown',()=>hand=true,true);addEventListener('keydown',()=>hand=false,true);
const lead=(was,key)=>{const n=step();if(n<=was&&!key)return;if(hand||key)show(n,was)
  if(n===4&&(key||hand&&matchMedia('(hover:hover) and (pointer:fine)').matches))F.n.focus({preventScroll:true});else if(key&&n<4)$(`#za-${n} h2`).focus({preventScroll:true})};
const take=(o,key)=>{const was=step();Object.assign(st,{k:o.k,i:o.i,t:o.t,note:'',kn:null});err('t');err('z');draw();lead(was,key)};
form.addEventListener('change',e=>{const x=e.target,v=x.value,was=step();if(x.type!=='radio'){paint();return}st.note='';st.kn=null;err('s');
  if(x.name==='s'){const own=treats(st.k);st.why=v;st.all=false;
    if(own&&W[v]&&!treats(st.k)){st.k=st.t=undefined;if(!st.day)st.i=undefined}
    else if(st.t!=null&&!S.fits(wk(st.k),st.k,st.i,st.t)){const t=S.hm(st.t);st.t=undefined;if(S.times(wk(st.k),st.k,st.i,1).length)st.note=`Приём займёт ${dl(st.k)}, а в${NB}${t} столько времени уже нет. Выберите другое.`}
    draw();if(hand&&(step()===2||mimo()))show(2)}
  if(x.name==='k'){const o=offer(v);if(o)take(o);else{st.k=v;st.t=undefined;draw();lead(was)}}
  if(x.name==='d'){st.i=+v;st.day=true;st.t=undefined;draw();if(hand)show(3)}
  if(x.name==='t'){const[k,t]=v.split('|');take({k,i:cur(),t:+t})}});
box.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;
  if(x.dataset.o){const[k,i,t]=x.dataset.o.split('|');take({k,i:+i,t:+t},!hand)}
  else if(x.id==='za-vse'){st.all=true;draw();$('.za-d input').focus({preventScroll:true})}
  else if(x.id==='za-esh'){st.more=true;const n=$$('.za-x',dni).length;draw();const y=$$('input',dni)[n];if(y&&!hand)y.focus()}
  else if(x.closest('.za-bar')){scrollBy({top:Math.min(0,up($('#za-3'))-head()-8),behavior:calm?'instant':'smooth'});$('#za-3 fieldset+fieldset h2').focus({preventScroll:true});const z=$('#za-3');z.classList.remove('mig');void z.offsetWidth;z.classList.add('mig')}});
const dig=v=>{let d=v.replace(/\D/g,'');if(/^\s*\+?7/.test(v))d=d.slice(1);if(d.length>10&&/^[78]/.test(d)||/^[78]9/.test(d))d=d.slice(1);return d},
fmt=d=>'+7 '+d.slice(0,3)+(d.length>3?' '+d.slice(3,6):'')+(d.length>6?'-'+d.slice(6,8):'')+(d.length>8?'-'+d.slice(8,10):'')+(d.length>10?' '+d.slice(10,16):'');
let old='';F.p.addEventListener('input',e=>{const v=F.p.value,p=F.p.selectionStart,del=/^delete/.test(e.inputType||'');let d=dig(v),r=v.slice(p).replace(/\D/g,'').length;
  if(del&&d===old&&d&&p<v.length+1&&/Backward/.test(e.inputType)){const l=d.length-r;d=d.slice(0,Math.max(0,l-1))+d.slice(l)}
  old=d;const s=d?fmt(d).trimEnd():/^\s*\+?$/.test(v)||del?v.replace(/^\+?7?\s*$/,m=>del?'':m):'+7 ';F.p.value=s;let q=s.length;for(;r&&q;)if(/\d/.test(s[--q]))r--;F.p.setSelectionRange(q,q);err('p');paint()});
F.n.addEventListener('input',()=>{err('n');paint()});
const mem=(k,v)=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem('shire-'+k)||'null');v===null?sessionStorage.removeItem('shire-'+k):sessionStorage.setItem('shire-'+k,JSON.stringify(v))}catch(e){return null}};
form.addEventListener('input',()=>mem('forma',{n:F.n.value,p:F.p.value,c:F.c.value}));F.a.addEventListener('change',()=>err('a'));
const err=(id,t)=>{const el=$('#er-'+id),f=F[id];if(el){el.hidden=!t;el.textContent=t?nb(t):''}if(f)t?f.setAttribute('aria-invalid','true'):f.removeAttribute('aria-invalid')};
form.addEventListener('submit',async e=>{e.preventDefault();hand=false;err('z');const n=F.n.value.trim(),p=dig(F.p.value),bad=[];
  if(!grp()[0]){err('s','Сначала выберите, что случилось, или врача.');$('#za-1 h2').scrollIntoView({block:'nearest'});$('.za-o input').focus();return}
  const mi=mimo();if(mi){const z=$('#er-z');z.innerHTML=mi.text+'.'+(mi.k?` <button type="button" class="za-lk" data-o="${mi.k}|${mi.i}|${mi.t}">Выбрать ${U[mi.k][1]}, ${na(mi)}</button>`:'');z.hidden=false;const y=$('button',z);if(y)y.focus();return}
  if(st.t==null){err('t','Сначала выберите время.');bad.push($('input',vre)||$('#za-kn button')||$('input:checked',dni))}
  if(!n){err('n','Напишите имя, чтобы мы знали, как к вам обращаться.');bad.push(F.n)}
  if(p.length!==10||/^[0-2]|^(.)\1{9}$/.test(p)){err('p',!p?'Напишите телефон, по нему мы подтвердим запись.':p.length<10?'Проверьте телефон, в нём не хватает цифр.':p.length>10?'Проверьте телефон, в нём лишние цифры.':'Проверьте телефон, такого номера не бывает.');bad.push(F.p)}
  if(!F.a.checked){err('a','Поставьте галочку, без неё мы не можем сохранить ваш номер и перезвонить.');bad.push(F.a)}
  if(bad[0]){bad[0].focus();return}
  const T=S.at(Q.get('now')),i=(S.day(st.i)-T.day(0))/864e5,s=i<0?null:T.slots(st.k,i).find(x=>x.t===st.t),proshlo=i<0||!i&&st.t<=T.now;S=T;st.i=i;
  if(proshlo||!s||s.busy){const k=st.k,a=proshlo?[]:S.times(wk(k),k,i,3),o=a.length?{i,t:a[0]}:S.near(wk(k),Math.max(i,0),k);
    if(proshlo||!o){Object.assign(st,{t:undefined,i:o?o.i:undefined});err('z',proshlo?'Это время уже прошло, выберите другое.':'Это время только что заняли.');draw();return}
    Object.assign(st,o);err('z','Это время только что заняли. '+(a.length?`У ${U[k][0]} ${S.when(i)} ещё свободно в ${a.map(S.hm).join(' и в ')}.`:`Ближайшее у ${U[k][0]} ${vo(o)}.`));draw();return}
  if(window.SHIRE_SEND)try{await SHIRE_SEND({name:n,phone:'+7'+p,note:F.c.value.trim(),link:S.link({...st,why:wk(st.k)})})}catch(x){$('#er-z').innerHTML=`Заявка не отправилась, похоже, пропал интернет. Попробуйте ещё раз или позвоните: ${TEL}`;$('#er-z').hidden=false;$('#za-go').textContent='Попробовать ещё раз';return}
  done(n)});
const call=()=>{const h=S.hours(S.today);if(S.state.open&&h[1]-S.now>=1)return'Нина перезвонит в течение часа и подтвердит запись.';let j=h&&S.now<h[0]?0:1;while(!S.hours(S.day(j)))j++;const d=S.day(j);if(j===st.i&&st.t-S.hours(d)[0]<1.5)return'Время ваше, подтверждать его не нужно.';return`Нина перезвонит ${!d.getUTCMonth()&&d.getUTCDate()===4&&!S.state.duty?'4 января':S.when(j)} после ${S.hm(S.hours(d)[0])} и подтвердит запись.`};
const ics=()=>{const z=m=>{const d=new Date(+S.day(st.i)+(st.t*60+m-180)*6e4);return d.toISOString().replace(/[-:]|\.\d+/g,'')},m=wk(st.k)?W[wk(st.k)].min:D[st.k].step*60;
  return URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Shire//RU','BEGIN:VEVENT','UID:'+z(0)+st.k+'@shire.example','DTSTAMP:'+z(0),'DTSTART:'+z(0),'DTEND:'+z(m),'SUMMARY:Стоматология «Шире»\\, '+D[st.k].full,'LOCATION:Калуга\\, Молочная\\, 32','DESCRIPTION:Молочная\\, 32\\, вход со двора: через арку между аптекой и ателье и направо\\, к серой двери. Телефон +7 4842 00-00-32.','END:VEVENT','END:VCALENDAR'].map(x=>x.replace(/.{36}(?=.)/g,'$&\r\n ')).join('\r\n')],{type:'text/calendar;charset=utf-8'}))};
const da=$('#za-da'),imya=document.title;
function done(n,snova){const k=st.k,d=D[k],v=S.visit({why:wk(k),k,t:st.t}),w=wk(k);if(!snova){mem('zapis',{n,why:st.why,k,den:S.day(st.i).toISOString().slice(0,10),t:st.t});mem('forma',null);mem('vybor',null)}
  da.innerHTML=`<div class="za-dl"><h1 tabindex="-1">${k==='gurieva'?'Ждём вас':esc(n)+', ждём вас'} ${S.when(st.i)} в${NB}<b>${S.hm(st.t)}</b></h1>
<div class="za-da1"><p>${cap(dn(st.i))}, ${dat(st.i)}. ${skolko(k)}.</p><p>Примет ${d.full}, ${d.short}. Наш адрес: Молочная,${NB}32, вход со${NB}двора, через арку между аптекой и${NB}ателье.</p><p>${nb(call())}${w==='bolit'||w==='rbolit'?nb(' Если болит, до приёма можно выпить обезболивающее, которое вам подходит. Щёку не грейте.').replace('вам',w==='rbolit'?'ребёнку':'вам'):''}</p><p class="za-pr">Это пример сайта, заявка никуда не ушла. На${NB}рабочем сайте она придёт администратору.</p><p>Если планы изменятся, позвоните: ${TEL}</p></div>
<ul class="za-da2"><li><b>${v.arka}</b><span>Сворачивайте в${NB}арку между аптекой и${NB}ателье</span></li><li><b>${v.dver}</b><span>Во${NB}дворе направо серая дверь с${NB}табличкой «Шире», звонок справа</span></li><li><b>${v.stoyka}</b><span>Вас встретит Нина, администратор, и${NB}даст заполнить анкету. Захватите паспорт и${NB}снимки за${NB}последний год${w==='net'?` и${NB}томографию не${NB}старше полугода`:''}${k==='gurieva'?`. С${NB}детьми до${NB}пятнадцати лет приходит кто‑то из${NB}родителей`:''}</span></li><li><b>${v.vyhod}</b><span>Примерно во${NB}столько выйдете</span></li></ul>
<p class="za-dk"><a class="btn" download="shire.ics" href="${ics()}">Добавить в календарь</a> <a href="kontakty.html#doroga">Посмотреть дорогу</a> <button type="button">Записать ещё кого-нибудь</button></p></div>
<div class="za-df"><img src="img/lico-${k}-800.webp" srcset="img/lico-${k}-520.webp 520w, img/lico-${k}-800.webp 800w" sizes="(max-width:1023px) 100vw, 46vw" width="1000" height="1600" alt="${d.name}"></div>`;
  document.title=`Ждём вас ${vo(st)} – клиника «Шире»`;box.hidden=true;da.hidden=false;scrollTo({top:0,behavior:'instant'});adres();$('h1',da).focus({preventScroll:true})}
da.addEventListener('click',e=>{if(!e.target.closest('button'))return;da.hidden=true;da.innerHTML='';box.hidden=false;document.title=imya;st={};mem('zapis',null);F.n.value=F.c.value='';F.a.checked=false;live.textContent='';draw();scrollTo({top:0,behavior:'instant'});$('#za-1 h2').focus({preventScroll:true})});
$('.za-103').hidden=S.state.open;S.six().forEach(d=>$('.za-vr').append($(`[data-k="${d.k}"]`)));
const f0=mem('forma');if(f0){F.n.value=f0.n||'';F.p.value=f0.p||'';F.c.value=f0.c||'';old=dig(F.p.value)}
const h0=location.hash||(mem('zapis')?'':mem('vybor')||''),h=new URLSearchParams(h0.slice(1)),r=S.read(h0);st={why:h.get('s')==='drugoe'?'drugoe':r.why,k:r.k,i:r.i,t:r.t,day:r.i>=0&&r.t==null};
if(r.gone){const[a,b]=h.get('v').split(':'),t=+a+b/60,i=(Date.parse(h.get('den'))-S.day(0))/864e5,k=r.k||(r.near&&r.near.k);
  if(!(i>=0)||!i&&t<=S.now)st.note='Это время уже прошло, выберите другое.';
  else{const x=k?S.times(wk(k),k,i,3):[];if(x.length){st.i=i;st.note=`Это время только что заняли. У ${U[k][0]} ${S.when(i)} ещё свободно в ${x.map(S.hm).join(' и в ')}.`}else if(r.near){st.i=r.near.i;st.note=`Это время только что заняли. Ближайшее у ${U[r.near.k][0]} ${vo(r.near)}.`}else st.note='Это время только что заняли.'}}
const z0=mem('zapis'),i0=z0?(Date.parse(z0.den)-S.day(0))/864e5:-1;
const bylo=z0&&D[z0.k]&&!location.hash&&(i0>0||!i0&&z0.t>S.now);if(bylo)st={why:z0.why,k:z0.k,i:i0,t:z0.t};
draw();form.classList.add('ok');if(bylo)done(z0.n,true);const z=bylo?0:step();if(z>1){const go=()=>show(z,2,true);go();z===4?F.n.focus({preventScroll:true}):$(z===3?'#za-3 h2':`#za-${z} h2`).focus({preventScroll:true});document.fonts&&document.fonts.ready.then(()=>{go();paint()})}
addEventListener('hashchange',()=>/(kto|s)=/.test(location.hash)&&location.reload());addEventListener('resize',paint);addEventListener('load',paint);document.fonts&&document.fonts.ready.then(paint);if('ResizeObserver'in window)new ResizeObserver(paint).observe(left);
})();
