// 暗黑霓虹竞技场乱斗 + 微信风格群聊 (支持单人随时开玩 & PeerJS 多人联机，电脑/手机双端适配)
(function(){
const HEROES=[
  {id:"rifle",name:"脉冲突击",icon:"⚡",col:"#38bdf8",hp:120,spd:255,cd:0.17,dmg:18,cnt:1,spr:0.06,rng:520,bspd:620,ult:"超载弹幕",desc:"高射速步枪 · 大招3秒三连散射"},
  {id:"shotgun",name:"重装爆破",icon:"💥",col:"#fb923c",hp:170,spd:225,cd:0.52,dmg:14,cnt:5,spr:0.42,rng:300,bspd:540,ult:"震荡核爆",desc:"5发高伤霰弹 · 大招清弹幕击退"},
  {id:"sniper",name:"幽灵狙击",icon:"🎯",col:"#c084fc",hp:100,spd:245,cd:0.58,dmg:48,cnt:1,spr:0.01,rng:760,bspd:980,ult:"轨道死光",desc:"超远穿透激光 · 大招贯穿全场"}
];
const PERKS=[
  {id:"dmg",n:"🔥 霓虹增幅",d:"武器伤害 +25%"},
  {id:"spd",n:"⚡ 极速神经",d:"射速 +20%，移动速度 +12%"},
  {id:"vamp",n:"🩸 能量虹吸",d:"击杀敌人回复 8 点生命"},
  {id:"blades",n:"🌀 环绕飞刃",d:"召唤 2 把自动切割周围敌人的光刃"},
  {id:"bounce",n:"🎱 弹射棱镜",d:"子弹碰墙可反弹 1 次"},
  {id:"shock",n:"🌩️ 连锁电弧",d:"命中敌人有概率触发范围闪电"}
];
const EMOJIS=["🔥 牛逼！","🆘 救命啊","⚡ 快抢空投","😈 教导主任来了","😂 笑死我了","👍 稳得一批","🎯 跟我冲","💊 残血求奶"];
const FALLBACK_QS=[
  ["q","C++ 中用于标准输出的对象是？",["cout","cin","printf_s","scan"]],
  ["q","时间复杂度 O(1) 代表什么？",["常数时间，与数据规模无关","线性时间","对数时间","平方时间"]],
  ["q","1465-1466 年建立哈萨克汗国的两位苏丹是？",["Керей мен Жәнібек","Абылай мен Тәуке","Қасым мен Есім","Әбілқайыр мен Барақ"]],
  ["q","二进制 1010 对应的十进制数是？",["10","8","12","14"]],
  ["q","HTTP 状态码 404 表示？",["未找到资源 (Not Found)","服务器内部错误","请求成功","无权限访问"]]
];

// ---- 状态 ----
let tgPeer=null,tgConns=[],tgHostConn=null,tgIsHost=false,tgRoom="",tgTab="chat";
let tgMembers={},tgMsgs=[],tgUnread=0,tgSubjId="cs",tgHeroIdx=0,tgMode="coop";
let G=null,tgRAF=0,tgSyncTimer=0,tgToastTimer=0;

const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const nowStr=()=>{const d=new Date();return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const myName=()=>typeof ST!="undefined"&&ST[me]?ST[me][0]:"玩家";
const myAv=()=>typeof me=="number"?me:0;

function getQuizPool(){
  const pool=[];
  const sub=(typeof SUBJECTS!="undefined")?SUBJECTS.find(s=>s.id===tgSubjId):null;
  if(sub&&sub.tp)sub.tp.forEach(t=>t.it.forEach(q=>{if(q[0]==="q")pool.push(q)}));
  if(pool.length<4&&typeof SUBJECTS!="undefined"){
    SUBJECTS.forEach(s=>s.tp&&s.tp.forEach(t=>t.it.forEach(q=>{if(q[0]==="q")pool.push(q)})));
  }
  return pool.length?pool:FALLBACK_QS;
}
function pickQuiz(){
  const p=getQuizPool();
  return p[Math.floor(Math.random()*p.length)];
}

// ---- 网络通信 (PeerJS) ----
function tgNetClose(){
  clearInterval(tgSyncTimer);
  try{tgPeer&&tgPeer.destroy()}catch(e){}
  tgPeer=null;tgConns=[];tgHostConn=null;tgIsHost=false;tgRoom="";tgMembers={};
}
function tgSendAll(pkt,excludeConn){
  if(tgIsHost){
    tgConns.forEach(c=>{if(c!==excludeConn&&c.open)c.send(pkt)});
  }else if(tgHostConn&&tgHostConn.open){
    tgHostConn.send(pkt);
  }
}
function tgAddMsg(m){
  tgMsgs.push(m);
  if(tgMsgs.length>120)tgMsgs.shift();
  if(G){
    if(m.type==="chat"&&m.name!==myName())showToast(`${m.name}: ${m.text}`);
  }else if(tgTab!=="chat"&&m.type==="chat"){
    tgUnread++;
    renderShell();
  }else if(tgTab==="chat"&&!G){
    renderFeed();
  }
}
function showToast(txt){
  let t=document.querySelector(".wx-toast");
  if(t)t.remove();
  t=document.createElement("div");
  t.className="wx-toast";
  t.textContent="💬 "+txt;
  t.onclick=()=>{t.remove();if(G){openQuickChat()}};
  document.body.appendChild(t);
  clearTimeout(tgToastTimer);
  tgToastTimer=setTimeout(()=>t&&t.remove(),3200);
}

function tgCreateRoom(){
  tgNetClose();
  if(typeof Peer==="undefined")return alert("联机模块未加载，请检查网络，但你可以直接玩单人模式！");
  const code=String(1000+Math.floor(Math.random()*9000));
  tgIsHost=true;tgRoom=code;
  tgMembers={HOST:{id:"HOST",name:myName(),av:myAv(),hero:tgHeroIdx}};
  tgPeer=new Peer("cpnb"+code);
  tgPeer.on("open",()=>{
    tgAddMsg({type:"sys",text:`你创建了联机房间 [${code}]，快把房间号发到群里！`});
    renderShell();
  });
  tgPeer.on("error",e=>{
    if(e.type==="unavailable-id"){tgCreateRoom()}
    else{tgAddMsg({type:"sys",text:"创建房间失败: "+e.type});renderShell()}
  });
  tgPeer.on("connection",c=>{
    tgConns.push(c);
    c.on("data",d=>onHostData(c,d));
    c.on("close",()=>{
      const m=tgMembers[c.peer];
      delete tgMembers[c.peer];
      tgConns=tgConns.filter(x=>x!==c);
      if(m)tgBroadcastSys(`${m.name} 离开了房间`);
      tgSendAll({type:"members",members:tgMembers,subj:tgSubjId,mode:tgMode});
      if(!G)renderShell();
    });
  });
}

function tgJoinRoom(code){
  if(!/^\d{4}$/.test(code))return alert("请输入 4 位数字房间号");
  if(typeof Peer==="undefined")return alert("联机模块未加载，请检查网络！");
  tgNetClose();
  tgIsHost=false;tgRoom=code;
  tgPeer=new Peer();
  const to=setTimeout(()=>{tgAddMsg({type:"sys",text:"连接超时，请检查房间号或网络"});renderShell()},10000);
  tgPeer.on("open",()=>{
    tgHostConn=tgPeer.connect("cpnb"+code,{reliable:true});
    tgHostConn.on("open",()=>{
      clearTimeout(to);
      tgHostConn.send({type:"hello",name:myName(),av:myAv(),hero:tgHeroIdx});
      tgAddMsg({type:"sys",text:`已加入房间 [${code}]`});
      renderShell();
    });
    tgHostConn.on("data",onClientData);
    tgHostConn.on("close",()=>{
      tgAddMsg({type:"sys",text:"与房主的连接已断开"});
      if(!G)renderShell();
    });
  });
  tgPeer.on("error",e=>{
    clearTimeout(to);
    tgAddMsg({type:"sys",text:e.type==="peer-unavailable"?"未找到该房间":"连接错误: "+e.type});
    renderShell();
  });
}

function tgBroadcastSys(text){
  const m={type:"sys",text};
  tgAddMsg(m);
  tgSendAll({type:"chatpkt",msg:m});
}

function onHostData(c,d){
  if(d.type==="hello"){
    tgMembers[c.peer]={id:c.peer,name:d.name,av:d.av,hero:d.hero||0};
    c.send({type:"sync_init",members:tgMembers,subj:tgSubjId,mode:tgMode,msgs:tgMsgs.slice(-30)});
    tgSendAll({type:"members",members:tgMembers,subj:tgSubjId,mode:tgMode},c);
    tgBroadcastSys(`${d.name} 加入了群聊与房间`);
    if(!G)renderShell();
  }else if(d.type==="chatpkt"){
    tgAddMsg(d.msg);
    tgSendAll(d,c);
  }else if(d.type==="set_hero"){
    if(tgMembers[c.peer])tgMembers[c.peer].hero=d.hero;
    tgSendAll({type:"members",members:tgMembers,subj:tgSubjId,mode:tgMode});
    if(!G)renderShell();
  }else if(d.type==="input"&&G){
    const p=G.players[c.peer];
    if(p){p.ix=d.ix;p.iy=d.iy;p.aim=d.aim;p.firing=d.firing;if(d.dash)tryDash(p);if(d.ult)tryUlt(p)}
  }else if(d.type==="quiz_ans"&&G){
    handleQuizReward(c.peer,d.ok);
  }
}

function onClientData(d){
  if(d.type==="sync_init"){
    tgMembers=d.members||{};tgSubjId=d.subj||tgSubjId;tgMode=d.mode||tgMode;
    if(d.msgs&&d.msgs.length)tgMsgs=d.msgs;
    if(!G)renderShell();
  }else if(d.type==="members"){
    tgMembers=d.members||{};
    if(d.subj)tgSubjId=d.subj;
    if(d.mode)tgMode=d.mode;
    if(!G)renderShell();
  }else if(d.type==="chatpkt"){
    tgAddMsg(d.msg);
  }else if(d.type==="start_game"){
    tgSubjId=d.subj;tgMode=d.mode;
    launchArena(false,d.myId);
  }else if(d.type==="state"&&G&&!tgIsHost){
    applyHostSnapshot(d);
  }else if(d.type==="fx"&&G){
    spawnParticles(d.x,d.y,d.col,d.n||10);
    if(d.txt)addFloatText(d.x,d.y,d.txt,d.col);
    if(d.snd)snd(d.snd);
  }else if(d.type==="game_over"&&G){
    showGameOver(d.win,d.title,d.sub);
  }
}

// ---- 微信风格大厅 & 聊天界面 ----
window.togetherMenu=function(){
  stopArena();
  if(!tgMsgs.length){
    tgMsgs.push({type:"sys",text:"欢迎来到群聊工程师微信开黑群！支持单人随时开玩或联机对战"});
  }
  renderShell();
};

function renderShell(){
  if(G)return;
  const cnt=Math.max(1,Object.keys(tgMembers).length);
  const subList=(typeof SUBJECTS!="undefined")?SUBJECTS.filter(s=>s.ready):[];
  A.innerHTML=`<div class="wx-shell">
    <div class="wx-top">
      <button id="wxback" class="wx-iconbtn" style="font-size:13px;padding:6px 10px">← 返回学习</button>
      <div class="wx-title">群聊工程师 (${cnt}人)</div>
      <span class="wx-badge">${tgRoom?"房间 "+tgRoom:"单机模式"}</span>
    </div>
    <div class="wx-tabs">
      <button id="tabChat" class="wx-tab ${tgTab==="chat"?"on":""}">💬 微信聊天${tgUnread?` (${tgUnread})`:""}</button>
      <button id="tabLobby" class="wx-tab ${tgTab==="lobby"?"on":""}">🎮 霓虹乱斗大厅</button>
    </div>
    <div id="wxBody" style="flex:1;display:flex;flex-direction:column;min-height:0"></div>
  </div>`;
  document.getElementById("wxback").onclick=()=>{tgNetClose();subjects()};
  document.getElementById("tabChat").onclick=()=>{tgTab="chat";tgUnread=0;renderShell()};
  document.getElementById("tabLobby").onclick=()=>{tgTab="lobby";renderShell()};

  const body=document.getElementById("wxBody");
  if(tgTab==="chat"){
    body.innerHTML=`<div id="wxFeed" class="wx-feed"></div>
      <div id="wxEmojiBox" class="wx-emojis" style="display:none"></div>
      <div class="wx-bar">
        <button id="wxEmBtn" class="wx-iconbtn">😊</button>
        <input id="wxInp" class="wx-inp" placeholder="发消息或吐槽..." maxlength="180">
        <button id="wxSend" class="wx-send">发送</button>
      </div>`;
    renderFeed();
    const emBox=document.getElementById("wxEmojiBox");
    EMOJIS.forEach(em=>{
      const b=E("button","wx-em",em);
      b.onclick=()=>{sendChat(em);emBox.style.display="none"};
      emBox.appendChild(b);
    });
    document.getElementById("wxEmBtn").onclick=()=>{
      emBox.style.display=emBox.style.display==="none"?"grid":"none";
    };
    const inp=document.getElementById("wxInp");
    const doSend=()=>{const v=inp.value.trim();if(!v)return;sendChat(v);inp.value=""};
    document.getElementById("wxSend").onclick=doSend;
    inp.onkeydown=e=>{if(e.key==="Enter")doSend()};
  }else{
    body.innerHTML=`<div class="wx-panel">
      <div class="wx-sec">
        <h3>1. 选择学科题库（空投/破防答题用）</h3>
        <select id="lgSubj" style="width:100%;margin:0">${subList.map(s=>`<option value="${s.id}" ${s.id===tgSubjId?"selected":""}>${s.n}</option>`).join("")}</select>
      </div>
      <div class="wx-sec">
        <h3>2. 选择游戏模式</h3>
        <div class="mode-grid">
          <div class="hero-c ${tgMode==="coop"?"on":""}" id="mdCoop">🛡️ <b>霓虹守卫</b><div class="t">波次刷怪+教导主任Boss+商店+肉鸽天赋（单/双人）</div></div>
          <div class="hero-c ${tgMode==="pvp"?"on":""}" id="mdPvp">💎 <b>宝石争霸</b><div class="t">抢夺10颗能量核心！单人自动匹配AI对手</div></div>
        </div>
      </div>
      <div class="wx-sec">
        <h3>3. 选择战斗职业</h3>
        <div class="hero-grid">${HEROES.map((h,i)=>`<div class="hero-c ${i===tgHeroIdx?"on":""}" data-h="${i}"><div style="font-size:22px">${h.icon}</div><b>${h.name}</b><div class="t" style="font-size:11px;margin-top:3px">${h.desc}</div></div>`).join("")}</div>
      </div>
      <div class="wx-sec">
        <h3>4. 联机房间（可跳过直接单人开玩）</h3>
        <div class="row" style="align-items:center">
          <button id="lgHost" style="background:#0284c7">🏠 创建房间</button>
          <input id="lgCode" class="ci" style="width:110px;margin:0" placeholder="4位房间码" inputmode="numeric" maxlength="4">
          <button id="lgJoin">🚪 加入</button>
        </div>
        ${tgRoom?`<div class="t" style="margin-top:8px">房间 [${tgRoom}] 成员：${Object.values(tgMembers).map(m=>`${m.name}(${HEROES[m.hero||0].icon})`).join("、")} <button id="lgInv" style="padding:4px 8px;font-size:12px;background:#07c160;margin-left:6px">📢 发微信邀请</button></div>`:""}
      </div>
      <button id="lgStart" style="width:100%;padding:14px;font-size:17px;font-weight:700;background:linear-gradient(90deg,#059669,#0284c7);border:1px solid #34d399">🚀 立即进入竞技场开战！</button>
    </div>`;

    document.getElementById("lgSubj").onchange=e=>{
      tgSubjId=e.target.value;
      if(tgIsHost)tgSendAll({type:"members",members:tgMembers,subj:tgSubjId,mode:tgMode});
    };
    document.getElementById("mdCoop").onclick=()=>{tgMode="coop";if(tgIsHost)tgSendAll({type:"members",members:tgMembers,subj:tgSubjId,mode:tgMode});renderShell()};
    document.getElementById("mdPvp").onclick=()=>{tgMode="pvp";if(tgIsHost)tgSendAll({type:"members",members:tgMembers,subj:tgSubjId,mode:tgMode});renderShell()};
    body.querySelectorAll("[data-h]").forEach(el=>el.onclick=()=>{
      tgHeroIdx=+el.dataset.h;
      if(tgIsHost){if(tgMembers.HOST)tgMembers.HOST.hero=tgHeroIdx;tgSendAll({type:"members",members:tgMembers,subj:tgSubjId,mode:tgMode})}
      else if(tgRoom)tgSendAll({type:"set_hero",hero:tgHeroIdx});
      renderShell();
    });
    document.getElementById("lgHost").onclick=tgCreateRoom;
    document.getElementById("lgJoin").onclick=()=>tgJoinRoom(document.getElementById("lgCode").value.trim());
    const inv=document.getElementById("lgInv");
    if(inv)inv.onclick=()=>{
      const pkt={type:"card",name:myName(),av:myAv(),room:tgRoom,mode:tgMode,time:nowStr()};
      tgAddMsg(pkt);
      tgSendAll({type:"chatpkt",msg:pkt});
      tgTab="chat";renderShell();
    };
    document.getElementById("lgStart").onclick=()=>{
      if(tgRoom&&!tgIsHost)return alert("正在联机房间中，请等待房主点击开始（或刷新切回单人模式）");
      if(tgIsHost){
        tgConns.forEach(c=>{if(c.open)c.send({type:"start_game",subj:tgSubjId,mode:tgMode,myId:c.peer})});
      }
      launchArena(true,tgIsHost?"HOST":"SOLO");
    };
  }
}

function sendChat(text){
  const m={type:"chat",name:myName(),av:myAv(),text,time:nowStr()};
  tgAddMsg(m);
  if(tgRoom)tgSendAll({type:"chatpkt",msg:m});
}

function renderFeed(){
  const feed=document.getElementById("wxFeed");
  if(!feed)return;
  feed.innerHTML=tgMsgs.map((m,idx)=>{
    if(m.type==="sys")return`<div class="wx-sys">${esc(m.text)}</div>`;
    const isMe=m.name===myName();
    const avatar=(typeof av==="function"&&m.av!=null)?av(m.av):"👤";
    if(m.type==="card"){
      const mName=m.mode==="pvp"?"💎 能量核心争夺战":"🛡️ 霓虹守卫大乱斗";
      return`<div class="wx-row ${isMe?"me":""}"><div class="wx-av">${avatar}</div><div class="wx-col"><div class="wx-name">${esc(m.name)} · ${m.time||""}</div><div class="wx-card"><div class="wx-card-t">${mName}</div><div class="wx-card-d">房间号: ${esc(m.room)} · 点击加入开黑！</div><button class="wx-join-card" data-room="${esc(m.room)}" style="width:100%;margin:0;padding:6px;font-size:13px;background:#07c160">立即加入</button></div></div></div>`;
    }
    return`<div class="wx-row ${isMe?"me":""}"><div class="wx-av">${avatar}</div><div class="wx-col"><div class="wx-name">${esc(m.name)} · ${m.time||""}</div><div class="wx-bbl">${esc(m.text)}</div></div></div>`;
  }).join("");
  feed.querySelectorAll(".wx-join-card").forEach(b=>b.onclick=()=>{
    const r=b.dataset.room;
    if(r&&r!==tgRoom)tgJoinRoom(r);
    tgTab="lobby";renderShell();
  });
  feed.scrollTop=feed.scrollHeight;
}

// ---- 暗黑霓虹竞技场引擎 ----
const WW=1200,WH=820;
const WALLS=[
  {x:240,y:170,w:90,h:150},{x:870,y:170,w:90,h:150},
  {x:240,y:500,w:90,h:150},{x:870,y:500,w:90,h:150},
  {x:540,y:120,w:120,h:48},{x:540,y:652,w:120,h:48},
  {x:430,y:370,w:56,h:80},{x:714,y:370,w:56,h:80}
];

function launchArena(isHostOrSolo,myId){
  stopArena();
  const isNet=!!tgRoom;
  G={
    isHost:!isNet||tgIsHost,isNet,myId:myId||"SOLO",
    mode:tgMode,time:0,paused:false,shake:0,
    wave:1,waveState:"fight",waveTimer:0,spawnCd:0.8,airdropTimer:14,gemTimer:2.5,
    players:{},enemies:[],bullets:[],drops:[],airdrops:[],parts:[],floats:[],
    keys:{},mouse:{x:430,y:280,down:false},joy:{x:0,y:0,active:false,tid:null,ox:0,oy:0},
    touchFire:false,cam:{x:0,y:0},quizActive:false,flirtDone:false,pvpTimer:90,gemWinTimer:-1
  };

  if(!isNet){
    G.players.SOLO=makePlayer("SOLO",myName(),myAv(),tgHeroIdx,150,WH/2,true);
    if(tgMode==="pvp"){
      const aiIdx=(myAv()+1)%10;
      const aiName=(typeof ST!="undefined"&&ST[aiIdx])?ST[aiIdx][0]:"霓虹AI";
      G.players.BOT=makePlayer("BOT",aiName+"(AI)",aiIdx,Math.floor(Math.random()*3),WW-150,WH/2,false);
      G.players.BOT.isBot=true;
    }
  }else{
    const list=Object.values(tgMembers);
    list.forEach((m,idx)=>{
      const sx=idx%2===0?140:WW-140,sy=220+(idx>>1)*340;
      G.players[m.id]=makePlayer(m.id,m.name,m.av,m.hero||0,sx,sy,true);
    });
  }

  A.innerHTML=`<div class="arena-wrap">
    <div class="arena-hud">
      <div id="hudL" style="font-weight:700;color:#38bdf8">波次 1</div>
      <div id="hudM" style="color:#facc15;font-weight:700">❤️ 100% · 🪙 0</div>
      <div class="row" style="gap:4px">
        <button id="hudChat" style="padding:5px 9px;font-size:12px;margin:0;background:#1e293b">💬</button>
        <button id="hudExit" class="r" style="padding:5px 9px;font-size:12px;margin:0">退出</button>
      </div>
    </div>
    <div class="arena-cv-box">
      <canvas id="tgcv" width="840" height="540"></canvas>
      <div class="arena-ctrl">
        <div id="joyZone" class="joy-zone"><div id="joyBase" class="joy-base"><div id="joyKnob" class="joy-knob"></div></div></div>
        <div class="skill-pad">
          <button id="btnDash" class="sk-btn sk-dash">冲刺<span id="dashCd" style="font-size:10px"></span></button>
          <button id="btnUlt" class="sk-btn sk-ult">大招<span id="ultPct" style="font-size:10px">0%</span></button>
          <button id="btnAtk" class="sk-btn sk-atk">攻击</button>
        </div>
      </div>
    </div>
  </div>`;

  document.getElementById("hudExit").onclick=()=>{stopArena();renderShell()};
  document.getElementById("hudChat").onclick=openQuickChat;
  bindControls();

  if(G.isHost&&G.mode==="coop")spawnWave(1);
  if(G.isHost&&G.mode==="pvp")spawnAirdrop();

  if(isNet&&G.isHost){
    tgSyncTimer=setInterval(sendHostSnapshot,50);
  }else if(isNet&&!G.isHost){
    tgSyncTimer=setInterval(sendClientInput,50);
  }

  let last=performance.now();
  function loop(now){
    if(!G)return;
    const dt=Math.min(0.05,(now-last)/1000);last=now;
    updateArena(dt);
    drawArena();
    tgRAF=requestAnimationFrame(loop);
  }
  tgRAF=requestAnimationFrame(loop);
}

function makePlayer(id,name,avIdx,hIdx,x,y,isHuman){
  const h=HEROES[hIdx]||HEROES[0];
  return{
    id,name,av:avIdx,hero:hIdx,x,y,vx:0,vy:0,r:17,aim:0,
    hp:h.hp,maxHp:h.hp,shield:0,spd:h.spd,dmgMult:1,cdMult:1,
    cd:0,dashCd:0,invuln:0,ult:0,overdrive:0,
    lvl:1,xp:0,nextXp:30,gold:0,gems:0,kills:0,
    vamp:0,blades:0,bounce:false,shock:false,drone:false,droneCd:0,
    respawn:0,isHuman,isBot:false,ix:0,iy:0,firing:false,hitFlash:0,trail:[]
  };
}

function stopArena(){
  cancelAnimationFrame(tgRAF);
  clearInterval(tgSyncTimer);
  window.removeEventListener("keydown",onAKeyDown);
  window.removeEventListener("keyup",onAKeyUp);
  G=null;
}

// ---- 输入控制 (电脑 + 手机多点触控摇杆) ----
function onAKeyDown(e){
  if(!G||G.paused||document.activeElement.tagName==="INPUT")return;
  const k=e.key.toLowerCase();
  G.keys[k]=true;
  const meP=G.players[G.myId];
  if(!meP)return;
  if(k===" "||k==="shift"){e.preventDefault();if(G.isHost)tryDash(meP);else tgSendAll({type:"input",ix:meP.ix,iy:meP.iy,aim:meP.aim,firing:meP.firing,dash:true})}
  if(k==="q"||k==="e"){if(G.isHost)tryUlt(meP);else tgSendAll({type:"input",ix:meP.ix,iy:meP.iy,aim:meP.aim,firing:meP.firing,ult:true})}
  if(k==="t"){e.preventDefault();openQuickChat()}
}
function onAKeyUp(e){if(G)G.keys[e.key.toLowerCase()]=false}

function bindControls(){
  window.addEventListener("keydown",onAKeyDown);
  window.addEventListener("keyup",onAKeyUp);
  const cv=document.getElementById("tgcv");
  cv.addEventListener("mousemove",e=>{
    if(!G)return;
    const rect=cv.getBoundingClientRect();
    G.mouse.x=(e.clientX-rect.left)*(cv.width/rect.width);
    G.mouse.y=(e.clientY-rect.top)*(cv.height/rect.height);
  });
  cv.addEventListener("mousedown",e=>{if(G&&e.button===0)G.mouse.down=true});
  window.addEventListener("mouseup",()=>{if(G)G.mouse.down=false});

  // 手机左半屏虚拟摇杆
  const jz=document.getElementById("joyZone"),jb=document.getElementById("joyBase"),jk=document.getElementById("joyKnob");
  jz.addEventListener("touchstart",e=>{
    if(!G)return;e.preventDefault();
    const t=e.changedTouches[0];
    G.joy.tid=t.identifier;G.joy.active=true;
    const r=jz.getBoundingClientRect();
    G.joy.ox=t.clientX-r.left;G.joy.oy=t.clientY-r.top;
    jb.style.display="block";jb.style.left=G.joy.ox+"px";jb.style.top=G.joy.oy+"px";
    jk.style.left="50%";jk.style.top="50%";
  },{passive:false});
  jz.addEventListener("touchmove",e=>{
    if(!G||!G.joy.active)return;e.preventDefault();
    for(const t of e.changedTouches){
      if(t.identifier===G.joy.tid){
        const r=jz.getBoundingClientRect();
        let dx=t.clientX-r.left-G.joy.ox,dy=t.clientY-r.top-G.joy.oy;
        const dist=Math.hypot(dx,dy),max=38;
        if(dist>max){dx=dx/dist*max;dy=dy/dist*max}
        jk.style.left=(52+dx)+"px";jk.style.top=(52+dy)+"px";
        G.joy.x=dx/max;G.joy.y=dy/max;
      }
    }
  },{passive:false});
  const endJoy=e=>{
    if(!G)return;
    for(const t of e.changedTouches){
      if(t.identifier===G.joy.tid){G.joy.active=false;G.joy.x=0;G.joy.y=0;jb.style.display="none"}
    }
  };
  jz.addEventListener("touchend",endJoy);jz.addEventListener("touchcancel",endJoy);

  // 手机右侧技能按键
  const atk=document.getElementById("btnAtk"),dash=document.getElementById("btnDash"),ult=document.getElementById("btnUlt");
  atk.addEventListener("touchstart",e=>{e.preventDefault();if(G)G.touchFire=true},{passive:false});
  atk.addEventListener("touchend",()=>{if(G)G.touchFire=false});
  atk.addEventListener("touchcancel",()=>{if(G)G.touchFire=false});
  atk.addEventListener("mousedown",()=>{if(G)G.touchFire=true});
  atk.addEventListener("mouseup",()=>{if(G)G.touchFire=false});

  const doDash=e=>{e.preventDefault();const p=G&&G.players[G.myId];if(!p)return;if(G.isHost)tryDash(p);else tgSendAll({type:"input",ix:p.ix,iy:p.iy,aim:p.aim,firing:p.firing,dash:true})};
  dash.addEventListener("touchstart",doDash,{passive:false});
  dash.addEventListener("click",doDash);

  const doUlt=e=>{e.preventDefault();const p=G&&G.players[G.myId];if(!p)return;if(G.isHost)tryUlt(p);else tgSendAll({type:"input",ix:p.ix,iy:p.iy,aim:p.aim,firing:p.firing,ult:true})};
  ult.addEventListener("touchstart",doUlt,{passive:false});
  ult.addEventListener("click",doUlt);
}

// ---- 游戏逻辑 ----
function updateArena(dt){
  if(G.paused)return;
  G.time+=dt;
  if(G.shake>0)G.shake=Math.max(0,G.shake-dt*28);

  const meP=G.players[G.myId];
  if(meP&&meP.respawn<=0){
    let kx=(G.keys["d"]||G.keys["arrowright"]?1:0)-(G.keys["a"]||G.keys["arrowleft"]?1:0);
    let ky=(G.keys["s"]||G.keys["arrowdown"]?1:0)-(G.keys["w"]||G.keys["arrowup"]?1:0);
    if(G.joy.active){kx=G.joy.x;ky=G.joy.y}
    const len=Math.hypot(kx,ky);
    if(len>1){kx/=len;ky/=len}
    meP.ix=kx;meP.iy=ky;

    // 自动瞄准最近敌人（手机触控时）或鼠标瞄准（电脑）
    if(G.touchFire){
      const tgt=findNearestTarget(meP);
      if(tgt)meP.aim=Math.atan2(tgt.y-meP.y,tgt.x-meP.x);
      else if(len>0.1)meP.aim=Math.atan2(ky,kx);
      meP.firing=true;
    }else{
      const wx=G.mouse.x+G.cam.x,wy=G.mouse.y+G.cam.y;
      meP.aim=Math.atan2(wy-meP.y,wx-meP.x);
      meP.firing=G.mouse.down;
    }
  }

  // Hazis & Minara 羁绊彩蛋
  if(!G.flirtDone){
    const ps=Object.values(G.players);
    const hasH=ps.some(p=>p.name==="Hazis"),hasM=ps.some(p=>p.name==="Minara");
    if(hasH&&hasM){
      G.flirtDone=true;
      ps.forEach(p=>{if(p.name==="Hazis"||p.name==="Minara"){p.dmgMult+=0.15;addFloatText(p.x,p.y-26,"💕 羁绊暴击+15%","#f472b6")}});
    }
  }

  // 更新粒子和飘字（双端本地运行，零网络负担）
  for(let i=G.parts.length-1;i>=0;i--){
    const pt=G.parts[i];pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.life-=dt;
    if(pt.life<=0)G.parts.splice(i,1);
  }
  for(let i=G.floats.length-1;i>=0;i--){
    const f=G.floats[i];f.y-=26*dt;f.life-=dt;
    if(f.life<=0)G.floats.splice(i,1);
  }

  if(!G.isHost){
    // 客户端本地预测移动 + 平滑摄像机
    if(meP&&meP.respawn<=0)moveEntity(meP,meP.ix*meP.spd,meP.iy*meP.spd,dt);
    updateCamera(meP);
    updateHUD(meP);
    return;
  }

  // ---- 房主/单人权威逻辑 ----
  Object.values(G.players).forEach(p=>{
    if(p.respawn>0){
      p.respawn-=dt;
      if(p.respawn<=0){
        p.hp=p.maxHp;p.invuln=2;
        p.x=p.id===G.myId?150:WW-150;p.y=WH/2;
      }
      return;
    }
    if(p.isBot)runBotAI(p,dt);
    const spd=p.spd*(p.overdrive>0?1.3:1);
    moveEntity(p,p.ix*spd,p.iy*spd,dt);
    if(p.cd>0)p.cd-=dt;
    if(p.dashCd>0)p.dashCd-=dt;
    if(p.invuln>0)p.invuln-=dt;
    if(p.overdrive>0)p.overdrive-=dt;
    if(p.hitFlash>0)p.hitFlash-=dt;
    if(p.trail.length>5)p.trail.shift();
    if(p.invuln>0&&Math.random()<0.5)p.trail.push({x:p.x,y:p.y});

    if(p.firing&&p.cd<=0)fireWeapon(p);

    // 环绕飞刃天赋
    if(p.blades>0){
      for(let b=0;b<p.blades;b++){
        const ang=G.time*4.5+b*(Math.PI*2/p.blades);
        const bx=p.x+Math.cos(ang)*52,by=p.y+Math.sin(ang)*52;
        G.enemies.forEach(en=>{
          if(Math.hypot(en.x-bx,en.y-by)<en.r+12&&(!en.bladeCd||en.bladeCd<=0)){
            en.bladeCd=0.35;damageEnemy(en,16*p.dmgMult,p);
          }
        });
      }
    }
    // 辅助无人机
    if(p.drone){
      p.droneCd-=dt;
      if(p.droneCd<=0){
        const t=findNearestTarget(p);
        if(t){
          p.droneCd=0.55;
          const a=Math.atan2(t.y-p.y,t.x-p.x);
          spawnBullet(p.x,p.y,a,560,14*p.dmgMult,420,"#22d3ee",p.id,false);
        }
      }
    }
  });

  // 子弹更新
  for(let i=G.bullets.length-1;i>=0;i--){
    const b=G.bullets[i];
    const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;
    b.dist+=Math.hypot(nx-b.x,ny-b.y);
    b.x=nx;b.y=ny;
    let dead=b.dist>=b.rng||b.x<12||b.x>WW-12||b.y<12||b.y>WH-12;
    if(!dead){
      for(const w of WALLS){
        if(b.x>w.x&&b.x<w.x+w.w&&b.y>w.y&&b.y<w.y+w.h){
          if(b.bounce&&!b.bounced){
            b.bounced=true;
            const dx=Math.min(Math.abs(b.x-w.x),Math.abs(b.x-(w.x+w.w)));
            const dy=Math.min(Math.abs(b.y-w.y),Math.abs(b.y-(w.y+w.h)));
            if(dx<dy)b.vx=-b.vx;else b.vy=-b.vy;
          }else dead=true;
          break;
        }
      }
    }
    if(!dead&&b.owner!=="ENEMY"){
      for(let j=G.enemies.length-1;j>=0;j--){
        const en=G.enemies[j];
        if(Math.hypot(en.x-b.x,en.y-b.y)<en.r+6){
          damageEnemy(en,b.dmg,G.players[b.owner]);
          if(!b.pierce)dead=true;
          if(b.pierce)b.dmg*=0.85;
          break;
        }
      }
      if(!dead&&G.mode==="pvp"){
        for(const p of Object.values(G.players)){
          if(p.id!==b.owner&&p.respawn<=0&&p.invuln<=0&&Math.hypot(p.x-b.x,p.y-b.y)<p.r+6){
            damagePlayer(p,b.dmg,G.players[b.owner]);
            dead=true;break;
          }
        }
      }
    }else if(!dead&&b.owner==="ENEMY"){
      for(const p of Object.values(G.players)){
        if(p.respawn<=0&&p.invuln<=0&&Math.hypot(p.x-b.x,p.y-b.y)<p.r+6){
          damagePlayer(p,b.dmg,null);
          dead=true;break;
        }
      }
    }
    if(dead){spawnParticles(b.x,b.y,b.col,4);G.bullets.splice(i,1)}
  }

  // 敌人 AI 更新
  for(let i=G.enemies.length-1;i>=0;i--){
    const en=G.enemies[i];
    if(en.hitFlash>0)en.hitFlash-=dt;
    if(en.bladeCd>0)en.bladeCd-=dt;
    const tgt=findNearestPlayer(en);
    if(!tgt)continue;
    const ang=Math.atan2(tgt.y-en.y,tgt.x-en.x),dist=Math.hypot(tgt.x-en.x,tgt.y-en.y);

    if(en.kind==="chaser"){
      moveEntity(en,Math.cos(ang)*en.spd,Math.sin(ang)*en.spd,dt);
    }else if(en.kind==="dasher"){
      en.aiCd-=dt;
      const mul=en.aiCd<0?2.6:0.85;
      if(en.aiCd<-0.35)en.aiCd=2.2;
      moveEntity(en,Math.cos(ang)*en.spd*mul,Math.sin(ang)*en.spd*mul,dt);
    }else if(en.kind==="turret"){
      if(dist>240)moveEntity(en,Math.cos(ang)*en.spd,Math.sin(ang)*en.spd,dt);
      en.aiCd-=dt;
      if(en.aiCd<=0){en.aiCd=1.8;spawnBullet(en.x,en.y,ang,320,16,460,"#f97316","ENEMY",false)}
    }else if(en.kind==="boss"){
      moveEntity(en,Math.cos(ang)*en.spd,Math.sin(ang)*en.spd,dt);
      en.aiCd-=dt;
      if(en.aiCd<=0){
        en.aiCd=2.0;
        const n=10;
        for(let k=0;k<n;k++)spawnBullet(en.x,en.y,ang+k*(Math.PI*2/n),290,18,520,"#ef4444","ENEMY",false);
      }
      if(!en.shieldUsed&&en.hp<en.maxHp*0.5){
        en.shieldUsed=true;en.shielded=true;
        spawnAirdrop(en.x+70,en.y,true);
        addFloatText(en.x,en.y-42,"😈 教导主任开启绝对护盾！快抢答题破防！","#facc15");
      }
    }

    if(dist<en.r+tgt.r&&tgt.invuln<=0){
      damagePlayer(tgt,en.kind==="boss"?24:14,null);
    }
  }

  // 掉落物磁铁吸附
  for(let i=G.drops.length-1;i>=0;i--){
    const dr=G.drops[i];
    for(const p of Object.values(G.players)){
      if(p.respawn>0)continue;
      const d=Math.hypot(p.x-dr.x,p.y-dr.y);
      if(d<115){dr.x+=(p.x-dr.x)*6*dt;dr.y+=(p.y-dr.y)*6*dt}
      if(d<p.r+12){
        if(dr.kind==="xp"){
          p.xp+=dr.val;
          if(p.xp>=p.nextXp){
            p.xp-=p.nextXp;p.lvl++;p.nextXp=Math.round(p.nextXp*1.35);
            if(p.id===G.myId)openPerkModal();else{p.dmgMult+=0.15;p.maxHp+=15;p.hp=Math.min(p.maxHp,p.hp+20)}
          }
        }else if(dr.kind==="coin"){p.gold+=dr.val}
        else if(dr.kind==="gem"){p.gems+=dr.val;snd("ok")}
        G.drops.splice(i,1);break;
      }
    }
  }

  // 知识空投箱触发
  for(let i=G.airdrops.length-1;i>=0;i--){
    const ad=G.airdrops[i];
    for(const p of Object.values(G.players)){
      if(p.respawn>0||p.isBot)continue;
      if(Math.hypot(p.x-ad.x,p.y-ad.y)<p.r+22){
        G.airdrops.splice(i,1);
        if(p.id===G.myId)openQuizModal(ad.breakBoss);
        else{p.invuln=5;p.overdrive=6}
        break;
      }
    }
  }

  // 模式流程控制
  if(G.mode==="coop"){
    G.airdropTimer-=dt;
    if(G.airdropTimer<=0){G.airdropTimer=18;spawnAirdrop()}
    if(G.enemies.length===0&&G.waveState==="fight"){
      G.waveState="shop";G.waveTimer=8;
      if(meP&&meP.hp>0)openShopModal();
    }else if(G.waveState==="shop"){
      G.waveTimer-=dt;
      if(G.waveTimer<=0){G.wave++;G.waveState="fight";closeModals();spawnWave(G.wave)}
    }
    const alive=Object.values(G.players).some(p=>p.hp>0&&p.respawn<=0);
    if(!alive){
      const msg=`全员阵亡！坚持到了第 ${G.wave} 波`;
      if(G.isNet)tgSendAll({type:"game_over",win:false,title:"💀 战斗失败",sub:msg});
      showGameOver(false,"💀 战斗失败",msg);
      return;
    }
  }else if(G.mode==="pvp"){
    G.gemTimer-=dt;
    if(G.gemTimer<=0){G.gemTimer=3.5;G.drops.push({kind:"gem",x:WW/2+(Math.random()-0.5)*70,y:WH/2+(Math.random()-0.5)*70,val:1})}
    G.airdropTimer-=dt;
    if(G.airdropTimer<=0){G.airdropTimer=16;spawnAirdrop()}
    G.pvpTimer-=dt;
    const top=Object.values(G.players).sort((a,b)=>b.gems-a.gems)[0];
    if(top&&top.gems>=10&&G.gemWinTimer<0)G.gemWinTimer=10;
    if(G.gemWinTimer>=0){
      G.gemWinTimer-=dt;
      if(G.gemWinTimer<=0||G.pvpTimer<=0){
        const win=top&&top.id===G.myId;
        const sub=`胜者：${top.name}（💎 ${top.gems} 颗能量核心）`;
        if(G.isNet)tgSendAll({type:"game_over",win:false,title:`🏆 ${top.name} 获胜！`,sub});
        showGameOver(win,`🏆 ${top.name} 获胜！`,sub);
        return;
      }
    }else if(G.pvpTimer<=0){
      const win=top&&top.id===G.myId;
      const sub=`时间到！${top.name} 以 💎 ${top.gems} 颗宝石夺冠`;
      if(G.isNet)tgSendAll({type:"game_over",win:false,title:`🏆 ${top.name} 获胜！`,sub});
      showGameOver(win,`🏆 ${top.name} 获胜！`,sub);
      return;
    }
  }

  updateCamera(meP);
  updateHUD(meP);
}

function runBotAI(bot,dt){
  const gem=G.drops.find(d=>d.kind==="gem");
  const enemy=Object.values(G.players).find(p=>p.id!==bot.id&&p.respawn<=0);
  const tgt=gem||enemy||{x:WW/2,y:WH/2};
  const ang=Math.atan2(tgt.y-bot.y,tgt.x-bot.x);
  bot.ix=Math.cos(ang)*0.85;bot.iy=Math.sin(ang)*0.85;
  if(enemy){
    bot.aim=Math.atan2(enemy.y-bot.y,enemy.x-bot.x);
    bot.firing=Math.hypot(enemy.x-bot.x,enemy.y-bot.y)<480;
  }
}

function fireWeapon(p){
  const h=HEROES[p.hero]||HEROES[0];
  const ov=p.overdrive>0;
  p.cd=(h.cd*p.cdMult)*(ov?0.55:1);
  const cnt=ov&&p.hero===0?3:h.cnt;
  for(let i=0;i<cnt;i++){
    const off=(cnt===1?0:(i-(cnt-1)/2)*h.spr)+(Math.random()-0.5)*0.04;
    spawnBullet(p.x,p.y,p.aim+off,h.bspd,h.dmg*p.dmgMult,h.rng,h.col,p.id,p.hero===2,p.bounce);
  }
}

function tryDash(p){
  if(!p||p.dashCd>0||p.respawn>0)return;
  p.dashCd=2.4;p.invuln=0.25;
  const ang=Math.hypot(p.ix,p.iy)>0.1?Math.atan2(p.iy,p.ix):p.aim;
  moveEntity(p,Math.cos(ang)*120,Math.sin(ang)*120,1);
  spawnParticles(p.x,p.y,"#38bdf8",10);
}

function tryUlt(p){
  if(!p||p.ult<100||p.respawn>0)return;
  p.ult=0;snd("ok");G.shake=8;
  if(p.hero===0){
    p.overdrive=4.5;
    addFloatText(p.x,p.y-25,"⚡ 超载弹幕！","#38bdf8");
  }else if(p.hero===1){
    addFloatText(p.x,p.y-25,"💥 震荡核爆！","#fb923c");
    spawnParticles(p.x,p.y,"#fb923c",28);
    G.bullets=G.bullets.filter(b=>b.owner!=="ENEMY");
    G.enemies.forEach(en=>{if(Math.hypot(en.x-p.x,en.y-p.y)<260)damageEnemy(en,85*p.dmgMult,p)});
    if(G.mode==="pvp")Object.values(G.players).forEach(op=>{if(op.id!==p.id&&Math.hypot(op.x-p.x,op.y-p.y)<240)damagePlayer(op,65*p.dmgMult,p)});
  }else{
    addFloatText(p.x,p.y-25,"🎯 轨道死光！","#c084fc");
    for(let k=0;k<5;k++)spawnBullet(p.x,p.y,p.aim,1200,45*p.dmgMult,900,"#e879f9",p.id,true,false);
  }
}

function spawnBullet(x,y,ang,spd,dmg,rng,col,owner,pierce,bounce){
  G.bullets.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,dmg,rng,dist:0,col,owner,pierce,bounce,bounced:false});
}

function spawnWave(w){
  const cnt=5+w*3;
  for(let i=0;i<cnt;i++){
    const edge=Math.floor(Math.random()*4);
    let x=edge===0?30:edge===1?WW-30:Math.random()*WW;
    let y=edge===2?30:edge===3?WH-30:Math.random()*WH;
    const r=Math.random();
    const kind=r<0.55?"chaser":r<0.8?"dasher":"turret";
    G.enemies.push({
      id:Math.random(),kind,x,y,vx:0,vy:0,
      r:kind==="turret"?20:15,
      hp:(kind==="turret"?70:kind==="dasher"?45:55)*(1+w*0.18),
      maxHp:(kind==="turret"?70:kind==="dasher"?45:55)*(1+w*0.18),
      spd:kind==="dasher"?130:kind==="turret"?75:110,
      aiCd:1.2,hitFlash:0,bladeCd:0
    });
  }
  if(w%3===0){
    G.enemies.push({
      id:Math.random(),kind:"boss",x:WW/2,y:80,vx:0,vy:0,r:34,
      hp:520*(1+w*0.2),maxHp:520*(1+w*0.2),spd:72,aiCd:1.5,hitFlash:0,shielded:false,shieldUsed:false
    });
    addFloatText(WW/2,120,"😈 教导主任 Завуч 降临！","#ef4444");
  }
}

function spawnAirdrop(x,y,breakBoss){
  const ax=x||180+Math.random()*(WW-360),ay=y||150+Math.random()*(WH-300);
  G.airdrops.push({x:ax,y:ay,breakBoss:!!breakBoss});
  addFloatText(ax,ay-20,"📦 知识空投降落！","#facc15");
}

function damageEnemy(en,dmg,attacker){
  if(en.shielded){addFloatText(en.x,en.y-20,"🛡️ 护盾免疫！","#38bdf8");return}
  en.hp-=dmg;en.hitFlash=0.1;
  addFloatText(en.x,en.y-16,"-"+Math.round(dmg),"#facc15");
  if(attacker){attacker.ult=Math.min(100,attacker.ult+6)}
  if(attacker&&attacker.shock&&Math.random()<0.25){
    G.enemies.forEach(o=>{if(o!==en&&Math.hypot(o.x-en.x,o.y-en.y)<120){o.hp-=dmg*0.5;spawnParticles(o.x,o.y,"#38bdf8",4)}});
  }
  if(en.hp<=0){
    const idx=G.enemies.indexOf(en);
    if(idx>=0)G.enemies.splice(idx,1);
    spawnParticles(en.x,en.y,en.kind==="boss"?"#ef4444":"#a855f7",en.kind==="boss"?30:12);
    G.drops.push({kind:"xp",x:en.x-8,y:en.y,val:en.kind==="boss"?60:12});
    G.drops.push({kind:"coin",x:en.x+8,y:en.y,val:en.kind==="boss"?80:10});
    if(attacker){
      attacker.kills++;
      if(attacker.vamp>0)attacker.hp=Math.min(attacker.maxHp,attacker.hp+attacker.vamp);
    }
  }
}

function damagePlayer(p,dmg,attacker){
  if(p.shield>0){const absorb=Math.min(p.shield,dmg);p.shield-=absorb;dmg-=absorb}
  p.hp-=dmg;p.hitFlash=0.12;p.invuln=0.35;
  if(p.id===G.myId)G.shake=6;
  addFloatText(p.x,p.y-18,"-"+Math.round(dmg),"#ef4444");
  if(p.hp<=0){
    p.hp=0;
    if(G.mode==="pvp"){
      const drop=Math.ceil(p.gems/2);p.gems-=drop;
      for(let i=0;i<drop;i++)G.drops.push({kind:"gem",x:p.x+(Math.random()-0.5)*40,y:p.y+(Math.random()-0.5)*40,val:1});
      p.respawn=2.5;
      if(attacker)attacker.kills++;
    }
  }
}

function moveEntity(e,vx,vy,dt){
  let nx=Math.max(e.r+12,Math.min(WW-e.r-12,e.x+vx*dt));
  for(const w of WALLS){if(circleRect(nx,e.y,e.r,w)){nx=e.x;break}}
  let ny=Math.max(e.r+12,Math.min(WH-e.r-12,e.y+vy*dt));
  for(const w of WALLS){if(circleRect(nx,ny,e.r,w)){ny=e.y;break}}
  e.x=nx;e.y=ny;
}
function circleRect(cx,cy,cr,r){
  const tx=Math.max(r.x,Math.min(cx,r.x+r.w)),ty=Math.max(r.y,Math.min(cy,r.y+r.h));
  return Math.hypot(cx-tx,cy-ty)<cr;
}
function findNearestTarget(p){
  let best=null,bd=1e9;
  G.enemies.forEach(e=>{const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd){bd=d;best=e}});
  if(G.mode==="pvp"){
    Object.values(G.players).forEach(op=>{if(op.id!==p.id&&op.respawn<=0){const d=Math.hypot(op.x-p.x,op.y-p.y);if(d<bd){bd=d;best=op}}});
  }
  return best;
}
function findNearestPlayer(e){
  let best=null,bd=1e9;
  Object.values(G.players).forEach(p=>{if(p.hp>0&&p.respawn<=0){const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<bd){bd=d;best=p}}});
  return best;
}

