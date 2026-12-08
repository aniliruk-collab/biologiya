const WD=['вс','пн','вт','ср','чт','пт','сб'],MO=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fd=s=>{const d=pd(s);return WD[d.getDay()]+', '+d.getDate()+' '+MO[d.getMonth()]};
const sd=s=>{const d=pd(s);return d.getDate()+'.'+String(d.getMonth()+1).padStart(2,'0')};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=ymd(new Date());
const EXAM='2027-06-15';
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:(m>=2&&m<=4&&(h<10||h>=20)?b:c)};
const KEY='bioEge.cabinet.v1';
// Адрес веб-приложения Google Apps Script (таблица с результатами). Пусто — результаты только на устройстве.
const SHEET=String(window.BIO_SHEET||'').trim();
let S={hw:{},d2:{},chk:{},q:[]};
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
if(!Array.isArray(S.q))S.q=[];
// тема оформления
const applyTheme=()=>{if(S.theme)document.documentElement.dataset.theme=S.theme;else delete document.documentElement.dataset.theme};
applyTheme();
document.getElementById('tm').addEventListener('click',()=>{const dark=S.theme?S.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;S.theme=dark?'light':'dark';save();applyTheme()});
let sending=false;
function sendQ(){
  if(!SHEET||sending||!S.q.length)return;sending=true;
  const it=S.q[0];
  fetch(SHEET,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(it)})
    .then(()=>{S.q.shift();save();sending=false;const o=document.getElementById('snd');if(o&&!S.q.length)o.textContent='Результат отправлен преподавателю.';sendQ()})
    .catch(()=>{sending=false;const o=document.getElementById('snd');if(o)o.textContent='Нет интернета — результат отправится сам, когда сайт откроется с интернетом.'});
}
addEventListener('online',sendQ);
const LD=L.filter(l=>l.d);
const LBY={};L.forEach(l=>LBY[l.n]=l);
const nextL=()=>LD.find(l=>l.d>=today);
const due=n=>{const l=LBY[n];if(!l||!l.d)return null;const nx=LD.find(x=>x.d>l.d);return nx?nx.d:null};
const maxOf=id=>H[id].q.reduce((s,q)=>s+(q.w||1),0);
const firstOf=id=>S.hw[id]&&S.hw[id].first;
const scoreTxt=id=>{const r=firstOf(id);return r?r.s+' из '+r.m:''};
const isTest=n=>/^Контрольная/.test((LBY[n]||{}).t||'');
let selN=null,selM=null;
const view=document.getElementById('view');

function header(){
  const nx=nextL(),el=document.getElementById('next');
  const ids=Object.keys(H).map(Number);
  const done=ids.filter(k=>firstOf(k)).length;
  const tot=ids.reduce((a,k)=>{const f=firstOf(k);if(f){a.s+=f.s;a.m+=f.m}return a},{s:0,m:0});
  const pct=tot.m?Math.round(tot.s/tot.m*100)+' %':'—';
  const dl=Math.round((pd(EXAM)-pd(today))/864e5);
  const exTxt=dl>0?'<span>До ЕГЭ: <b>'+dl+' '+plural(dl,'день','дня','дней')+'</b></span>':(dl===0?'<span><b>ЕГЭ сегодня</b></span>':'');
  const stat='<span>Домашек сдано: <b>'+done+' из '+ids.length+'</b></span><span>Средний результат: <b>'+pct+'</b></span>';
  if(!nx){el.innerHTML='<div class="lbl">Занятия закончились</div><div class="t">ЕГЭ по биологии — 15 июня</div><div class="row">'+exTxt+stat+'</div>';return}
  const prev=LD.filter(l=>l.d<nx.d&&H[l.n]&&!isTest(l.n)).pop();
  el.innerHTML='<div class="lbl">'+(nx.d===today?'Занятие сегодня':'Ближайшее занятие')+'</div><div class="t">'+fd(nx.d)+' · '+nx.t+'</div><div class="row">'+(prev?'<span>К нему: <a href="#hw-'+prev.n+'">ДЗ № '+prev.n+'</a>'+(scoreTxt(prev.n)?' — сдано, '+scoreTxt(prev.n):' — не сдано')+'</span>':'')+exTxt+stat+'</div>';
}

function tile(l,nx){
  if(!l)return '';
  const ps=l.d<today;const r=firstOf(l.n);
  const stat=r?'ДЗ: '+r.s+' из '+r.m:(ps&&H[l.n]?'ДЗ не сдано':(l.d===today?'сегодня':''));
  return '<button class="tile '+l.k+(ps?' past':'')+(nx&&nx.n===l.n?' nx':'')+(selN===l.n?' sel':'')+'" data-n="'+l.n+'" aria-label="Занятие '+l.n+': '+esc(l.t)+', '+fd(l.d)+'"><span class="no">'+l.n+'</span><span class="dt">'+WD[pd(l.d).getDay()]+' '+sd(l.d)+'</span><span class="sym">'+l.s+'</span><span class="nm">'+l.t+'</span><span class="st">'+stat+'</span></button>';
}

