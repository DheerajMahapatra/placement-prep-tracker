
/* ============ DATA ============ */
const APT=['Logical Reasoning','Numerical Ability','Verbal Ability','Advanced Aptitude','Advanced Reasoning','Mixed Aptitude Test','Mock Test + Revision'];
const DSA=['Arrays & Strings','Searching & Sorting','Hashing & Two Pointers','Linked Lists & Stacks','Queues & Recursion','Trees, Graphs & DP','Revision + Contest'];
const CARDS=[
{id:'m',t:'Morning',s:'DSA and Aptitude',items:[
 {id:'dsa',g:90,txt:w=>'DSA: '+DSA[w],sub:'Concept, 2–3 problems, revise old ones'},
 {id:'apt',g:60,txt:w=>'Aptitude: '+APT[w]}]},
{id:'a',t:'Afternoon',s:'Data Science and Project',items:[
 {id:'ds',g:90,txt:()=>'Data Science',sub:'Python, SQL, statistics, ML / DL / NLP, hands-on'},
 {id:'prj',g:90,txt:()=>'Project',sub:'Build, test, commit'}]},
{id:'e',t:'Evening',s:'Portfolio, Backend and Interview preparation',items:[
 {id:'pf',g:45,txt:()=>'Portfolio',sub:'GitHub, LinkedIn, resume, README'},
 {id:'be',g:60,txt:()=>'Backend',sub:'APIs, Django, database'},
 {id:'iv',g:60,txt:()=>'Interview preparation',kids:[['iv1','Technical questions and answers (OOPs, DBMS, SQL, Python, ML)'],['iv2','Speak English for 15 minutes'],['iv3','Self-introduction / mock interview'],['iv4','Note answers that felt weak']]}]}];
const ITEMS={};CARDS.forEach(c=>c.items.forEach(i=>ITEMS[i.id]=i));
const K='growth-tracker-v1';
let S={},run=null;
try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){S={}}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const shift=(k,n)=>{const d=parse(k);d.setDate(d.getDate()+n);return key(d)};
const todayK=()=>key(new Date());
const wd=k=>(parse(k).getDay()+6)%7;
let cur=todayK();const collapsed={};
function day(k){return S[k]||(S[k]={done:{},custom:[]})}
function tasksOf(k){const d=S[k]||{done:{},custom:[]},w=wd(k),o=[];
CARDS.forEach(c=>c.items.forEach(i=>{
 if(i.kids)i.kids.forEach(q=>o.push({id:q[0],sec:c.id,text:q[1]}));
 else o.push({id:i.id,sec:c.id,text:i.txt(w),sub:i.sub});}));
d.custom.filter(c=>CARDS.some(s=>s.id===c.sec)).forEach(c=>o.push(c));
return o.map(t=>({...t,done:!!d.done[t.id]}))}
function pct(k){const t=tasksOf(k);return t.length?Math.round(t.filter(x=>x.done).length/t.length*100):0}
function streak(){let k=todayK(),n=0;if(pct(k)<60)k=shift(k,-1);
while(S[k]&&pct(k)>=60){n++;k=shift(k,-1)}return n}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function pending(){const y=shift(cur,-1);if(!S[y])return[];
const have=new Set(day(cur).custom.map(c=>c.sec+'|'+c.text));
return tasksOf(y).filter(t=>!t.done&&!have.has(t.sec+'|'+t.text))}
function elapsed(k,id){const b=(S[k]&&S[k].time&&S[k].time[id])||0;return b+(run&&run.k===k&&run.sec===id?Math.floor((Date.now()-run.t0)/1000):0)}
function tmText(i,sec){return Math.floor(sec/60)+':'+pad(sec%60)+' / ~'+i.g+'m'}
function stopRun(){if(!run)return;const d=day(run.k);d.time=d.time||{};d.time[run.sec]=(d.time[run.sec]||0)+Math.floor((Date.now()-run.t0)/1000);run=null;save()}
function toggleTimer(id){const on=run&&run.k===cur&&run.sec===id;stopRun();if(!on)run={k:cur,sec:id,t0:Date.now()};render()}
function timerHTML(i,full){const sec=elapsed(cur,i.id),on=run&&run.k===cur&&run.sec===i.id;
return '<span class="tt" data-t="'+i.id+'">'+tmText(i,sec)+'</span><button class="tb" data-timer="'+i.id+'">'+(on?'Pause':(sec?'Resume':'Start'))+'</button>'+(full?'<span class="ok">Done ✓</span>':'')}
function tick(){document.querySelectorAll('[data-t]').forEach(el=>{const i=ITEMS[el.dataset.t];if(i)el.textContent=tmText(i,elapsed(cur,i.id))})}
function row(t,custom){return '<li class="'+(t.done?'done':'')+'"><label class="check"><input type="checkbox" data-id="'+t.id+'" '+(t.done?'checked':'')+'><span class="box"><svg viewBox="0 0 24 24"><polyline points="4,12 10,18 20,6"/></svg></span><span><span class="t">'+esc(t.text)+'</span>'+(t.sub?'<em>'+esc(t.sub)+'</em>':'')+'</span></label>'+(custom?'<button class="x" data-del="'+t.id+'" aria-label="Delete task">×</button>':'')+'</li>'}