function spawnParticles(x,y,col,n){
  for(let i=0;i<n;i++){
    if(G.parts.length>=150)break;
    const a=Math.random()*Math.PI*2,s=40+Math.random()*160;
    G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,col,life:0.25+Math.random()*0.25});
  }
}
function addFloatText(x,y,txt,col){
  if(G.floats.length>40)G.floats.shift();
  G.floats.push({x,y,txt,col,life:1.1});
}

// ---- 弹窗：答题空投 / 肉鸽天赋 / 波次商店 / 快捷聊天 ----
function closeModals(){document.querySelectorAll(".arena-modal").forEach(m=>m.remove());if(G)G.paused=false}

function openQuizModal(breakBoss){
  if(!G||G.quizActive)return;
  G.quizActive=true;
  if(!G.isNet)G.paused=true;else G.players[G.myId].invuln=6;
  const q=pickQuiz();
  const m=E("div","arena-modal");
  m.innerHTML=`<div class="arena-card">
    <h3 style="margin:0 0 8px;color:#facc15">${breakBoss?"⚡ 破防答题（击碎教导主任护盾！）":"📦 知识空投强化"}</h3>
    <div style="white-space:pre-wrap;margin-bottom:10px;font-size:14px">${esc(q[1])}</div>
    <div class="perk-grid" id="qzOpts"></div>
  </div>`;
  document.querySelector(".arena-wrap").appendChild(m);
  const opts=m.querySelector("#qzOpts");
  sh(q[2].map((x,i)=>[x,i])).forEach(([x,i])=>{
    const b=E("button","o");b.textContent=x;
    b.onclick=()=>{
      const ok=i===0;snd(ok?"ok":"no");
      m.remove();G.quizActive=false;G.paused=false;
      if(G.isHost)handleQuizReward(G.myId,ok,breakBoss);
      else tgSendAll({type:"quiz_ans",ok});
    };
    opts.appendChild(b);
  });
}

