// 2-ойыншыға арналған 联机自习室 (PeerJS + Arcade ойын + WeChat чат + «教导主任» Сатана рейді)
(function(){
let cPeer, cConn, cHost=false, cLocal=false, cRaf=0, cTimer=null;
let cState = null;

const WEAPONS = [
  {n:"⚔️ 圣光戒尺", col:"#ffd54a"},
  {n:"🔥 真理法杖", col:"#ff6b6b"},
  {n:"🏹 穿云粉笔", col:"#5ad6ff"},
  {n:"⚡ 满绩雷锤", col:"#c58aff"}
];

const SATAN_SCRIPTS = [
  {
    open: "😈 教导主任降临：「桀桀桀…区区两个摸鱼的凡人，也敢在本座的考场里窃窃私语？把你们的学分和灵魂都交出来吧！」",
    mid: "😈 教导主任狂笑：「空手也想反抗地狱的挂科通知书？不答对突击题拿到武器，你们连本座的衣角都碰不到！」",
    solo: "😈 教导主任嘲讽：「哼，只有一把武器就像刮痧！一个人妄想战胜本座？叫上你的同伴一起吧！」",
    lose: "💀 教导主任惨叫：「不可能！！两把圣器竟然同时共鸣……本座的挂科结界碎了！下次期中我还会回来的——！」"
  },
  {
    open: "😈 教导主任降临：「地狱之门已开！我是掌管点名册与补考的魔王——教导主任！交出手机，接受深渊的审讯！」",
    mid: "😈 教导主任咆哮：「你们的记忆力就像漏水的桶！快用历史与代码的真理武装自己，否则只能永远留级！」",
    solo: "😈 教导主任冷笑：「单枪匹马也敢直面深渊魔王？没有队友的合击，你永远破不了我的防！」",
    lose: "💀 教导主任哀嚎：「呃啊啊！这股双人学霸之光太刺眼了……你们过关了，下不为例！」"
  },
  {
    open: "😈 教导主任降临：「黑暗降临教室！本座闻到了偷懒的味道…让我看看你们到底有没有资格通过期末！」",
    mid: "😈 教导主任挑衅：「手无寸铁的蝼蚁！快去答题夺取武器吧，不然就等着被我的红笔支配恐惧！」",
    solo: "😈 教导主任得意：「区区一人的火力？本座的护盾瞬间回满！双人合力才是唯一的生路！」",
    lose: "💀 教导主任化作黑烟：「可恶…竟然被两个人的羁绊和知识击败了！记住，考场无情，继续努力吧！」"
  },
  {
    open: "😈 教导主任降临：「吾乃深渊监考官！凡是在本座巡逻时开小差的人，都要接受双倍作业的惩罚！」",
    mid: "😈 教导主任嗤笑：「怎么，连一道突击题都答不出来吗？空拳是打不穿地狱护甲的！」",
    solo: "😈 教导主任大笑：「一个人的力量太渺小了！只有两个人各自握紧武器，才能斩断我的黑翼！」",
    lose: "💀 教导主任消散：「没想到你们默契这么高……本座甘拜下风，学分归你们了！」"
  },
  {
    open: "😈 教导主任降临：「咚咚咚！查寝与突击抽查同时降临！颤抖吧，今天谁也别想轻易下线！」",
    mid: "😈 教导主任怒吼：「别躲了！用答题换取武器，让我见识一下你们真正的实力！」",
    solo: "😈 教导主任不屑：「单人攻击？简直是在给本座挠痒痒！快让你的队友也拿到武器！」",
    lose: "💀 教导主任崩溃：「双人合击居然如此恐怖……看来这届学生有点东西！」"
  },
  {
    open: "😈 教导主任降临：「桀桀桀…黑夜笼罩了图书馆，唯有通过本座的试炼，才能重见黎明！」",
    mid: "😈 教导主任冷哼：「光靠跑动可赢不了我，去回答突击问题吧，勇者们！」",
    solo: "😈 教导主任摇头：「还差一把武器！孤军奋战是赢不了魔王的！」",
    lose: "💀 教导主任退散：「你们的配合无懈可击！黎明属于你们了！」"
  }
];

const CTATA_QUOTES = [
  {q:"“Everything negative — pressure, challenges — is all an opportunity for me to rise.”", a:"Kobe Bryant (科比·布莱恩特)"},
  {q:"“I can accept failure, everyone fails at something. But I can't accept not trying.”", a:"Michael Jordan (迈克尔·乔丹)"},
  {q:"“Success isn't owned, it's leased. And rent is due every day.”", a:"J.J. Watt (体育名言)"},
  {q:"“We are what we repeatedly do. Excellence, then, is not an act, but a habit.”", a:"Aristotle (亚里士多德)"},
  {q:"“Luck is what happens when preparation meets opportunity.”", a:"Seneca (塞内卡)"},
  {q:"“He who conquers himself is the mightiest warrior.”", a:"Confucius (孔子)"},
  {q:"“Адамның ең жақсысы — адамдарға пайдалы болғаны.” (人最宝贵的品质，是对他人有所裨益。)", a:"Абай Құнанбайұлы (阿拜)"},
  {q:"“Hard work beats talent when talent fails to work hard.”", a:"Kevin Durant (凯文·杜兰特)"},
  {q:"“I've always believed that if you put in the work, the results will come.”", a:"Michael Jordan (迈克尔·乔丹)"},
  {q:"“Success is not final, failure is not fatal: it is the courage to continue that counts.”", a:"Winston Churchill (丘吉尔)"},
  {q:"“You miss 100% of the shots you don't take.”", a:"Wayne Gretzky (韦恩·格雷茨基)"},
  {q:"“In the middle of difficulty lies opportunity.”", a:"Albert Einstein (爱因斯坦)"},
  {q:"“Strive not to be a success, but rather to be of value.”", a:"Albert Einstein (爱因斯坦)"},
  {q:"“The only way to do great work is to love what you do.”", a:"Steve Jobs (史蒂夫·乔布斯)"},
  {q:"“I can do all things.” — 保持信念，每一天的积累都会在考场上发光。", a:"Stephen Curry (斯蒂芬·库里)"},
  {q:"“Don't count the days, make the days count.”", a:"Muhammad Ali (穆罕默德·阿里)"},
  {q:"“Alone we can do so little; together we can do so much.”", a:"Helen Keller (海伦·凯勒)"}
];

const HAZIS_MINARA_LINES = [
  [
    "怎么每次自习都能刚好遇见你呀…该不会是故意等我的吧？👀💕",
    "顺路而已…不过如果是你的话，多绕两圈也无所谓 😏✨"
  ],
  [
    "喂，你离我这么近干嘛，心跳都要被你听见了啦 😳💓",
    "那正好，我也想确认一下你的心跳是不是和我同频 😉🌙"
  ],
  [
    "今天题这么难，你要不要坐我旁边一起看？✨",
    "只要是你邀请，别说坐旁边，整本笔记都归你 😌❤️"
  ],
  [
    "突然觉得自习室也没那么枯燥了…大概是因为你在吧 🌸",
    "巧了，我也是因为看到你才一直没下线的 😊💫"
  ]
];

function coopClose(){
  cancelAnimationFrame(cRaf);
  clearInterval(cTimer);
  try{ cPeer && cPeer.destroy(); }catch(e){}
  cPeer = cConn = null;
  cHost = cLocal = false;
  cState = null;
}
window.coopClose = coopClose;

window.coopMenu = function(){
  coopClose();
  A.innerHTML = head() + `<h1>🎮 双人联机自习室 (可移动游戏)</h1>
    <div class="q">
      与同伴实时移动、收集星星/咖啡、微信式打字聊天！<br>
      每隔一段时间<b>「教导主任」</b>（撒旦魔王）会突袭考场——<br>
      <span class="t">单人极难战胜，两人各自答对突击题拿到武器，即可合力一击必杀！</span>
    </div>`;
  A.querySelector("#sw").onclick = e => { e.preventDefault(); home(); };

  const box = E("div","q");
  if(typeof Peer !== "undefined"){
    const bHost = E("button","","🏠 创建联机房间 (最多2人)");
    const inp = E("input","ci"); inp.placeholder="4位房间码"; inp.inputMode="numeric"; inp.maxLength=4;
    const bJoin = E("button","","🚪 加入房间");
    bHost.onclick = startHost;
    bJoin.onclick = () => startJoin(inp.value.trim());
    box.append(bHost, E("div"), inp, bJoin);
  } else {
    box.append(E("div","t","⚠ PeerJS 未加载（请检查网络），可使用下方本地双人模式。"));
  }

  // Local 2-player / test mode
  const localWrap = E("div","q");
  localWrap.innerHTML = `<b>🤖 本地双人同屏 / 试玩模式</b><div class="t" style="margin:4px 0 8px">无需联网即可直接体验移动、微信聊天、教导主任突袭，或测试 Hazis & Minara 碰面彩蛋！选择 P2 同伴角色：</div>`;
  const sel = E("select");
  ST.forEach((s,i) => {
    if(i === me) return;
    const opt = E("option");
    opt.value = i;
    opt.textContent = s[0] + (s[1]==="f" ? " (♀)" : " (♂)");
    if((ST[me][0]==="Hazis" && s[0]==="Minara") || (ST[me][0]==="Minara" && s[0]==="Hazis")) opt.selected = true;
    sel.appendChild(opt);
  });
  const bLocal = E("button","","🚀 进入本地双人游戏");
  bLocal.onclick = () => startLocal(+sel.value);
  localWrap.append(sel, bLocal);

  const bBack = E("button","r","← 返回菜单");
  bBack.onclick = menu;
  const err = E("div","e"); err.id = "coop_err";
  A.append(box, localWrap, bBack, err);
};

function setErr(t){ const e = document.getElementById("coop_err"); if(e) e.textContent = t; }

function initState(p1Idx, p2Idx, roomCode){
  const items = [];
  for(let k=0;k<6;k++) items.push(spawnItem());
  return {
    roomCode,
    p1: {id:"p1", a:p1Idx, name:ST[p1Idx][0], x:180, y:210, vx:0, vy:0, score:0, weapon:null, boost:0, bubble:"", bubbleT:0, stun:0},
    p2: p2Idx != null ? {id:"p2", a:p2Idx, name:ST[p2Idx][0], x:520, y:210, vx:0, vy:0, score:0, weapon:null, boost:0, bubble:"", bubbleT:0, stun:0} : null,
    items,
    raid: {active:false, hp:100, maxHp:100, timer:75, script:null, x:350, y:190, beamT:0},
    hmCooldown: 0,
    chats: []
  };
}

function spawnItem(){
  const kinds = ["star","star","star","coffee","box"];
  const kind = kinds[Math.floor(Math.random()*kinds.length)];
  return {
    id: Math.random().toString(36).slice(2,8),
    kind,
    x: 60 + Math.random()*580,
    y: 60 + Math.random()*280
  };
}

function startHost(){
  const code = String(1000 + Math.floor(Math.random()*9000));
  cPeer = new Peer("coopkz"+code);
  cHost = true; cLocal = false;
  cState = initState(me, null, code);
  cPeer.on("open", () => renderCoopUI());
  cPeer.on("error", e => {
    if(e.type==="unavailable-id"){ coopClose(); startHost(); }
    else setErr("连接错误: "+e.type);
  });
  cPeer.on("connection", conn => {
    if(cConn && cConn.open){
      conn.on("open", () => { conn.send({t:"full"}); setTimeout(()=>conn.close(), 300); });
      return;
    }
    cConn = conn;
    conn.on("data", d => handleNetData(d));
    conn.on("close", () => {
      if(cState){
        addChat("sys", "", "同伴离开了房间");
        cState.p2 = null;
        updatePlayerBadges();
      }
    });
  });
}

function startJoin(code){
  if(!/^\d{4}$/.test(code)) return setErr("请输入 4 位数字房间码");
  setErr("正在连接房间...");
  cPeer = new Peer();
  cHost = false; cLocal = false;
  const to = setTimeout(() => setErr("连接超时，请检查房间码或网络"), 12000);
  cPeer.on("open", () => {
    cConn = cPeer.connect("coopkz"+code, {reliable:true});
    cConn.on("open", () => {
      clearTimeout(to);
      cConn.send({t:"hi", a:me, name:ST[me][0]});
    });
    cConn.on("data", d => {
      if(d.t === "full"){ setErr("房间已满（最多2人）"); coopClose(); return; }
      if(d.t === "init"){
        cState = d.state;
        renderCoopUI();
      } else {
        handleNetData(d);
      }
    });
    cConn.on("close", () => addChat("sys", "", "与房主的连接已断开"));
  });
  cPeer.on("error", e => { clearTimeout(to); setErr("连接失败: "+e.type); });
}

function startLocal(p2Idx){
  cLocal = true; cHost = true;
  cState = initState(me, p2Idx, "LOCAL");
  renderCoopUI();
  addChat("sys", "", `本地双人模式已开启！P1 (WASD): ${ST[me][0]} · P2 (方向键): ${ST[p2Idx][0]}`);
}

function sendNet(obj){
  if(!cLocal && cConn && cConn.open) cConn.send(obj);
}

function handleNetData(d){
  if(!cState) return;
  if(d.t === "hi" && cHost){
    cState.p2 = {id:"p2", a:d.a, name:d.name, x:520, y:210, vx:0, vy:0, score:0, weapon:null, boost:0, bubble:"", bubbleT:0, stun:0};
    sendNet({t:"init", state:cState});
    addChat("sys", "", `${d.name} 加入了自习室！`);
    updatePlayerBadges();
  } else if(d.t === "pos"){
    const target = cHost ? cState.p2 : cState.p1;
    if(target){ target.x = d.x; target.y = d.y; target.boost = d.boost; }
  } else if(d.t === "chat"){
    addChat(d.from, d.name, d.text, d.avatar, true);
  } else if(d.t === "weapon"){
    const target = cHost ? cState.p2 : cState.p1;
    if(target){ target.weapon = d.weapon; }
    addChat("sys", "", `${d.name} 答对突击题，获得了 ${d.weapon.n}！`);
    updateRaidUI();
  } else if(d.t === "raid_start"){
    cState.raid = d.raid;
    addChat("boss", "教导主任", d.raid.script.open);
    updateRaidUI();
  } else if(d.t === "raid_sync"){
    cState.raid = d.raid;
    if(d.items) cState.items = d.items;
    updateRaidUI();
  } else if(d.t === "raid_win"){
    cState.raid.active = false;
    cState.raid.hp = 0;
    cState.raid.beamT = 40;
    if(cState.p1) cState.p1.weapon = null;
    if(cState.p2) cState.p2.weapon = null;
    addChat("boss", "教导主任", d.loseText);
    updateRaidUI();
    showVictoryQuote(d.quote);
  } else if(d.t === "pickup"){
    cState.items = d.items;
  } else if(d.t === "hm_trigger"){
    triggerHazisMinaraChat(true, d.pairIdx);
  }
}

function myPlayer(){ return cHost ? cState.p1 : cState.p2; }
function partnerPlayer(){ return cHost ? cState.p2 : cState.p1; }

function renderCoopUI(){
  const roomBadge = cLocal ? "🤖 本地双人模式" : `🔑 房间码: <b>${cState.roomCode}</b> (最多2人)`;
  A.innerHTML = head() + `
    <div class="coop-top">
      <div>${roomBadge}</div>
      <div id="coop_raid_timer" class="t">😈 教导主任巡逻: 75s</div>
      <div id="coop_players" class="t"></div>
    </div>
    <div class="coop-wrap">
      <div class="coop-game">
        <canvas id="coop_cv" width="700" height="400"></canvas>
        <div class="coop-hud">
          <button type="button" id="btn_quiz_w" class="r" style="display:none">📝 回答突击题拿武器</button>
          <button type="button" id="btn_combo" style="display:none;background:#d4a82a;color:#111;font-weight:bold">⚡ 双人合力必杀！(Space)</button>
          <button type="button" id="btn_atk" style="display:none">👊 攻击教导主任</button>
          ${cHost ? `<button type="button" id="btn_force_raid" class="r" style="font-size:12px;padding:6px 10px">😈 召唤教导主任突袭</button>` : ""}
          <button type="button" id="btn_study_pop" style="font-size:12px;padding:6px 10px">📚 抽一道题练习</button>
          <button type="button" id="btn_coop_exit" class="r" style="font-size:12px;padding:6px 10px;margin-left:auto">← 退出联机</button>
        </div>
        <div class="dpad" id="coop_dpad">
          <button data-dir="u">▲</button>
          <div class="dpad-mid"><button data-dir="l">◀</button><button data-dir="d">▼</button><button data-dir="r">▶</button></div>
        </div>
      </div>
      <div class="coop-chat">
        <div class="chat-head">💬 微信式自习群聊 <span class="t" id="chat_sub"></span></div>
        <div class="chat-log" id="chat_log"></div>
        <div class="chat-emotes">
          ${["🔥","💪","😭","❤️","😂","⚔️"].map(em => `<button type="button" class="em-btn">${em}</button>`).join("")}
        </div>
        <div class="chat-inp-row">
          <input id="chat_inp" type="text" placeholder="打字聊天 (Enter发送)..." maxlength="120">
          <button type="button" id="chat_send">发送</button>
        </div>
      </div>
    </div>
    <div id="coop_modal"></div>
  `;

  A.querySelector("#sw").onclick = e => { e.preventDefault(); coopClose(); home(); };
  document.getElementById("btn_coop_exit").onclick = () => { coopClose(); menu(); };
  document.getElementById("btn_study_pop").onclick = () => openQuickQuestion(false);
  if(cHost){
    const fr = document.getElementById("btn_force_raid");
    if(fr) fr.onclick = () => { if(!cState.raid.active) startRaid(); };
  }
  document.getElementById("btn_quiz_w").onclick = () => openQuickQuestion(true);
  document.getElementById("btn_atk").onclick = () => attackBoss(false);
  document.getElementById("btn_combo").onclick = () => attackBoss(true);

  const inp = document.getElementById("chat_inp");
  const sendFn = () => {
    const txt = inp.value.trim();
    if(!txt) return;
    inp.value = "";
    const meP = myPlayer();
    addChat("me", meP.name, txt, meP.a, false);
    sendNet({t:"chat", from:"partner", name:meP.name, text:txt, avatar:meP.a});
  };
  document.getElementById("chat_send").onclick = sendFn;
  inp.onkeydown = e => { if(e.key === "Enter") sendFn(); };
  document.querySelectorAll(".em-btn").forEach(b => {
    b.onclick = () => {
      const meP = myPlayer();
      addChat("me", meP.name, b.textContent, meP.a, false);
      sendNet({t:"chat", from:"partner", name:meP.name, text:b.textContent, avatar:meP.a});
    };
  });

  bindControls();
  updatePlayerBadges();
  updateRaidUI();
  startGameLoop();
}

function updatePlayerBadges(){
  const el = document.getElementById("coop_players");
  if(!el || !cState) return;
  const p1 = cState.p1, p2 = cState.p2;
  el.innerHTML = `${p1.name}:${p1.score}分` + (p2 ? ` · ${p2.name}:${p2.score}分` : ` · 等待同伴加入...`);
}

function addChat(type, name, text, avatarIdx, fromNet){
  if(!cState) return;
  const log = document.getElementById("chat_log");
  if(!log) return;
  const row = document.createElement("div");
  if(type === "sys" || type === "boss"){
    row.className = "chat-sys" + (type==="boss" ? " chat-boss" : "");
    row.textContent = (type==="boss" ? "" : "📢 ") + text;
  } else {
    const isMe = !fromNet && type === "me";
    row.className = "chat-msg " + (isMe ? "right" : "left");
    const avHtml = avatarIdx != null ? av(avatarIdx) : "";
    row.innerHTML = `<div class="chat-av">${avHtml}</div><div class="chat-bwrap"><div class="chat-nm">${name}</div><div class="chat-bub"></div></div>`;
    row.querySelector(".chat-bub").textContent = text;
    // Show floating speech bubble on canvas
    const pl = isMe ? myPlayer() : partnerPlayer();
    if(pl){ pl.bubble = text.slice(0,26); pl.bubbleT = 180; }
  }
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
}

function startRaid(){
  const script = SATAN_SCRIPTS[Math.floor(Math.random()*SATAN_SCRIPTS.length)];
  cState.raid = {active:true, hp:100, maxHp:100, timer:85, script, x:350, y:190, beamT:0};
  if(cState.p1) cState.p1.weapon = null;
  if(cState.p2) cState.p2.weapon = null;
  snd("no");
  addChat("boss", "教导主任", script.open);
  sendNet({t:"raid_start", raid:cState.raid});
  updateRaidUI();
}

function updateRaidUI(){
  if(!cState) return;
  const r = cState.raid;
  const bq = document.getElementById("btn_quiz_w");
  const bc = document.getElementById("btn_combo");
  const ba = document.getElementById("btn_atk");
  const tm = document.getElementById("coop_raid_timer");
  if(tm){
    tm.textContent = r.active ? `🔥 教导主任突袭中! HP: ${r.hp}/${r.maxHp}` : `😈 教导主任巡逻倒计时: ${Math.ceil(r.timer)}s`;
    tm.style.color = r.active ? "#ff6b6b" : "#8d93a8";
  }
  if(!bq || !bc || !ba) return;
  if(!r.active){
    bq.style.display = bc.style.display = ba.style.display = "none";
    return;
  }
  const meP = myPlayer();
  const ptP = partnerPlayer();
  const bothArmed = meP && meP.weapon && ptP && ptP.weapon;
  bq.style.display = (meP && !meP.weapon) ? "inline-block" : "none";
  ba.style.display = !bothArmed ? "inline-block" : "none";
  bc.style.display = bothArmed ? "inline-block" : "none";
}

function attackBoss(isCombo){
  if(!cState || !cState.raid.active) return;
  const meP = myPlayer(), ptP = partnerPlayer();
  if(!meP.weapon){
    snd("no");
    addChat("boss", "教导主任", "MISS! 空手无法破防！快点「回答突击题拿武器」！");
    return;
  }
  if(!ptP || !ptP.weapon){
    snd("no");
    cState.raid.hp = Math.min(cState.raid.maxHp, Math.max(85, cState.raid.hp - 5));
    addChat("boss", "教导主任", cState.raid.script.solo);
    if(cHost) sendNet({t:"raid_sync", raid:cState.raid});
    updateRaidUI();
    return;
  }
  if(isCombo || (meP.weapon && ptP.weapon)){
    // 2 players armed -> victory!
    const quote = CTATA_QUOTES[Math.floor(Math.random()*CTATA_QUOTES.length)];
    const loseText = cState.raid.script.lose;
    cState.raid.active = false;
    cState.raid.hp = 0;
    cState.raid.beamT = 45;
    cState.p1.weapon = null;
    if(cState.p2) cState.p2.weapon = null;
    addChat("boss", "教导主任", loseText);
    sendNet({t:"raid_win", quote, loseText});
    updateRaidUI();
    showVictoryQuote(quote);
  }
}

function showVictoryQuote(quote){
  fanfare();
  confetti();
  const m = document.getElementById("coop_modal");
  if(!m) return;
  m.innerHTML = `<div class="ov"><div style="width:360px;max-width:92vw">
    <h2>🏆 击败「教导主任」！</h2>
    <p class="t">双人武器合击成功，守护了自习室的和平！</p>
    <div class="q" style="border:1px solid #ffd54a;background:#171a28">
      <div style="font-size:15px;color:#ffd54a;margin-bottom:6px">✨ 胜利名言 (Ctata)</div>
      <div style="font-size:15px;line-height:1.5">${quote.q}</div>
      <div class="t" style="margin-top:6px;text-align:right">—— ${quote.a}</div>
    </div>
    <button id="ct_ok">继续学习 🚀</button>
  </div></div>`;
  m.querySelector("#ct_ok").onclick = () => { m.innerHTML = ""; };
}

function getQuizPool(){
  const pool = [];
  const src = (TP && TP.length) ? TP : TP_HIST;
  src.forEach(t => t.it.forEach(q => { if(q[0]==="q") pool.push({topic:t.n, q}); }));
  return pool;
}

function openQuickQuestion(forWeapon){
  const meP = myPlayer();
  if(forWeapon && meP.stun > 0){
    addChat("sys", "", "答错冷却中，2秒后再试！");
    return;
  }
  const pool = getQuizPool();
  const pick = pool[Math.floor(Math.random()*pool.length)];
  const m = document.getElementById("coop_modal");
  if(!m || !pick) return;
  const q = pick.q;
  m.innerHTML = `<div class="ov"><div style="width:380px;max-width:92vw;text-align:left">
    <div class="t">${forWeapon ? "⚔️ 突击抢答（答对获得武器！）" : "📚 课间抽题练习"} · ${pick.topic}</div>
    <div style="margin:8px 0;font-weight:bold">${q[1]}</div>
    <div id="cq_opts"></div>
    <button id="cq_close" class="r" style="margin-top:8px">关闭</button>
  </div></div>`;
  m.querySelector("#cq_close").onclick = () => { m.innerHTML = ""; };
  const opts = m.querySelector("#cq_opts");
  sh(q[2].map((x,i)=>[x,i])).forEach(([txt,idx]) => {
    const b = E("button","o",txt);
    b.onclick = () => {
      [...opts.children].forEach(btn=>btn.disabled=true);
      if(idx === 0){
        b.classList.add("ok"); snd("ok");
        if(forWeapon){
          const w = WEAPONS[Math.floor(Math.random()*WEAPONS.length)];
          meP.weapon = w;
          addChat("sys", "", `${meP.name} 答对突击题，获得了 ${w.n}！`);
          sendNet({t:"weapon", name:meP.name, weapon:w});
          updateRaidUI();
        } else {
          meP.score += 20;
          updatePlayerBadges();
        }
        setTimeout(() => { m.innerHTML = ""; }, 700);
      } else {
        b.classList.add("no"); snd("no");
        if(forWeapon) meP.stun = 90;
        setTimeout(() => { m.innerHTML = ""; }, 900);
      }
    };
    opts.appendChild(b);
  });
}

// Hazis & Minara Exclusive Easter Egg
function isHazisMinara(a1, a2){
  if(a1 == null || a2 == null) return false;
  const n1 = ST[a1][0], n2 = ST[a2][0];
  return (n1==="Hazis" && n2==="Minara") || (n1==="Minara" && n2==="Hazis");
}

function triggerHazisMinaraChat(fromNet, pairIdx){
  if(!cState || !cState.p1 || !cState.p2) return;
  if(!isHazisMinara(cState.p1.a, cState.p2.a)) return;
  const idx = pairIdx != null ? pairIdx : Math.floor(Math.random()*HAZIS_MINARA_LINES.length);
  const [minaraLine, hazisLine] = HAZIS_MINARA_LINES[idx];
  const minaraP = ST[cState.p1.a][0] === "Minara" ? cState.p1 : cState.p2;
  const hazisP  = ST[cState.p1.a][0] === "Hazis"  ? cState.p1 : cState.p2;

  if(!fromNet) sendNet({t:"hm_trigger", pairIdx: idx});

  // Minara speaks FIRST
  const isMinaraMe = (minaraP === myPlayer());
  addChat(isMinaraMe ? "me" : "partner", "Minara", minaraLine, minaraP.a, !isMinaraMe);

  // Then Hazis's side auto-sends 1.2s later
  setTimeout(() => {
    if(!cState) return;
    const isHazisMe = (hazisP === myPlayer());
    addChat(isHazisMe ? "me" : "partner", "Hazis", hazisLine, hazisP.a, !isHazisMe);
  }, 1200);
}

// Controls
const keys = {};
function bindControls(){
  window.onkeydown = e => {
    if(document.activeElement && document.activeElement.tagName === "INPUT") return;
    keys[e.key.toLowerCase()] = true;
    if(e.key === " " && cState && cState.raid.active){
      e.preventDefault();
      attackBoss(true);
    }
  };
  window.onkeyup = e => { keys[e.key.toLowerCase()] = false; };
  document.querySelectorAll("#coop_dpad button").forEach(b => {
    const dir = b.dataset.dir;
    const map = {u:"w", d:"s", l:"a", r:"d"};
    const k = map[dir];
    b.onpointerdown = () => { keys[k] = true; };
    b.onpointerup = b.onpointerleave = () => { keys[k] = false; };
  });
}

// Canvas Drawing Helpers
function drawPixelChar(ctx, p, isBoss){
  ctx.save();
  ctx.translate(p.x, p.y);
  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 20, 14, 5, 0, 0, Math.PI*2); ctx.fill();

  if(isBoss){
    // Draw Satan Dean (教导主任)
    const bob = Math.sin(Date.now()/140)*3;
    ctx.translate(0, bob);
    // Red aura
    ctx.fillStyle = "rgba(255,40,60,0.22)";
    ctx.beginPath(); ctx.arc(0, -4, 34, 0, Math.PI*2); ctx.fill();
    // Horns
    ctx.fillStyle = "#ff2a4b";
    ctx.fillRect(-16,-30,6,10); ctx.fillRect(10,-30,6,10);
    ctx.fillRect(-20,-34,5,6); ctx.fillRect(15,-34,5,6);
    // Cape & Body
    ctx.fillStyle = "#2b0812";
    ctx.fillRect(-18,-18,36,36);
    ctx.fillStyle = "#8a0e24";
    ctx.fillRect(-12,-14,24,24);
    // Glowing Eyes & Grin
    ctx.fillStyle = "#ffe600";
    ctx.fillRect(-8,-8,5,4); ctx.fillRect(3,-8,5,4);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-7,2,14,3);
    // Trident
    ctx.fillStyle = "#ffd54a";
    ctx.fillRect(20,-24,3,42);
    ctx.fillRect(15,-28,13,3);
    ctx.fillRect(15,-34,3,7); ctx.fillRect(20,-36,3,9); ctx.fillRect(25,-34,3,7);
    // Nameplate
    ctx.fillStyle = "#ff5a6a";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("😈 教导主任", 0, -40);
    ctx.restore();
    return;
  }

  // Player pixel sprite from ST/PAL/SP
  const [,g,v] = ST[p.a];
  const [h,c] = PAL[p.a];
  const rows = SP[g].slice();
  if(v) rows[0] = "y.yyyy.y";
  const col = {h,c,s:"#f2c9a0",e:"#111",b:"#ff6bb0",y:"#ffd54a"};
  const ps = 4; // pixel scale -> 32x40
  const bob = (Math.abs(p.vx)+Math.abs(p.vy)>0) ? Math.sin(Date.now()/90)*2.5 : 0;
  ctx.translate(-16, -22 + bob);
  rows.forEach((r,y) => [...r].forEach((k,x) => {
    if(k !== "."){ ctx.fillStyle = col[k]; ctx.fillRect(x*ps, y*ps, ps, ps); }
  }));
  // Weapon icon if armed
  if(p.weapon){
    ctx.font = "18px sans-serif";
    ctx.fillText(p.weapon.n.split(" ")[0], 30, 26);
  }
  // Nameplate
  ctx.fillStyle = p.boost > 0 ? "#5ad6ff" : "#e8eaf2";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(p.name, 16, -6);

  // Speech bubble
  if(p.bubbleT > 0 && p.bubble){
    ctx.font = "12px sans-serif";
    const w = Math.min(200, ctx.measureText(p.bubble).width + 16);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.roundRect(16 - w/2, -38, w, 22, 8);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.fillText(p.bubble, 16, -23);
  }
  ctx.restore();
}

