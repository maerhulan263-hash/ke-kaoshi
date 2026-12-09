// Аударма: кез келген сөз тіркесін/сөйлемді тышқанмен белгіле (ерекшелеп таңда), шыққан батырманы бас — қытайша аудармасы көрсетіледі.
(function(){
let btn,box;
function closeAll(){if(btn){btn.remove();btn=null}if(box){box.remove();box=null}}
document.addEventListener("scroll",closeAll,true);
document.addEventListener("mousedown",e=>{if((!btn||!btn.contains(e.target))&&(!box||!box.contains(e.target)))closeAll()});

function showButton(text, rect){
closeAll();
btn=document.createElement("button");
btn.className="dictbtn";
btn.textContent="中 Аудару";
btn.style.left=Math.max(8,Math.min(window.innerWidth-120,rect.left+window.scrollX))+"px";
btn.style.top=(rect.bottom+window.scrollY+6)+"px";
btn.onmousedown=ev=>ev.stopPropagation(); // селекцияны бұзбау үшін
btn.onclick=async()=>{
const bRect=btn.getBoundingClientRect();
btn.remove();btn=null;
box=document.createElement("div");box.className="dictbox";
box.style.left=Math.max(8,Math.min(window.innerWidth-270,bRect.left+window.scrollX))+"px";
box.style.top=(bRect.bottom+window.scrollY+4)+"px";
box.innerHTML=`<div class="dq">${esc(text)}</div><div class="dz">⏳ Аударылуда...</div>`;
document.body.appendChild(box);
try{
const r=await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh-CN&dt=t&q=${encodeURIComponent(text)}`);
const j=await r.json();
const zh=j[0].map(x=>x[0]).join("");
box.querySelector(".dz").textContent=zh||"— табылмады —";
}catch(err){box.querySelector(".dz").textContent="⚠ Аудару сәтсіз (интернетті тексер)"}
};
document.body.appendChild(btn)}

function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;")}

document.addEventListener("mouseup",e=>{
if(e.target.closest(".dictbtn,.dictbox"))return;
setTimeout(()=>{
const sel=window.getSelection();
const text=(sel&&sel.toString()||"").trim();
if(!text||text.length>500||!/[a-zA-Zа-яА-ЯёЁәғқңөұүhіӘҒҚҢӨҰҮІ]/.test(text)){closeAll();return}
let rect;try{rect=sel.getRangeAt(0).getBoundingClientRect()}catch(err){return}
if(rect.width===0&&rect.height===0)return;
showButton(text, rect);
},10)});
})();