function handleQuizReward(pid,ok,breakBoss){
  const p=G.players[pid];if(!p)return;
  if(ok){
    p.hp=p.maxHp;p.shield=50;p.ult=100;p.overdrive=7;p.gold+=30;
    if(G.mode==="pvp")p.gems+=2;
    if(breakBoss){
      G.enemies.forEach(en=>{if(en.kind==="boss"){en.shielded=false;damageEnemy(en,en.maxHp*0.3,p)}});
    }
    addFloatText(p.x,p.y-28,"🎉 答对！满血+狂暴+大招就绪！","#34d399");
    spawnParticles(p.x,p.y,"#34d399",22);
  }else{
    addFloatText(p.x,p.y-28,"❌ 答错！空投能量消散","#ef4444");
  }
}

function openPerkModal(){
  if(!G)return;
  if(!G.isNet)G.paused=true;
  const picks=sh(PERKS.slice()).slice(0,3);
  const m=E("div","arena-modal");
  m.innerHTML=`<div class="arena-card"><h3 style="margin:0;color:#38bdf8">⬆️ 升级了！选择 1 项强化天赋</h3><div class="perk-grid" id="pkList"></div></div>`;
  document.querySelector(".arena-wrap").appendChild(m);
  const p=G.players[G.myId];
  picks.forEach(pk=>{
    const b=E("button","perk-btn",`<b>${pk.n}</b><div class="t">${pk.d}</div>`);
    b.onclick=()=>{
      if(pk.id==="dmg")p.dmgMult+=0.25;
      if(pk.id==="spd"){p.cdMult*=0.82;p.spd*=1.12}
      if(pk.id==="vamp")p.vamp+=8;
      if(pk.id==="blades")p.blades+=2;
      if(pk.id==="bounce")p.bounce=true;
      if(pk.id==="shock")p.shock=true;
      snd("ok");m.remove();G.paused=false;
    };
    m.querySelector("#pkList").appendChild(b);
  });
}

