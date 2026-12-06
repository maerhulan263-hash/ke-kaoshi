// Онлайн PK (PeerJS, WebRTC). Хост бөлме ашады, сыныптастар 4 таңбалы кодпен қосылады.
let pkP,pkC=[],pkH=false,pkB={},pkQ=[],pkI=0,pkS=0,pkT0,pkTm,pkConn;
const pkMsg=t=>{const e=document.getElementById("pkm");if(e)e.textContent=t};
function pkClose(){clearTimeout(pkTm);try{pkP&&pkP.destroy()}catch(e){}pkP=pkConn=null;pkC=[];pkB={};pkH=false}
function pkMenu(){pkClose();A.innerHTML=head()+`<h1>⚔ PK онлайн</h1><div class="q">Сыныптастарыңмен бір мезгілде бір сұрақтарға жауап бер. Дұрыс әрі жылдам жауап көп ұпай береді. Бәрің сайтта бір уақытта болуларың керек.</div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();home()};
if(typeof Peer=="undefined"){A.appendChild(E("div","q","⚠ Онлайн модуль жүктелмеді (интернетті тексер)."));return}
const a=E("button","","🏠 Бөлме құру"),i=E("input","ci"),j=E("button","","🚪 Қосылу"),m=E("button","r","← Мәзір");
i.placeholder="Бөлме коды";i.inputMode="numeric";a.onclick=pkHost;j.onclick=()=>pkJoin(i.value.trim());m.onclick=menu;
A.append(a,E("div"),i,j,E("div"),m,E("div","e")).lastChild.id="pkm"}
function pkHost(){const code=String(1000+Math.floor(Math.random()*9000));pkP=new Peer("cppkz"+code);pkH=true;
pkP.on("open",()=>{pkB={H:{n:ST[me][0],a:me,s:0,i:0,d:false}};pkLobby(code)});
pkP.on("error",e=>{if(e.type=="unavailable-id"){pkClose();pkHost()}else pkMsg("Қате: "+e.type)});
pkP.on("connection",c=>{c.on("data",d=>{if(d.t=="hi"){pkB[c.peer]={n:d.n,a:d.a,s:0,i:0,d:false};pkC.push(c);pkBc()}else if(d.t=="p"&&pkB[c.peer]){Object.assign(pkB[c.peer],d.p);pkBc()}});
c.on("close",()=>{delete pkB[c.peer];pkC=pkC.filter(x=>x!=c);pkBc()})})}
function pkJoin(code){if(!/^\d{4}$/.test(code))return pkMsg("4 таңбалы код енгіз");pkMsg("Қосылып жатыр...");pkP=new Peer();
const to=setTimeout(()=>pkMsg("Қосыла алмады. Кодты не интернетті тексер."),12000);
pkP.on("open",()=>{pkConn=pkP.connect("cppkz"+code,{reliable:true});
pkConn.on("open",()=>{clearTimeout(to);pkConn.send({t:"hi",n:ST[me][0],a:me});pkLobby(code)});
pkConn.on("data",d=>{if(d.t=="board"){pkB=d.b;pkRender()}else if(d.t=="start")pkStart(d.ids)});
pkConn.on("close",()=>pkMsg("Байланыс үзілді"))});
pkP.on("error",e=>{clearTimeout(to);pkMsg(e.type=="peer-unavailable"?"Бөлме табылмады":"Қате: "+e.type)})}
function pkBc(){const m={t:"board",b:pkB};pkC.forEach(c=>c.open&&c.send(m));pkRender()}
function pkRender(){const el=document.getElementById("pkb");if(!el)return;
el.innerHTML=Object.values(pkB).sort((x,y)=>y.s-x.s).map((p,k)=>`<div class="top">${k==0&&p.s>0?"🏆":""}${av(p.a)}<span>${nm(p.a)}</span><span class="t" style="margin-left:auto">${p.s} ұпай · ${p.i}/10 ${p.d?"🏁":""}</span></div>`).join("")}
function pkLobby(code){A.innerHTML=head()+`<h1>Бөлме коды: ${code}</h1><div class="q"><div class="t">Сыныптастарға осы кодты айт</div><div id="pkb"></div></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();pkClose();home()};pkRender();
if(pkH){const s=E("select");s.innerHTML=`<option value="*">Барлық тақырып</option>`+TP.map(t=>`<option value="${t.id}">${t.n}</option>`).join("");
const g=E("button","","⚔ Бастау (10 сұрақ)");g.onclick=()=>{const pool=[];TP.forEach(t=>t.it.forEach((q,i)=>{if(q[0]=="q"&&(s.value=="*"||t.id==s.value))pool.push(t.id+":"+i)}));
const ids=sh(pool).slice(0,10);Object.values(pkB).forEach(p=>{p.s=0;p.i=0;p.d=false});pkC.forEach(c=>c.send({t:"start",ids}));pkStart(ids)};A.append(s,g)}
else A.appendChild(E("div","t","Хосттың бастауын күт..."));
const m=E("button","r","← Шығу");m.onclick=()=>{pkClose();menu()};A.append(m,E("div","e")).lastChild.id="pkm"}
function pkStart(ids){pkQ=ids.map(x=>{const[t,i]=x.split(":");return TP.find(y=>y.id==t).it[+i]});pkI=0;pkS=0;pkAsk()}
function pkSend(d){const p={s:pkS,i:pkI,d};if(pkH){Object.assign(pkB.H,p);pkBc()}else pkConn&&pkConn.send({t:"p",p})}
function pkAsk(){clearTimeout(pkTm);
if(pkI>=pkQ.length){pkSend(true);fanfare();A.innerHTML=head()+`<h1>🏁 Аяқталды!</h1><div class="q"><div id="pkb"></div><div class="t">Басқалар аяқтағанша күт, кесте жаңарып тұрады</div></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();pkClose();home()};pkRender();const m=E("button","","Мәзір");m.onclick=()=>{pkClose();menu()};A.appendChild(m);return}
const q=pkQ[pkI];A.innerHTML=head()+`<div class="top"><span class="t">PK</span><span class="t" style="margin-left:auto">${pkI+1}/${pkQ.length} · ${pkS} ұпай</span></div><div class="bar"><i style="width:${pkI/pkQ.length*100}%"></i></div><div class="q"><div id="qt"></div><div id="an"></div></div><div class="q"><div id="pkb"></div></div>`;
A.querySelector("#sw").onclick=e=>{e.preventDefault();pkClose();home()};document.getElementById("qt").textContent=q[1];pkRender();
const an=document.getElementById("an");let done=false;
const fin=(ok,b)=>{if(done)return;done=true;clearTimeout(pkTm);[...an.children].forEach(y=>y.disabled=true);
const c=[...an.children].find(y=>y.textContent===q[2][0]);c.classList.add("ok");
if(ok){pkS+=100+Math.max(0,Math.round((15000-(Date.now()-pkT0))/150));snd("ok")}else{b&&b.classList.add("no");snd("no")}
pkI++;pkSend(false);pkTm=setTimeout(pkAsk,1100)};
sh(q[2].map((x,i)=>[x,i])).forEach(([x,i])=>{const b=E("button","o");b.textContent=x;b.onclick=()=>fin(i===0,b);an.appendChild(b)});
pkT0=Date.now();pkTm=setTimeout(()=>fin(false),15000)}
