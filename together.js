// Бірге оқу картасы v3: нағыз физика (үдеу/үйкеліс/жылдам серпіліс/секіру/серіппе/соқтығысу) +
// орысша "дұрыс сөзді тап, есікті аш" тапсырмасы. PeerJS арқылы 2 ойыншыға дейін синхрон.
// ---- Карта: 0=еден,1=қабырға,2=шұңқыр(секіріп өту керек),3=серіппе ----
let tgP,tgConn,tgC=[],tgH=false,tgMe={},tgPeer={},tgCode="",tgSubj=null,tgTP=[];
const TILE=32,COLS=15,ROWS=10;
const TGMAP=[
[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
[1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
[1,0,2,2,2,0,0,0,0,0,0,0,0,0,1],
[1,0,2,2,2,0,0,0,0,0,0,0,0,0,1],
[1,0,0,0,0,0,1,1,1,0,0,0,0,0,1],
[1,0,0,0,0,0,1,0,1,0,0,0,0,0,1],
[1,0,0,0,0,0,1,1,1,0,0,0,0,0,1],
[1,0,0,0,0,0,0,0,0,0,0,3,0,0,1],
[1,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]];
const DOOR={x:6,y:5}; // жабық есік (ашылғанда TGMAP мәні 0 болады)
const VAULT={x:7,y:5}; // есіктің ар жағындағы сыйлық
const ITEMS0=[{w:"Свобода",m:"Еркіндік",x:2*TILE+16,y:1*TILE+16},{w:"Осторожно",m:"Абай болыңыз",x:5*TILE+16,y:8*TILE+16},{w:"Дружба",m:"Достық",x:12*TILE+16,y:1*TILE+16}];
// ---- Тарих: адамдарды дұрыс дәуір порталына жеткіз ----
const HIST_PORTALS=[{id:0,n:"Түркі қағанаты",x:2,y:7},{id:1,n:"Моңғол дәуірі",x:7,y:1},{id:2,n:"Қазақ хандығы",x:12,y:7}];
const HIST_CARDS=[{id:0,n:"Бумын қаған",portal:0,x:12*TILE+16,y:1*TILE+16},{id:1,n:"Шыңғыс хан",portal:1,x:2*TILE+16,y:8*TILE+16},{id:2,n:"Абылай хан",portal:2,x:2*TILE+16,y:4*TILE+16}];
// ---- C++: роботқа дұрыс код блогын жеткіз ----
const CS_TASKS=[
{task:"Робот a мен b қосындысын есептегісі келеді:",correct:"cout << a + b;",wrong:["cout << a - b;","cin >> a + b;"]},
{task:"Робот n жұп санын тексергісі келеді:",correct:"if(n % 2 == 0)",wrong:["if(n / 2 == 0)","if(n * 2 == 0)"]},
{task:"Робот 1-ден n-ге дейінгі қосындыны тапқысы келеді:",correct:"for(int i=1;i<=n;i++) sum+=i;",wrong:["for(int i=1;i<n;i++) sum=i;","while(i<=n) sum+=1;"]}];
const ROBOT_POS={x:7,y:8};
const SPOTS3=[{x:2*TILE+16,y:1*TILE+16},{x:12*TILE+16,y:1*TILE+16},{x:2*TILE+16,y:8*TILE+16}];
function tgTile(px,py){return{x:Math.floor(px/TILE),y:Math.floor(py/TILE)}}
function tgTileType(tx,ty){if(ty<0||ty>=ROWS||tx<0||tx>=COLS)return 1;if(tx==DOOR.x&&ty==DOOR.y)return tgDoorOpen?0:1;return TGMAP[ty][tx]}
// ---- Косметика / жинақтау ----
const SKINS=[{id:"skin_none",n:"Қарапайым",ic:"",cost:0},{id:"skin_star",n:"Жұлдызша",ic:"⭐",cost:30},{id:"skin_fire",n:"От",ic:"🔥",cost:60},{id:"skin_ice",n:"Мұз",ic:"❄️",cost:80},{id:"skin_crown",n:"Тәж",ic:"👑",cost:130}];
const TITLES=[{id:"title_none",n:"— жоқ —",cost:0},{id:"title_bilgish",n:"Білгіш",cost:40},{id:"title_batyr",n:"Батыр",cost:90},{id:"title_dana",n:"Данышпан",cost:160}];
const tgProfKey=()=>"tgprof_"+ST[me][0];
function tgLoadProfile(){try{const p=JSON.parse(localStorage.getItem(tgProfKey())||"{}");
return{coins:p.coins||0,uSkins:p.uSkins||["skin_none"],uTitles:p.uTitles||["title_none"],skin:p.skin||"skin_none",title:p.title||"title_none"}}catch(e){return{coins:0,uSkins:["skin_none"],uTitles:["title_none"],skin:"skin_none",title:"title_none"}}}
function tgSaveProfile(p){try{localStorage.setItem(tgProfKey(),JSON.stringify(p))}catch(e){}
if(typeof supaSaveProfile=="function")supaSaveProfile(ST[me][0],p)}
async function tgSyncProfile(){if(typeof supaLoadProfile!="function")return;
const remote=await supaLoadProfile(ST[me][0]);
if(remote&&remote.coins>tgProf.coins){tgProf=remote;try{localStorage.setItem(tgProfKey(),JSON.stringify(tgProf))}catch(e){}
const c=document.getElementById("tgcoincount");if(c)c.textContent=tgProf.coins}
else if(!remote)supaSaveProfile(ST[me][0],tgProf)}
let tgProf=tgLoadProfile();
// ---- Физика күйі ----
const MAXSPD=150,ACC=900,FRIC=700,DASHSPD=420,DASHTIME=.16,DASHCD=1.1,JUMPTIME=.45,JUMPCD=.5,LAUNCHSPD=360,LAUNCHTIME=.35,RADIUS=13;
let tgPos={x:64,y:64},tgVel={x:0,y:0},tgFacing={x:0,y:1};
let tgDash={t:0,cd:0},tgJump={t:0,cd:0},tgLaunch={t:0,dir:{x:0,y:0}};
let tgPeerPos=null,tgPeerTarget=null,tgPeerVel={x:0,y:0},tgPeerState={jump:0,dash:0};
let tgBub=null,tgPeerBub=null;
let tgMon=null,tgMonT,tgInBoss=false,tgGot=false,tgPeerGot=null,tgSaidFlirt=false,tgLoop,tgLastTs=0,tgLastSend=0;
let tgDoorOpen=false,tgDoorTarget=null,tgItems=[],tgCarrying=null,tgVaultClaimed=false;
let tgQuestMode="door",tgExtra={},tgPortalsDone=[],tgRobotFixed=false;
let tgCoins=[],tgCoinId=0,tgJoyVec={x:0,y:0},tgKeyVec={x:0,y:0},tgKeys={};
const TAUNTS=["Хе-хе-хе... Үй тапсырмаларыңды тексеруге келдім, пенделер! 😈","Мен — Завуч! Білімсіздікті жаза бермен өлтіремін! Дайындалыңдар!","Сабақ қалдырғандарың есімде... Бүгін есеп беретін күн!","Қорқыныш иісі келеді маған ұнайды. Сұраққа жауап бер, болмаса — директор кабинетіне!","Хаха! Екеуің де қаша алмайсыңдар. Білім — жалғыз құтқарушы қаруларың!"];
const WINQ=["«Мен сәтсіздікті қабылдай аламын, бірақ талпынбауды қабылдай алмаймын.» — Майкл Джордан","«Кедергінің өзі — жол.» — Марк Аврелий","«Үйрену тоқтаса, ой да тоқтайды.» — Конфуций","«Білімге аш, кемшілікке дайын бол.» — Стив Джобс","«Таңғы төртте жаттыққанды көрдің бе? Жеңіс содан басталады.» — Коби Брайант","«Мақсатыңнан еш уақытта бас тартпа — табыстың сыры осында.» — Альберт Эйнштейн"];
const tgMsg=t=>{const e=document.getElementById("tgs");if(e)e.textContent=t};
function tgClose(){clearTimeout(tgMonT);cancelAnimationFrame(tgLoop);tgRemoveControls();
try{tgP&&tgP.destroy()}catch(e){}tgP=tgConn=null;tgC=[];tgH=false;tgPeer={};tgPeerPos=null;tgMon=null;tgInBoss=false;tgSaidFlirt=false;tgSubj=null}
function togetherMenu(){tgClose();tgProf=tgLoadProfile();A.innerHTML=head()+`<h1>👥 Бірге оқу картасы</h1><div class="q">Картада жүр, секір, серіппеге түс! Орысша — есікті аш, тарих — дәуір порталы, C++ — роботты жөнде. Теңгең: <b id="tgcoincount">${tgProf.coins}</b> 💰</div>`;
tgSyncProfile();
const sel=E("select");sel.innerHTML=SUBJECTS.filter(s=>s.ready).map(s=>`<option value="${s.id}">${s.n}</option>`).join("");
A.append(E("div","t","Пәнді таңда (карта тапсырмасы + Завуч шабуылы осыдан):"),sel,E("div"));
const a=E("button","","🏠 Бөлме құру"),i=E("input","ci"),j=E("button","","🚪 Қосылу"),sh=E("button","","🎒 Жинақтарым"),lb=E("button","","🏆 Рейтинг"),m=E("button","r","← Мәзір");
i.placeholder="Бөлме коды";i.inputMode="numeric";
a.onclick=()=>tgHost(sel.value);j.onclick=()=>tgJoin(i.value.trim());sh.onclick=tgShop;lb.onclick=tgLeaderboardScreen;m.onclick=subjects;
A.append(a,E("div"),i,j,E("div"),sh,E("div"),lb,E("div"),m,E("div","e")).lastChild.id="tgs"}
function tgLeaderboardScreen(){A.innerHTML=head()+`<h1>🏆 Рейтинг</h1><div class="q" id="tglb">Жүктелуде...</div>`;
const b=E("button","r","← Артқа");b.onclick=togetherMenu;A.appendChild(b);
if(typeof supaLeaderboard!="function"){document.getElementById("tglb").textContent="Supabase қосылмаған (тек localStorage қолданылады).";return}
supaLeaderboard(10).then(list=>{const el=document.getElementById("tglb");
if(!list.length){el.textContent="Деректер жоқ әлі. Бірінші болып картада ойна!";return}
el.innerHTML=list.map((r,i)=>`<div class="top">${i+1}. ${r.name} <span style="margin-left:auto">${r.coins} 💰</span></div>`).join("")}).catch(()=>{document.getElementById("tglb").textContent="Рейтингті жүктеу сәтсіз аяқталды."})}
function tgShop(){A.innerHTML=head()+`<h1>🎒 Жинақтарым</h1><div class="q">Теңге: <b>${tgProf.coins}</b> 💰</div><div class="t">⭐ Скиндер</div>`;
const g1=E("div","g");SKINS.forEach(s=>g1.appendChild(tgCosmeticCard(s,"skin")));A.appendChild(g1);
A.appendChild(E("div","t","🏅 Атақтар"));const g2=E("div","g");TITLES.forEach(s=>g2.appendChild(tgCosmeticCard(s,"title")));A.appendChild(g2);
const b=E("button","r","← Артқа");b.onclick=togetherMenu;A.appendChild(b)}
function tgCosmeticCard(item,kind){const list=kind=="skin"?tgProf.uSkins:tgProf.uTitles;const cur=kind=="skin"?tgProf.skin:tgProf.title;
const unlocked=list.includes(item.id),equipped=cur==item.id;
const c=E("div","c"+(equipped?" me":""),`<div style="font-size:24px">${item.ic||"⚪"}</div><div>${item.n}</div><div class="t">${unlocked?(equipped?"Киілген":"Бар"):item.cost+" 💰"}</div>`);
c.onclick=()=>{if(unlocked){if(kind=="skin")tgProf.skin=item.id;else tgProf.title=item.id;tgSaveProfile(tgProf);tgShop()}
else if(tgProf.coins>=item.cost){tgProf.coins-=item.cost;(kind=="skin"?tgProf.uSkins:tgProf.uTitles).push(item.id);tgSaveProfile(tgProf);snd("ok");tgShop()}
else{snd("no")}};return c}
function tgHost(subjId){tgSubj=SUBJECTS.find(s=>s.id==subjId);tgTP=tgSubj?tgSubj.tp:[];
const code=String(1000+Math.floor(Math.random()*9000));tgP=new Peer("cptog"+code);tgH=true;tgMe={n:ST[me][0],a:me};
tgP.on("open",()=>tgLobby(code));
tgP.on("error",e=>{if(e.type=="unavailable-id"){tgClose();tgHost(subjId)}else tgMsg("Қате: "+e.type)});
tgP.on("connection",c=>{tgC=[c];c.on("data",d=>tgOnData(d));c.on("close",()=>{tgPeer={};tgPeerPos=null})})}
function tgJoin(code){if(!/^\d{4}$/.test(code))return tgMsg("4 таңбалы код енгіз");tgMsg("Қосылып жатыр...");tgP=new Peer();tgMe={n:ST[me][0],a:me};
const to=setTimeout(()=>tgMsg("Қосыла алмады. Кодты не интернетті тексер."),12000);
tgP.on("open",()=>{tgConn=tgP.connect("cptog"+code,{reliable:true});tgC=[tgConn];
tgConn.on("open",()=>{clearTimeout(to);tgConn.send({t:"hi",n:tgMe.n,a:tgMe.a,skin:tgProf.skin,title:tgProf.title});tgLobby(code,true)});
tgConn.on("data",d=>tgOnData(d));
tgConn.on("close",()=>tgMsg("Байланыс үзілді"))});
tgP.on("error",e=>{clearTimeout(to);tgMsg(e.type=="peer-unavailable"?"Бөлме табылмады":"Қате: "+e.type)})}
function tgSend(d){tgC.forEach(c=>c.open&&c.send(d))}
function tgOnData(d){
if(d.t=="hi"){tgPeer={n:d.n,a:d.a,skin:d.skin,title:d.title};tgSend({t:"hello",n:tgMe.n,a:tgMe.a,skin:tgProf.skin,title:tgProf.title,subj:tgSubj&&tgSubj.id});tgLobbyRefresh()}
else if(d.t=="hello"){tgPeer={n:d.n,a:d.a,skin:d.skin,title:d.title};if(d.subj){tgSubj=SUBJECTS.find(s=>s.id==d.subj);tgTP=tgSubj?tgSubj.tp:[]}tgLobbyRefresh()}
else if(d.t=="startmap"){tgSubj=SUBJECTS.find(s=>s.id==d.subj);tgTP=tgSubj?tgSubj.tp:[];tgCoins=d.coins;tgItems=d.items;tgExtra=d.extra||{};tgDoorTarget=tgExtra.doorTarget;tgOpenMap()}
else if(d.t=="move"){tgPeerTarget={x:d.x,y:d.y};tgPeerVel={x:d.vx,y:d.vy}}
else if(d.t=="fx"){tgPeerState[d.k]=performance.now()}
else if(d.t=="say"){tgPeerBub={text:d.text,until:Date.now()+4000}}
else if(d.t=="spawn"){tgMon={x:d.x,y:d.y}}
else if(d.t=="despawn"){tgMon=null}
else if(d.t=="engage"){tgEnterBoss(d.taunt)}
else if(d.t=="bossResult"){tgPeerGot=d.got;tgCheckBossEnd()}
else if(d.t=="bossOutcome"){tgShowOutcome(d.win)}
else if(d.t=="collect"){tgCoins=tgCoins.filter(c=>c.id!=d.id)}
else if(d.t=="newcoin"){tgCoins.push(d.c)}
else if(d.t=="pickup"){const it=tgItems.find(x=>x.id==d.id);if(it)it.held=true}
else if(d.t=="drop"){const it=tgItems.find(x=>x.id==d.id);if(it){it.held=false;it.x=d.x;it.y=d.y}}
else if(d.t=="dooropen"){tgDoorOpen=true;snd("ok")}
else if(d.t=="vault"){tgVaultClaimed=true}
else if(d.t=="sortmatch"){tgPortalsDone.push(d.portalId);tgItems=tgItems.filter(x=>x.id!=d.cardId);snd("ok")}
else if(d.t=="robotfix"){tgRobotFixed=true;snd("ok")}}
function tgLobby(code,isGuest){tgCode=code;tgLobbyRender(isGuest)}
function tgLobbyRefresh(){if(document.getElementById("tglobby"))tgLobbyRender(!tgH)}
function tgLobbyRender(isGuest){A.innerHTML=head()+`<h1>Бөлме коды: ${tgCode}</h1><div class="q" id="tglobby"><div class="t">${tgMe.n} ${tgPeer.n?"+ "+tgPeer.n:"(сыныптасыңды күту)"}</div><div class="t">Пән: ${tgSubj?tgSubj.n:"—"}</div></div>`;
if(!isGuest){const go=E("button","","▶ Картаны бастау");go.onclick=()=>{if(!tgPeer.n)return tgMsg("Алдымен сыныптасың қосылсын");
const coins=tgGenCoins();let items,extra={};
if(tgSubj.id=="hist"){items=HIST_CARDS.map(c=>({id:c.id,label:c.n,x:c.x,y:c.y,held:false,portal:c.portal}))}
else if(tgSubj.id=="cs"){const ti=Math.floor(Math.random()*CS_TASKS.length);const task=CS_TASKS[ti];
const opts=sh([{label:task.correct,ok:true},...task.wrong.map(w=>({label:w,ok:false}))]);
items=opts.map((o,i)=>({id:i,label:o.label,x:SPOTS3[i].x,y:SPOTS3[i].y,held:false,ok:o.ok}));
extra.taskIdx=ti}
else{const target=ITEMS0[Math.floor(Math.random()*ITEMS0.length)];
items=ITEMS0.map((it,i)=>({id:i,label:it.w,x:it.x,y:it.y,held:false,m:it.m}));
extra.doorTarget=target.m}
tgSend({t:"startmap",subj:tgSubj.id,coins,items,extra});
tgCoins=coins;tgItems=items;tgExtra=extra;tgDoorTarget=extra.doorTarget;tgOpenMap()};A.appendChild(go)}
else A.appendChild(E("div","t","Хосттың бастауын күт..."));
const m=E("button","r","← Шығу");m.onclick=()=>{tgClose();subjects()};A.append(m,E("div","e")).lastChild.id="tgs"}
function tgGenCoins(){const spots=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(TGMAP[y][x]==0)spots.push([x,y]);
const picks=[];for(let i=0;i<6;i++){const[x,y]=spots[Math.floor(Math.random()*spots.length)];picks.push({id:tgCoinId++,x:x*TILE+TILE/2,y:y*TILE+TILE/2})}return picks}
function tgHintText(){
if(tgQuestMode=="hist")return"🏯 Тарихи тұлғаларды дұрыс дәуір порталына жеткіз! ("+tgPortalsDone.length+"/"+HIST_PORTALS.length+")";
if(tgQuestMode=="robot")return"🤖 "+CS_TASKS[tgExtra.taskIdx||0].task+" Дұрыс код блогын тауып роботқа апар!";
return"🔒 Есік үшін керек сөз: «"+tgDoorTarget+"» дегенді білдіретін орысша сөзді тап та алып кел!"}
function tgTitleText(){if(tgQuestMode=="hist")return"🗺️ Тарих: уақыт порталдары!";if(tgQuestMode=="robot")return"🗺️ C++: роботты жөнде!";return"🗺️ Орысша: есікті аш!"}
function tgOpenMap(){tgPos={x:TILE*1.5,y:TILE*1.5};tgVel={x:0,y:0};tgPeerPos=null;tgPeerTarget=null;tgMon=null;tgBub=null;tgPeerBub=null;tgSaidFlirt=false;
tgDoorOpen=false;tgVaultClaimed=false;tgCarrying=null;tgDash={t:0,cd:0};tgJump={t:0,cd:0};tgLaunch={t:0,dir:{x:0,y:0}};
tgPortalsDone=[];tgRobotFixed=false;
tgQuestMode=tgSubj&&tgSubj.id=="hist"?"hist":(tgSubj&&tgSubj.id=="cs"?"robot":"door");
A.innerHTML=head()+`<h1 style="margin-bottom:4px">${tgTitleText()}</h1><div class="t" style="text-align:center" id="tgdoorhint">${tgHintText()}</div>
<div id="tgwrap" style="position:relative;max-width:${COLS*TILE}px;margin:6px auto">
<canvas id="tgcv" width="${COLS*TILE}" height="${ROWS*TILE}" style="background:#0b0d14;border-radius:10px;display:block;width:100%;height:auto;border:2px solid #2a2e45;touch-action:none"></canvas>
<div id="tgstick" style="position:absolute;left:10px;bottom:10px;width:88px;height:88px;border-radius:50%;background:#ffffff14;border:2px solid #ffffff33;touch-action:none">
<div id="tgknob" style="position:absolute;left:26px;top:26px;width:36px;height:36px;border-radius:50%;background:#6c8cffcc"></div></div>
<button id="tgjump" style="position:absolute;right:66px;bottom:14px;width:52px;height:52px;border-radius:50%;font-size:18px">⤴️</button>
<button id="tgdash" style="position:absolute;right:10px;bottom:14px;width:52px;height:52px;border-radius:50%;font-size:18px">💨</button>
</div>
<div class="t" style="text-align:center">💰 ${tgProf.coins} · ⬆️⬇️⬅️➡️/WASD жүру · Space секіру · Shift жылдам серпіліс (dash)</div>
<div class="row" style="justify-content:center"><input id="tgsay" class="ci" style="width:180px" placeholder="Жаз да Enter бас..."><button id="tgleave" class="r">← Шығу</button></div>`;
const inp=document.getElementById("tgsay");
inp.onkeydown=e=>{if(e.key=="Enter"){const v=inp.value.trim();if(v){tgBub={text:v,until:Date.now()+4000};tgSend({t:"say",text:v})}inp.value="";inp.blur()}};
document.getElementById("tgleave").onclick=()=>{tgClose();subjects()};
tgSetupControls();
if(tgH)tgScheduleMonster();
tgLastTs=performance.now();tgLoop=requestAnimationFrame(tgTick)}
// ---- Басқару ----
function tgSetupControls(){
const stick=document.getElementById("tgstick"),knob=document.getElementById("tgknob");
let active=false,cx=0,cy=0;
const start=e=>{active=true;const r=stick.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;move(e)};
const move=e=>{if(!active)return;const p=e.touches?e.touches[0]:e;let dx=p.clientX-cx,dy=p.clientY-cy;
const max=28,d=Math.hypot(dx,dy);if(d>max){dx=dx/d*max;dy=dy/d*max}
knob.style.left=(26+dx)+"px";knob.style.top=(26+dy)+"px";
tgJoyVec={x:dx/max,y:dy/max};e.preventDefault()};
const end=()=>{active=false;knob.style.left="26px";knob.style.top="26px";tgJoyVec={x:0,y:0}};
stick.addEventListener("pointerdown",start);document.addEventListener("pointermove",move);document.addEventListener("pointerup",end);
document.getElementById("tgjump").addEventListener("pointerdown",e=>{e.preventDefault();tgTryJump()});
document.getElementById("tgdash").addEventListener("pointerdown",e=>{e.preventDefault();tgTryDash()});
tgSetupControls._cleanup=()=>{document.removeEventListener("pointermove",move);document.removeEventListener("pointerup",end)};
document.addEventListener("keydown",tgKeyDown);document.addEventListener("keyup",tgKeyUp)}
function tgRemoveControls(){if(tgSetupControls._cleanup)tgSetupControls._cleanup();document.removeEventListener("keydown",tgKeyDown);document.removeEventListener("keyup",tgKeyUp)}
function tgKeyDown(e){if(document.activeElement&&document.activeElement.id=="tgsay")return;
const m={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r",w:"u",s:"d",a:"l",d:"r",W:"u",S:"d",A:"l",D:"r"};
const k=m[e.key];if(k){tgKeys[k]=true;tgUpdateKeyVec()}
if(e.key==" "){e.preventDefault();tgTryJump()}
if(e.key=="Shift")tgTryDash()}
function tgKeyUp(e){const m={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r",w:"u",s:"d",a:"l",d:"r",W:"u",S:"d",A:"l",D:"r"};
const k=m[e.key];if(k){tgKeys[k]=false;tgUpdateKeyVec()}}
function tgUpdateKeyVec(){let x=(tgKeys.r?1:0)-(tgKeys.l?1:0),y=(tgKeys.d?1:0)-(tgKeys.u?1:0);
const d=Math.hypot(x,y);if(d>0){x/=d;y/=d}tgKeyVec={x,y}}
function tgInputVec(){return(tgJoyVec.x||tgJoyVec.y)?tgJoyVec:tgKeyVec}
function tgTryJump(){const now=performance.now();if(now-tgJump.cd<JUMPCD*1000||tgInBoss)return;tgJump={t:now,cd:now};tgSend({t:"fx",k:"jump"});snd("c")}
function tgTryDash(){const now=performance.now();if(now-tgDash.cd<DASHCD*1000||tgInBoss)return;
const v=tgInputVec();const d=Math.hypot(v.x,v.y)>.1?v:tgFacing;
tgDash={t:now,cd:now,dx:d.x,dy:d.y};tgSend({t:"fx",k:"dash"});snd("c")}
// ---- Негізгі цикл: физика ----
function tgTick(ts){const dt=Math.min(.05,(ts-tgLastTs)/1000);tgLastTs=ts;const now=ts;
if(!tgInBoss){
const dashing=now-tgDash.t<DASHTIME*1000;
if(dashing){tgVel.x=tgDash.dx*DASHSPD;tgVel.y=tgDash.dy*DASHSPD}
else{const v=tgInputVec();
if(v.x||v.y){tgFacing={x:v.x,y:v.y};tgVel.x+=v.x*ACC*dt;tgVel.y+=v.y*ACC*dt}
else{const sp=Math.hypot(tgVel.x,tgVel.y);if(sp>0){const f=Math.max(0,sp-FRIC*dt)/sp;tgVel.x*=f;tgVel.y*=f}}
const sp=Math.hypot(tgVel.x,tgVel.y);if(sp>MAXSPD){tgVel.x=tgVel.x/sp*MAXSPD;tgVel.y=tgVel.y/sp*MAXSPD}}
const jumping=now-tgJump.t<JUMPTIME*1000;
tgTryMove(tgVel.x*dt,tgVel.y*dt,jumping);
// серіппе
const tt=tgTile(tgPos.x,tgPos.y);
if(TGMAP[tt.y][tt.x]==3&&now-tgLaunch.t>800){tgLaunch={t:now,dir:{x:0,y:-1}};tgVel={x:0,y:-LAUNCHSPD};snd("ok")}
tgCheckCoins();tgCheckItems();
if(tgQuestMode=="hist")tgCheckPortals();else if(tgQuestMode=="robot")tgCheckRobot();else tgCheckDoor();
tgCheckProximity();
if(ts-tgLastSend>60){tgLastSend=ts;tgSend({t:"move",x:tgPos.x,y:tgPos.y,vx:tgVel.x,vy:tgVel.y})}
tgSoftCollide()}
if(tgPeerTarget){if(!tgPeerPos)tgPeerPos={...tgPeerTarget};
tgPeerPos.x+=(tgPeerTarget.x-tgPeerPos.x)*.3;tgPeerPos.y+=(tgPeerTarget.y-tgPeerPos.y)*.3}
tgDraw(ts);tgLoop=requestAnimationFrame(tgTick)}
function tgTryMove(dx,dy,jumping){
const nx=tgPos.x+dx;
if(!tgBlocked(nx,tgPos.y,jumping))tgPos.x=Math.max(TILE/2,Math.min(COLS*TILE-TILE/2,nx));else tgVel.x=0;
const ny=tgPos.y+dy;
if(!tgBlocked(tgPos.x,ny,jumping))tgPos.y=Math.max(TILE/2,Math.min(ROWS*TILE-TILE/2,ny));else tgVel.y=0}
function tgBlocked(px,py,jumping){
for(const[ox,oy]of[[0,0],[RADIUS-4,0],[-(RADIUS-4),0],[0,RADIUS-4],[0,-(RADIUS-4)]]){
const t=tgTile(px+ox,py+oy),ty=tgTileType(t.x,t.y);
if(ty==1)return true; // қабырға әрқашан бөгейді
if(ty==2&&!jumping)return true} // шұңқыр тек секірмесе бөгейді
return false}
function tgSoftCollide(){if(!tgPeerPos)return;const dx=tgPos.x-tgPeerPos.x,dy=tgPos.y-tgPeerPos.y,d=Math.hypot(dx,dy),min=RADIUS*2-4;
if(d>0&&d<min){const push=(min-d)/2;tgPos.x+=dx/d*push;tgPos.y+=dy/d*push}}
function tgCheckCoins(){for(const c of tgCoins){if(Math.hypot(tgPos.x-c.x,tgPos.y-c.y)<18){
tgCoins=tgCoins.filter(x=>x.id!=c.id);tgSend({t:"collect",id:c.id});tgProf.coins+=5;tgSaveProfile(tgProf);snd("c");
if(tgH)setTimeout(()=>{const nc=tgGenCoins()[0];nc.id=tgCoinId++;tgCoins.push(nc);tgSend({t:"newcoin",c:nc})},9000);
break}}}
function tgCheckItems(){
if(!tgCarrying){for(const it of tgItems){if(!it.held&&Math.hypot(tgPos.x-it.x,tgPos.y-it.y)<20){
it.held=true;tgCarrying=it;tgSend({t:"pickup",id:it.id});snd("c");break}}}}
function tgCheckDoor(){if(tgDoorOpen||!tgCarrying)return;
const dx=tgPos.x/TILE-DOOR.x-.5,dy=tgPos.y/TILE-DOOR.y-.5;
if(Math.hypot(dx,dy)<1.3){if(isCorrectItem(tgCarrying)){tgDoorOpen=true;tgSend({t:"dooropen"});
tgProf.coins+=15;tgSaveProfile(tgProf);tgCarrying=null;const h=document.getElementById("tgdoorhint");if(h)h.textContent="🔓 Есік ашылды! +15💰 Ішінде тағы сыйлық бар.";victory(true)}
else{tgCarrying.x=tgPos.x;tgCarrying.y=tgPos.y;tgCarrying.held=false;tgSend({t:"drop",id:tgCarrying.id,x:tgCarrying.x,y:tgCarrying.y});tgCarrying=null;snd("no")}}}
function isCorrectItem(it){return it.m===tgDoorTarget}
function tgCheckPortals(){if(!tgCarrying)return;
for(const p of HIST_PORTALS){if(tgPortalsDone.includes(p.id))continue;
const dx=tgPos.x/TILE-p.x-.5,dy=tgPos.y/TILE-p.y-.5;
if(Math.hypot(dx,dy)<1.3){
if(tgCarrying.portal===p.id){tgPortalsDone.push(p.id);tgSend({t:"sortmatch",cardId:tgCarrying.id,portalId:p.id});
tgItems=tgItems.filter(x=>x.id!=tgCarrying.id);tgProf.coins+=12;tgSaveProfile(tgProf);tgCarrying=null;snd("ok");
const h=document.getElementById("tgdoorhint");if(h)h.textContent=tgHintText();
if(tgPortalsDone.length===HIST_PORTALS.length){tgProf.coins+=25;tgSaveProfile(tgProf);victory(true)}}
else{tgCarrying.x=tgPos.x;tgCarrying.y=tgPos.y;tgCarrying.held=false;tgSend({t:"drop",id:tgCarrying.id,x:tgCarrying.x,y:tgCarrying.y});tgCarrying=null;snd("no")}
break}}}
function tgCheckRobot(){if(tgRobotFixed||!tgCarrying)return;
const dx=tgPos.x/TILE-ROBOT_POS.x-.5,dy=tgPos.y/TILE-ROBOT_POS.y-.5;
if(Math.hypot(dx,dy)<1.3){
if(tgCarrying.ok){tgRobotFixed=true;tgSend({t:"robotfix"});tgProf.coins+=20;tgSaveProfile(tgProf);tgCarrying=null;snd("ok");
const h=document.getElementById("tgdoorhint");if(h)h.textContent="🤖✅ Робот жөнделді! +20💰";victory(true)}
else{tgCarrying.x=tgPos.x;tgCarrying.y=tgPos.y;tgCarrying.held=false;tgSend({t:"drop",id:tgCarrying.id,x:tgCarrying.x,y:tgCarrying.y});tgCarrying=null;snd("no")}}}
function tgCheckVault(){if(tgVaultClaimed||!tgDoorOpen)return;
const dx=tgPos.x/TILE-VAULT.x-.5,dy=tgPos.y/TILE-VAULT.y-.5;
if(Math.hypot(dx,dy)<.9){tgVaultClaimed=true;tgSend({t:"vault"});tgProf.coins+=20;tgSaveProfile(tgProf);snd("ok")}}
function tgCheckProximity(){tgCheckVault();if(!tgMon||tgInBoss)return;
if(Math.hypot(tgPos.x-tgMon.x,tgPos.y-tgMon.y)<26){const taunt=TAUNTS[Math.floor(Math.random()*TAUNTS.length)];tgSend({t:"engage",taunt});tgEnterBoss(taunt)}}
function tgScheduleMonster(){if(!tgH)return;clearTimeout(tgMonT);const ms=(150+Math.random()*180)*1000;
tgMonT=setTimeout(()=>{if(tgInBoss||tgMon)return;const spots=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(TGMAP[y][x]==0)spots.push([x,y]);
const[x,y]=spots[Math.floor(Math.random()*spots.length)];tgMon={x:x*TILE+TILE/2,y:y*TILE+TILE/2};tgSend({t:"spawn",x:tgMon.x,y:tgMon.y});
tgMonT=setTimeout(()=>{if(tgMon&&!tgInBoss){tgMon=null;tgSend({t:"despawn"});tgScheduleMonster()}},90000)},ms)}
function tgEnterBoss(taunt){if(tgInBoss)return;tgInBoss=true;tgGot=false;tgPeerGot=null;
const pool=[];(tgTP||[]).forEach(t=>t.it.forEach(q=>{if(q[0]=="q")pool.push(q)}));
const q=pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
const ov=E("div","ov");ov.id="tgov";ov.innerHTML=`<div style="width:300px"><h1 style="margin-top:0">😈 Завуч шабуылдады!</h1><div class="q" style="border-color:#ff5a6a"><div class="t">${taunt}</div></div>
<div class="q"><div id="bq" style="white-space:pre-wrap"></div><div id="ban"></div><div class="t" id="btimer">45</div></div><div class="t" id="bstat">Сен: 🤛 қарусыз · Жұбың: 🤛 қарусыз</div></div>`;
document.body.appendChild(ov);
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
const ov=document.getElementById("tgov");
if(win){victory(true);tgProf.coins+=30;tgSaveProfile(tgProf);const q=WINQ[Math.floor(Math.random()*WINQ.length)];
if(ov)ov.innerHTML=`<div style="width:300px"><h1 style="margin-top:0">🏆 Завуч жеңілді! (+30💰)</h1><div class="q" style="text-align:center">${q}</div><div id="tgok"></div></div>`;
}else{snd("no");if(ov)ov.innerHTML=`<div style="width:300px"><h1 style="margin-top:0">😈 Завуч: «Әзірге аман қалдым!»</h1><div class="q" style="text-align:center">Екеуің де қару алмасаңдар, жеңе алмайсыңдар.</div><div id="tgok"></div></div>`}
const b=E("button","","Жалғастыру");b.onclick=()=>{if(ov)ov.remove();if(tgH)tgScheduleMonster()};document.getElementById("tgok").appendChild(b)}
function tgMaybeFlirt(){if(tgSaidFlirt||!tgPeerPos)return;const names=[tgMe.n,tgPeer.n];
if(names.includes("Hazis")&&names.includes("Minara")){tgSaidFlirt=true;
setTimeout(()=>{if(tgMe.n=="Minara"){tgBub={text:"Hazis, бүгін сабақтан кейін бірге қайтамыз ба? 😳",until:Date.now()+4500};tgSend({t:"say",text:tgBub.text})}},600);
setTimeout(()=>{if(tgMe.n=="Hazis"){tgBub={text:"Әрине, сен үшін уақыт табамын 😉",until:Date.now()+4500};tgSend({t:"say",text:tgBub.text})}},2800)}}
// ---- Draw ----
function tgDraw(now){const cv=document.getElementById("tgcv");if(!cv)return;const ctx=cv.getContext("2d");
ctx.clearRect(0,0,cv.width,cv.height);
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const ty=tgTileType(x,y);
ctx.fillStyle=ty==1?"#2a2e45":ty==2?"#05060a":ty==3?"#3b4a8f":"#171a28";ctx.fillRect(x*TILE,y*TILE,TILE-1,TILE-1);
if(ty==3){ctx.font="14px sans-serif";ctx.textAlign="center";ctx.fillText("🌀",x*TILE+TILE/2,y*TILE+TILE/2+5)}}
if(tgQuestMode=="door"){ctx.strokeStyle="#ffd54a";ctx.lineWidth=2;ctx.strokeRect(DOOR.x*TILE+2,DOOR.y*TILE+2,TILE-4,TILE-4)}
ctx.font="16px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
if(tgQuestMode=="hist")HIST_PORTALS.forEach(p=>{const done=tgPortalsDone.includes(p.id);
ctx.beginPath();ctx.arc(p.x*TILE+16,p.y*TILE+16,15,0,7);ctx.fillStyle=done?"#173324":"#1d2030";ctx.fill();
ctx.strokeStyle=done?"#3ecf7a":"#6c8cff";ctx.lineWidth=2;ctx.stroke();
ctx.font="16px sans-serif";ctx.fillText(done?"✅":"🌀",p.x*TILE+16,p.y*TILE+16);
ctx.font="9px sans-serif";ctx.fillStyle="#e8eaf2";ctx.fillText(p.n,p.x*TILE+16,p.y*TILE+16+22)});
if(tgQuestMode=="robot"){ctx.font="22px sans-serif";ctx.fillText(tgRobotFixed?"🤖✅":"🤖",ROBOT_POS.x*TILE+16,ROBOT_POS.y*TILE+16)}
tgCoins.forEach(c=>ctx.fillText("💰",c.x,c.y));
tgItems.forEach(it=>{if(!it.held){const lbl=it.label.length>24?it.label.slice(0,22)+"…":it.label;
ctx.font="10px sans-serif";ctx.fillStyle="#ffd68a";ctx.fillText(lbl,it.x,it.y-12);
ctx.font="16px sans-serif";ctx.fillText(tgQuestMode=="hist"?"🪪":tgQuestMode=="robot"?"💻":"📦",it.x,it.y)}});
if(tgMon)drawAvatar(ctx,tgMon.x,tgMon.y,"#8b0000","😈","Завуч",null,null,0,0);
if(tgPeerPos){const jp=now-tgPeerState.jump<JUMPTIME*1000,ds=now-tgPeerState.dash<DASHTIME*1000;
drawAvatar(ctx,tgPeerPos.x,tgPeerPos.y,PAL[tgPeer.a]?PAL[tgPeer.a][0]:"#555",null,tgPeer.n,tgPeerBub,tgPeer,jp?1:0,ds?1:0)}
const jp=now-tgJump.t<JUMPTIME*1000,ds=now-tgDash.t<DASHTIME*1000;
drawAvatar(ctx,tgPos.x,tgPos.y,PAL[me]?PAL[me][0]:"#555",null,tgMe.n,tgBub,tgProf,jp?1:0,ds?1:0);
if(tgCarrying)ctx.fillText(tgQuestMode=="hist"?"🪪":tgQuestMode=="robot"?"💻":"📦",tgPos.x+16,tgPos.y-16);
if(tgPeerBub&&Date.now()>tgPeerBub.until)tgPeerBub=null;
if(tgBub&&Date.now()>tgBub.until)tgBub=null;
if(tgPeerPos&&!tgSaidFlirt)tgMaybeFlirt()}
function drawAvatar(ctx,x,y,color,emoji,label,bub,prof,jumping,dashing){
if(dashing){ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(x-6,y,12,0,7);ctx.fillStyle=color;ctx.fill();ctx.globalAlpha=1}
const scale=jumping?1.25:1,yOff=jumping?-6:0;
ctx.beginPath();ctx.ellipse(x,y+13,11,4,0,0,7);ctx.fillStyle="#0007";ctx.fill();
ctx.beginPath();ctx.arc(x,y+yOff,13*scale,0,7);ctx.fillStyle=color;ctx.fill();
const skin=prof&&SKINS.find(s=>s.id==prof.skin);
ctx.font="16px sans-serif";ctx.fillText(emoji||(label?label[0]:"?"),x,y+yOff);
if(skin&&skin.ic){ctx.font="13px sans-serif";ctx.fillText(skin.ic,x+11,y+yOff-11)}
const title=prof&&TITLES.find(t=>t.id==prof.title);
ctx.font="10px sans-serif";ctx.fillStyle="#e8eaf2";
ctx.fillText((title&&title.id!="title_none"?"["+title.n+"] ":"")+(label||""),x,y+24);
if(bub){ctx.font="11px sans-serif";const w=Math.min(170,ctx.measureText(bub.text).width+14);
ctx.fillStyle="#1d2030";ctx.strokeStyle="#6c8cff";ctx.lineWidth=1.5;
const bx=Math.max(2,Math.min(COLS*TILE-w-2,x-w/2)),by=y-34;
ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,w,18,6):ctx.rect(bx,by,w,18);ctx.fill();ctx.stroke();
ctx.fillStyle="#e8eaf2";ctx.textAlign="left";ctx.fillText(bub.text.slice(0,30),bx+7,by+10);ctx.textAlign="center"}}