function openShopModal(){
  if(!G)return;
  const p=G.players[G.myId];
  const m=E("div","arena-modal");
  m.innerHTML=`<div class="arena-card">
    <h3 style="margin:0 0 6px;color:#34d399">🛒 第 ${G.wave} 波完成！整备商店</h3>
    <div class="t" id="shGold">当前金币: 🪙 ${p.gold} · 下一波即将开始</div>
    <div class="perk-grid">
      <button class="perk-btn" id="shHeal"><b>💊 纳米急救包 (30 🪙)</b><div class="t">立即恢复满血</div></button>
      <button class="perk-btn" id="shWep"><b>⚡ 武器强化 (50 🪙)</b><div class="t">全伤 +18%</div></button>
      <button class="perk-btn" id="shShd"><b>🛡️ 能量护盾 (40 🪙)</b><div class="t">获得 60 点护盾</div></button>
      <button class="perk-btn" id="shDrn"><b>🤖 自动僚机 (80 🪙)</b><div class="t">召唤全自动攻击无人机</div></button>
    </div>
    <button id="shNext" style="width:100%;margin-top:10px;background:#07c160">▶ 立即开启下一波</button>
  </div>`;
  document.querySelector(".arena-wrap").appendChild(m);
  const upd=()=>{m.querySelector("#shGold").textContent=`当前金币: 🪙 ${p.gold}`};
  m.querySelector("#shHeal").onclick=()=>{if(p.gold>=30){p.gold-=30;p.hp=p.maxHp;snd("ok");upd()}};
  m.querySelector("#shWep").onclick=()=>{if(p.gold>=50){p.gold-=50;p.dmgMult+=0.18;snd("ok");upd()}};
  m.querySelector("#shShd").onclick=()=>{if(p.gold>=40){p.gold-=40;p.shield+=60;snd("ok");upd()}};
  m.querySelector("#shDrn").onclick=()=>{if(p.gold>=80&&!p.drone){p.gold-=80;p.drone=true;snd("ok");upd()}};
  m.querySelector("#shNext").onclick=()=>{G.wave++;G.waveState="fight";closeModals();spawnWave(G.wave)};
}