function panel(l){
  const r=firstOf(l.n);
  const btns=[];
  if(TH[l.n])btns.push('<a class="btn" href="#th-'+l.n+'">Теория с картинками</a>');
  if(H[l.n])btns.push('<a class="btn'+(TH[l.n]?' ghost':'')+'" href="#hw-'+l.n+'">'+(isTest(l.n)?'Открыть контрольную':'Домашка № '+l.n)+'</a>');
  const info=H[l.n]?(r?'Первая попытка: '+r.s+' из '+r.m:(isTest(l.n)?'Пишем на занятии':(due(l.n)?'Сдать до '+fd(due(l.n)):''))):'Теория и домашка появятся ближе к занятию';
  return '<div class="muted">Занятие '+l.n+(l.d?' · '+fd(l.d):' · пройдено')+'</div><h2 style="margin-top:6px">'+l.t+'</h2>'+(l.e.length?'<div class="muted">Задания ЕГЭ</div><div class="chips">'+l.e.map(n=>'<span class="chip">№ '+n+'</span>').join('')+'</div>':'')+(l.p?'<h3>Что разбираем</h3><ul class="pts">'+l.p.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+'<div class="btns">'+btns.join('')+'<span class="muted">'+info+'</span></div>';
}

function plan(){
  const nx=nextL();
  if(selN===null)selN=(nx||LD[LD.length-1]).n;
  const months=[];LD.forEach(l=>{const k=l.d.slice(0,7);if(!months.includes(k))months.push(k)});
  if(selM===null)selM=(LBY[selN].d||LD[0].d).slice(0,7);
  const ls=LD.filter(l=>l.d.slice(0,7)===selM);
  // недели с понедельника
  const first=pd(ls[0].d);const mon=new Date(first);mon.setDate(first.getDate()-((first.getDay()+6)%7));
  let cells='';
  for(let a=new Date(mon);ymd(a)<=ls[ls.length-1].d;a.setDate(a.getDate()+7)){
    const b=new Date(a);b.setDate(a.getDate()+6);
    const wk=ls.filter(x=>x.d>=ymd(a)&&x.d<=ymd(b));
    const pr=P.filter(p=>p[0]>=ymd(a)&&p[0]<=ymd(b)&&!/Контрольная/.test(p[1]));
    cells+='<div class="hd"><span>'+a.getDate()+' '+MO[a.getMonth()].slice(0,3)+' – '+b.getDate()+' '+MO[b.getMonth()].slice(0,3)+'</span>'+pr.map(p=>'<span class="pr">'+WD[pd(p[0]).getDay()]+' '+sd(p[0])+' · '+p[1]+'</span>').join('')+'</div>';
    const slots=[2,4,6];
    slots.forEach(wd=>{const d=new Date(a);d.setDate(a.getDate()+wd-1);const l=wk.find(x=>x.d===ymd(d));
      cells+=l?tile(l,nx):'<div class="tile empty"><span class="no">'+WD[d.getDay()]+' '+d.getDate()+'.'+String(d.getMonth()+1).padStart(2,'0')+'</span><span class="nm" style="margin-top:22px">'+(ymd(d)>=ls[0].d&&ymd(d)<=ls[ls.length-1].d||wk.length?'нет занятия':'')+'</span></div>'});
  }
  const l=LBY[selN];
  const ks=[...new Set(ls.map(x=>x.k))];
  view.innerHTML='<div class="grid2"><section><h2>План занятий</h2><div class="mon" id="mon">'+months.map(m=>'<button type="button" data-m="'+m+'" class="'+(m===selM?'on':'')+'">'+MN[+m.slice(5)-1]+'</button>').join('')+'</div><div class="cal" id="cal">'+cells+'</div><div class="legend">'+ks.map(k=>'<span><i style="background:var(--'+k+')"></i>'+BLK[k]+'</span>').join('')+'<span><i style="background:none;border:2px solid var(--acc)"></i>Ближайшее занятие</span></div>'+(selM==='2026-12'?'<p class="note">31 декабря — 7 января каникулы. Уже пройденные темы (занятия 1–10) — во вкладке <a href="#theory">«Теория»</a>.</p>':'')+'</section>'+
  '<section class="panel">'+panel(l)+'</section></div>';
  document.getElementById('cal').addEventListener('click',e=>{const b=e.target.closest('button[data-n]');if(b){selN=+b.dataset.n;plan();if(matchMedia('(max-width:860px)').matches)document.querySelector('.grid2>.panel').scrollIntoView({behavior:'smooth',block:'start'})}});
  document.getElementById('mon').addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b){selM=b.dataset.m;const f=LD.find(x=>x.d.slice(0,7)===selM);selN=(nx&&nx.d.slice(0,7)===selM)?nx.n:f.n;plan()}});
}

function where(){const w={};L.forEach(l=>l.e.forEach(n=>{const m=l.d?MN[+l.d.slice(5,7)-1]:'Пройдено';(w[n]=w[n]||[]);if(!w[n].includes(m))w[n].push(m)}));return w}
function firstMonth(n){const l=LD.find(x=>x.e.includes(n));return l?l.d.slice(0,7):null}

function course(){
  const col={'2026-12':'--a','2027-01':'--b','2027-02':'--c','2027-03':'--c','2027-04':'--d','2027-05':'--e','2027-06':'--g'};
  view.innerHTML='<h2>Курс до ЕГЭ</h2><p class="muted">28 заданий экзамена и месяц, когда мы впервые их разбираем. Цвет — месяц. Сначала берём то, что проще и даёт баллы, задания второй части — в своих темах и отдельно в конце.</p><div class="cov">'+T.map(t=>{const m=firstMonth(t[0]);return '<div style="background:var('+(m?col[m]:'--line')+')" title="Задание '+t[0]+': '+t[1]+'">'+t[0]+'</div>'}).join('')+'</div>'+
  M.map(m=>'<div class="month"><div><h3><span class="sw" style="background:var('+m.c+')"></span>'+m.n+'</h3><div class="muted">'+m.r+'</div></div><div><p style="font-weight:600">'+m.t+'</p><ul class="cols">'+m.i.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+(m.e.length?'<div class="chips">'+m.e.map(n=>'<span class="chip">№ '+n+'</span>').join('')+'</div>':'')+'<div class="muted">'+m.x+'</div></div></div>').join('');
}

