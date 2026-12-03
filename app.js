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
{id:"cs",n:"💻 Компьютерлік инженерия тәжірибесі",d:"C++ бағдарламалау, емтиханға дайындық",tp:TP_CS,ck:CK_CS,ready:true},
{id:"hist",n:"📜 Қазақстан тарихы",d:"МЕК ауызша емтихан сұрақтары (1-10 тақырып)",tp:TP_HIST,ck:{},ready:true},
{id:"ru",n:"🇷🇺 Орыс тілі",d:"Дайындалуда... / 制作中...",tp:[],ck:{},ready:false}
];
// ---- Күй ----
const A=document.getElementById("app");let me,qs=[],ix=0,sc=0,wr=[],mode="",TP=[],CK={},curSub=null;
const key=()=>"study_"+ST[me][0]+"_"+(curSub||"x"),ld=()=>{try{return JSON.parse(localStorage.getItem(key())||"{}")}catch(e){return{}}};
const sv=d=>{try{localStorage.setItem(key(),JSON.stringify(d))}catch(e){}};
const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
function home(){A.innerHTML=`<h1>群聊工程师的网站 🚀</h1><p class="s">Өз кейіпкеріңді таңда (алдымен кейіпкер, сосын пән)</p>`;const g=E("div","g");
ST.forEach((s,i)=>{const c=E("div","c"+(s[2]?" me":""),av(i)+`<div>${nm(i)}</div>`);c.addEventListener("click",()=>pick(i));g.appendChild(c)});A.appendChild(g)}
function pick(i){if(!ST[i][2]){me=i;return subjects()}
const ov=E("div","ov","<div><p>🔒 Құпиясөзді енгіз</p><input id='pw' type='password' inputmode='numeric'><p id='pe' class='t'></p><button id='go'>Кіру</button><button id='cx' class='r'>Болдырмау</button></div>");
document.body.appendChild(ov);const inp=ov.querySelector("#pw");inp.focus();
const go=()=>{if(inp.value===PW){ov.remove();me=i;subjects()}else{snd("no");ov.querySelector("#pe").textContent="Қате құпиясөз"}};
ov.querySelector("#go").onclick=go;ov.querySelector("#cx").onclick=()=>ov.remove();inp.onkeydown=e=>{if(e.key=="Enter")go()}}
function subjects(){curSub=null;A.innerHTML=head()+`<h1>Пәнді таңда</h1>`;const g=E("div","g");
SUBJECTS.forEach(s=>{const c=E("div","c",`<div style="font-size:28px">${s.n.split(" ")[0]}</div><div>${s.n.replace(/^\S+\s/,"")}${s.ready?"":" 🔧"}</div><div class="t">${s.d}</div>`);
c.addEventListener("click",()=>{if(!s.ready)return subjectSoon(s);curSub=s.id;TP=s.tp;CK=s.ck;menu()});g.appendChild(c)});A.appendChild(g)}
function subjectSoon(s){A.innerHTML=head()+`<h1>${s.n}</h1><div class="q" style="text-align:center">🛠 ${s.d}<br><span class="t">Бұл бөлім жақында қосылады.</span></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();home()};const b=E("button","r","← Пәндерге оралу");b.onclick=subjects;A.appendChild(b)}
function head(){const subLine=curSub?`<div class="t"><a href="#" id="chsub" style="color:#8d93a8">пәнді ауыстыру</a> · ${SUBJECTS.find(x=>x.id==curSub).n}</div>`:"";
setTimeout(()=>{const l=document.getElementById("chsub");if(l)l.onclick=e=>{e.preventDefault();subjects()}},0);
return`<div class="top">${av(me)}<div>${nm(me)}<div class="t"><a href="#" id="sw" style="color:#8d93a8">кейіпкерді ауыстыру</a></div>${subLine}</div></div>`}
function menu(){const d=ld(),b=d.best||{},w=d.wrong||[];A.innerHTML=head()+`<h1>Тақырыпты таңда</h1>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();home()};
const r=E("div","row");const add=(t,f,c)=>{const x=E("button",c||"",t);x.onclick=f;r.appendChild(x)};
add("▶ Барлығы (ретімен)",()=>start(TP.map(t=>t.id)));add("⚔ PK (онлайн)",pkMenu);if(w.length)add(`❌ Қателерді қайталау (${w.length})`,startW,"r");A.appendChild(r);
TP.forEach(t=>{const c=E("div","q",`<b>${t.n}</b><div class="t">${t.it.length} тапсырма/сұрақ${b[t.id]!=null?" · үздік "+b[t.id]+"%":""}</div>`);
const x=E("button","","📖 Теория"),y=E("button","","▶ Бастау");x.onclick=()=>theory(t);y.onclick=()=>start([t.id]);c.append(x,y);A.appendChild(c)})}
function theory(t){A.innerHTML=head()+`<h1>${t.n}</h1><div class="q"><b>Теориялық база</b></div>`;A.querySelector("#sw").onclick=e=>{e.preventDefault();home()};
t.th.forEach(s=>{const d=E(s[0]=="@"?"pre":"q");d.textContent=s[0]=="@"?s.slice(1):s;if(s[0]!="@")d.style.whiteSpace="pre-wrap";A.appendChild(d)});
const a=E("button","","▶ Бастау"),b=E("button","r","← Мәзір");a.onclick=()=>start([t.id]);b.onclick=menu;A.append(a,b)}
function start(ids){mode=ids.length>1?"all":ids[0];qs=[];TP.filter(t=>ids.includes(t.id)).forEach(t=>t.it.forEach((q,i)=>qs.push({t,q,id:t.id+":"+i})));ix=0;sc=0;wr=[];show()}
function startW(){const w=ld().wrong||[];mode="W";qs=[];TP.forEach(t=>t.it.forEach((q,i)=>{if(w.includes(t.id+":"+i))qs.push({t,q,id:t.id+":"+i})}));ix=0;sc=0;wr=[];show()}
function show(){if(ix>=qs.length)return end();const{t,q,id}=qs[ix];
A.innerHTML=head()+`<div class="top"><span class="t">${t.n}</span><span class="t" style="margin-left:auto">${ix+1}/${qs.length}</span></div><div class="bar"><i style="width:${ix/qs.length*100}%"></i></div><div class="q"><div class="t">${q[0]=="w"?"📝 Тапсырма":"❓ Сұрақ"}</div><div id="qt" style="white-space:pre-wrap"></div><div id="an"></div><div id="ex" class="e"></div></div><div id="nx"></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();home()};
document.getElementById("qt").textContent=q[1];const an=document.getElementById("an");
if(q[0]=="q"){const L=q[2];sh(L.map((x,i)=>[x,i])).forEach(([x,i])=>{const b=E("button","o");b.textContent=x;b.onclick=()=>{[...an.children].forEach(y=>y.disabled=true);
if(i===0){b.classList.add("ok");sc++;snd("ok")}else{b.classList.add("no");snd("no");[...an.children].find(y=>y.textContent===L[0]).classList.add("ok");wr.push(id)}
if(q[3])document.getElementById("ex").textContent=q[3];nx()};an.appendChild(b)})}
else if(CK[id])codeUI(an,q,id);
else{an.innerHTML=`<p class="t">Алдымен қағазға жаз, сосын жауапты аш</p>`;const b=E("button","","Жауапты көру");an.appendChild(b);
b.onclick=()=>{an.innerHTML="";const p=E("pre");p.textContent=q[2];const y=E("button","","✅ Дұрыс жаздым"),n=E("button","r","❌ Қателестім");
y.onclick=()=>{sc++;snd("ok");next()};n.onclick=()=>{wr.push(id);snd("no");next()};an.append(p,E("div","t","Өзің дұрыс жаздың ба?"),y,n)}}}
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
if(L.every(x=>x[1])){sc++;snd("ok");ref(true)}else snd("no")};
giv.onclick=()=>{if(done)return;wr.push(id);snd("no");ref(false)};
run.onclick=()=>window.open("https://www.onlinegdb.com/online_c++_compiler","_blank");
an.append(ta,E("div"),chk,giv,run,res,box)}
function nx(){const b=E("button","","Келесі →");b.onclick=next;document.getElementById("nx").appendChild(b)}
function next(){ix++;show()}
function end(){const p=Math.round(sc/qs.length*100),d=ld();d.best=d.best||{};if(mode!="W"&&mode!="all"&&(d.best[mode]==null||p>d.best[mode]))d.best[mode]=p;
const w=new Set(d.wrong||[]);qs.forEach(x=>w.delete(x.id));wr.forEach(i=>w.add(i));d.wrong=[...w];sv(d);victory(p>=50);
A.innerHTML=head()+`<h1>${p>=80?"🎉 Керемет!":p>=50?"👍 Жақсы, жалғастыр!":"💪 Қайта көрейік!"}</h1><div class="q" style="text-align:center"><div style="font-size:28px">${sc} / ${qs.length} (${p}%)</div></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();home()};const b=E("button","","Мәзір");b.onclick=menu;A.appendChild(b)}
home();
