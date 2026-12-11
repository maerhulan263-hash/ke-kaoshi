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
{id:"cs",n:"💻 计算机工程实践",d:"C++ 编程练习 · 与考试无关，没有考题，学不学自行决定",tp:TP_CS,ck:CK_CS,ready:true,codey:true},
{id:"hist",n:"📜 哈萨克斯坦历史",d:"与考试相关 · 建议学习 · 根据考题整理，共75个题目，附完整答案",tp:TP_HIST,ck:{},ready:true,codey:false},
{id:"ru",n:"🇷🇺 俄语",d:"与考试相关 · 建议学习 · 阅读文本 + 语法（来自小组真实材料）",tp:TP_RU,ck:{},ready:true,codey:false}
];
// ---- Күй ----
const A=document.getElementById("app");let me,qs=[],ix=0,sc=0,wr=[],mode="",TP=[],CK={},curSub=null,curCodey=true,streak=0;
const key=()=>"study_"+ST[me][0]+"_"+(curSub||"x"),ld=()=>{try{return JSON.parse(localStorage.getItem(key())||"{}")}catch(e){return{}}};
const sv=d=>{try{localStorage.setItem(key(),JSON.stringify(d))}catch(e){}};
const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
function pick(i){if(!ST[i][2]){me=i;return subjects()}
const ov=E("div","ov","<div><p>🔒 请输入密码</p><input id='pw' type='password' inputmode='numeric'><p id='pe' class='t'></p><button id='go'>进入</button><button id='cx' class='r'>取消</button></div>");
document.body.appendChild(ov);const inp=ov.querySelector("#pw");inp.focus();
ov.addEventListener("click",e=>{if(e.target===ov)ov.remove()});
const go=()=>{if(inp.value===PW){ov.remove();me=i;subjects()}else{snd("no");ov.querySelector("#pe").textContent="密码错误"}};
ov.querySelector("#go").onclick=go;ov.querySelector("#cx").onclick=()=>ov.remove();inp.onkeydown=e=>{if(e.key=="Enter")go()}}
function theory(t){let i=0;
function render(){A.innerHTML=head()+`<h1>${t.n}</h1><div class="bar"><i style="width:${(i+1)/t.th.length*100}%"></i></div><div class="q"><div class="t">📖 理论资料 · ${i+1}/${t.th.length}</div><div id="tc" style="white-space:pre-wrap;margin-top:6px"></div></div><div class="row" id="tn"></div>`;
const s=t.th[i];document.getElementById("tc").textContent=s[0]=="@"?s.slice(1):s;
const nav=document.getElementById("tn");
if(i>0){const p=E("button","r","← 上一页");p.onclick=()=>{i--;render()};nav.appendChild(p)}
if(i<t.th.length-1){const n=E("button","","下一页 →");n.onclick=()=>{i++;render()};nav.appendChild(n)}
else{const go=E("button","","⚔ 开始测试");go.onclick=()=>start([t.id]);const m=E("button","r","← 菜单");m.onclick=menu;nav.append(go,m)}}
render()}
function start(ids){mode=ids.length>1?"all":ids[0];qs=[];TP.filter(t=>ids.includes(t.id)).forEach(t=>t.it.forEach((q,i)=>qs.push({t,q,id:t.id+":"+i})));ix=0;sc=0;wr=[];streak=0;show()}
function startW(){const w=ld().wrong||[];mode="W";qs=[];TP.forEach(t=>t.it.forEach((q,i)=>{if(w.includes(t.id+":"+i))qs.push({t,q,id:t.id+":"+i})}));ix=0;sc=0;wr=[];streak=0;show()}
function show(){if(ix>=qs.length)return end();const{t,q,id}=qs[ix];
const streakTag=streak>=2?`<span class="t" style="margin-left:8px">🔥×${streak}</span>`:"";
A.innerHTML=head()+`<div class="top"><span class="t">${t.n}</span>${streakTag}<span class="t" style="margin-left:auto">${ix+1}/${qs.length}</span></div><div class="bar"><i style="width:${ix/qs.length*100}%"></i></div><div class="q"><div class="t">${q[0]=="w"?"📝 任务":"❓ 题目"}</div><div id="qt" style="white-space:pre-wrap"></div><div id="an"></div><div id="ex" class="e"></div></div><div id="nx"></div>`;
document.getElementById("qt").textContent=q[1];const an=document.getElementById("an");
if(q[0]=="q"){const L=q[2];sh(L.map((x,i)=>[x,i])).forEach(([x,i])=>{const b=E("button","o");b.textContent=x;b.onclick=()=>{[...an.children].forEach(y=>y.disabled=true);
if(i===0){b.classList.add("ok");sc++;streak++;snd("ok")}else{b.classList.add("no");streak=0;snd("no");[...an.children].find(y=>y.textContent===L[0]).classList.add("ok");wr.push(id)}
if(q[3])document.getElementById("ex").textContent=q[3];nx()};an.appendChild(b)})}
else if(CK[id])codeUI(an,q,id);
else{const ta=E("textarea");ta.rows=6;ta.placeholder="在这里写下你的答案（不会被检查，仅供自己对照）…";
const b=E("button","","👁 查看答案");
an.append(E("p","t","先自己写，再和标准答案对照："),ta,E("div"),b);
b.onclick=()=>{ta.disabled=true;b.disabled=true;const box=E("div");
if(ta.value.trim()){box.append(E("div","t","✍️ 你的答案："));const mine=E(curCodey?"pre":"div",curCodey?"":"ans");mine.style.borderColor="#6c8cff";mine.textContent=ta.value;box.appendChild(mine)}
box.append(E("div","t","✅ 标准答案："));const p=E(curCodey?"pre":"div",curCodey?"":"ans");p.textContent=q[2];box.appendChild(p);
const y=E("button","","✅ 我写对了"),n=E("button","r","❌ 我写错了");
y.onclick=()=>{sc++;streak++;snd("ok");next()};n.onclick=()=>{wr.push(id);streak=0;snd("no");next()};an.append(box,E("div","t","你写对了吗？"),y,n)}}}
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"").replace(/\s+/g,"");
function codeUI(an,q,id){an.innerHTML=`<p class="t">在这里写代码（C++）。网站不会运行代码，只检查必要的部分是否存在。</p>`;
const ta=E("textarea");ta.rows=11;ta.spellcheck=false;ta.autocapitalize="off";ta.setAttribute("autocorrect","off");
ta.onkeydown=e=>{if(e.key=="Tab"){e.preventDefault();ta.setRangeText("    ",ta.selectionStart,ta.selectionEnd,"end")}};
const res=E("div","e"),chk=E("button","","✔ 检查"),giv=E("button","r","👁 查看答案"),run=E("button","","▶ 在线实际运行");
const box=E("div");let done=false;
const ref=ok=>{done=true;ta.disabled=chk.disabled=giv.disabled=true;box.append(E("div","t",ok?"🎉 正确！和标准解答对照：":"标准解答："));const p=E("pre");p.textContent=q[2];box.appendChild(p);nx()};
chk.onclick=()=>{if(done)return;const c=strip(ta.value),L=CK[id].map(([l,r])=>[l,typeof r=="function"?r(c):r.test(c)]);
L.push(["{ } 与 ( ) 括号成对",c.split("{").length==c.split("}").length&&c.split("(").length==c.split(")").length]);
res.innerHTML=L.map(x=>(x[1]?"✅ ":"❌ ")+esc(x[0])).join("<br>");
if(L.every(x=>x[1])){sc++;streak++;snd("ok");ref(true)}else{streak=0;snd("no")}};
giv.onclick=()=>{if(done)return;wr.push(id);streak=0;snd("no");ref(false)};
run.onclick=()=>window.open("https://www.onlinegdb.com/online_c++_compiler","_blank");
an.append(ta,E("div"),chk,giv,run,res,box)}
function nx(){const b=E("button","","下一题 →");b.onclick=next;document.getElementById("nx").appendChild(b)}
function next(){ix++;show()}
