// ---- Кейіпкерлер: [аты, жынысы(m/f), ерекше?] ----
const ST=[["Ayas","m"],["Minara","f"],["Asima","f"],["Hazis","m"],["Damu","f"],["Olzhas","m"],["Lazat","f"],["Yerzhanat","m"],["Ares","m"],["Marhulan","m",1]];
const PAL=[["#3b2a20","#e0555a"],["#222","#4aa3e0"],["#7a4a1c","#5cc48a"],["#b5651d","#a66ee0"],["#111","#e0a43a"],["#5a3a2a","#3ac0c0"],["#c0392b","#e07ab0"],["#2c2c54","#8bc34a"],["#8b0000","#555"],["#f1c40f","#222"]];
const SP={m:["..hhhh..",".hhhhhh.",".hssssh.",".sessse.",".ssssss.","..ssss..",".cccccc.","cccccccc","s.cccc.s","..c..c.."],
f:["..hhhb..",".hhhhhh.","hhsssshh","hsessesh","hssssssh","h.ssss.h","hcccccch","hcccccch","h.cccc.h","..c..c.."]};
const PW="1817";
function av(i){const[,g,v]=ST[i],[h,c]=PAL[i],r=SP[g].slice();if(v)r[0]="y.yyyy.y";
const col={h,c,s:"#f2c9a0",e:"#111",b:"#ff6bb0",y:"#ffd54a"};let o="";
r.forEach((row,y)=>[...row].forEach((k,x)=>{if(k!=".")o+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${col[k]}"/>`}));
return`<svg viewBox="0 0 8 10">${o}</svg>`}
const nm=i=>ST[i][2]?`<b>${ST[i][0]}</b>`:ST[i][0];
// ---- Дыбыс ----
let AC;function snd(t){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
(t=="ok"?[660,880]:t=="no"?[220,150]:[500]).forEach((hz,i)=>{const o=AC.createOscillator(),g=AC.createGain();
o.type=t=="no"?"sawtooth":"square";o.frequency.value=hz;g.gain.value=.04;o.connect(g);g.connect(AC.destination);
const s=AC.currentTime+i*.1;o.start(s);o.stop(s+(t=="c"?.05:.1))})}catch(e){}}
document.addEventListener("click",e=>{if(e.target.closest("button,.c"))snd("c")});
// ---- Пәндер ----
const SUBJECTS=[
{id:"cs",n:"💻 Компьютерлік инженерия тәжірибесі",d:"C++ бағдарламалау, емтиханға дайындық",tp:TP_CS,ck:CK_CS,ready:true,codey:true},
{id:"hist",n:"📜 Қазақстан тарихы",d:"МЕК ауызша емтихан сұрақтары (1-75 тақырып, толық база)",tp:TP_HIST,ck:{},ready:true,codey:false},
{id:"ru",n:"🇷🇺 Орыс тілі",d:"Оқылым мәтіндері + грамматика (топтың нақты материалдарынан)",tp:TP_RU,ck:{},ready:true,codey:false}
];
// ---- Күй ----
const A=document.getElementById("app");let me,qs=[],ix=0,sc=0,wr=[],mode="",TP=[],CK={},curSub=null,curCodey=true,streak=0;
const key=()=>"study_"+ST[me][0]+"_"+(curSub||"x"),ld=()=>{try{return JSON.parse(localStorage.getItem(key())||"{}")}catch(e){return{}}};
const sv=d=>{try{localStorage.setItem(key(),JSON.stringify(d))}catch(e){}};
const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
function home(){if(window.coopClose)coopClose();A.innerHTML=`<h1>群聊工程师的网站 🚀</h1><p class="s">Өз кейіпкеріңді таңда (алдымен кейіпкер, сосын пән)</p>`;const g=E("div","g");
ST.forEach((s,i)=>{const c=E("div","c"+(s[2]?" me":""),av(i)+`<div>${nm(i)}</div>`);c.addEventListener("click",()=>pick(i));g.appendChild(c)});A.appendChild(g)}
function pick(i){if(!ST[i][2]){me=i;return subjects()}
const ov=E("div","ov","<div><p>🔒 Құпиясөзді енгіз</p><input id='pw' type='password' inputmode='numeric'><p id='pe' class='t'></p><button id='go'>Кіру</button><button id='cx' class='r'>Болдырмау</button></div>");
document.body.appendChild(ov);const inp=ov.querySelector("#pw");inp.focus();
ov.addEventListener("click",e=>{if(e.target===ov)ov.remove()});
const go=()=>{if(inp.value===PW){ov.remove();me=i;subjects()}else{snd("no");ov.querySelector("#pe").textContent="Қате құпиясөз"}};
ov.querySelector("#go").onclick=go;ov.querySelector("#cx").onclick=()=>ov.remove();inp.onkeydown=e=>{if(e.key=="Enter")go()}}
function subjects(){if(window.coopClose)coopClose();curSub=null;A.innerHTML=head()+`<h1>Пәнді таңда</h1>`;
const g=E("div","g");
SUBJECTS.forEach(s=>{const c=E("div","c",`<div style="font-size:28px">${s.n.split(" ")[0]}</div><div>${s.n.replace(/^\S+\s/,"")}${s.ready?"":" 🔧"}</div><div class="t">${s.d}</div>`);
c.addEventListener("click",()=>{if(!s.ready)return subjectSoon(s);curSub=s.id;TP=s.tp;CK=s.ck;curCodey=!!s.codey;menu()});g.appendChild(c)});A.appendChild(g)}
function subjectSoon(s){A.innerHTML=head()+`<h1>${s.n}</h1><div class="q" style="text-align:center">🛠 ${s.d}<br><span class="t">Бұл бөлім жақында қосылады.</span></div>`;
const b=E("button","r","← Пәндерге оралу");b.onclick=subjects;A.appendChild(b)}
function head(){const subLine=curSub?`<div class="t"><a href="#" id="chsub" onclick="event.preventDefault();subjects()" style="color:#8d93a8">пәнді ауыстыру</a> · ${SUBJECTS.find(x=>x.id==curSub).n}</div>`:"";
return`<div class="top">${av(me)}<div>${nm(me)}<div class="t"><a href="#" id="sw" onclick="event.preventDefault();home()" style="color:#8d93a8">кейіпкерді ауыстыру</a></div>${subLine}</div></div>`}
function menu(){if(window.coopClose)coopClose();const d=ld(),b=d.best||{},w=d.wrong||[];const done=Object.keys(b).length;
const batchNote=curSub=="hist"?`<p class="s">📚 Барлық ${TP.length} тақырып толық жүктелген (толық теория + жазбаша МЕК + тест).</p>`:"";
A.innerHTML=head()+`<h1>Тақырыпты таңда</h1>${batchNote}<div class="t">Сен аяқтаған тақырыптар: ${done}/${TP.length}</div><div class="bar"><i style="width:${TP.length?done/TP.length*100:0}%"></i></div>`;
const r=E("div","row");const add=(t,f,c)=>{const x=E("button",c||"",t);x.onclick=f;r.appendChild(x)};
add("▶ Барлығы (ретімен)",()=>start(TP.map(t=>t.id)));add("🎮 联机自习室 (2 ойыншы)",coopMenu);add("⚔ PK (онлайн)",pkMenu);if(w.length)add(`❌ Қателерді қайталау (${w.length})`,startW,"r");A.appendChild(r);
TP.forEach(t=>{const c=E("div","q",`<b>${t.n}</b><div class="t">${t.it.length} тапсырма/сұрақ · ${t.th.length} теория бөлімі${b[t.id]!=null?" · үздік "+b[t.id]+"%":""}</div>`);
const x=E("button","","📖 Теория"),y=E("button","","▶ Бастау");x.onclick=()=>theory(t);y.onclick=()=>start([t.id]);c.append(x,y);A.appendChild(c)})}
function theory(t){let i=0, showAll=false;
function render(){
const prog = showAll ? 100 : (i+1)/t.th.length*100;
const subTitle = showAll ? `📖 Толық теория (${t.th.length} бөлім)` : `📖 Теориялық база · ${i+1}/${t.th.length}`;
A.innerHTML=head()+`<h1>${t.n}</h1><div class="bar"><i style="width:${prog}%"></i></div><div class="q"><div class="top" style="margin-bottom:4px"><div class="t">${subTitle} · <span style="color:#6c8cff">сөйлемді басып аудар</span></div><button id="tall" style="margin-left:auto;padding:4px 10px;font-size:12px">${showAll?"📑 Беттеп оқу":"📜 Толық бір бетте"}</button></div><div id="tc" style="white-space:pre-wrap;margin-top:6px"></div></div><div class="row" id="tn"></div>`;
document.getElementById("tall").onclick=()=>{showAll=!showAll;render()};
const tc=document.getElementById("tc");
if(showAll){
  tc.textContent=t.th.map(s=>s[0]=="@"?s.slice(1):s).join("\n\n");
}else{
  const s=t.th[i];tc.textContent=s[0]=="@"?s.slice(1):s;
}
if(window.makeTranslatable && !curCodey) window.makeTranslatable(tc);
const nav=document.getElementById("tn");
if(!showAll && i>0){const p=E("button","r","← Алдыңғы");p.onclick=()=>{i--;render()};nav.appendChild(p)}
if(!showAll && i<t.th.length-1){const n=E("button","","Келесі →");n.onclick=()=>{i++;render()};nav.appendChild(n)}
else{const go=E("button","","⚔ Бастау (тестілеу)");go.onclick=()=>start([t.id]);const m=E("button","r","← Мәзір");m.onclick=menu;nav.append(go,m)}}
render()}
function start(ids){mode=ids.length>1?"all":ids[0];qs=[];TP.filter(t=>ids.includes(t.id)).forEach(t=>t.it.forEach((q,i)=>qs.push({t,q,id:t.id+":"+i})));ix=0;sc=0;wr=[];streak=0;show()}
function startW(){const w=ld().wrong||[];mode="W";qs=[];TP.forEach(t=>t.it.forEach((q,i)=>{if(w.includes(t.id+":"+i))qs.push({t,q,id:t.id+":"+i})}));ix=0;sc=0;wr=[];streak=0;show()}
function show(){if(ix>=qs.length)return end();const{t,q,id}=qs[ix];
const streakTag=streak>=2?`<span class="t" style="margin-left:8px">🔥×${streak}</span>`:"";
A.innerHTML=head()+`<div class="top"><span class="t">${t.n}</span>${streakTag}<span class="t" style="margin-left:auto">${ix+1}/${qs.length}</span></div><div class="bar"><i style="width:${ix/qs.length*100}%"></i></div><div class="q"><div class="t">${q[0]=="w"?"📝 Тапсырма":"❓ Сұрақ"} · <span style="color:#6c8cff">сөйлемді басып аудар</span></div><div id="qt" style="white-space:pre-wrap"></div><div id="an"></div><div id="ex" class="e"></div></div><div id="nx"></div>`;
document.getElementById("qt").textContent=q[1];const an=document.getElementById("an");
if(q[0]=="q"){const L=q[2];sh(L.map((x,i)=>[x,i])).forEach(([x,i])=>{const b=E("button","o");b.textContent=x;b.onclick=()=>{[...an.children].forEach(y=>y.disabled=true);
if(i===0){b.classList.add("ok");sc++;streak++;snd("ok")}else{b.classList.add("no");streak=0;snd("no");[...an.children].find(y=>y.textContent===L[0]).classList.add("ok");wr.push(id)}
if(q[3])document.getElementById("ex").textContent=q[3];nx()};an.appendChild(b)})}
else if(CK[id])codeUI(an,q,id);
else{const ta=E("textarea");ta.rows=6;ta.placeholder="Жауабыңды осында жаз (бұл тексерілмейді, өзің үшін)...";
const b=E("button","","👁 Жауапты көру");
an.append(E("p","t","Алдымен өзің жаз, сосын эталон жауаппен салыстыр:"),ta,E("div"),b);
b.onclick=()=>{ta.disabled=true;b.disabled=true;const box=E("div");
if(ta.value.trim()){box.append(E("div","t","✍️ Сенің жауабың:"));const mine=E(curCodey?"pre":"div",curCodey?"":"ans");mine.style.borderColor="#6c8cff";mine.textContent=ta.value;box.appendChild(mine)}
box.append(E("div","t","✅ Эталон жауап:"));const p=E(curCodey?"pre":"div",curCodey?"":"ans");p.textContent=q[2];box.appendChild(p);
const y=E("button","","✅ Дұрыс жаздым"),n=E("button","r","❌ Қателестім");
y.onclick=()=>{sc++;streak++;snd("ok");next()};n.onclick=()=>{wr.push(id);streak=0;snd("no");next()};an.append(box,E("div","t","Өзің дұрыс жаздың ба?"),y,n)}}}
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"").replace(/\s+/g,"");
function codeUI(an,q,id){an.innerHTML=`<p class="t">Кодты осы жерге жаз (C++). Сайт кодты іске қоспайды, тек қажетті бөліктердің бар-жоғын тексереді.</p>`;
const ta=E("textarea");ta.rows=11;ta.spellcheck=false;ta.autocapitalize="off";ta.setAttribute("autocorrect","off");
ta.onkeydown=e=>{if(e.key=="Tab"){e.preventDefault();ta.setRangeText("    ",ta.selectionStart,ta.selectionEnd,"end")}};
const res=E("div","e"),chk=E("button","","✔ Тексеру"),giv=E("button","r","👁 Жауапты көру"),run=E("button","","▶ Нақты іске қосу (онлайн)");
const box=E("div");let done=false;
const ref=ok=>{done=true;ta.disabled=chk.disabled=giv.disabled=true;box.append(E("div","t",ok?"🎉 Дұрыс! Эталон шешіммен салыстыр:":"Дұрыс шешім:"));const p=E("pre");p.textContent=q[2];box.appendChild(p);nx()};
chk.onclick=()=>{if(done)return;const c=strip(ta.value),L=CK[id].map(([l,r])=>[l,typeof r=="function"?r(c):r.test(c)]);
L.push(["{ } және ( ) жақшалар жұп",c.split("{").length==c.split("}").length&&c.split("(").length==c.split(")").length]);
res.innerHTML=L.map(x=>(x[1]?"✅ ":"❌ ")+esc(x[0])).join("<br>");
if(L.every(x=>x[1])){sc++;streak++;snd("ok");ref(true)}else{streak=0;snd("no")}};
giv.onclick=()=>{if(done)return;wr.push(id);streak=0;snd("no");ref(false)};
run.onclick=()=>window.open("https://www.onlinegdb.com/online_c++_compiler","_blank");
an.append(ta,E("div"),chk,giv,run,res,box)}
function nx(){const b=E("button","","Келесі →");b.onclick=next;document.getElementById("nx").appendChild(b)}
function next(){ix++;show()}
function end(){const p=Math.round(sc/qs.length*100),d=ld();d.best=d.best||{};if(mode!="W"&&mode!="all"&&(d.best[mode]==null||p>d.best[mode]))d.best[mode]=p;
const w=new Set(d.wrong||[]);qs.forEach(x=>w.delete(x.id));wr.forEach(i=>w.add(i));d.wrong=[...w];sv(d);victory(p>=50);
A.innerHTML=head()+`<h1>${p>=80?"🎉 Керемет!":p>=50?"👍 Жақсы, жалғастыр!":"💪 Қайта көрейік!"}</h1><div class="q" style="text-align:center"><div style="font-size:28px">${sc} / ${qs.length} (${p}%)</div></div>`;
const b=E("button","","Мәзір");b.onclick=menu;A.appendChild(b)}
home();