function render(){
  const all=tasksOf(cur),done=all.filter(t=>t.done).length,p=all.length?Math.round(done/all.length*100):0;
  const isToday=cur===todayK();
  document.getElementById('date').textContent=parse(cur).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short',year:'numeric'})+(isToday?' · today':'');
  document.getElementById('pct').textContent=p+'%';
  document.getElementById('fill').style.width=p+'%';
  document.getElementById('meta').textContent=done+' done · '+(all.length-done)+' left';
  const st=streak();
  document.getElementById('streak').textContent=st?'🔥 Streak: '+st+' day'+(st>1?'s':'')+' at 60%+':'Reach 60% today to start a streak.';
  let w='';
  for(let i=6;i>=0;i--){const k=shift(todayK(),-i),q=pct(k);
    w+='<button data-day="'+k+'" class="'+(k===cur?'sel':'')+'" title="'+q+'%"><div class="m"><i style="height:'+Math.max(3,q*0.26)+'px"></i></div>'+parse(k).toLocaleDateString('en-IN',{weekday:'short'})+'</button>'}
  document.getElementById('week').innerHTML=w;
  const pen=pending();
  document.getElementById('banner').innerHTML=(pen.length&&cur>=todayK())?'<div class="banner"><span>'+pen.length+' task'+(pen.length>1?'s':'')+' left from the previous day.</span><button id="carry">Carry over →</button></div>':'';
  let h='',idx=0;
  CARDS.forEach(c=>{
    const ts=all.filter(t=>t.sec===c.id),dn=ts.filter(t=>t.done).length;
    h+='<section data-stagger style="--i:'+(idx++)+'" class="'+(collapsed[c.id]?'collapsed':'')+'"><header data-toggle="'+c.id+'"><div><h2>'+c.t+'</h2><small>'+c.s+'</small></div><span class="cnt'+(dn===ts.length?' full':'')+'">'+dn+'/'+ts.length+'</span></header><div class="body">';
    c.items.forEach(i=>{
      if(i.kids){const kd=i.kids.map(q=>all.find(t=>t.id===q[0]));
        h+='<div class="blk"><div class="bh"><b style="font-size:14px">'+i.txt()+'</b><span class="tm">'+timerHTML(i,kd.every(t=>t.done))+'</span></div><ul>'+kd.map(t=>row(t)).join('')+'</ul></div>'}
      else{const t=all.find(x=>x.id===i.id);
        h+='<div class="blk"><ul>'+row(t)+'</ul><div class="tm">'+timerHTML(i,t.done)+'</div>'+resHTML(i.id,wd(cur))+'</div>'}});
    const cu=ts.filter(t=>String(t.id).startsWith('c'));
    if(cu.length)h+='<div class="blk"><ul>'+cu.map(t=>row(t,1)).join('')+'</ul></div>';
    h+='<div class="add"><input data-in="'+c.id+'" placeholder="Add your own task…" maxlength="120"><button data-add="'+c.id+'">Add</button></div></div></section>'});
  document.getElementById('sections').innerHTML=h;
}

document.addEventListener('click',e=>{
  const t=e.target;
  const cc=t.closest&&t.closest('[data-cal]');if(cc){cur=cc.dataset.cal;setTab('trk');return}
  const cm=t.closest&&t.closest('[data-cm]');if(cm){CM.setMonth(CM.getMonth()+Number(cm.dataset.cm));renderCal();return}
  const tb=t.closest&&t.closest('[data-tab]');if(tb){setTab(tb.dataset.tab);return}
  const rg=t.closest&&t.closest('[data-range]');if(rg){RANGE=rg.dataset.range;renderSummary();return}
  const wk=t.closest&&t.closest('[data-day]');if(wk){cur=wk.dataset.day;setTab('trk');return}
  if(t.dataset.del){const d=day(cur);d.custom=d.custom.filter(c=>c.id!==t.dataset.del);delete d.done[t.dataset.del];save();render();return}
  if(t.dataset.add){addTask(t.dataset.add);return}
  if(t.dataset.timer){toggleTimer(t.dataset.timer);return}
  if(t.id==='carry'){const d=day(cur);pending().forEach(p=>d.custom.push({id:'c'+Date.now()+Math.random().toString(36).slice(2,6),sec:p.sec,text:p.text}));save();render();return}
  const hd=t.closest&&t.closest('[data-toggle]');if(hd){collapsed[hd.dataset.toggle]=!collapsed[hd.dataset.toggle];render()}
});
document.addEventListener('change',e=>{const id=e.target.dataset.id;if(!id)return;const d=day(cur);if(e.target.checked)d.done[id]=1;else delete d.done[id];save();render();if(e.target.checked&&!d.cel&&pct(cur)===100){d.cel=1;save();showGift()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.in)addTask(e.target.dataset.in)});
function addTask(sec){const inp=document.querySelector('[data-in="'+sec+'"]'),v=inp.value.trim();if(!v)return;
day(cur).custom.push({id:'c'+Date.now(),sec,text:v});save();collapsed[sec]=false;render()}
document.getElementById('prev').onclick=()=>{cur=shift(cur,-1);render()};
document.getElementById('next').onclick=()=>{cur=shift(cur,1);render()};
document.getElementById('today').onclick=()=>{cur=todayK();render()};
document.getElementById('reset').onclick=()=>{if(S[cur]){S[cur].done={};save();render()}};
document.getElementById('theme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);r.dataset.theme=dark?'light':'dark'};

let RANGE='week';
let currentView='cal';
let switching=false;
function moveIndicator(name){
  const btn=document.querySelector('.tab[data-tab="'+name+'"]'),ind=document.getElementById('ind');
  if(!btn||!ind)return;
  ind.style.left=btn.offsetLeft+'px';
  ind.style.width=btn.offsetWidth+'px';
}
function setTab(n){
  if(switching)return;
  if(currentView===n){if(n==='trk')render();return}
  switching=true;
  const oldEl=document.getElementById(currentView);
  const newEl=document.getElementById(n);
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===n));
  moveIndicator(n);
  if(n==='sum')renderSummary();
  if(n==='cal'){CM=parse(cur);CM.setDate(1);renderCal()}
  if(n==='trk')render();
  oldEl.classList.add('leaving');
  setTimeout(()=>{
    oldEl.hidden=true;
    oldEl.classList.remove('leaving');
    newEl.hidden=false;
    void newEl.offsetWidth;
    newEl.classList.add('entering');
    window.scrollTo({top:0,behavior:'instant'});
    setTimeout(()=>{newEl.classList.remove('entering');switching=false},700);
  },320);
  currentView=n;
  if(n==='cal')setTimeout(()=>moveIndicator('cal'),50);
}
window.addEventListener('resize',()=>moveIndicator(currentView));