function openQuickChat(){
  if(!G)return;
  const m=E("div","arena-modal");
  m.innerHTML=`<div class="arena-card">
    <h3 style="margin:0 0 8px">💬 局内快捷微信发送</h3>
    <div class="wx-emojis" style="border:0;padding:0;margin-bottom:8px" id="qcEm"></div>
    <div class="row"><input id="qcInp" class="wx-inp" placeholder="输入消息..."><button id="qcSend" class="wx-send">发送</button></div>
    <button id="qcClose" class="r" style="width:100%;margin-top:8px">返回战斗</button>
  </div>`;
  document.querySelector(".arena-wrap").appendChild(m);
  EMOJIS.forEach(em=>{const b=E("button","wx-em",em);b.onclick=()=>{sendChat(em);m.remove()};m.querySelector("#qcEm").appendChild(b)});
  m.querySelector("#qcSend").onclick=()=>{const v=m.querySelector("#qcInp").value.trim();if(v){sendChat(v);m.remove()}};
  m.querySelector("#qcClose").onclick=()=>m.remove();
}

function showGameOver(win,title,sub){
  stopArena();
  if(win&&typeof victory==="function")victory(true);else snd("no");
  A.innerHTML=`<div class="wx-shell" style="justify-content:center;align-items:center;padding:24px;text-align:center">
    <h1 style="font-size:28px;margin-bottom:8px">${esc(title)}</h1>
    <div class="q" style="width:100%;max-width:420px">${esc(sub)}</div>
    <div class="row" style="justify-content:center;margin-top:10px">
      <button id="goAgain" style="background:#07c160">💬 回到微信群聊</button>
      <button id="goLobby" style="background:#0284c7">🎮 再来一局</button>
    </div>
  </div>`;
  document.getElementById("goAgain").onclick=()=>{tgTab="chat";renderShell()};
  document.getElementById("goLobby").onclick=()=>{tgTab="lobby";renderShell()};
}

