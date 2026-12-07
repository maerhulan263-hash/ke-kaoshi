// Бірге оқу бөлмесі: WeChat-тәрізді чат + анда-санда "Завуч" боссы шабуыл жасайды (PeerJS, 2 адамға дейін).
let tgP,tgConn,tgC=[],tgH=false,tgMe={},tgPeer={},tgBossT,tgInBoss=false,tgGot=false,tgPeerGot=null,tgSaidFlirt=false,tgCode="",tgLog=[];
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
function tgClose(){clearTimeout(tgBossT);try{tgP&&tgP.destroy()}catch(e){}tgP=tgConn=null;tgC=[];tgH=false;tgPeer={};tgInBoss=false;tgSaidFlirt=false}
function togetherMenu(){tgClose();A.innerHTML=head()+`<h1>👥 Бірге оқу бөлмесі</h1><div class="q">Сыныптасыңмен бір бөлмеде отырып, жазыса аласың. Анда-санда «Завуч» боссы шабуыл жасайды — екеуің бірге жеңуге тиіссіңдер!</div>`;
const a=E("button","","🏠 Бөлме құру"),i=E("input","ci"),j=E("button","","🚪 Қосылу"),m=E("button","r","← Мәзір");
i.placeholder="Бөлме коды";i.inputMode="numeric";a.onclick=tgHost;j.onclick=()=>tgJoin(i.value.trim());m.onclick=subjects;
A.append(a,E("div"),i,j,E("div"),m,E("div","e")).lastChild.id="tgs"}
function tgHost(){const code=String(1000+Math.floor(Math.random()*9000));tgP=new Peer("cptog"+code);tgH=true;
tgMe={n:ST[me][0],a:me};
tgP.on("open",()=>tgRoom(code));
tgP.on("error",e=>{if(e.type=="unavailable-id"){tgClose();tgHost()}else tgMsg("Қате: "+e.type)});
tgP.on("connection",c=>{tgC=[c];c.on("data",d=>tgOnData(d,c));c.on("close",()=>{tgPeer={};tgRoom()})})}
function tgJoin(code){if(!/^\d{4}$/.test(code))return tgMsg("4 таңбалы код енгіз");tgMsg("Қосылып жатыр...");tgP=new Peer();tgMe={n:ST[me][0],a:me};
const to=setTimeout(()=>tgMsg("Қосыла алмады. Кодты не интернетті тексер."),12000);
tgP.on("open",()=>{tgConn=tgP.connect("cptog"+code,{reliable:true});tgC=[tgConn];
tgConn.on("open",()=>{clearTimeout(to);tgConn.send({t:"hi",n:tgMe.n,a:tgMe.a});tgRoom(code)});
tgConn.on("data",d=>tgOnData(d,tgConn));
tgConn.on("close",()=>tgMsg("Байланыс үзілді"))});
tgP.on("error",e=>{clearTimeout(to);tgMsg(e.type=="peer-unavailable"?"Бөлме табылмады":"Қате: "+e.type)})}
function tgSend(d){tgC.forEach(c=>c.open&&c.send(d))}
function tgOnData(d,c){
if(d.t=="hi"){tgPeer={n:d.n,a:d.a};tgSend({t:"hello",n:tgMe.n,a:tgMe.a});tgRoom();tgMaybeFlirt()}
else if(d.t=="hello"){tgPeer={n:d.n,a:d.a};tgRoom();tgMaybeFlirt()}
else if(d.t=="chat"){tgAddMsg(d.from,d.text,d.sys)}
else if(d.t=="boss"){tgStartBossLocal(d.taunt)}
else if(d.t=="bossResult"){tgPeerGot=d.got;tgCheckBossEnd()}
else if(d.t=="bossOutcome"){tgShowOutcome(d.win)}}
function tgMaybeFlirt(){if(!tgH||tgSaidFlirt)return;
const names=[tgMe.n,tgPeer.n];
if(names.includes("Hazis")&&names.includes("Minara")){tgSaidFlirt=true;
setTimeout(()=>{const line={t:"chat",from:"Minara",text:"Hazis, бүгін сабақтан кейін бірге қайтамыз ба? 😳",sys:true};tgSend(line);tgAddMsg(line.from,line.text,true)},1200);
setTimeout(()=>{const line={t:"chat",from:"Hazis",text:"Әрине, сен үшін уақыт табамын 😉",sys:true};tgSend(line);tgAddMsg(line.from,line.text,true)},3200);
if(!tgBossT)tgScheduleBoss()}}
function tgScheduleBoss(){if(!tgH)return;clearTimeout(tgBossT);
const ms=(150+Math.random()*180)*1000; // ~2.5–5.5 минут аралығы
tgBossT=setTimeout(()=>{if(tgInBoss)return;const taunt=TAUNTS[Math.floor(Math.random()*TAUNTS.length)];tgSend({t:"boss",taunt});tgStartBossLocal(taunt);tgScheduleBoss()},ms)}
function tgRoom(code){tgCode=code||tgCode;A.innerHTML=head()+`<h1>Бөлме коды: ${tgCode}</h1><div class="top"><div class="t">${tgMe.n} ${tgPeer.n?"+ "+tgPeer.n:"(сыныптасыңды күту)"}</div></div>
<div id="tgchat" style="height:260px;overflow-y:auto;background:#0b0d14;border-radius:10px;padding:10px;margin:8px 0"></div>
<div class="row"><input id="tgin" class="ci" style="flex:1;width:auto" placeholder="Хабарлама жаз..."><button id="tgsend">Жіберу</button></div>
<button id="tgleave" class="r">← Шығу</button>`;
tgLog.forEach(m=>tgRenderMsg(m.from,m.text,m.sys));
const inp=document.getElementById("tgin"),send=()=>{const v=inp.value.trim();if(!v)return;const m={t:"chat",from:tgMe.n,text:v};tgSend(m);tgAddMsg(m.from,m.text);inp.value=""};
document.getElementById("tgsend").onclick=send;inp.onkeydown=e=>{if(e.key=="Enter")send()};
document.getElementById("tgleave").onclick=()=>{tgClose();subjects()};
if(tgH&&!tgBossT)tgScheduleBoss()}
function tgRenderMsg(from,text,sys){const box=document.getElementById("tgchat");if(!box)return;
const d=E("div",null,`<b style="color:${sys?'#ffd54a':'#6c8cff'}">${from}:</b> ${text.replace(/</g,"&lt;")}`);d.style.margin="4px 0";d.style.fontSize="14px";
box.appendChild(d);box.scrollTop=box.scrollHeight}
function tgAddMsg(from,text,sys){tgLog.push({from,text,sys});tgRenderMsg(from,text,sys)}
function tgStartBossLocal(taunt){if(tgInBoss)return;tgInBoss=true;tgGot=false;tgPeerGot=null;
const pool=[];[typeof TP_CS!="undefined"?TP_CS:[],typeof TP_HIST!="undefined"?TP_HIST:[],typeof TP_RU!="undefined"?TP_RU:[]].forEach(TPx=>TPx.forEach(t=>t.it.forEach(q=>{if(q[0]=="q")pool.push(q)})));
const q=pool[Math.floor(Math.random()*pool.length)];
A.innerHTML=head()+`<h1>😈 Завуч шабуылдады!</h1><div class="q" style="border-color:#ff5a6a"><div class="t">${taunt}</div></div>
<div class="q"><div id="bq" style="white-space:pre-wrap"></div><div id="ban"></div><div class="t" id="btimer">45</div></div><div class="t" id="bstat">Сен: 🤛 қарусыз · Жұбың: 🤛 қарусыз</div>`;
document.getElementById("bq").textContent=q?q[1]:"Сұрақ табылмады, бірақ Завуч барыбір шабуылдайды!";
let left=45;const tEl=document.getElementById("btimer");
const tm=setInterval(()=>{left--;if(tEl)tEl.textContent=left;if(left<=0){clearInterval(tm);tgReportBoss(false)}},1000);
if(q){const an=document.getElementById("ban");sh(q[2].map((x,i)=>[x,i])).forEach(([x,i])=>{const b=E("button","o");b.textContent=x;
b.onclick=()=>{clearInterval(tm);[...an.children].forEach(y=>y.disabled=true);
if(i===0){b.classList.add("ok");snd("ok");tgReportBoss(true)}else{b.classList.add("no");snd("no");tgReportBoss(false)}};an.appendChild(b)})}}
function tgReportBoss(got){tgGot=got;tgSend({t:"bossResult",got});
const st=document.getElementById("bstat");if(st)st.textContent=`Сен: ${got?"⚔️ қару алдың!":"🤛 қарусыз қалдың"} · Жұбың: ${tgPeerGot==null?"⏳ күтілуде":(tgPeerGot?"⚔️ қаруы бар":"🤛 қарусыз")}`;
tgCheckBossEnd()}
function tgCheckBossEnd(){const st=document.getElementById("bstat");
if(st)st.textContent=`Сен: ${tgGot?"⚔️ қару алдың!":"🤛 қарусыз қалдың"} · Жұбың: ${tgPeerGot==null?"⏳ күтілуде":(tgPeerGot?"⚔️ қаруы бар":"🤛 қарусыз")}`;
if(tgPeerGot!==null){const win=tgGot&&tgPeerGot;if(tgH)tgSend({t:"bossOutcome",win});tgShowOutcome(win)}}
function tgShowOutcome(win){if(!tgInBoss)return;tgInBoss=false;
if(win){victory(true);const q=WINQ[Math.floor(Math.random()*WINQ.length)];
A.innerHTML=head()+`<h1>🏆 Завуч жеңілді!</h1><div class="q" style="text-align:center">${q}</div>`;
}else{snd("no");A.innerHTML=head()+`<h1>😈 Завуч: «Әзірге жеңдіңдер, бірақ мен қайтып келемін!»</h1><div class="q" style="text-align:center">Екеуің де қару алмасаңдар, жеңе алмайсыңдар. Келесі жолы жақсы дайындал!</div>`}
const b=E("button","","Бөлмеге оралу");b.onclick=()=>tgRoom();A.appendChild(b)}
function tgRender(){}