const SUBJ=[{id:'dsa',n:'DSA',ids:['dsa']},{id:'apt',n:'Aptitude',ids:['apt']},{id:'ds',n:'Data Science',ids:['ds']},{id:'prj',n:'Project',ids:['prj']},{id:'pf',n:'Portfolio',ids:['pf']},{id:'be',n:'Backend',ids:['be']},{id:'iv',n:'Interview prep',ids:['iv1','iv2','iv3','iv4']}];
const DN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function rangeDays(){const t=todayK();let s;
if(RANGE==='week')s=shift(t,-wd(t));else if(RANGE==='7')s=shift(t,-6);else if(RANGE==='30')s=shift(t,-29);
else{const ks=Object.keys(S).sort();s=ks.length?ks[0]:t}
if(s>t)s=t;const o=[];for(let k=s;k<=t;k=shift(k,1))o.push(k);return o}
function fmtT(s){const m=Math.round(s/60);return m>=60?Math.floor(m/60)+'h '+pad(m%60)+'m':m+' min'}
function leftOf(k){const w=wd(k),d=S[k]||{done:{}},o=[];
SUBJ.forEach(s=>{const n=s.ids.filter(id=>!d.done[id]).length;if(!n)return;
let l=s.id==='dsa'?'DSA ('+DSA[w]+')':s.id==='apt'?'Aptitude ('+APT[w]+')':s.n;
if(s.ids.length>1&&n<s.ids.length)l+=' ('+n+' left)';o.push(l)});
const cu=(d.custom||[]).filter(c=>!d.done[c.id]&&CARDS.some(x=>x.id===c.sec)).length;if(cu)o.push(cu+' custom');return o}
function renderSummary(){
  const days=rangeDays(),st={};SUBJ.forEach(s=>st[s.id]={tot:0,dn:0,sec:0});
  let sp=0,active=0,td=0,sec=0,best=null;const wk=[0,0,0,0,0,0,0],wc=[0,0,0,0,0,0,0];
  days.forEach(k=>{const d=S[k]||{done:{},time:{}},p=pct(k);
    SUBJ.forEach(s=>{s.ids.forEach(id=>{st[s.id].tot++;if(d.done[id])st[s.id].dn++});st[s.id].sec+=(d.time&&d.time[s.id])||0});
    sp+=p;const dd=tasksOf(k).filter(x=>x.done).length;td+=dd;
    const ts=Object.values(d.time||{}).reduce((a,b)=>a+b,0);sec+=ts;
    if(dd>0||ts>0)active++;if(!best||p>best.p)best={k:k,p:p};wk[wd(k)]+=p;wc[wd(k)]++});
  const avg=days.length?Math.round(sp/days.length):0;
  const subs=SUBJ.map(s=>({...s,...st[s.id],p:st[s.id].tot?st[s.id].dn/st[s.id].tot:0}));
  const weak=subs.filter(s=>s.p<1).sort((a,b)=>a.p-b.p).slice(0,2);
  let h='<div class="rng" data-stagger style="--i:0">'+[['week','This week'],['7','Last 7 days'],['30','Last 30 days'],['all','All time']].map(r=>'<button class="'+(RANGE===r[0]?'on':'')+'" data-range="'+r[0]+'">'+r[1]+'</button>').join('')+'</div>';
  h+='<div class="grid4">';
  const stats=[[avg+'%','Average completion'],[active+'/'+days.length,'Days active'],[td,'Tasks done'],[fmtT(sec),'Time logged']];
  stats.forEach((s,i)=>{h+='<div class="st" data-stagger style="--i:'+(i+1)+'"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>'});
  h+='</div>';
  h+='<div class="card" data-stagger style="--i:5"><h3>Where to focus more</h3>';
  if(!active)h+='<p class="meta">Tick a few tasks or start a timer, and your summary will appear here.</p>';
  else{
    if(weak.length)weak.forEach(s=>h+='<p><b>'+s.n+'</b> — done '+s.dn+' of '+s.tot+' ('+Math.round(s.p*100)+'%). Give it more time next.</p>');
    else h+='<p>Everything is fully done in this range. Keep going.</p>';
    const top=subs.slice().sort((a,b)=>b.sec-a.sec)[0];if(top.sec>0)h+='<p class="meta">Most time went to '+top.n+' ('+fmtT(top.sec)+').</p>';
    const cd=wk.map((v,i)=>({i:i,a:wc[i]?v/wc[i]:0,c:wc[i]})).filter(x=>x.c>=2).sort((a,b)=>a.a-b.a);
    if(cd.length>=3)h+='<p class="meta">Your weakest weekday is '+DN[cd[0].i]+' ('+Math.round(cd[0].a)+'% on average).</p>';
    if(best&&best.p>0)h+='<p class="meta">Best day: '+parse(best.k).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})+' ('+best.p+'%).</p>';
  }
  h+='</div>';
  h+='<div class="card" data-stagger style="--i:6"><h3>Subject by subject</h3>'+subs.map(s=>'<div class="sr'+(active&&s.p<0.5?' low':'')+'"><span>'+s.n+'</span><div class="b"><i style="width:'+Math.round(s.p*100)+'%"></i></div><small>'+Math.round(s.p*100)+'% · '+fmtT(s.sec)+'</small></div>').join('')+'</div>';
  h+='<div class="card" data-stagger style="--i:7"><h3>Day by day</h3><p class="meta" style="margin-bottom:8px">Today is included, so numbers rise as you tick. Tap a day to open it.</p>'+days.slice().reverse().slice(0,60).map(k=>{const p=pct(k),l=leftOf(k);return '<button class="hrow" data-day="'+k+'"><span>'+parse(k).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})+'</span><span class="hb"><i style="width:'+p+'%"></i></span><span class="hp">'+p+'%</span><span class="hl">'+(l.length?'Left: '+l.join(', '):'All done ✓')+'</span></button>'}).join('')+'</div>';
  document.getElementById('sum').innerHTML=h;
}