function card(l,kind){
  const r=firstOf(l.n),has=kind==='th'?TH[l.n]:H[l.n];
  if(!has)return '';
  const top=kind==='th'?'Занятие '+l.n:(isTest(l.n)?'Контрольная':'ДЗ № '+l.n);
  const right=kind==='th'?(l.d?sd(l.d):'пройдено'):(r?r.s+' / '+r.m:maxOf(l.n)+' б.');
  const bot=kind==='th'?'<span>'+(l.e.length?'задания '+l.e.join(', '):'')+'</span><span>'+(r?'ДЗ: '+r.s+' из '+r.m:'')+'</span>':'<span>'+(l.d?(isTest(l.n)?'на занятии '+sd(l.d):(due(l.n)?'сдать до '+sd(due(l.n)):'')):'тренировка')+'</span><span>'+(r?'сдано':'не сдано')+'</span>';
  return '<a class="hwc" href="#'+kind+'-'+l.n+'"><div class="r"><span><i class="sw" style="background:var(--'+l.k+')"></i>'+top+'</span><span class="sc">'+right+'</span></div><div class="t">'+l.t+'</div><div class="r">'+bot+'</div></a>';
}
function groups(kind){
  const past=L.filter(l=>!l.d),fut=LD.filter(l=>(kind==='th'?TH:H)[l.n]);
  const bym={};fut.forEach(l=>{const k=MN[+l.d.slice(5,7)-1];(bym[k]=bym[k]||[]).push(l)});
  let out='';
  Object.keys(bym).forEach(k=>out+='<h3>'+k+'</h3><div class="hwl">'+bym[k].map(l=>card(l,kind)).join('')+'</div>');
  const pc=past.map(l=>card(l,kind)).join('');if(pc)out+='<h3>Уже прошли — повторение</h3><div class="hwl">'+pc+'</div>';
  return out;
}
function theoryList(){
  view.innerHTML='<h2>Теория</h2><p class="muted">Вся теория в одном месте: коротко, с картинками и примерами. В конце каждой темы — «Запомни» и домашка, чтобы сразу потренироваться.</p>'+groups('th')+
  '<h3>Ботаника</h3><div class="hwl">'+Object.keys(BOT).map(k=>'<a class="hwc" href="#bt-'+k+'"><div class="r"><span><i class="sw" style="background:var(--e)"></i>Ботаника</span><span class="sc">'+BOT[k].s+'</span></div><div class="t">'+BOT[k].t+'</div><div class="r"><span>теория и схемы</span><span></span></div></a>').join('')+'</div>';
}
const thBlocks=t=>t.map(b=>b.r?'<div class="rem"><h3>Запомни</h3><ul>'+b.r.map(x=>'<li>'+x+'</li>').join('')+'</ul></div>':'<section><h3>'+b.h+'</h3>'+(b.f?'<figure>'+b.f+(b.c?'<figcaption>'+b.c+'</figcaption>':'')+'</figure>':'')+b.p.map(x=>/^<div/.test(x)?x:'<p>'+x+'</p>').join('')+(b.ex?'<div class="ex"><b>Пример.</b> '+b.ex+'</div>':'')+'</section>').join('');
const botMax=k=>BOT[k].q.reduce((s,q)=>s+(q.w||1),0);
function botBlock(){
  const c=Object.keys(BOT).map(k=>{const ck=(S.chk||{})['bot-'+k]||{},n=Object.keys(ck).length,g=Object.values(ck).reduce((s,x)=>s+(x.g||0),0),N=BOT[k].q.length;
    return '<a class="hwc" href="#bot-'+k+'"><div class="r"><span><i class="sw" style="background:var(--e)"></i>Ботаника</span><span class="sc">'+N+' '+plural(N,'задание','задания','заданий')+'</span></div><div class="t">'+BOT[k].t+'</div><div class="r"><span>'+(n?'проверено '+n+' из '+N:BOT[k].s)+'</span><span>'+(n?g+' / '+botMax(k)+' б.':'')+'</span></div></a>'}).join('');
  return '<h3>Ботаника — тренажёры</h3><p class="muted">Пять тем по плану, сверху вниз. В каждой — теория со схемами и задания с Неофэмили. Проходишь сама, по теме в неделю.</p><div class="hwl">'+c+'</div>';
}
function bot(k){
  const B=BOT[k];if(!B){location.hash='hw';return}
  hwRun({id:'bot-'+k,h:B,m:botMax(k),nm:'Ботаника',title:B.t,when:B.s+'. Сначала прочитай <a href="#bt-'+k+'">теорию</a>, потом решай.',th:'#bt-'+k});
}
function botTh(k){
  const B=BOT[k],t=BOTH[k];if(!B||!t){location.hash='theory';return}
  view.innerHTML='<div class="th"><div class="btns" style="margin-bottom:10px"><a class="btn ghost" href="#theory">← Вся теория</a></div><div class="muted">Ботаника · '+B.s+'</div><h2 style="margin-top:6px">'+B.t+'</h2>'+thBlocks(t)+'<div class="btns" style="margin-top:20px"><a class="btn" href="#bot-'+k+'">Теперь задания</a></div></div>';
}
function zooBlock(){
  const c=ZOO.map(z=>{let o={};try{o=JSON.parse(localStorage.getItem(z[2])||'{}')||{}}catch(e){}
    const ids=new Set(Object.keys(o.f||{}).concat(Object.keys(o.c||{}).filter(k=>o.c[k])));
    const g=Object.values(o.f||{}).reduce((s,x)=>s+(+x||0),0);
    return '<a class="hwc" href="zoo/'+z[0]+'.html"><div class="r"><span><i class="sw" style="background:var(--f)"></i>Зоология</span><span class="sc">'+z[3]+' '+(z[3]%10>=2&&z[3]%10<=4&&(z[3]%100<12||z[3]%100>14)?'задания':'заданий')+'</span></div><div class="t">'+z[1]+'</div><div class="r"><span>'+(ids.size?'проверено '+ids.size+' из '+z[3]:'не начато')+'</span><span>'+(ids.size?g+' б.':'')+'</span></div></a>'}).join('');
  return '<h3>Зоология — домашки от преподавателя</h3><p class="muted">Ты проходишь её сама. Задания с рисунками, линии 2, 9, 10, 11, 18, 19 и 20. Порядок: от простейших к млекопитающим.</p><div class="hwl">'+c+'</div>';
}
function hwList(){
  view.innerHTML='<h2>Домашка</h2><p class="muted">Каждый номер проверяется отдельно. В зачёт идёт первая проверка; если ошиблась — подумай и проверь ещё раз. Домашки по пройденным темам — для тренировки, их тоже видно преподавателю.</p>'+groups('hw')+p2Block()+zooBlock()+botBlock()+'<p class="note">'+(SHEET?'Когда все номера проверены, результат сам уходит преподавателю. Можно отправить и часть — кнопкой внизу домашки.':'Ответы проверяются прямо в браузере, результаты сохраняются на этом устройстве. Чтобы преподаватель увидел результат, нажми «Скопировать отчёт» и отправь его.')+'</p>';
}

