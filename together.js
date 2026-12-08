// Бірге оқу картасы: 2 ойыншыға дейінгі кішкентай жоғарыдан көрінетін (top-down) картада жүру,
// сөйлеу көпіршіктері (speech bubble), және анда-санда "Завуч" боссы шабуылдайды (PeerJS).
let tgP,tgConn,tgC=[],tgH=false,tgMe={},tgPeer={},tgCode="",tgSubj=null,tgTP=[];
const TILE=36,COLS=12,ROWS=9;
// 0=еден, 1=қабырға/парта
const TGMAP=[
[1,1,1,1,1,1,1,1,1,1,1,1],
[1,0,0,0,1,0,0,1,0,0,0,1],
[1,0,0,0,1,0,0,1,0,0,0,1],
[1,0,0,0,0,0,0,0,0,0,0,1],
[1,0,1,0,0,0,0,0,0,1,0,1],
[1,0,1,0,0,0,0,0,0,1,0,1],
[1,0,0,0,0,0,0,0,0,0,0,1],
[1,0,0,0,1,0,0,1,0,0,0,1],
[1,1,1,1,1,1,1,1,1,1,1,1]];
let tgPos={x:1,y:1},tgPeerPos=null,tgBub=null,tgPeerBub=null,tgMon=null,tgMonT,tgInBoss=false,tgGot=false,tgPeerGot=null,tgSaidFlirt=false,tgLoop,tgKeys={};
const TAUNTS=[
"Хе-хе-хе... Үй тапсырмаларыңды тексеруге келдім, пенделер! 😈",
"Мен — Завуч! Білімсіздікті жаза бермен өлтіремін! Дайындалыңдар!",
"Сабақ қалдырғандарың есімде... Бүгін есеп беретін күн!",
"Қорқыныш иісі келеді маған ұнайды. Сұраққа жауап бер, болмаса — директор кабинетіне!",
"Хаха! Екеуің де қаша алмайсыңдар. Білім — жалғыз құтқарушы қаруларың!"];
const WINQ=[
"«Мен сәтсіздікті қабылдай аламын, бірақ талпынбауды қабылдай алмаймын.» — Майкл Джордан",
"«Кедергінің өзі — жол.» — Марк Аврелий",
"«Үйрену тоқтаса, ой да тоқтайды.» — Конфуций",
"«Білімге аш, кемшілікке дайын бол.» — Стив Джобс",
"«Таңғы төртте жаттыққанды көрдің бе? Жеңіс содан басталады.» — Коби Брайант",
"«Мақсатыңнан еш уақытта бас тартпа — табыстың сыры осында.» — Альберт Эйнштейн"];
const tgMsg=t=>{const e=document.getElementById("tgs");if(e)e.textContent=t};
function tgClose(){clearTimeout(tgMonT);cancelAnimationFrame(tgLoop);document.removeEventListener("keydown",tgKeyDown);document.removeEventListener("keyup",tgKeyUp);
try{tgP&&tgP.destroy()}catch(e){}tgP=tgConn=null;tgC=[];tgH=false;tgPeer={};tgPeerPos=null;tgMon=null;tgInBoss=false;tgSaidFlirt=false;tgSubj=null}
function togetherMenu(){tgClose();A.innerHTML=head()+`<h1>👥 Бірге оқу картасы</h1><div class="q">Сыныптасыңмен бірге кішкентай картада жүріп оқисың. Анда-санда «Завуч» боссы шабуыл жасайды — екеуің бірге жеңуге тиіссіңдер!</div>`;
const sel=E("select");sel.innerHTML=SUBJECTS.filter(s=>s.ready).map(s=>`<option value="${s.id}">${s.n}</option>`).join("");
A.append(E("div","t","Пәнді таңда (сұрақтар осыдан алынады):"),sel,E("div"));
const a=E("button","","🏠 Бөлме құру"),i=E("input","ci"),j=E("button","","🚪 Қосылу"),m=E("button","r","← Мәзір");
i.placeholder="Бөлме коды";i.inputMode="numeric";
a.onclick=()=>tgHost(sel.value);j.onclick=()=>tgJoin(i.value.trim());m.onclick=subjects;
A.append(a,E("div"),i,j,E("div"),m,E("div","e")).lastChild.id="tgs"}
function tgHost(subjId){tgSubj=SUBJECTS.find(s=>s.id==subjId);tgTP=tgSubj?tgSubj.tp:[];
const code=String(1000+Math.floor(Math.random()*9000));tgP=new Peer("cptog"+code);tgH=true;tgMe={n:ST[me][0],a:me};
tgP.on("open",()=>tgLobby(code));
tgP.on("error",e=>{if(e.type=="unavailable-id"){tgClose();tgHost(subjId)}else tgMsg("Қате: "+e.type)});
tgP.on("connection",c=>{tgC=[c];c.on("data",d=>tgOnData(d));c.on("close",()=>{tgPeer={};tgPeerPos=null})})}
function tgJoin(code){if(!/^\d{4}$/.test(code))return tgMsg("4 таңбалы код енгіз");tgMsg("Қосылып жатыр...");tgP=new Peer();tgMe={n:ST[me][0],a:me};
const to=setTimeout(()=>tgMsg("Қосыла алмады. Кодты не интернетті тексер."),12000);
tgP.on("open",()=>{tgConn=tgP.connect("cptog"+code,{reliable:true});tgC=[tgConn];
tgConn.on("open",()=>{clearTimeout(to);tgConn.send({t:"hi",n:tgMe.n,a:tgMe.a});tgLobby(code,true)});
tgConn.on("data",d=>tgOnData(d));
tgConn.on("close",()=>tgMsg("Байланыс үзілді"))});
tgP.on("error",e=>{clearTimeout(to);tgMsg(e.type=="peer-unavailable"?"Бөлме табылмады":"Қате: "+e.type)})}
function tgSend(d){tgC.forEach(c=>c.open&&c.send(d))}
function tgOnData(d){
if(d.t=="hi"){tgPeer={n:d.n,a:d.a};tgSend({t:"hello",n:tgMe.n,a:tgMe.a,subj:tgSubj&&tgSubj.id});tgLobbyRefresh()}
else if(d.t=="hello"){tgPeer={n:d.n,a:d.a};if(d.subj){tgSubj=SUBJECTS.find(s=>s.id==d.subj);tgTP=tgSubj?tgSubj.tp:[]}tgLobbyRefresh()}
else if(d.t=="startmap"){tgSubj=SUBJECTS.find(s=>s.id==d.subj);tgTP=tgSubj?tgSubj.tp:[];tgOpenMap()}
else if(d.t=="move"){tgPeerPos={x:d.x,y:d.y}}
else if(d.t=="say"){tgPeerBub={text:d.text,until:Date.now()+4000}}
else if(d.t=="spawn"){tgMon={x:d.x,y:d.y,alive:true}}
else if(d.t=="despawn"){tgMon=null}
else if(d.t=="engage"){tgEnterBoss(d.taunt,false)}
else if(d.t=="bossResult"){tgPeerGot=d.got;tgCheckBossEnd()}
else if(d.t=="bossOutcome"){tgShowOutcome(d.win)}}
function tgLobby(code,isGuest){tgCode=code;tgLobbyRender(isGuest)}
function tgLobbyRefresh(){if(document.getElementById("tglobby"))tgLobbyRender(!tgH)}
function tgLobbyRender(isGuest){A.innerHTML=head()+`<h1>Бөлме коды: ${tgCode}</h1><div class="q" id="tglobby"><div class="t">${tgMe.n} ${tgPeer.n?"+ "+tgPeer.n:"(сыныптасыңды күту)"}</div><div class="t">Пән: ${tgSubj?tgSubj.n:"—"}</div></div>`;
if(!isGuest){const go=E("button","","▶ Картаны бастау");go.onclick=()=>{if(!tgPeer.n)return tgMsg("Алдымен сыныптасың қосылсын");tgSend({t:"startmap",subj:tgSubj.id});tgOpenMap()};A.appendChild(go)}
else A.appendChild(E("div","t","Хосттың бастауын күт..."));
const m=E("button","r","← Шығу");m.onclick=()=>{tgClose();subjects()};A.append(m,E("div","e")).lastChild.id="tgs"}
function tgOpenMap(){tgPos={x:1,y:1};tgPeerPos=null;tgMon=null;tgBub=null;tgPeerBub=null;tgSaidFlirt=false;
A.innerHTML=head()+`<h1>🗺️ ${tgSubj?tgSubj.n:"Бірге оқу"}</h1>
<canvas id="tgcv" width="${COLS*TILE}" height="${ROWS*TILE}" style="background:#0b0d14;border-radius:10px;display:block;margin:0 auto;border:2px solid #2a2e45"></canvas>
<div class="t" style="text-align:center;margin-top:6px">Жүру: ⬆️⬇️⬅️➡️ немесе WASD · Жазу: Enter</div>
<div class="row" style="justify-content:center"><input id="tgsay" class="ci" style="width:220px" placeholder="Жаз да Enter бас..."><button id="tgleave" class="r">← Шығу</button></div>`;
const inp=document.getElementById("tgsay");
inp.onkeydown=e=>{if(e.key=="Enter"){const v=inp.value.trim();if(v){tgBub={text:v,until:Date.now()+4000};tgSend({t:"say",text:v})}inp.value="";inp.blur()}};
document.getElementById("tgleave").onclick=()=>{tgClose();subjects()};
document.addEventListener("keydown",tgKeyDown);document.addEventListener("keyup",tgKeyUp);
if(tgH)tgScheduleMonster();
tgDraw();tgLoop=requestAnimationFrame(tgTick)}
function tgKeyDown(e){if(document.activeElement&&document.activeElement.id=="tgsay")return;
const map={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r",w:"u",s:"d",a:"l",d:"r",W:"u",S:"d",A:"l",D:"r"};
const dir=map[e.key];if(!dir||tgInBoss||tgKeys[dir])return;tgKeys[dir]=true;tgMove(dir)}
function tgKeyUp(e){const map={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r",w:"u",s:"d",a:"l",d:"r",W:"u",S:"d",A:"l",D:"r"};
const dir=map[e.key];if(dir)tgKeys[dir]=false}
function tgMove(dir){let{x,y}=tgPos;if(dir=="u")y--;if(dir=="d")y++;if(dir=="l")x--;if(dir=="r")x++;
if(y<0||y>=ROWS||x<0||x>=COLS||TGMAP[y][x]==1)return;
tgPos={x,y};tgSend({t:"move",x,y});tgCheckProximity()}
function tgScheduleMonster(){if(!tgH)return;clearTimeout(tgMonT);
const ms=(150+Math.random()*180)*1000;
tgMonT=setTimeout(()=>{if(tgInBoss||tgMon)return;
const spots=[];for(let yy=0;yy<ROWS;yy++)for(let xx=0;xx<COLS;xx++)if(TGMAP[yy][xx]==0)spots.push([xx,yy]);
const [x,y]=spots[Math.floor(Math.random()*spots.length)];tgMon={x,y,alive:true};tgSend({t:"spawn",x,y});
tgMonT=setTimeout(()=>{if(tgMon&&!tgInBoss){tgMon=null;tgSend({t:"despawn"});tgScheduleMonster()}},90000)},ms)}
function tgCheckProximity(){if(!tgMon||tgInBoss)return;
const dx=Math.abs(tgPos.x-tgMon.x),dy=Math.abs(tgPos.y-tgMon.y);
if(dx+dy<=1){const taunt=TAUNTS[Math.floor(Math.random()*TAUNTS.length)];tgSend({t:"engage",taunt});tgEnterBoss(taunt,true)}}
function tgEnterBoss(taunt,iTriggered){if(tgInBoss)return;tgInBoss=true;tgGot=false;tgPeerGot=null;
cancelAnimationFrame(tgLoop);document.removeEventListener("keydown",tgKeyDown);document.removeEventListener("keyup",tgKeyUp);
const pool=[];(tgTP||[]).forEach(t=>t.it.forEach(q=>{if(q[0]=="q")pool.push(q)}));
const q=pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
A.innerHTML=head()+`<h1>😈 Завуч шабуылдады!</h1><div class="q" style="border-color:#ff5a6a"><div class="t">${taunt}</div></div>
<div class="q"><div id="bq" style="white-space:pre-wrap"></div><div id="ban"></div><div class="t" id="btimer">45</div></div><div class="t" id="bstat">Сен: 🤛 қарусыз · Жұбың: 🤛 қарусыз</div>`;
document.getElementById("bq").textContent=q?q[1]:"Бұл пәнде әзірге қайталау сұрағы жоқ, бірақ Завуч барыбір шабуылдайды!";
let left=45;const tEl=document.getElementById("btimer");
const tm=setInterval(()=>{left--;if(tEl)tEl.textContent=left;if(left<=0){clearInterval(tm);tgReportBoss(false)}},1000);
if(q){const an=document.getElementById("ban");sh(q[2].map((x,i)=>[x,i])).forEach(([x,i])=>{const b=E("button","o");b.textContent=x;
b.onclick=()=>{clearInterval(tm);[...an.children].forEach(y=>y.disabled=true);
if(i===0){b.classList.add("ok");snd("ok");tgReportBoss(true)}else{b.classList.add("no");snd("no");tgReportBoss(false)}};an.appendChild(b)})}
else{setTimeout(()=>tgReportBoss(true),1200)}}
function tgReportBoss(got){tgGot=got;tgSend({t:"bossResult",got});tgCheckBossEnd()}
function tgCheckBossEnd(){const st=document.getElementById("bstat");
if(st)st.textContent=`Сен: ${tgGot?"⚔️ қару алдың!":"🤛 қарусыз қалдың"} · Жұбың: ${tgPeerGot==null?"⏳ күтілуде":(tgPeerGot?"⚔️ қаруы бар":"🤛 қарусыз")}`;
if(tgPeerGot!==null){const win=tgGot&&tgPeerGot;if(tgH)tgSend({t:"bossOutcome",win});tgShowOutcome(win)}}
function tgShowOutcome(win){if(!tgInBoss)return;tgInBoss=false;tgMon=null;clearTimeout(tgMonT);
if(win){victory(true);const q=WINQ[Math.floor(Math.random()*WINQ.length)];
A.innerHTML=head()+`<h1>🏆 Завуч жеңілді!</h1><div class="q" style="text-align:center">${q}</div>`;
}else{snd("no");A.innerHTML=head()+`<h1>😈 Завуч: «Әзірге аман қалдым!»</h1><div class="q" style="text-align:center">Екеуің де қару алмасаңдар, жеңе алмайсыңдар. Келесі жолы жақсы дайындал!</div>`}
const b=E("button","","🗺️ Картаға оралу");b.onclick=()=>{tgOpenMap()};A.appendChild(b)}
function tgMaybeFlirt(){if(tgSaidFlirt||!tgPeerPos)return;
const names=[tgMe.n,tgPeer.n];
if(names.includes("Hazis")&&names.includes("Minara")){tgSaidFlirt=true;
setTimeout(()=>{if(tgMe.n=="Minara"){tgBub={text:"Hazis, бүгін сабақтан кейін бірге қайтамыз ба? 😳",until:Date.now()+4500};tgSend({t:"say",text:tgBub.text})}},600);
setTimeout(()=>{if(tgMe.n=="Hazis"){tgBub={text:"Әрине, сен үшін уақыт табамын 😉",until:Date.now()+4500};tgSend({t:"say",text:tgBub.text})}},2800)}}
function tgTick(){tgDraw();tgLoop=requestAnimationFrame(tgTick)}
function tgDraw(){const cv=document.getElementById("tgcv");if(!cv)return;const ctx=cv.getContext("2d");
ctx.clearRect(0,0,cv.width,cv.height);
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){ctx.fillStyle=TGMAP[y][x]==1?"#2a2e45":"#171a28";ctx.fillRect(x*TILE,y*TILE,TILE-1,TILE-1)}
if(tgMon)drawAvatar(ctx,tgMon.x,tgMon.y,"#8b0000","😈","Завуч",null);
if(tgPeerPos)drawAvatar(ctx,tgPeerPos.x,tgPeerPos.y,PAL[tgPeer.a]?PAL[tgPeer.a][0]:"#555",null,tgPeer.n,tgPeerBub);
drawAvatar(ctx,tgPos.x,tgPos.y,PAL[me]?PAL[me][0]:"#555",null,tgMe.n,tgBub);
if(tgPeerBub&&Date.now()>tgPeerBub.until)tgPeerBub=null;
if(tgBub&&Date.now()>tgBub.until)tgBub=null;
if(tgPeerPos&&!tgSaidFlirt)tgMaybeFlirt()}
function drawAvatar(ctx,x,y,color,emoji,label,bub){const cx=x*TILE+TILE/2,cy=y*TILE+TILE/2;
ctx.beginPath();ctx.arc(cx,cy,TILE/2-4,0,7);ctx.fillStyle=color;ctx.fill();
ctx.font="18px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
ctx.fillText(emoji||(label?label[0]:"?"),cx,cy);
ctx.font="10px sans-serif";ctx.fillStyle="#e8eaf2";ctx.fillText(label||"",cx,y*TILE+TILE+9);
if(bub){ctx.font="11px sans-serif";const w=Math.min(160,ctx.measureText(bub.text).width+14);
ctx.fillStyle="#1d2030";ctx.strokeStyle="#6c8cff";ctx.lineWidth=1.5;
const bx=Math.max(2,Math.min(COLS*TILE-w-2,cx-w/2)),by=y*TILE-22;
ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,w,18,6):ctx.rect(bx,by,w,18);ctx.fill();ctx.stroke();
ctx.fillStyle="#e8eaf2";ctx.textAlign="left";ctx.fillText(bub.text.slice(0,28),bx+7,by+10);ctx.textAlign="center"}}