let CM=new Date();CM.setDate(1);
const HRB='https://www.hackerrank.com/interview/interview-preparation-kit/';
const HR=[[['Arrays','arrays'],['Strings','string-manipulation']],[['Sorting','sorting'],['Search','search']],[['Hash maps','dictionaries-hashmaps'],['Two pointers','arrays']],[['Linked lists','linked-lists'],['Stacks & queues','stacks-queues']],[['Recursion','recursion-backtracking'],['Stacks & queues','stacks-queues']],[['Trees','trees'],['Graphs','graphs'],['DP','dynamic-programming']],[['Full prep kit','']]];
const YQ=['logical reasoning for placements full course','quantitative aptitude for placements full course tricks','verbal ability for placements grammar reading comprehension','advanced aptitude placements time work speed distance permutation probability','advanced logical reasoning puzzles seating arrangement blood relations placements','aptitude placement previous year questions TCS Infosys Wipro','full length aptitude mock test placements TCS NQT'];
const lk=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+'</a>';

function resHTML(id,w){
  if(id==='dsa')return '<div class="res">'+HR[w].map(x=>lk(x[1]?HRB+x[1]+'/challenges':HRB.slice(0,-1),'HackerRank: '+x[0])).join('')+(w===6?lk('https://www.hackerrank.com/contests','HackerRank contests'):'')+'</div>';
  if(id==='apt'){const q=encodeURIComponent(YQ[w]);return '<div class="res">'+lk('https://www.youtube.com/results?search_query='+q,'▶ YouTube: '+APT[w])+lk('https://www.youtube.com/results?search_query='+q+'%20hindi','▶ Hindi / Hinglish')+'</div>'}
  return '';
}

function dsaPills(w){
  const links=HR[w].map(x=>{
    const url=x[1]?HRB+x[1]+'/challenges':HRB.slice(0,-1);
    return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(x[0])+' ↗</a>';
  });
  if(w===6)links.push('<a href="https://www.hackerrank.com/contests" target="_blank" rel="noopener noreferrer">Contests ↗</a>');
  return links.join('');
}
function aptPills(w){
  const q=encodeURIComponent(YQ[w]);
  return '<a href="https://www.youtube.com/results?search_query='+q+'" target="_blank" rel="noopener noreferrer">English ↗</a>'
       + '<a href="https://www.youtube.com/results?search_query='+q+'%20hindi" target="_blank" rel="noopener noreferrer">Hindi ↗</a>';
}