// проверка ответов
const nw=v=>String(v||'').toLowerCase().replace(/ё/g,'е').replace(/[\s.,;:!?«»"'()\-–—]/g,'');
const nd=v=>String(v||'').replace(/\D/g,'');
const empty=(q,v)=>q.k==='num'?!String(v).trim():(q.k==='word'?!nw(v):!nd(v));
function grade(q,v){
  const w=q.w||1,A=Array.isArray(q.a)?q.a:[q.a];
  if(q.k==='num'){const x=parseFloat(String(v||'').replace(',','.').replace(/\s/g,'').replace('−','-'));return A.some(a=>isFinite(x)&&Math.abs(x-parseFloat(String(a).replace(',','.')))<0.005)?w:0}
  if(q.k==='word'){const s=nw(v);return A.some(a=>nw(a)===s)?w:0}
  const s=nd(v),a=String(A[0]);
  if(q.k==='set'){
    if(s.split('').sort().join('')===a.split('').sort().join(''))return w;
    if(w<2)return 0;
    const S1=s.split(''),A1=a.split('');const extra=S1.filter(c=>!A1.includes(c)).length,miss=A1.filter(c=>!S1.includes(c)).length;
    return extra+miss===1||(extra===1&&miss===1)?1:0;
  }
  if(s===a)return w;
  if(w<2)return 0;
  if(q.p==='m2'){let d=0;for(let i=0;i<Math.max(s.length,a.length);i++)if(s[i]!==a[i])d++;let g=d<=2?1:0;if(s.length>a.length)g=Math.max(0,g-1);return g}
  if(s.length!==a.length)return 0;
  let d=0;for(let i=0;i<s.length;i++)if(s[i]!==a[i])d++;return d===1?1:0;
}
function hint(q){const a=String(Array.isArray(q.a)?q.a[0]:q.a);if(q.k==='num')return 'число';if(q.k==='word')return 'слово';if(q.m)return a.length+' цифр по порядку букв';if(q.k==='set')return a.length+' цифры в любом порядке';return a.length>1?a.length+' цифр в нужном порядке':'одна цифра'}
const showA=q=>Array.isArray(q.a)?q.a[0]:q.a;

function hw(id){
  const h=H[id],l=LBY[id];if(!h||!l){location.hash='hw';return}
  const when=l.d?(isTest(id)?'Пишем на занятии '+fd(l.d)+'.':'После занятия '+fd(l.d)+(due(id)?', сдать до '+fd(due(id)):'')+'.'):'Тренировка по пройденной теме.';
  hwRun({id,h,m:maxOf(id),nm:isTest(id)?'Контрольная':'ДЗ № '+id,title:l.t,when,th:TH[id]?'#th-'+id:''});
}
function hwRun(o){
  const {id,h,m,nm}=o;
  if(!S.d2)S.d2={};if(!S.chk)S.chk={};
  const dr=S.d2[id]||(S.d2[id]=[]),ck=S.chk[id]||(S.chk[id]={}),N=h.q.length;
  const st=()=>{let s=0,k=0;const wrong=[],left=[];h.q.forEach((q,i)=>{const c=ck[i];if(c){k++;s+=c.g;if(c.g<(q.w||1))wrong.push(i+1)}else left.push(i+1)});return {s,k,wrong,left}};
  const cls=(q,i)=>{const c=ck[i];return c?(c.lg===(q.w||1)?' good':' wrong'):''};
  const res=(q,i)=>{const c=ck[i];if(!c)return '';const w=q.w||1;
    if(c.lg===w)return '<span class="v">Верно</span>'+(c.g<w?' <span class="muted">· в зачёт идёт первая проверка: '+c.g+' из '+w+'</span>':'')+'<div>'+q.x+'</div>';
    const p=c.lg>0?'Частично: '+c.lg+' из '+w:'Неверно';
    if(c.n<2)return '<span class="v">'+p+'</span> · подумай ещё раз'+(o.th?', загляни в <a href="'+o.th+'">теорию</a>':'')+', исправь ответ и снова нажми «Проверить».';
    return '<span class="v">'+p+'</span> · правильный ответ: <b>'+esc(showA(q))+'</b><div>'+q.x+'</div>'};
  const qs=h.q.map((q,i)=>{
    let body='<p>'+q.q+'</p>';
    if(q.nf)body+='<p><a class="nf" href="https://neofamily.ru/biologiya/task-bank/'+q.nf+'" target="_blank" rel="noopener">Открыть задание № '+q.nf+' на Неофэмили ↗</a></p>';
    else if(q.m)body+='<div class="mt"><ol class="lt">'+q.m.map((x,j)=>'<li>'+'АБВГДЕЖ'[j]+') '+x+'</li>').join('')+'</ol><ol>'+q.o.map(x=>'<li>'+x+'</li>').join('')+'</ol></div>';
    else if(q.o)body+='<ol>'+q.o.map(x=>'<li>'+x+'</li>').join('')+'</ol>';
    const im=q.k==='num'?'decimal':(q.k==='word'?'text':'numeric');
    return (q.g?'<h3 class="qg">'+q.g+'</h3>':'')+'<div class="q'+cls(q,i)+'" id="q'+i+'"><div class="qn">'+(i+1)+(q.ln?' · задание '+q.ln+' ЕГЭ':'')+(q.nf?' · Неофэмили':'')+((q.w||1)>1?' · '+q.w+' балла':'')+'</div>'+body+'<div class="ans"><label for="a'+i+'">Ответ</label><input id="a'+i+'" data-i="'+i+'" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" inputmode="'+im+'" value="'+esc(dr[i]||'')+'" placeholder="'+hint(q)+'"><button class="btn" type="button" data-c="'+i+'">Проверить</button></div><div class="res" id="r'+i+'">'+res(q,i)+'</div></div>';
  }).join('');
  const sum=()=>{const t=st(),r=S.hw[id];let x='<span class="big">'+t.s+' / '+m+'</span><span>проверено '+t.k+' из '+N+'</span>';
    if(SHEET){if(t.k===N)x+='<span id="snd">'+(S.q.length?'Отправляю результат преподавателю…':'Всё решено — результат у преподавателя.')+'</span>';
    else if(r&&r.part===t.k)x+='<span id="snd">'+(S.q.length?'Отправляю…':'Решённое отправлено преподавателю.')+'</span>';}
    return x};
  const send=fin=>{const t=st(),now=new Date(),at=now.getDate()+' '+MO[now.getMonth()]+', '+String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');const r=S.hw[id]||(S.hw[id]={});
    const n=((r.last&&r.last.n)||0)+1;
    if(fin&&!r.v2){r.first={s:t.s,m,at,wrong:t.wrong};r.v2=1}
    r.last={s:t.s,m,at,wrong:t.wrong,n};if(!fin)r.part=t.k;
    S.q.push({hw:nm,title:o.title,attempt:fin?'все номера':'частично: '+t.k+' из '+N,score:t.s,max:m,pct:Math.round(t.s/m*100),wrong:(t.wrong.join(', ')||'нет')+(t.left.length?' · не решены: '+t.left.join(', '):''),answers:h.q.map((q,i)=>(i+1)+') '+(ck[i]?ck[i].a:'—')).join('  '),device:now.toLocaleString('ru-RU')});
    save();sendQ()};
  view.innerHTML='<div class="btns" style="margin-bottom:10px"><a class="btn ghost" href="#hw">← Все домашки</a>'+(o.th?'<a class="btn ghost" href="'+o.th+'">Теория</a>':'')+'</div><h2>'+nm+': '+o.title+'</h2><p class="muted">'+o.when+' Каждый номер проверяй отдельно: кнопка «Проверить» или Enter. В зачёт идёт первая проверка. Ответ — цифры без пробелов, число или слово. Максимум '+m+' б.</p>'+(h.q.some(q=>q.nf)?'<p class="note">Задания с пометкой «Неофэмили» открываются на neofamily.ru: прочитай условие там, реши и впиши ответ здесь. Кнопку «Решение» на Неофэмили не нажимай до того, как проверишь ответ здесь.</p>':'')+
    '<div class="score" id="sum">'+sum()+'</div><div id="f">'+qs+'<div class="btns">'+(SHEET?'<button class="btn ghost" type="button" id="part">Отправить преподавателю, что уже решено</button>':'')+'<button class="btn ghost" type="button" id="cp">Скопировать отчёт</button></div><div id="cpo"></div></div>';
  const f=document.getElementById('f'),pb=document.getElementById('part');
  const upd=()=>{const t=st(),r=S.hw[id];if(pb)pb.style.display=t.k>0&&t.k<N&&!(r&&r.part===t.k)?'':'none';document.getElementById('sum').innerHTML=sum()};
  const check=i=>{const q=h.q[i],inp=document.getElementById('a'+i),v=inp.value;
    if(empty(q,v)){document.getElementById('r'+i).innerHTML='<span class="muted">Сначала впиши ответ.</span>';inp.focus();return}
    const g=grade(q,v);const c=ck[i]||(ck[i]={a:v,g,n:0});c.n++;c.lg=g;dr[i]=v;save();
    document.getElementById('q'+i).className='q'+cls(q,i);document.getElementById('r'+i).innerHTML=res(q,i);
    const r=S.hw[id];if(st().k===N&&!(r&&r.v2))send(true);
    upd();header()};
  f.addEventListener('input',e=>{const i=e.target.dataset.i;if(i===undefined)return;dr[i]=e.target.value;save()});
  f.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.i!==undefined){e.preventDefault();check(+e.target.dataset.i)}});
  f.addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(b)check(+b.dataset.c)});
  if(pb)pb.addEventListener('click',()=>{send(false);upd()});
  document.getElementById('cp').addEventListener('click',async()=>{const t=st(),o=document.getElementById('cpo');
    if(!t.k){o.innerHTML='<p class="muted" style="margin-top:10px">Сначала проверь хотя бы один номер.</p>';return}
    const tx='Биология ЕГЭ · '+nm+' «'+o.title+'»\nПроверено '+t.k+' из '+N+', баллы с первой проверки: '+t.s+' из '+m+(t.wrong.length?'\nОшибки в номерах: '+t.wrong.join(', '):'\nБез ошибок')+(t.left.length?'\nНе решены: '+t.left.join(', '):'');
    try{await navigator.clipboard.writeText(tx);o.innerHTML='<p class="muted" style="margin-top:10px">Отчёт скопирован — отправь его преподавателю.</p>'}catch(e){o.innerHTML='<textarea readonly aria-label="Текст отчёта">'+esc(tx)+'</textarea>';o.querySelector('textarea').select()}});
  upd();
}

