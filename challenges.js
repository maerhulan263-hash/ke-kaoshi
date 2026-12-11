// Оқу ұпайлары, 天делікті/апталық челлендждер, жетістіктер, рейтинг. Деректерге және жауап тексеруге тиіспейді.
const SUPA_URL="https://vkbdgtqoynilswclxcpu.supabase.co",SUPA_KEY="sb_publishable_hbisIFJPYzdzUY3CM-XufA_c48K0s2D";
let sbc=null;try{if(window.supabase)sbc=window.supabase.createClient(SUPA_URL,SUPA_KEY)}catch(e){}
const QP=10,DAYCAP=300,EXP=20;
const lk=()=>"study_"+ST[me][0]+"_pts",qk=()=>"study_"+ST[me][0]+"_pq";
const LD=()=>{try{return JSON.parse(localStorage.getItem(lk())||"{}")}catch(e){return{}}},LS=d=>{try{localStorage.setItem(lk(),JSON.stringify(d))}catch(e){}};
const PQ=()=>{try{return JSON.parse(localStorage.getItem(qk())||"[]")}catch(e){return[]}},SPQ=q=>{try{localStorage.setItem(qk(),JSON.stringify(q.slice(-500)))}catch(e){}};
const dk=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const wkOf=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return dk(d.getTime())};
const newDay=()=>({p:0,qp:0,n:{},c:{},nw:{},top:{},ex:[]});
const act=x=>Object.values(x.n||{}).some(v=>v>0);
const wdays=(d,w)=>Object.keys(d.days||{}).filter(k=>wkOf(new Date(k+"T12:00:00").getTime())==w).map(k=>d.days[k]);
const ptsTot=d=>Object.values(d.days||{}).reduce((a,x)=>a+(x.p||0),0),ptsWk=(d,w)=>wdays(d,w).reduce((a,x)=>a+(x.p||0),0);
function streakOf(d){let n=0,t=Date.now();const D=d.days||{};if(!(D[dk(t)]&&act(D[dk(t)])))t-=864e5;while(D[dk(t)]&&act(D[dk(t)])){n++;t-=864e5}return n}
const TIERS=[[0,"新手"],[200,"活跃"],[800,"熟练"],[2000,"精通"],[5000,"大师"]];
const tierOf=p=>TIERS.filter(x=>p>=x[0]).pop()[1];
function chList(d){const t=Date.now(),k=dk(t),w=wkOf(t),D=(d.days||{})[k]||newDay(),wd=wdays(d,w),S=f=>wd.reduce((a,x)=>a+f(x),0);
const tp=TP_HIST[Math.floor(t/864e5)%TP_HIST.length],hp=D.top["hist:"+tp.id]||0,wn=S(x=>x.n.cs||0),wc=S(x=>x.c.cs||0),acc=wn?Math.round(wc/wn*100):0,days=wd.filter(act).length,bx=Math.max(0,...wd.flatMap(x=>x.ex||[]));
return[
{id:"d-cs",key:k,w:"d",t:"C++：答对10道新题",pr:D.nw.cs||0,tg:10,ok:(D.nw.cs||0)>=10,pts:20},
{id:"d-ru",key:k,w:"d",t:"俄语：答对10道新题",pr:D.nw.ru||0,tg:10,ok:(D.nw.ru||0)>=10,pts:20},
{id:"d-hist",key:k,w:"d",t:"今日历史专题："+tp.n.slice(0,60)+" — ≥70%",pr:hp,tg:70,ok:hp>=70,pts:20,u:"%"},
{id:"w-acc",key:w,w:"w",t:"C++：本周答题≥20道且正确率≥85%",pr:Math.min(wn,20),tg:20,ok:wn>=20&&acc>=85,pts:100,note:"当前正确率 "+acc+"%"},
{id:"w-days",key:w,w:"w",t:"本周学习5天",pr:days,tg:5,ok:days>=5,pts:100},
{id:"w-exam",key:w,w:"w",t:"本周完成1次模拟考试≥70%",pr:bx,tg:70,ok:bx>=70,pts:100,u:"%"}]}
function claim(d){const ev=[],k=dk(Date.now()),D=d.days[k]=d.days[k]||newDay();d.claimed=d.claimed||{};
chList(d).forEach(c=>{const ck=c.id+"@"+c.key;if(c.ok&&!d.claimed[ck]){d.claimed[ck]=1;D.p+=c.pts;ev.push({source:"chal",ref:ck,pts:c.pts,t:c.t})}});return ev}
let lastAward=null;
function award(){lastAward=null;if(me==null||!curSub||!qs.length)return;const d=LD();d.seen=d.seen||{};d.days=d.days||{};d.claimed=d.claimed||{};
const k=dk(Date.now()),D=d.days[k]=d.days[k]||newDay(),ans=Math.min(qs.length,ix+(document.querySelector("#nx button")?1:0)),done=qs.slice(0,ans),ev=[];let cor=0,newc=0;
done.forEach(x=>{if(wr.includes(x.id))return;cor++;const s=curSub+":"+x.id;if(!d.seen[s]){d.seen[s]=1;newc++;ev.push({source:"q",ref:s,pts:QP})}});
const room=Math.max(0,DAYCAP-D.qp),okq=Math.min(newc,Math.floor(room/QP)),capped=ev.filter(e=>e.source=="q").slice(okq).length;
ev.splice(0,ev.length,...ev.filter(e=>e.source!="q"),...ev.filter(e=>e.source=="q").slice(0,okq));
let pts=okq*QP;D.qp+=okq*QP;const had=act(D),p=Math.round(sc/qs.length*100);
D.n[curSub]=(D.n[curSub]||0)+ans;D.c[curSub]=(D.c[curSub]||0)+cor;D.nw[curSub]=(D.nw[curSub]||0)+okq;
if(mode=="exam"&&ans>=10){D.ex.push(p);if(p>=50){pts+=EXP;ev.push({source:"exam",ref:"ex-"+Date.now(),pts:EXP})}}
else if(mode!="W"&&mode!="all"&&mode!="exam"){const tk=curSub+":"+mode;D.top[tk]=Math.max(D.top[tk]||0,p)}
D.p+=pts;let sb=0;
if(!had&&ans>0){const s=streakOf(d);if(s>=2){sb=5*Math.min(s,7);D.p+=sb;pts+=sb;ev.push({source:"streak",ref:"st-"+k,pts:sb})}}
const cl=claim(d);cl.forEach(e=>pts+=e.pts);LS(d);lastAward={pts,newc:okq,capped,streak:sb,cl:cl.map(e=>e.t)};
if(ev.length){SPQ(PQ().concat(ev.map(e=>({source:e.source,ref:e.ref,pts:e.pts}))));flush()}}
const _end=end;end=function(){clearInterval(exTm);try{award()}catch(e){console.error(e)}_end();
if(lastAward&&(lastAward.pts||lastAward.capped)){const c=E("div","card hero");c.innerHTML=`<b>+${lastAward.pts} 学习积分</b><div class="t">新答对题数：${lastAward.newc}${lastAward.streak?` · 连续学习奖励 +${lastAward.streak}`:""}${lastAward.cl.length?` · 完成挑战：${lastAward.cl.length}`:""}。已得过分的题目不会重复计分。${lastAward.capped?" 超过每日上限的积分未计入。":""}</div>`;const h=A.querySelector("h1");if(h)h.insertAdjacentElement("afterend",c)}};
async function flush(){if(!sbc)return false;try{const{data:s}=await sbc.auth.getSession();if(!s.session)return false;const q=PQ();if(!q.length)return true;const{error}=await sbc.rpc("award_points",{events:q.slice(0,200)});if(error)return false;SPQ(q.slice(200));return true}catch(e){return false}}
function head(){if(typeof chatCh!="undefined"&&chatCh&&sbc){try{sbc.removeChannel(chatCh)}catch(e){}chatCh=null}return`<nav class="nav"><span class="brand">📚 Study</span><span class="tabs"><button class="tab" onclick="subjects()">首页</button><button class="tab" onclick="challenges()">挑战</button><button class="tab" onclick="leaderboard()">排行榜</button><button class="tab" onclick="hub()">资源</button><button class="tab" onclick="chat()">聊天</button><button class="tab" onclick="wrongBook()">错题</button><button class="tab" onclick="profile()">个人中心</button></span><a href="#" id="sw" class="who" onclick="event.preventDefault();home()">${av(me)}<span>${nm(me)}</span></a></nav>`}
const _sub=subjects;subjects=function(){_sub();const d=LD(),l=chList(d).filter(c=>c.w=="d"),n=l.filter(c=>c.ok).length,h=A.querySelector(".hero");
const c=`<div class="card" style="cursor:pointer" onclick="challenges()"><b>🎯 今日挑战：${n}/${l.length}</b><div class="bar"><i style="width:${n/l.length*100}%"></i></div><div class="t">本周积分：${ptsWk(d,wkOf(Date.now()))} · 连续学习：${streakOf(d)} 天</div></div>`;if(h)h.insertAdjacentHTML("afterend",c)};
function chCard(c,d){const r=E("div","wrow"),done=d.claimed&&d.claimed[c.id+"@"+c.key];r.innerHTML=`<div>${c.ok?"✅":"⬜"} ${c.t} <span class="t">· +${c.pts}</span></div><div class="bar"><i style="width:${Math.min(100,c.pr/c.tg*100)}%"></i></div><div class="t">${c.pr}${c.u||""}/${c.tg}${c.u||""}${c.note?" · "+c.note:""}${done?" · 积分已领取":""}</div>`;return r}
function challenges(){curSub=null;const d=LD(),L=chList(d),w=wkOf(Date.now());
const ach=[["第一次答对",Object.keys(d.seen||{}).length>=1],["累计答对100道不同的题",Object.keys(d.seen||{}).length>=100],["连续学习7天",streakOf(d)>=7],["模拟考试≥70%",Object.values(d.days||{}).some(x=>(x.ex||[]).some(p=>p>=70))],["三门课都答对过题",["cs","ru","hist"].every(s=>Object.keys(d.seen||{}).some(k=>k.startsWith(s+":")))]];
A.innerHTML=head()+`<h1>学习挑战</h1><div class="card"><div class="top"><div class="big">${ptsWk(d,w)}</div><div class="t">本周学习积分<br>累计：${ptsTot(d)} · 段位：<b>${tierOf(ptsTot(d))}</b> · 连续学习：${streakOf(d)} 天</div></div></div>`;
const a=E("div","card");a.append(E("h2","","今日"));L.filter(c=>c.w=="d").forEach(c=>a.appendChild(chCard(c,d)));A.appendChild(a);
const b=E("div","card");b.append(E("h2","","本周"));L.filter(c=>c.w=="w").forEach(c=>b.appendChild(chCard(c,d)));A.appendChild(b);
const j=E("div","card");j.append(E("h2","","成就"));ach.forEach(x=>j.appendChild(E("div","wrow",(x[1]?"🏅 ":"🔒 ")+x[0])));A.appendChild(j);
A.appendChild(E("div","t","积分规则：每道题只有第一次答对才得 +"+QP+"（每天上限 "+DAYCAP+"），模拟考试 +"+EXP+"，另有挑战和连续学习奖励。重复做同一道题不再计分。"))}
async function leaderboard(){curSub=null;const d=LD(),w=wkOf(Date.now());
A.innerHTML=head()+`<h1>排行榜</h1><div class="card"><div class="top"><div class="big">${ptsWk(d,w)}</div><div class="t">你的本周学习积分<br>段位：<b>${tierOf(ptsTot(d))}</b></div></div></div>`;
const box=E("div","card");box.append(E("h2","","本周排行榜（真实用户）"));A.appendChild(box);const msg=t=>{const p=E("div","t");p.textContent=t;box.appendChild(p);return p};
if(!sbc){msg("在线模块加载失败（请检查网络）。");return}
try{const{data:s}=await sbc.auth.getSession();
if(!s.session){msg("登录后才能参与排行榜：输入邮箱，我们会发送登录链接（无需密码）。");const i=E("input","ci");i.type="email";i.placeholder="email";const b=E("button","","发送登录链接");b.onclick=async()=>{const{error}=await sbc.auth.signInWithOtp({email:i.value.trim(),options:{emailRedirectTo:location.href.split("#")[0]}});msg(error?"错误："+error.message:"请查收邮件，并在同一个浏览器中打开链接。")};box.append(i,b);return}
await flush();const uid=s.session.user.id,{data:pr,error:pe}=await sbc.from("sh_profiles").select("*").eq("user_id",uid).maybeSingle();
if(pe){msg("服务器尚未配置（尚未运行 server.sql）："+pe.message);return}
if(!pr){msg("创建在排行榜上显示的资料：");const n=E("input","ci"),u=E("input","ci"),m=E("input","ci");n.placeholder="昵称（2–24字）";u.placeholder="大学";m.placeholder="专业";const b=E("button","","保存");b.onclick=async()=>{const{error}=await sbc.from("sh_profiles").upsert({user_id:uid,display_name:n.value.trim(),university:u.value.trim()||null,major:m.value.trim()||null});if(error)msg("错误："+error.message);else leaderboard()};box.append(n,u,m,b);return}
const{data:rows,error}=await sbc.rpc("weekly_board",{lim:50});if(error){msg("排行榜加载失败："+error.message);return}
if(!rows.length){msg("本周还没有人获得积分。");return}
rows.forEach(r=>{const x=E("div","wrow"+(r.display_name==pr.display_name?" me":""));x.textContent=`${r.rank}. ${r.display_name}${r.university?" · "+r.university:""} — ${r.pts}`;box.appendChild(x)});
const q=PQ().length;if(q)msg("尚未同步的记录："+q+"（稍后会自动重试）")}catch(e){msg("错误："+e.message)}}