function planCard(t){
  const w=wd(t);
  const dayName=parse(t).toLocaleDateString('en-IN',{weekday:'long'});
  return '<div class="card plan" data-stagger style="--i:2">'
    + '<div class="plan-head"><span class="plan-badge">'+dayName+'’s focus</span><span class="plan-hint">2 areas · ~2.5 hrs</span></div>'
    + '<div class="plan-row">'
      + '<div class="plan-icon dsa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg></div>'
      + '<div class="plan-body"><span class="plan-label">DSA</span><strong class="plan-topic">'+esc(DSA[w])+'</strong><div class="plan-links">'+dsaPills(w)+'</div></div>'
    + '</div>'
    + '<div class="plan-row">'
      + '<div class="plan-icon apt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg></div>'
      + '<div class="plan-body"><span class="plan-label">Aptitude</span><strong class="plan-topic">'+esc(APT[w])+'</strong><div class="plan-links">'+aptPills(w)+'</div></div>'
    + '</div>'
    + '<div class="plan-foot">'
      + '<span class="dot" style="background:hsl(0,68%,50%)"></span><span>just started</span>'
      + '<span class="dot" style="background:var(--acc)"></span><span>nearly done</span>'
      + '<span class="dot" style="background:var(--gold)"></span><span>perfect day</span>'
    + '</div>'
  + '</div>';
}

function heat(p){return p===0?'transparent':p===100?'#e0a100':'hsl('+Math.round(p*1.1)+',68%,46%)'}
function renderCal(){
  const y=CM.getFullYear(),m=CM.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),t=todayK();
  let pf=0,sp=0,cn=0,h='';for(let i=0;i<first;i++)h+='<span></span>';
  for(let d=1;d<=n;d++){
    const k=y+'-'+pad(m+1)+'-'+pad(d),p=pct(k);if(p===100)pf++;if(p>0){sp+=p;cn++}
    h+='<button class="cell'+(k===t?' today':'')+(p===100?' full':'')+'" data-cal="'+k+'" data-stagger style="--i:'+d+';--c:'+heat(p)+'"><span class="rg" style="--p:'+p+'"><b>'+d+'</b></span><small>'+(p===100?'★':p?p+'%':'')+'</small></button>';
  }
  document.getElementById('cal').innerHTML='<div class="card" data-stagger style="--i:0"><div class="ch"><button data-cm="-1" aria-label="Previous month">‹</button><h3>'+CM.toLocaleDateString('en-IN',{month:'long',year:'numeric'})+'</h3><button data-cm="1" aria-label="Next month">›</button></div><div class="cg">'+DN.map(x=>'<em>'+x.slice(0,3)+'</em>').join('')+h+'</div></div>'
    + '<p class="meta" data-stagger style="--i:1;padding:0 6px">Tap a date to open its checklist · '+pf+' perfect day'+(pf===1?'':'s')+' this month'+(cn?', average '+Math.round(sp/cn)+'% on active days':'')+'.</p>'
    + planCard(t);
}

const CHEERS=['Kamaal kar diya bhai! Aaj ka har task complete. Consistency hi tumhara superpower hai.','Aaj tumne apne future self ko ek bada gift diya. Interview ke ek step aur kareeb!','Full marks today! Yehi momentum rakhna, offer letter door nahi hai.','Boss level cleared. Ab thoda aaram karo, tumne kamaya hai.'];
function confetti(){
  const c=document.getElementById('cf'),x=c.getContext('2d');
  c.width=innerWidth;c.height=innerHeight;
  const cs=['#ff6b6b','#ffd93d','#4fc79a','#6bc5ff','#c77dff'];
  const P=Array.from({length:180},()=>({x:innerWidth/2,y:innerHeight/2,vx:(Math.random()-.5)*20,vy:Math.random()*-16-4,s:Math.random()*9+4,c:cs[Math.random()*5|0],r:Math.random()*6,vr:(Math.random()-.5)*.4}));
  let f=0;
  (function a(){
    x.clearRect(0,0,c.width,c.height);
    P.forEach(p=>{p.vy+=.38;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);x.restore()});
    if(++f<220)requestAnimationFrame(a);else x.clearRect(0,0,c.width,c.height);
  })();
}
function showGift(){const i=document.getElementById('gi');i.className='gi';i.textContent='🎁';document.getElementById('gm').textContent='Every task for today is done. Tap the gift to open your surprise.';document.getElementById('gift').hidden=false;confetti()}
document.getElementById('gi').onclick=()=>{const i=document.getElementById('gi');if(i.classList.contains('open'))return;i.classList.add('open');
  setTimeout(()=>{i.textContent='🎉';document.getElementById('gm').textContent=CHEERS[Math.random()*CHEERS.length|0]+' Streak: '+streak()+' day'+(streak()===1?'':'s')+'.';confetti()},380)};
document.getElementById('gc').onclick=()=>{document.getElementById('gift').hidden=true};