function exam(){
  const w=where();
  view.innerHTML='<h2>ЕГЭ по биологии: вторник, 15 июня 2027</h2><div class="figs"><div class="fig"><div class="big">28</div><div>заданий: 21 с кратким ответом и 7 с развёрнутым</div></div><div class="fig"><div class="big">57</div><div>первичных баллов: 35 за часть 1 и 22 за часть 2</div></div><div class="fig"><div class="big">3:55</div><div>на всю работу (235 минут)</div></div><div class="fig"><div class="big">14 · 8 · 6</div><div>заданий базового, повышенного и высокого уровня</div></div></div><p>Можно пользоваться непрограммируемым калькулятором. В 2027 году структура та же, что в 2026, но задание 21 стоит 1 балл (было 2), а задание 26 — 4 балла (было 3).</p>'+
  '<h3 style="margin-top:24px">Пробники и контрольные</h3><div class="scroll"><table class="stack"><thead><tr><th>Дата</th><th>Что пишем</th><th class="n">Часть 1, из 35</th><th class="n">Часть 2, из 22</th><th class="n">Всего, из 57</th></tr></thead><tbody>'+P.map(p=>'<tr><td data-l="Дата" style="white-space:nowrap">'+fd(p[0])+'</td><td data-l="Что пишем">'+p[1]+'</td><td class="n" data-l="Часть 1, из 35">—</td><td class="n" data-l="Часть 2, из 22">—</td><td class="n" data-l="Всего, из 57">—</td></tr>').join('')+'</tbody></table></div><p class="note">Пробник пишешь дома в воскресенье за 3 ч 55 мин, как на экзамене. Разбираем на ближайшем занятии.</p>'+
  '<h3 style="margin-top:28px">Все задания</h3><div class="scroll"><table><thead><tr><th class="n">№</th><th>О чём</th><th>Уровень</th><th class="n">Балл</th><th>Где в курсе</th></tr></thead><tbody>'+T.map(t=>'<tr><td class="n">'+t[0]+'</td><td>'+t[1]+'</td><td class="lv">'+({Б:'базовый',П:'повышенный',В:'высокий'})[t[2]]+'</td><td class="n">'+t[3]+'</td><td>'+(w[t[0]]||[]).join(', ')+'</td></tr>').join('')+'</tbody></table></div>'+
  '<p class="note">Как считают 2 балла. Задания 6, 10, 14, 19, 20: одна неверная цифра — 1 балл. Задания 7, 11, 15, 17, 18 (порядок не важен): одна лишняя, одна неверная или одна пропущенная цифра — 1 балл. Задания 8, 12, 16 (последовательность): ошибка не больше чем в двух позициях — 1 балл. Лишние цифры почти всегда снимают балл — пиши ровно столько, сколько просят.</p>';
}