// ---- 网络状态同步 ----
function sendHostSnapshot(){
  if(!G||!G.isHost)return;
  const snap={
    type:"state",wave:G.wave,pvpTimer:Math.round(G.pvpTimer),gemWinTimer:Math.round(G.gemWinTimer),
    players:Object.values(G.players).map(p=>({id:p.id,x:Math.round(p.x),y:Math.round(p.y),aim:+p.aim.toFixed(2),hp:Math.round(p.hp),maxHp:p.maxHp,shield:Math.round(p.shield),ult:Math.round(p.ult),gold:p.gold,gems:p.gems,respawn:p.respawn,name:p.name,hero:p.hero})),
    enemies:G.enemies.map(e=>({x:Math.round(e.x),y:Math.round(e.y),r:e.r,kind:e.kind,hp:Math.round(e.hp),maxHp:e.maxHp,shielded:!!e.shielded})),
    bullets:G.bullets.slice(0,80).map(b=>({x:Math.round(b.x),y:Math.round(b.y),col:b.col})),
    drops:G.drops.map(d=>({x:Math.round(d.x),y:Math.round(d.y),kind:d.kind})),
    airdrops:G.airdrops
  };
  tgSendAll(snap);
}
function sendClientInput(){
  if(!G||G.isHost)return;
  const p=G.players[G.myId];if(!p)return;
  tgSendAll({type:"input",ix:p.ix,iy:p.iy,aim:p.aim,firing:p.firing});
}
function applyHostSnapshot(d){
  G.wave=d.wave;G.pvpTimer=d.pvpTimer;G.gemWinTimer=d.gemWinTimer;
  d.players.forEach(sp=>{
    let p=G.players[sp.id];
    if(!p){p=makePlayer(sp.id,sp.name,0,sp.hero,sp.x,sp.y,true);G.players[sp.id]=p}
    if(sp.id!==G.myId){p.x+=(sp.x-p.x)*0.45;p.y+=(sp.y-p.y)*0.45;p.aim=sp.aim}
    else{if(Math.hypot(sp.x-p.x,sp.y-p.y)>70){p.x=sp.x;p.y=sp.y}}
    p.hp=sp.hp;p.maxHp=sp.maxHp;p.shield=sp.shield;p.ult=sp.ult;p.gold=sp.gold;p.gems=sp.gems;p.respawn=sp.respawn;
  });
  G.enemies=d.enemies||[];G.bullets=d.bullets||[];G.drops=d.drops||[];G.airdrops=d.airdrops||[];
}