if(matchMedia('(pointer:fine)').matches){
  const cd=document.getElementById('cd'),cr=document.getElementById('cr');
  let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my,lt=0;
  addEventListener('mousemove',e=>{
    mx=e.clientX;my=e.clientY;
    cd.style.left=mx+'px';cd.style.top=my+'px';
    const now=performance.now();
    if(now-lt>42){
      lt=now;
      const s=document.createElement('i');
      s.className='sp';s.style.left=mx+'px';s.style.top=my+'px';
      s.style.setProperty('--dx',(Math.random()*28-14)+'px');
      s.style.setProperty('--dy',(Math.random()*28-6)+'px');
      document.body.appendChild(s);
      setTimeout(()=>s.remove(),760);
    }
    cr.classList.toggle('big',!!(e.target.closest&&e.target.closest('button,label,input,.cell,.hrow,.tab,.add input,.plan-links a')));
  });
  addEventListener('mousedown',()=>{cr.classList.add('dn');cd.classList.add('click')});
  addEventListener('mouseup',()=>{cr.classList.remove('dn');cd.classList.remove('click')});
  document.addEventListener('mouseleave',()=>{cd.style.opacity=0;cr.style.opacity=0});
  document.addEventListener('mouseenter',()=>{cd.style.opacity=1;cr.style.opacity=.55});
  (function f(){
    rx+=(mx-rx)*.18;ry+=(my-ry)*.18;
    cr.style.left=rx+'px';cr.style.top=ry+'px';
    requestAnimationFrame(f);
  })();
}

/* ============================================================
   PROFESSIONAL SCI-FI BACKGROUND + BIG SOLAR SYSTEM
   ============================================================ */
window.boost3 = ()=>{};

// size values are pixels on a ~1080p screen
const SOLAR_PLANETS = [
  { r:0.10, size:12, color:[168,162,158], speed:0.00036, phase:0.5 },                        // Mercury
  { r:0.15, size:18, color:[244,194,122], speed:0.00023, phase:2.1 },                        // Venus
  { r:0.21, size:22, color:[ 74,158,255], speed:0.00016, phase:4.7 },                        // Earth
  { r:0.27, size:16, color:[224,120, 86], speed:0.00012, phase:1.3 },                        // Mars
  { r:0.36, size:46, color:[216,162,106], speed:0.000075,phase:3.5 },                        // Jupiter
  { r:0.44, size:40, color:[232,200,136], speed:0.000052,phase:5.8, ring:true },             // Saturn
  { r:0.51, size:28, color:[168,220,232], speed:0.000038,phase:0.9 },                        // Uranus
  { r:0.58, size:26, color:[106,143,216], speed:0.000028,phase:2.7 }                         // Neptune
];