function theory(n){
  const t=TH[n],l=LBY[n];if(!t||!l){location.hash='theory';return}
  view.innerHTML='<div class="th"><div class="btns" style="margin-bottom:10px"><a class="btn ghost" href="#theory">← Вся теория</a></div><div class="muted">Занятие '+n+' · '+(l.d?fd(l.d):'пройдено, повторение')+(l.e.length?' · задания ЕГЭ: '+l.e.join(', '):'')+'</div><h2 style="margin-top:6px">'+l.t+'</h2>'+
  thBlocks(t)+
  (H[n]?'<div class="btns" style="margin-top:20px"><a class="btn" href="#hw-'+n+'">Теперь домашка № '+n+'</a></div>':'')+'</div>';
}


// практика второй части: ответ пишется своими словами, ключ открывается только после ответа
const p2pts=(q,ks)=>{const k=(ks||[]).filter(Boolean).length;return Math.round(q.w*k/q.k.length)};
function p2st(key){const P=P2[key],st=(S.p2=S.p2||{})[key]||{};let s=0,m=0,k=0;P.q.forEach((q,i)=>{m+=q.w;const r=st[i];if(r&&r.d){k++;s+=p2pts(q,r.k)}});return{s,m,k,N:P.q.length}}
function p2Block(){
  return '<h3>Вторая часть</h3><p class="muted">Развёрнутые ответы. Пишешь ответ сама, потом сверяешь с ключом. Окончательно оценивает преподаватель.</p><div class="hwl">'+Object.keys(P2).map(key=>{const P=P2[key],t=p2st(key);
    return '<a class="hwc" href="#p2-'+key+'"><div class="r"><span><i class="sw" style="background:var(--g)"></i>Часть 2</span><span class="sc">'+t.N+' '+plural(t.N,'задание','задания','заданий')+'</span></div><div class="t">'+P.t.replace('Вторая часть: ','')+'</div><div class="r"><span>'+(t.k?'решено '+t.k+' из '+t.N:'не начато')+'</span><span>'+(t.k?t.s+' б.':'')+'</span></div></a>'}).join('')+'</div>';
}
function p2(key){
  const P=P2[key];if(!P){hwList();return}
  S.p2=S.p2||{};const st=S.p2[key]||(S.p2[key]={});
  const item=i=>{const q=P.q[i],r=st[i]||{};
    let h='<div class="qn">'+(i+1)+' · задание '+q.ln+' ЕГЭ · до '+q.w+' '+plural(q.w,'балла','баллов','баллов')+'</div><p>'+q.d+'</p><p><a class="nf" href="https://neofamily.ru/biologiya/task-bank/'+q.nf+'" target="_blank" rel="noopener">Открыть задание № '+q.nf+' на Неофэмили ↗</a></p>';
    if(!r.d)return h+'<label for="t'+i+'" class="muted">Твой ответ</label><textarea id="t'+i+'" data-i="'+i+'" class="p2a" placeholder="Пиши полными предложениями, по пунктам.">'+esc(r.a||'')+'</textarea><div class="btns" style="margin-top:8px"><button class="btn" type="button" data-c="'+i+'">Сверить с ключом</button></div><div class="res" id="r'+i+'"></div>';
    const p=p2pts(q,r.k);
    return h+'<div class="p2done"><b>Твой ответ:</b><div>'+esc(r.a).replace(/\n/g,'<br>')+'</div></div><p class="muted">Элементы правильного ответа. Отметь те, что есть у тебя по смыслу, даже другими словами:</p>'+q.k.map((x,j)=>'<label class="ck"><input type="checkbox" data-i="'+i+'" data-j="'+j+'"'+(r.k&&r.k[j]?' checked':'')+'><span>'+x+'</span></label>').join('')+'<p class="res"><span class="v">Примерно '+p+' из '+q.w+'</span> · точную оценку поставит преподаватель.</p>'};
  const sum=()=>{const t=p2st(key);let x='<span class="big">'+t.s+' / '+t.m+'</span><span>сверено '+t.k+' из '+t.N+'</span>';
    if(SHEET&&t.k)x+='<span id="snd">'+(S.q.length?'Отправляю…':(st._all?'Все ответы у преподавателя.':(st._part===t.k?'Решённое отправлено преподавателю.':'')))+'</span>';return x};
  const send=fin=>{const t=p2st(key),now=new Date();
    S.q.push({hw:'Часть 2',title:P.t,attempt:fin?'все задания':'частично: '+t.k+' из '+t.N,score:t.s,max:t.m,pct:Math.round(t.s/t.m*100),wrong:'самооценка по ключу',answers:P.q.map((q,i)=>{const r=st[i];return (i+1)+') №'+q.nf+': '+(r&&r.d?r.a.replace(/\s+/g,' ')+' [отмечено '+(r.k||[]).filter(Boolean).length+' из '+q.k.length+']':'—')}).join('  |  '),device:now.toLocaleString('ru-RU')});
    if(fin)st._all=1;else st._part=t.k;save();sendQ()};
  view.innerHTML='<div class="btns" style="margin-bottom:10px"><a class="btn ghost" href="#hw">← Все домашки</a></div><h2>'+P.t+'</h2><p class="muted">'+P.s+' Открой условие на Неофэмили, напиши ответ здесь и нажми «Сверить с ключом». Ключ откроется только после ответа, исправить ответ потом нельзя.</p><div class="score" id="sum">'+sum()+'</div><div id="f">'+P.q.map((q,i)=>'<div class="q" id="q'+i+'">'+item(i)+'</div>').join('')+'<div class="btns">'+(SHEET?'<button class="btn ghost" type="button" id="part">Отправить преподавателю, что уже решено</button>':'')+'<button class="btn ghost" type="button" id="cp">Скопировать отчёт</button></div><div id="cpo"></div></div>';
  const f=document.getElementById('f'),pb=document.getElementById('part');
  const upd=()=>{const t=p2st(key);if(pb)pb.style.display=t.k>0&&t.k<t.N&&st._part!==t.k&&!st._all?'':'none';document.getElementById('sum').innerHTML=sum()};
  f.addEventListener('input',e=>{const i=e.target.dataset.i;if(e.target.tagName!=='TEXTAREA'||i===undefined)return;(st[i]=st[i]||{}).a=e.target.value;save()});
  f.addEventListener('change',e=>{const el=e.target;if(el.type!=='checkbox')return;const r=st[el.dataset.i];(r.k=r.k||[])[+el.dataset.j]=el.checked;save();
    const q=P.q[+el.dataset.i];el.closest('.q').querySelector('.res .v').textContent='Примерно '+p2pts(q,r.k)+' из '+q.w;upd()});
  f.addEventListener('click',e=>{const b=e.target.closest('button[data-c]');if(!b)return;const i=+b.dataset.c,ta=document.getElementById('t'+i),v=ta.value.trim();
    if(v.replace(/\s/g,'').length<40){document.getElementById('r'+i).innerHTML='<span class="muted">Сначала напиши ответ: хотя бы несколько предложений.</span>';ta.focus();return}
    st[i]={a:v,d:1,k:[]};save();document.getElementById('q'+i).innerHTML=item(i);
    if(p2st(key).k===P.q.length&&!st._all)send(true);upd();header()});
  if(pb)pb.addEventListener('click',()=>{send(false);upd()});
  document.getElementById('cp').addEventListener('click',async()=>{const t=p2st(key),o=document.getElementById('cpo');
    if(!t.k){o.innerHTML='<p class="muted" style="margin-top:10px">Сначала реши хотя бы одно задание.</p>';return}
    const tx='Биология ЕГЭ · '+P.t+'\nСверено '+t.k+' из '+t.N+', самооценка '+t.s+' из '+t.m+'\n\n'+P.q.map((q,i)=>{const r=st[i];return (i+1)+') задание '+q.ln+', №'+q.nf+': '+(r&&r.d?r.a:'не решено')}).join('\n\n');
    try{await navigator.clipboard.writeText(tx);o.innerHTML='<p class="muted" style="margin-top:10px">Отчёт скопирован — отправь его преподавателю.</p>'}catch(e){o.innerHTML='<textarea readonly aria-label="Текст отчёта">'+esc(tx)+'</textarea>';o.querySelector('textarea').select()}});
  upd();
}
function route(){
  const h=location.hash.slice(1)||'plan';const v=(h.startsWith('hw-')||h.startsWith('p2-')||h.startsWith('bot-'))?'hw':((h.startsWith('th-')||h.startsWith('bt-'))?'theory':h);
  document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
  if(h.startsWith('hw-'))hw(+h.slice(3));else if(h.startsWith('p2-'))p2(h.slice(3));else if(h.startsWith('bot-'))bot(h.slice(4));else if(h.startsWith('bt-'))botTh(h.slice(3));else if(h.startsWith('th-'))theory(+h.slice(3));else if(h==='course')course();else if(h==='theory')theoryList();else if(h==='hw')hwList();else if(h==='exam')exam();else plan();
  header();
}
window.addEventListener('hashchange',()=>{route();window.scrollTo({top:0})});
route();sendQ();