// ---- 渲染 ----
function updateCamera(p){
  const cv=document.getElementById("tgcv");if(!cv||!p)return;
  const tx=Math.max(0,Math.min(WW-cv.width,p.x-cv.width/2));
  const ty=Math.max(0,Math.min(WH-cv.height,p.y-cv.height/2));
  G.cam.x+=(tx-G.cam.x)*0.18;G.cam.y+=(ty-G.cam.y)*0.18;
}
function updateHUD(p){
  if(!p)return;
  const hl=document.getElementById("hudL"),hm=document.getElementById("hudM");
  if(hl)hl.textContent=G.mode==="coop"?`🛡️ 第 ${G.wave} 波 · 剩余 ${G.enemies.length} 怪`:`💎 宝石争霸 · ${G.gemWinTimer>=0?`倒计时 ${Math.ceil(G.gemWinTimer)}s`:`${Math.max(0,Math.ceil(G.pvpTimer))}s`}`;
  if(hm)hm.textContent=`❤️ ${Math.round(p.hp)}/${p.maxHp}${p.shield?` (+${Math.round(p.shield)})`:""} · ${G.mode==="pvp"?`💎 ${p.gems}`:`🪙 ${p.gold} · Lv.${p.lvl}`}`;
  const ultBtn=document.getElementById("btnUlt"),ultPct=document.getElementById("ultPct"),dashCd=document.getElementById("dashCd");
  if(ultPct)ultPct.textContent=Math.round(p.ult)+"%";
  if(ultBtn)ultBtn.classList.toggle("rdy",p.ult>=100);
  if(dashCd)dashCd.textContent=p.dashCd>0?p.dashCd.toFixed(1)+"s":"";
}

