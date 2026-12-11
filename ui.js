// Жаңа интерфейс қабаты. Деректерге (data*.js, checks.js) және жауап тексеру логикасына (app.js) тиіспейді.
const pg=(n,s)=>{try{return JSON.parse(localStorage.getItem("study_"+ST[n][0]+"_"+s)||"{}")}catch(e){return{}}};
const spg=(n,s,d)=>{try{localStorage.setItem("study_"+ST[n][0]+"_"+s,JSON.stringify(d))}catch(e){}};
const use=s=>{curSub=s.id;TP=s.tp;CK=s.ck;curCodey=!!s.codey};
const go=id=>{use(SUBJECTS.find(x=>x.id==id));menu()};
const annc=()=>typeof ANNOUNCE!="undefined"&&ANNOUNCE.length?`<div class="card ann"><b>📢 公告</b>${ANNOUNCE.map(x=>`<div class="ai">${x}</div>`).join("")}</div>`:"";
const fmt=ts=>new Date(ts).toLocaleDateString();
function confetti(){for(let i=0;i<30;i++){const s=document.createElement("span");s.textContent=["🎉","⭐","✨","🏆"][i%4];s.style.cssText=`position:fixed;top:-30px;left:${Math.random()*100}vw;font-size:${16+Math.random()*14}px;animation:fall ${2+Math.random()*2}s linear forwards;pointer-events:none;z-index:9`;document.body.appendChild(s);setTimeout(()=>s.remove(),4200)}}
function victory(g){if(g)confetti()}
function fanfare(){snd("ok")}
function head(){return`<nav class="nav"><span class="brand">📚 Study</span><span class="tabs"><button class="tab" onclick="subjects()">首页</button><button class="tab" onclick="wrongBook()">错题</button><button class="tab" onclick="profile()">个人中心</button></span><a href="#" id="sw" class="who" onclick="event.preventDefault();home()">${av(me)}<span>${nm(me)}</span></a></nav>`}
function home(){A.innerHTML=annc()+`<h1>Study</h1><p class="s">选择你的角色</p>`;const g=E("div","g");
ST.forEach((s,i)=>{const c=E("div","c"+(s[2]?" me":""),av(i)+`<div>${nm(i)}</div>`);c.addEventListener("click",()=>pick(i));g.appendChild(c)});A.appendChild(g)}
function stats(){return SUBJECTS.map(s=>{const d=pg(me,s.id),b=d.best||{},v=Object.values(b),log=d.log||[];
return{s,n:s.tp.length,done:v.length,avg:v.length?Math.round(v.reduce((a,x)=>a+x,0)/v.length):0,w:(d.wrong||[]).length,log}})}
function subjects(){curSub=null;const R=stats(),all=R.flatMap(r=>r.log.map(l=>({...l,sub:r.s}))).sort((a,b)=>b.ts-a.ts),last=all[0],W=R.reduce((a,r)=>a+r.w,0);
A.innerHTML=head()+`<h1>你好，${nm(me)} 👋</h1>`+annc()+(last?`<div class="card hero"><div class="t">最近学习 · ${fmt(last.ts)}</div><div><b>${last.sub.n}</b> — ${last.sc}/${last.n} (${last.p}%)</div><button onclick="go('${last.sub.id}')">继续学习 →</button></div>`:`<div class="card hero">从下面选择一门课程开始学习 👇</div>`)
+(W?`<div class="card"><b>❌ 待复习错题：${W}</b><br><button class="r" onclick="wrongBook()">进入错题本</button></div>`:"")
+`<h2>课程</h2><div class="cg">`+R.map(r=>`<div class="card" style="cursor:pointer" onclick="go('${r.s.id}')"><div class="ct">${r.s.n}</div><div class="t">${r.s.d}</div><div class="bar"><i style="width:${r.n?r.done/r.n*100:0}%"></i></div><div class="t">${r.done}/${r.n} 个专题${r.done?` · 平均最佳 ${r.avg}%`:""}${r.w?` · 错题 ${r.w}`:""}</div></div>`).join("")+`</div>`
+(all.length?`<h2 style="margin-top:18px">最近成绩</h2><div class="card">`+all.slice(0,5).map(l=>`<div class="wrow"><b>${l.sub.n}</b> <span class="t">${fmt(l.ts)} · ${l.m=="exam"?"考试":l.m=="W"?"错题复习":"练习"}</span><div>${l.sc}/${l.n} (${l.p}%)</div></div>`).join("")+`</div>`:"")}
function menu(){const s=SUBJECTS.find(x=>x.id==curSub),d=ld(),b=d.best||{},w=d.wrong||[],done=Object.keys(b).length;
A.innerHTML=head()+`<div class="crumb"><a href="#" onclick="event.preventDefault();subjects()">首页</a> › ${s.n}</div><h1>${s.n}</h1><p class="s">${s.d}</p><div class="t">已完成专题：${done}/${TP.length}</div><div class="bar"><i style="width:${TP.length?done/TP.length*100:0}%"></i></div>`;
const r=E("div","row");const add=(t,f,c)=>{const x=E("button",c||"",t);x.onclick=f;r.appendChild(x)};
add("▶ 全部（按顺序）",()=>start(TP.map(t=>t.id)));add("⏱ 模拟考试",startExam);add("⚔ PK（在线）",pkMenu);add("★ 收藏（"+(d.fav||[]).length+"）",favs);if(w.length)add(`❌ 复习错题（${w.length}）`,startW,"r");A.appendChild(r);
TP.forEach(t=>{const c=E("div","card"),nb=t.it.length;c.innerHTML=`<div class="ct">${(d.mastered||[]).includes(t.id)?"✅ ":""}${t.n}</div><div class="t">${nb} 道任务/题目${b[t.id]!=null?" · 最佳 "+b[t.id]+"%":" · 尚未学习"}${(d.read||{})[t.id]!=null?" · 理论读到 "+(d.read[t.id]+1)+"/"+t.th.length:""}</div>`;
const x=E("button","","📖 理论"),y=E("button","","▶ 开始");x.onclick=()=>theory(t);y.onclick=()=>start([t.id]);c.append(x,y);A.appendChild(c)})}
let exTm,exEnd;
function startExam(){const pool=[];TP.forEach(t=>t.it.forEach((q,i)=>{if(q[0]=="q")pool.push({t,q,id:t.id+":"+i})}));
if(pool.length<3){alert("本课程可自动判分的选择题太少，无法使用模拟考试。");return}
qs=sh(pool).slice(0,Math.min(20,pool.length));mode="exam";ix=0;sc=0;wr=[];streak=0;exEnd=Date.now()+qs.length*60000;
const old=document.getElementById("exbar");if(old)old.remove();const bar=E("div","exbar",`<span id="exT"></span><button class="r" id="exB">交卷</button>`);bar.id="exbar";document.body.appendChild(bar);
clearInterval(exTm);const tick=()=>{const l=Math.max(0,exEnd-Date.now());document.getElementById("exT").textContent="⏱ "+Math.floor(l/60000)+":"+String(Math.floor(l/1000)%60).padStart(2,"0");if(l<=0)end()};tick();exTm=setInterval(tick,500);
bar.querySelector("#exB").onclick=()=>{if(confirm("确定交卷吗？未作答的题目不计分。"))end()};show()}
function end(){clearInterval(exTm);const bx=document.getElementById("exbar");if(bx)bx.remove();
const p=Math.round(sc/qs.length*100),d=ld();d.best=d.best||{};
if(mode!="W"&&mode!="all"&&mode!="exam"&&(d.best[mode]==null||p>d.best[mode]))d.best[mode]=p;
const w=new Set(d.wrong||[]);if(mode!="exam")qs.forEach(x=>w.delete(x.id));wr.forEach(i=>w.add(i));d.wrong=[...w];
d.log=(d.log||[]).concat({ts:Date.now(),m:mode,n:qs.length,sc,p}).slice(-300);sv(d);victory(p>=50);
const un=mode=="exam"?qs.length-sc-wr.length:0;
A.innerHTML=head()+`<h1>${p>=80?"🎉 太棒了！":p>=50?"👍 不错，继续加油！":"💪 再来一次！"}</h1><div class="card" style="text-align:center"><div class="big">${sc} / ${qs.length} (${p}%)</div>${un>0?`<div class="t">未作答：${un}</div>`:""}</div>`;
if(wr.length){const box=E("div","card");box.append(E("h2","","错题回顾"));
wr.forEach(id=>{const x=qs.find(y=>y.id==id);if(!x)return;const r=E("div","wrow"),a=E("div"),c=E("div","t");a.textContent=x.q[1];c.textContent="✅ "+(x.q[0]=="q"?x.q[2][0]:x.q[2]);r.append(a,c);box.appendChild(r)});A.appendChild(box)}
const b=E("button","","课程菜单");b.onclick=menu;A.appendChild(b)}
function wrongBook(){curSub=null;A.innerHTML=head()+`<h1>错题本</h1>`;let any=false;
SUBJECTS.forEach(s=>{const w=pg(me,s.id).wrong||[];if(!w.length)return;any=true;const box=E("div","card");box.append(E("h2","",s.n+" · "+w.length));
const rb=E("button","","▶ 重做");rb.onclick=()=>{use(s);startW()};box.appendChild(rb);
w.forEach(id=>{const[tid,i]=id.split(":"),t=s.tp.find(x=>x.id==tid),q=t&&t.it[+i];if(!q)return;
const r=E("div","wrow"),tx=E("div","t"),st=E("div");tx.textContent=t.n;st.textContent=q[1].slice(0,160);
const m=E("button","","✔ 已掌握");m.onclick=()=>{const dd=pg(me,s.id);dd.wrong=(dd.wrong||[]).filter(x=>x!=id);spg(me,s.id,dd);wrongBook()};r.append(tx,st,m);box.appendChild(r)});A.appendChild(box)});
if(!any)A.appendChild(E("div","card","没有错题 🎉"))}
function profile(){curSub=null;const R=stats();let n=0,c=0;
A.innerHTML=head()+`<h1>个人中心</h1><div class="card"><div class="top">${av(me)}<div>${nm(me)}</div></div></div><h2>学习进度</h2>`;
R.forEach(r=>{const a=r.log.reduce((x,l)=>x+l.n,0),k=r.log.reduce((x,l)=>x+l.sc,0);n+=a;c+=k;
A.appendChild(E("div","card",`<div class="ct">${r.s.n}</div><div class="bar"><i style="width:${r.n?r.done/r.n*100:0}%"></i></div><div class="t">专题：${r.done}/${r.n}${r.done?` · 平均最佳：${r.avg}%`:""} · 错题：${r.w} · 尝试次数：${r.log.length}${a?` · 答对：${k}/${a} (${Math.round(k/a*100)}%)`:""}</div>`))});
A.appendChild(E("div","t",n?`共答对 ${c}/${n}（${Math.round(c/n*100)}%）。统计仅来自本设备上的记录。`:"暂无统计数据，完成第一次练习后会显示。"))}
home();