function startGameLoop(){
  const cv = document.getElementById("coop_cv");
  if(!cv) return;
  const ctx = cv.getContext("2d");
  let syncTick = 0;

  clearInterval(cTimer);
  cTimer = setInterval(() => {
    if(!cState) return;
    if(cHost && !cState.raid.active){
      cState.raid.timer--;
      if(cState.raid.timer <= 0) startRaid();
      else updateRaidUI();
    } else if(cState.raid.active){
      updateRaidUI();
    }
  }, 1000);

  function frame(){
    if(!cState || !document.getElementById("coop_cv")) return;
    const p1 = cState.p1, p2 = cState.p2;
    const meP = myPlayer();

    // Move me
    if(meP){
      const sp = meP.boost > 0 ? 4.8 : 3.0;
      let vx = 0, vy = 0;
      if(keys["w"] || (!cLocal && keys["arrowup"])) vy -= sp;
      if(keys["s"] || (!cLocal && keys["arrowdown"])) vy += sp;
      if(keys["a"] || (!cLocal && keys["arrowleft"])) vx -= sp;
      if(keys["d"] || (!cLocal && keys["arrowright"])) vx += sp;
      meP.vx = vx; meP.vy = vy;
      meP.x = Math.max(24, Math.min(676, meP.x + vx));
      meP.y = Math.max(40, Math.min(372, meP.y + vy));
      if(meP.boost > 0) meP.boost--;
      if(meP.stun > 0) meP.stun--;
      if(meP.bubbleT > 0) meP.bubbleT--;
    }

    // Local P2 movement with Arrow Keys
    if(cLocal && p2){
      const sp2 = p2.boost > 0 ? 4.8 : 3.0;
      let vx2 = 0, vy2 = 0;
      if(keys["arrowup"]) vy2 -= sp2;
      if(keys["arrowdown"]) vy2 += sp2;
      if(keys["arrowleft"]) vx2 -= sp2;
      if(keys["arrowright"]) vx2 += sp2;
      p2.vx = vx2; p2.vy = vy2;
      p2.x = Math.max(24, Math.min(676, p2.x + vx2));
      p2.y = Math.max(40, Math.min(372, p2.y + vy2));
      if(p2.boost > 0) p2.boost--;
      if(p2.bubbleT > 0) p2.bubbleT--;
    }

    // Sync position over PeerJS
    syncTick++;
    if(!cLocal && meP && syncTick % 3 === 0){
      sendNet({t:"pos", x:meP.x, y:meP.y, boost:meP.boost});
    }
    if(partnerPlayer() && partnerPlayer().bubbleT > 0) partnerPlayer().bubbleT--;

    // Item pickups
    [meP, cLocal ? p2 : null].filter(Boolean).forEach(pl => {
      cState.items.forEach((it, idx) => {
        if(Math.hypot(pl.x - it.x, pl.y - it.y) < 26){
          snd("ok");
          if(it.kind === "star") pl.score += 15;
          else if(it.kind === "coffee"){ pl.boost = 300; pl.score += 10; }
          else { pl.score += 25; pl.bubble = "🎁 +25分!"; pl.bubbleT = 90; }
          cState.items[idx] = spawnItem();
          updatePlayerBadges();
          if(!cLocal) sendNet({t:"pickup", items:cState.items});
        }
      });
    });

    // Hazis & Minara Meetup Check (host-authoritative or local)
    if(cState.hmCooldown > 0) cState.hmCooldown--;
    if(cHost && p1 && p2 && cState.hmCooldown <= 0 && isHazisMinara(p1.a, p2.a)){
      if(Math.hypot(p1.x - p2.x, p1.y - p2.y) < 58){
        cState.hmCooldown = 2700; // ~45s
        triggerHazisMinaraChat(false);
      }
    }

    // Draw Background
    ctx.fillStyle = "#141724";
    ctx.fillRect(0,0,700,400);
    ctx.strokeStyle = "#1f2438";
    ctx.lineWidth = 1;
    for(let x=0;x<700;x+=35){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,400); ctx.stroke(); }
    for(let y=0;y<400;y+=35){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(700,y); ctx.stroke(); }

    // Draw Items
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    cState.items.forEach(it => {
      const icon = it.kind==="star" ? "⭐" : it.kind==="coffee" ? "☕" : "🎁";
      ctx.fillText(icon, it.x, it.y + Math.sin(Date.now()/250 + it.x)*3);
    });

    // Draw Combo Laser Beam on Boss Victory
    if(cState.raid.beamT > 0){
      cState.raid.beamT--;
      ctx.strokeStyle = "#ffd54a";
      ctx.lineWidth = 6;
      if(p1){ ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(350,190); ctx.stroke(); }
      if(p2){ ctx.beginPath(); ctx.moveTo(p2.x, p2.y); ctx.lineTo(350,190); ctx.stroke(); }
    }

    // Draw Boss if active
    if(cState.raid.active){
      drawPixelChar(ctx, {x:cState.raid.x, y:cState.raid.y}, true);
    }

    // Draw Players
    if(p1) drawPixelChar(ctx, p1, false);
    if(p2) drawPixelChar(ctx, p2, false);

    cRaf = requestAnimationFrame(frame);
  }
  cRaf = requestAnimationFrame(frame);
}
})();
