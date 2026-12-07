// Сөйлем бойынша аудару (бір немесе бірнеше сөйлемді таңдап, қытайшаға аудару)
(function(){
let bar, resBox, selected = new Set();

function splitSentences(text){
  const abbrev = /(\b(?:б\.з\.д|б\.з\.б|ж\.ж|жж|ғғ|т\.б|т\.с\.с|т\.с|мыс|қара|ауд|қ|ж|ғ|ст|к|м|см|млн|мың|А\.И|В\.В|Н\.М|Ш|Қ|М|Ж|Ә|Ф\.И|Н\.С|Х|І)\.)/g;
  const PH = "\u0001";
  const safe = text.replace(abbrev, m => m.replace(/\./g, PH));
  const parts = safe.split(/(?<=[.!?…])\s+|\n+/);
  return parts.map(p => p.replace(/\u0001/g, ".").trim()).filter(Boolean);
}

window.makeTranslatable = function(el){
  if(!el || el.dataset.trDone) return;
  const raw = el.textContent;
  if(!raw || !/[a-zA-Zа-яА-ЯёЁәғқңөұүһіӘҒҚҢӨҰҮІ]/.test(raw)) return;
  el.dataset.trDone = "1";
  const lines = raw.split("\n");
  el.innerHTML = "";
  lines.forEach((line, li) => {
    if(li > 0) el.appendChild(document.createElement("br"));
    if(!line.trim()) return;
    const sents = splitSentences(line);
    sents.forEach((s, si) => {
      if(si > 0) el.appendChild(document.createTextNode(" "));
      const sp = document.createElement("span");
      sp.className = "sent";
      sp.textContent = s;
      sp.title = "点击选中/取消句子，可多选翻译";
      sp.onclick = e => {
        e.stopPropagation();
        if(selected.has(sp)){ selected.delete(sp); sp.classList.remove("sent-sel"); }
        else { selected.add(sp); sp.classList.add("sent-sel"); }
        updateBar();
      };
      el.appendChild(sp);
    });
  });
};

function clearAll(){
  selected.forEach(sp => sp.classList.remove("sent-sel"));
  selected.clear();
  if(resBox){ resBox.remove(); resBox = null; }
  updateBar();
}

function updateBar(){
  for(const sp of [...selected]) if(!document.body.contains(sp)) selected.delete(sp);
  if(selected.size === 0){
    if(bar){ bar.remove(); bar = null; }
    return;
  }
  if(!bar){
    bar = document.createElement("div");
    bar.className = "trans-bar";
    bar.innerHTML = `
      <span class="tb-cnt"></span>
      <button type="button" class="tb-go">🌐 翻译选中</button>
      <button type="button" class="tb-all r">全选本段</button>
      <button type="button" class="tb-clr r">清空</button>
    `;
    bar.querySelector(".tb-go").onclick = doTranslate;
    bar.querySelector(".tb-all").onclick = () => {
      const first = [...selected][0];
      const box = first && first.closest("[data-tr-done]");
      if(box) box.querySelectorAll(".sent").forEach(sp => { selected.add(sp); sp.classList.add("sent-sel"); });
      updateBar();
    };
    bar.querySelector(".tb-clr").onclick = clearAll;
    document.body.appendChild(bar);
  }
  bar.querySelector(".tb-cnt").textContent = `已选 ${selected.size} 句`;
}

async function doTranslate(){
  if(selected.size === 0) return;
  const allSents = [...document.querySelectorAll(".sent")];
  const picked = allSents.filter(sp => selected.has(sp)).map(sp => sp.textContent);
  const text = picked.join(" ");
  if(resBox) resBox.remove();
  resBox = document.createElement("div");
  resBox.className = "trans-result";
  resBox.innerHTML = `<div class="tr-head"><b>🌐 句子翻译 (${picked.length} 句)</b><button type="button" class="tr-x">✕</button></div><div class="tr-body">⏳ 正在翻译...</div>`;
  resBox.querySelector(".tr-x").onclick = () => { resBox.remove(); resBox = null; };
  document.body.appendChild(resBox);
  try{
    const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`);
    const j = await r.json();
    const zh = j[0].map(x => x[0]).join("");
    resBox.querySelector(".tr-body").innerHTML = `<div class="tr-zh">${escapeHtml(zh)}</div><div class="tr-orig">${escapeHtml(text)}</div>`;
  }catch(err){
    resBox.querySelector(".tr-body").textContent = "⚠ 翻译失败，请检查网络连接";
  }
}

function escapeHtml(s){
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

const obs = new MutationObserver(() => {
  document.querySelectorAll("#tc, #qt, .ans").forEach(el => {
    if(!el.closest("pre")) window.makeTranslatable(el);
  });
  updateBar();
});
window.addEventListener("DOMContentLoaded", () => {
  const app = document.getElementById("app");
  if(app) obs.observe(app, { childList: true, subtree: true });
});
})();
