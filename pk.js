// Онлайн PK (PeerJS, WebRTC). Хост бөлме ашады, сыныптастар 4 таңбалы кодпен қосылады.
let pkP,pkC=[],pkH=false,pkB={},pkQ=[],pkI=0,pkS=0,pkT0,pkTm,pkConn;
const pkMsg=t=>{const e=document.getElementById("pkm");if(e)e.textContent=t};
function pkClose(){clearTimeout(pkTm);try{pkP&&pkP.destroy()}catch(e){}pkP=pkConn=null;pkC=[];pkB={};pkH=false}
function pkMenu(){pkClose();A.innerHTML=head()+`<h1>⚔ PK 在线对战</h1><div class="q">和同学同时回答同一批题目。答得又对又快，得分更高。大家需要同时在线。</div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();home()};
if(typeof Peer=="undefined"){A.appendChild(E("div","q","⚠ 在线模块加载失败（请检查网络）。"));return}
const a=E("button","","🏠 创建房间"),i=E("input","ci"),j=E("button","","🚪 加入"),m=E("button","r","← 菜单");
i.placeholder="房间号";i.inputMode="numeric";a.onclick=pkHost;j.onclick=()=>pkJoin(i.value.trim());m.onclick=menu;
A.append(a,E("div"),i,j,E("div"),m,E("div","e")).lastChild.id="pkm"}
function pkHost(){const code=String(1000+Math.floor(Math.random()*9000));pkP=new Peer("cppkz"+code);pkH=true;
pkP.on("open",()=>{pkB={H:{n:ST[me][0],a:me,s:0,i:0,d:false}};pkLobby(code)});
pkP.on("error",e=>{if(e.type=="unavailable-id"){pkClose();pkHost()}else pkMsg("错误："+e.type)});
pkP.on("connection",c=>{c.on("data",d=>{if(d.t=="hi"){pkB[c.peer]={n:d.n,a:d.a,s:0,i:0,d:false};pkC.push(c);pkBc()}else if(d.t=="p"&&pkB[c.peer]){Object.assign(pkB[c.peer],d.p);pkBc()}});
c.on("close",()=>{delete pkB[c.peer];pkC=pkC.filter(x=>x!=c);pkBc()})})}
function pkJoin(code){if(!/^\d{4}$/.test(code))return pkMsg("请输入4位房间号");pkMsg("正在加入…");pkP=new Peer();
const to=setTimeout(()=>pkMsg("加入失败，请检查房间号或网络。"),12000);
pkP.on("open",()=>{pkConn=pkP.connect("cppkz"+code,{reliable:true});
pkConn.on("open",()=>{clearTimeout(to);pkConn.send({t:"hi",n:ST[me][0],a:me});pkLobby(code)});
pkConn.on("data",d=>{if(d.t=="board"){pkB=d.b;pkRender()}else if(d.t=="start")pkStart(d.ids)});
pkConn.on("close",()=>pkMsg("连接已断开"))});
pkP.on("error",e=>{clearTimeout(to);pkMsg(e.type=="peer-unavailable"?"找不到房间":"错误："+e.type)})}
function pkBc(){const m={t:"board",b:pkB};pkC.forEach(c=>c.open&&c.send(m));pkRender()}
function pkRender(){const el=document.getElementById("pkb");if(!el)return;
el.innerHTML=Object.values(pkB).sort((x,y)=>y.s-x.s).map((p,k)=>`<div class="top">${k==0&&p.s>0?"🏆":""}${av(p.a)}<span>${nm(p.a)}</span><span class="t" style="margin-left:auto">${p.s} 分 · ${p.i}/10 ${p.d?"🏁":""}</span></div>`).join("")}
function pkLobby(code){A.innerHTML=head()+`<h1>房间号：${code}</h1><div class="q"><div class="t">把这个房间号告诉同学</div><div id="pkb"></div></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();pkClose();home()};pkRender();
if(pkH){const s=E("select");s.innerHTML=`<option value="*">全部专题</option>`+TP.map(t=>`<option value="${t.id}">${t.n}</option>`).join("");
const g=E("button","","⚔ 开始（10题）");g.onclick=()=>{const pool=[];TP.forEach(t=>t.it.forEach((q,i)=>{if(q[0]=="q"&&(s.value=="*"||t.id==s.value))pool.push(t.id+":"+i)}));
const ids=sh(pool).slice(0,10);Object.values(pkB).forEach(p=>{p.s=0;p.i=0;p.d=false});pkC.forEach(c=>c.send({t:"start",ids}));pkStart(ids)};A.append(s,g)}
else A.appendChild(E("div","t","等待房主开始…"));
const m=E("button","r","← 退出");m.onclick=()=>{pkClose();menu()};A.append(m,E("div","e")).lastChild.id="pkm"}
function pkStart(ids){pkQ=ids.map(x=>{const[t,i]=x.split(":");return TP.find(y=>y.id==t).it[+i]});pkI=0;pkS=0;pkAsk()}
function pkSend(d){const p={s:pkS,i:pkI,d};if(pkH){Object.assign(pkB.H,p);pkBc()}else pkConn&&pkConn.send({t:"p",p})}
function pkAsk(){clearTimeout(pkTm);
if(pkI>=pkQ.length){pkSend(true);fanfare();A.innerHTML=head()+`<h1>🏁 已结束！</h1><div class="q"><div id="pkb"></div><div class="t">请等其他人完成，排名会自动更新</div></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();pkClose();home()};pkRender();const m=E("button","","菜单");m.onclick=()=>{pkClose();menu()};A.appendChild(m);return}
const q=pkQ[pkI];A.innerHTML=head()+`<div class="top"><span class="t">PK</span><span class="t" style="margin-left:auto">${pkI+1}/${pkQ.length} · ${pkS} 分</span></div><div class="bar"><i style="width:${pkI/pkQ.length*100}%"></i></div><div class="q"><div id="qt"></div><div id="an"></div></div><div class="q"><div id="pkb"></div></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();pkClose();home()};document.getElementById("qt").textContent=q[1];pkRender();
const an=document.getElementById("an");let done=false;
const fin=(ok,b)=>{if(done)return;done=true;clearTimeout(pkTm);[...an.children].forEach(y=>y.disabled=true);
const c=[...an.children].find(y=>y.textContent===q[2][0]);c.classList.add("ok");
if(ok){pkS+=100+Math.max(0,Math.round((15000-(Date.now()-pkT0))/150));snd("ok")}else{b&&b.classList.add("no");snd("no")}
pkI++;pkSend(false);pkTm=setTimeout(pkAsk,1100)};
sh(q[2].map((x,i)=>[x,i])).forEach(([x,i])=>{const b=E("button","o");b.textContent=x;b.onclick=()=>fin(i===0,b);an.appendChild(b)});
pkT0=Date.now();pkTm=setTimeout(()=>fin(false),15000)}