// ДНК на компьютере: спираль собирается и закручивается, пока листаешь вниз
(function(){
  const svg=document.getElementById('dna');if(!svg||!matchMedia('(min-width:1180px) and (hover:hover)').matches)return;
  const NS='http://www.w3.org/2000/svg',N=34,PAIR=[['А','Т','--red','--grn'],['Г','Ц','--acc','--blu'],['Т','А','--grn','--red'],['Ц','Г','--blu','--acc']];
  const mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);svg.appendChild(e);return e};
  const rungs=[];for(let i=0;i<N;i++){const p=PAIR[(i*7+3)%4];rungs.push({l1:mk('line',{'stroke-width':6,'stroke-linecap':'round'}),l2:mk('line',{'stroke-width':6,'stroke-linecap':'round'}),c:p})}
  const s1=mk('path',{fill:'none','stroke-width':4,'stroke-linecap':'round'}),s2=mk('path',{fill:'none','stroke-width':4,'stroke-linecap':'round'});
  const lab=mk('text',{x:52,'text-anchor':'middle'});
  let raf=0;
  function draw(){raf=0;
    const H=innerHeight,top=70,bot=H-40,h=bot-top,cx=52,A=30;
    const max=document.documentElement.scrollHeight-H;const pr=max>20?Math.min(1,Math.max(0,scrollY/max)):1;
    const ph=pr*Math.PI*3,k=Math.PI*2/(h/2.2);
    const shown=Math.max(3,Math.round(N*(0.12+0.88*pr))),yEnd=top+h*shown/N;
    let d1='',d2='';
    for(let y=top;y<=yEnd;y+=4){const a=k*(y-top)+ph;d1+=(d1?'L':'M')+(cx+A*Math.sin(a)).toFixed(1)+' '+y;d2+=(d2?'L':'M')+(cx-A*Math.sin(a)).toFixed(1)+' '+y}
    s1.setAttribute('d',d1);s2.setAttribute('d',d2);
        s1.setAttribute('stroke','var(--cu)');s2.setAttribute('stroke','var(--cu)');
    rungs.forEach((r,i)=>{const y=top+h*(i+.5)/N,a=k*(y-top)+ph,x1=cx+A*Math.sin(a),x2=cx-A*Math.sin(a),on=i<shown,front=Math.cos(a)>0;
      [r.l1,r.l2].forEach((l,j)=>{l.setAttribute('y1',y);l.setAttribute('y2',y);l.setAttribute('x1',j?cx:x1);l.setAttribute('x2',j?x2:cx);l.setAttribute('stroke','var('+r.c[2+j]+')');l.style.opacity=on?(front?1:.45):0});});
    lab.setAttribute('y',H-14);lab.textContent=pr>=.99?'ДНК собрана':'листай ↓';
  }
  const req=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);addEventListener('hashchange',()=>setTimeout(req,50));
  new MutationObserver(req).observe(document.getElementById('view'),{childList:true});
  draw();
})();