function initBackground(){
  const c = document.getElementById('bg3');
  const x = c.getContext('2d');
  if(!x) return;

  let W=0, H=0, DPR=1, last=performance.now(), t=0;
  let mx=0.5, my=0.5, tx=0.5, ty=0.5;
  let stars=[], nodes=[];
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

  function isDark(){
    const r = document.documentElement;
    if(r.dataset.theme === 'dark') return true;
    if(r.dataset.theme === 'light') return false;
    return matchMedia('(prefers-color-scheme:dark)').matches;
  }

  function pal(){
    if(isDark()) return {
      bg: ['#050a12','#070f1b','#0a1626','#0b1a2c'],
      aurora: [
        'rgba(56,189,248,0.11)',
        'rgba(139,92,246,0.10)',
        'rgba(45,212,191,0.08)',
        'rgba(59,130,246,0.09)'
      ],
      star: '#a6b8d4',
      nodeFill: 'rgba(125,211,252,0.85)',
      nodeHalo: 'rgba(125,211,252,0.14)',
      linePrefix: 'rgba(125,211,252,',
      grid: 'rgba(125,211,252,0.028)',
      vignette: 'rgba(2,6,15,0.72)',
      orbitLine: 'rgba(125,211,252,0.06)',
      sunCore: 'rgba(255,240,180,1)',
      sunHalo1: 'rgba(255,210,120,0.55)',
      sunHalo2: 'rgba(255,160,80,0.18)',
      sunHalo3: 'rgba(255,160,80,0)',
      planetAlpha: 0.82
    };
    return {
      bg: ['#f7f9fc','#eff4f9','#e8eef5','#e2e9f2'],
      aurora: [
        'rgba(56,189,248,0.055)',
        'rgba(139,92,246,0.045)',
        'rgba(45,212,191,0.04)',
        'rgba(59,130,246,0.05)'
      ],
      star: '#94a8bf',
      nodeFill: 'rgba(37,120,200,0.8)',
      nodeHalo: 'rgba(37,120,200,0.10)',
      linePrefix: 'rgba(37,120,200,',
      grid: 'rgba(37,120,200,0.022)',
      vignette: 'rgba(255,255,255,0.55)',
      orbitLine: 'rgba(37,120,200,0.13)',
      sunCore: 'rgba(255,225,140,0.98)',
      sunHalo1: 'rgba(255,190,90,0.45)',
      sunHalo2: 'rgba(255,170,80,0.16)',
      sunHalo3: 'rgba(255,170,80,0)',
      planetAlpha: 0.78
    };
  }

  function resize(){
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    c.width  = Math.floor(W * DPR);
    c.height = Math.floor(H * DPR);
    c.style.width  = W + 'px';
    c.style.height = H + 'px';
    x.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
  }

  function build(){
    stars = [];
    const ns = Math.min(200, Math.floor(W * H / 9500));
    for(let i=0;i<ns;i++){
      stars.push({
        x: Math.random()*W,
        y: Math.random()*H,
        z: Math.random(),
        r: Math.random()*1.05 + 0.2,
        tw: Math.random()*Math.PI*2,
        sp: 0.5 + Math.random()
      });
    }
    nodes = [];
    const nn = Math.min(55, Math.max(24, Math.floor(W * H / 20000)));
    for(let i=0;i<nn;i++){
      nodes.push({
        x: Math.random()*W,
        y: Math.random()*H,
        vx: (Math.random()-0.5) * 0.15,
        vy: (Math.random()-0.5) * 0.15,
        r: Math.random()*1.3 + 0.7,
        pulse: Math.random()*Math.PI*2
      });
    }
  }

  function drawBg(p){
    const g = x.createLinearGradient(0, 0, W*0.35, H);
    g.addColorStop(0.00, p.bg[0]);
    g.addColorStop(0.42, p.bg[1]);
    g.addColorStop(0.74, p.bg[2]);
    g.addColorStop(1.00, p.bg[3]);
    x.fillStyle = g;
    x.fillRect(0,0,W,H);
  }

  function drawAurora(p){
    const blobs = [
      { ax:0.20, ay:0.24, ar:0.44, sp: 0.00003,  c:p.aurora[0] },
      { ax:0.80, ay:0.34, ar:0.46, sp:-0.000025, c:p.aurora[1] },
      { ax:0.52, ay:0.80, ar:0.52, sp: 0.00002,  c:p.aurora[2] },
      { ax:0.14, ay:0.86, ar:0.40, sp:-0.00003,  c:p.aurora[3] }
    ];
    blobs.forEach(b=>{
      const cx = W * (b.ax + Math.sin(t * b.sp + b.ax*10) * 0.045) + (mx-0.5) * 40;
      const cy = H * (b.ay + Math.cos(t * b.sp*1.3 + b.ay*8) * 0.035) + (my-0.5) * 40;
      const r  = Math.max(W, H) * b.ar;
      const g  = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, b.c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.beginPath();
      x.arc(cx, cy, r, 0, Math.PI*2);
      x.fill();
    });
  }

  function drawGrid(p){
    const cell = 88;
    const drift = (t * 0.00002) % cell;
    x.strokeStyle = p.grid;
    x.lineWidth = 1;
    x.beginPath();
    for(let gx = -drift; gx < W; gx += cell){ x.moveTo(gx, 0); x.lineTo(gx, H); }
    for(let gy = -drift; gy < H; gy += cell){ x.moveTo(0, gy); x.lineTo(W, gy); }
    x.stroke();
  }

  function drawStars(p){
    stars.forEach(s=>{
      const px = (mx-0.5) * (16 + s.z*50);
      const py = (my-0.5) * (16 + s.z*50);
      const tw = 0.5 + 0.5 * Math.sin(t * 0.001 * s.sp + s.tw);
      x.globalAlpha = (0.16 + tw*0.65) * (0.35 + s.z*0.65);
      x.fillStyle = p.star;
      x.beginPath();
      x.arc(s.x + px, s.y + py, s.r * (0.5 + s.z*0.85), 0, Math.PI*2);
      x.fill();
    });
    x.globalAlpha = 1;
  }

  function drawConstellation(p){
    for(const n of nodes){
      n.x += n.vx; n.y += n.vy;
      if(n.x < 0 || n.x > W) n.vx *= -1;
      if(n.y < 0 || n.y > H) n.vy *= -1;
      n.x = Math.max(0, Math.min(W, n.x));
      n.y = Math.max(0, Math.min(H, n.y));
    }
    const maxD = Math.min(170, Math.max(110, W*0.24));
    const maxD2 = maxD * maxD;
    x.lineWidth = 0.7;
    for(let i=0;i<nodes.length;i++){
      const a = nodes[i];
      for(let j=i+1;j<nodes.length;j++){
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx*dx + dy*dy;
        if(d2 > maxD2) continue;
        const d = Math.sqrt(d2);
        const alpha = (1 - d/maxD) * 0.16;
        x.strokeStyle = p.linePrefix + alpha.toFixed(3) + ')';
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(b.x, b.y);
        x.stroke();
      }
    }
    for(const n of nodes){
      const pulse = 0.55 + 0.45 * Math.sin(t * 0.0018 + n.pulse);
      x.fillStyle = p.nodeHalo;
      x.globalAlpha = pulse;
      x.beginPath();
      x.arc(n.x, n.y, n.r * 5, 0, Math.PI*2);
      x.fill();
      x.fillStyle = p.nodeFill;
      x.globalAlpha = 0.7 + pulse * 0.3;
      x.beginPath();
      x.arc(n.x, n.y, n.r, 0, Math.PI*2);
      x.fill();
    }
    x.globalAlpha = 1;
  }

  /* -------- BIG SOLAR SYSTEM: orbits fill the viewport -------- */
  function drawSolarSystem(p){
    const cx = W * 0.5 + (mx - 0.5) * 24;
    const cy = H * 0.5 + (my - 0.5) * 24;

    // Orbits span ~92% of width, ~84% of height
    const rx = W * 0.46;
    const ry = H * 0.42;
    const ORBIT_NORM = 0.58;        // outermost planet becomes radius 1.0
    const sizeBase = Math.min(W, H) / 1000;
    const sunR = Math.min(W, H) * 0.035;

    // Wide soft glow behind everything
    const glow = x.createRadialGradient(cx, cy, 0, cx, cy, sunR * 11);
    glow.addColorStop(0,   p.sunHalo1);
    glow.addColorStop(0.32,p.sunHalo2);
    glow.addColorStop(1,   p.sunHalo3);
    x.fillStyle = glow;
    x.beginPath();
    x.arc(cx, cy, sunR * 11, 0, Math.PI*2);
    x.fill();

    // Orbit rings (single batched stroke)
    x.beginPath();
    SOLAR_PLANETS.forEach(pl => {
      const n = pl.r / ORBIT_NORM;
      x.ellipse(cx, cy, n * rx, n * ry, 0, 0, Math.PI*2);
    });
    x.strokeStyle = p.orbitLine;
    x.lineWidth = 1;
    x.stroke();

    // Sun core
    x.fillStyle = p.sunCore;
    x.beginPath();
    x.arc(cx, cy, sunR, 0, Math.PI*2);
    x.fill();

    // Planets — depth sorted
    const drawList = SOLAR_PLANETS.map(pl => {
      const n = pl.r / ORBIT_NORM;
      const angle = t * pl.speed + pl.phase;
      const px = cx + Math.cos(angle) * n * rx;
      const py = cy + Math.sin(angle) * n * ry;
      const depth = Math.sin(angle);
      return { pl, px, py, depth };
    }).sort((a, b) => a.depth - b.depth);

    drawList.forEach(({ pl, px, py, depth }) => {
      const size = pl.size * sizeBase;
      const bright = 0.62 + (depth + 1) * 0.19;

      // Planet glow
      const ga = 0.22 * bright;
      const g = x.createRadialGradient(px, py, 0, px, py, size * 3);
      g.addColorStop(0, `rgba(${pl.color.join(',')},${ga})`);
      g.addColorStop(1, `rgba(${pl.color.join(',')},0)`);
      x.fillStyle = g;
      x.beginPath();
      x.arc(px, py, size * 3, 0, Math.PI*2);
      x.fill();

      // Saturn's ring — back half
      if(pl.ring){
        x.strokeStyle = `rgba(${pl.color.join(',')},${0.36 * bright})`;
        x.lineWidth = Math.max(1.5, size * 0.30);
        x.beginPath();
        x.ellipse(px, py, size * 2.2, size * 0.85, -0.35, Math.PI, Math.PI*2);
        x.stroke();
      }

      // Planet body
      x.fillStyle = `rgba(${pl.color.join(',')},${p.planetAlpha * bright})`;
      x.beginPath();
      x.arc(px, py, size, 0, Math.PI*2);
      x.fill();

      // Saturn's ring — front half
      if(pl.ring){
        x.strokeStyle = `rgba(${pl.color.join(',')},${0.52 * bright})`;
        x.lineWidth = Math.max(1.5, size * 0.30);
        x.beginPath();
        x.ellipse(px, py, size * 2.2, size * 0.85, -0.35, 0, Math.PI);
        x.stroke();
      }
    });
  }

  function drawVignette(p){
    const g = x.createRadialGradient(
      W*0.5, H*0.5, Math.min(W,H)*0.32,
      W*0.5, H*0.5, Math.max(W,H)*0.72
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, p.vignette);
    x.fillStyle = g;
    x.fillRect(0,0,W,H);
  }

  function frame(now){
    const dt = Math.min(64, now - last);
    last = now;
    t += dt;
    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;

    const p = pal();
    x.clearRect(0,0,W,H);
    drawBg(p);
    drawAurora(p);
    drawGrid(p);
    drawStars(p);
    drawConstellation(p);
    drawSolarSystem(p);
    drawVignette(p);

    requestAnimationFrame(frame);
  }

  resize();
  addEventListener('resize', resize);
  addEventListener('mousemove', e=>{
    tx = e.clientX / innerWidth;
    ty = e.clientY / innerHeight;
  });

  if(reduced){
    const p = pal();
    drawBg(p); drawAurora(p); drawGrid(p); drawStars(p);
    drawConstellation(p); drawSolarSystem(p); drawVignette(p);
    return;
  }
  requestAnimationFrame(frame);
}

/* ============ BOOT ============ */
renderCal();
moveIndicator('cal');
setTimeout(()=>{document.getElementById('cal').classList.add('entering');setTimeout(()=>document.getElementById('cal').classList.remove('entering'),720)},50);
initBackground();
setInterval(tick,1000);
