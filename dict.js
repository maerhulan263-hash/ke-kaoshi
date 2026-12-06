// Сөздік: кез келген сөзді екі рет басса (double-click), қытайша аудармасын шағын терезеде көрсетеді.
// Тегін Google Translate көпірін қолданады, интернет қажет.
(function(){
let box;
function closeBox(){if(box){box.remove();box=null}}
document.addEventListener("scroll",closeBox,true);
document.addEventListener("mousedown",e=>{if(box&&!box.contains(e.target))closeBox()});
document.addEventListener("dblclick",async e=>{
if(e.target.closest("input,textarea,.dictbox"))return;
const sel=window.getSelection();
const word=(sel&&sel.toString()||"").trim();
if(!word||word.length>40||!/[a-zA-Zа-яА-ЯёЁәғқңөұүhіӘҒҚҢӨҰҮІ]/.test(word))return;
closeBox();
let rect;try{rect=sel.getRangeAt(0).getBoundingClientRect()}catch(err){return}
box=document.createElement("div");box.className="dictbox";
box.style.left=Math.max(8,Math.min(window.innerWidth-270,rect.left+window.scrollX))+"px";
box.style.top=(rect.bottom+window.scrollY+8)+"px";
box.innerHTML=`<b>${word}</b><div class="dz">⏳ Аударылуда...</div>`;
document.body.appendChild(box);
try{
const r=await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(word)}`);
const j=await r.json();
const zh=j[0].map(x=>x[0]).join("");
box.querySelector(".dz").textContent=zh||"— табылмады —";
}catch(err){box.querySelector(".dz").textContent="⚠ Аудару сәтсіз (интернетті тексер)"}
});
})();