function drawArena(){
  const cv=document.getElementById("tgcv");if(!cv)return;
  const ctx=cv.getContext("2d");
  ctx.save();
  ctx.fillStyle="#07090f";ctx.fillRect(0,0,cv.width,cv.height);
  const sx=G.shake?(Math.random()-0.5)*G.shake:0,sy=G.shake?(Math.random()-0.5)*G.shake:0;
  ctx.translate(-G.cam.x+sx,-G.cam.y+sy);

  // 霓虹网格地板
  ctx.strokeStyle="#121a2b";ctx.lineWidth=1;
  for(let x=0;x<=WW;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,WH);ctx.stroke()}
  for(let y=0;y<=WH;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(WW,y);ctx.stroke()}
  ctx.strokeStyle="#38bdf8";ctx.lineWidth=3;ctx.strokeRect(4,4,WW-8,WH-8);

  if(G.mode==="pvp"){
    ctx.beginPath();ctx.arc(WW/2,WH/2,44+Math.sin(G.time*4)*4,0,Math.PI*2);
    ctx.strokeStyle="rgba(56,189,248,0.4)";ctx.stroke();
  }

  // 掩体墙
  WALLS.forEach(w=>{
    ctx.fillStyle="#111827";ctx.fillRect(w.x,w.y,w.w,w.h);
    ctx.strokeStyle="#334155";ctx.lineWidth=2;ctx.strokeRect(w.x,w.y,w.w,w.h);
  });

  // 知识空投箱
  G.airdrops.forEach(ad=>{
    ctx.save();ctx.translate(ad.x,ad.y);
    ctx.fillStyle=ad.breakBoss?"#ef4444":"#facc15";
    ctx.fillRect(-14,-14,28,28);
    ctx.font="16px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(ad.breakBoss?"⚡":"📦",0,1);
    ctx.restore();
  });

  // 掉落物
  G.drops.forEach(d=>{
    ctx.beginPath();ctx.arc(d.x,d.y,d.kind==="gem"?8:6,0,Math.PI*2);
    ctx.fillStyle=d.kind==="gem"?"#22d3ee":d.kind==="coin"?"#facc15":"#a855f7";
    ctx.fill();
  });

  // 敌人
  G.enemies.forEach(e=>{
    ctx.save();ctx.translate(e.x,e.y);
    ctx.fillStyle=e.hitFlash>0?"#fff":e.kind==="boss"?"#dc2626":e.kind==="turret"?"#f97316":e.kind==="dasher"?"#a855f7":"#ef4444";
    ctx.beginPath();ctx.arc(0,0,e.r,0,Math.PI*2);ctx.fill();
    if(e.shielded){ctx.strokeStyle="#38bdf8";ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,e.r+6,0,Math.PI*2);ctx.stroke()}
    if(e.kind==="boss"){ctx.font="24px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("😈",0,2)}
    ctx.fillStyle="#1f2937";ctx.fillRect(-e.r,-e.r-9,e.r*2,4);
    ctx.fillStyle="#ef4444";ctx.fillRect(-e.r,-e.r-9,e.r*2*Math.max(0,e.hp/e.maxHp),4);
    ctx.restore();
  });

  // 玩家
  Object.values(G.players).forEach(p=>{
    if(p.respawn>0)return;
    const h=HEROES[p.hero]||HEROES[0];
    ctx.save();ctx.translate(p.x,p.y);
    if(p.overdrive>0){ctx.strokeStyle="#facc15";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,p.r+6,0,Math.PI*2);ctx.stroke()}
    ctx.fillStyle=p.hitFlash>0?"#fff":h.col;
    ctx.beginPath();ctx.arc(0,0,p.r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#fff";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(p.aim)*(p.r+10),Math.sin(p.aim)*(p.r+10));ctx.stroke();
    // 飞刃
    for(let b=0;b<p.blades;b++){
      const ang=G.time*4.5+b*(Math.PI*2/p.blades);
      ctx.fillStyle="#38bdf8";ctx.beginPath();ctx.arc(Math.cos(ang)*52,Math.sin(ang)*52,6,0,Math.PI*2);ctx.fill();
    }
    ctx.font="11px sans-serif";ctx.fillStyle="#e2e8f0";ctx.textAlign="center";
    ctx.fillText(p.name+(G.mode==="pvp"?` 💎${p.gems}`:""),0,-p.r-13);
    ctx.fillStyle="#1f2937";ctx.fillRect(-18,-p.r-9,36,4);
    ctx.fillStyle="#22c55e";ctx.fillRect(-18,-p.r-9,36*Math.max(0,p.hp/p.maxHp),4);
    ctx.restore();
  });

  // 子弹
  G.bullets.forEach(b=>{
    ctx.fillStyle=b.col;ctx.beginPath();ctx.arc(b.x,b.y,4.5,0,Math.PI*2);ctx.fill();
  });

  // 粒子 & 飘字
  G.parts.forEach(pt=>{ctx.fillStyle=pt.col;ctx.fillRect(pt.x-2,pt.y-2,4,4)});
  ctx.font="bold 13px sans-serif";ctx.textAlign="center";
  G.floats.forEach(f=>{ctx.fillStyle=f.col;ctx.fillText(f.txt,f.x,f.y)});

  ctx.restore();
}
})();