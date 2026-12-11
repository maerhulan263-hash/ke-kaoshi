// 理论页升级：目录、阅读进度、收藏、已掌握、C++ 代码高亮。题库数据不改动；额外记录存进原进度对象的 read / fav / mastered 字段。
function hl(code){const s=code.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
return s.replace(/(\/\/.*$)|("(?:[^"\\\n]|\\.)*")|(#\w+)|\b(int|float|double|char|bool|string|void|const|if|else|for|while|do|return|switch|case|break|default|using|namespace|true|false)\b|\b(\d+(?:\.\d+)?)\b/gm,(m,c,st,pp,kw)=>c?`<span class="hc">${m}</span>`:st?`<span class="hs">${m}</span>`:pp?`<span class="hp">${m}</span>`:kw?`<span class="hk">${m}</span>`:`<span class="hn">${m}</span>`)}
function theory(t,p0){let i=p0!=null?p0:((ld().read||{})[t.id]||0);if(i>=t.th.length)i=0;
const mut=f=>{const d=ld();f(d);sv(d);return d};
function render(){const d=mut(x=>{x.read=x.read||{};x.read[t.id]=i}),fk=t.id+":"+i,fav=(d.fav||[]).includes(fk),ms=(d.mastered||[]).includes(t.id),s=t.th[i],code=s[0]=="@",txt=code?s.slice(1):s;
A.innerHTML=head()+`<div class="crumb"><a href="#" id="bk">${(SUBJECTS.find(x=>x.id==curSub)||{}).n||""}</a></div><h1>${t.n}</h1><div class="bar"><i style="width:${(i+1)/t.th.length*100}%"></i></div><div class="q"><div class="top"><span class="t">📖 理论资料 · ${i+1}/${t.th.length}</span></div><div id="tc"></div></div><div class="row" id="tn"></div>`;
A.querySelector("#bk").onclick=e=>{e.preventDefault();menu()};
const tc=document.getElementById("tc");if(code){const pr=E("pre");pr.innerHTML=hl(txt);tc.appendChild(pr)}else{tc.style.whiteSpace="pre-wrap";tc.style.lineHeight="1.7";tc.textContent=txt}
const nav=document.getElementById("tn"),B=(l,f,c)=>{const b=E("button",c||"",l);b.onclick=f;nav.appendChild(b)};
if(i>0)B("← 上一页",()=>{i--;render()},"r");
if(i<t.th.length-1)B("下一页 →",()=>{i++;render()});else{B("⚔ 开始测试",()=>start([t.id]));B("← 菜单",menu,"r")}
B(fav?"★ 已收藏":"☆ 收藏本页",()=>{mut(x=>{x.fav=x.fav||[];const k=x.fav.indexOf(fk);k>=0?x.fav.splice(k,1):x.fav.push(fk)});render()});
B(ms?"✅ 已掌握（点击取消）":"☐ 标记已掌握",()=>{mut(x=>{x.mastered=x.mastered||[];const k=x.mastered.indexOf(t.id);k>=0?x.mastered.splice(k,1):x.mastered.push(t.id)});render()});
if(t.th.length>1){const det=E("details","card");det.appendChild(E("summary","","目录（"+t.th.length+"页）"));t.th.forEach((x,k)=>{const b=E("button","tab",(k+1)+". "+x.replace(/^@/,"").split("\n")[0].slice(0,36));b.style.cssText="display:block;width:100%;text-align:left";b.onclick=()=>{i=k;render()};det.appendChild(b)});A.appendChild(det)}}
render()}
function favs(){const d=ld(),s=SUBJECTS.find(x=>x.id==curSub),f=d.fav||[];
A.innerHTML=head()+`<div class="crumb"><a href="#" id="bk">${s.n}</a> › 收藏</div><h1>收藏的知识点</h1>`;A.querySelector("#bk").onclick=e=>{e.preventDefault();menu()};
if(!f.length)A.appendChild(E("div","card","还没有收藏。阅读理论时点“☆ 收藏本页”。"));
f.forEach(k=>{const[tid,p]=k.split(":"),t=TP.find(x=>x.id==tid);if(!t)return;const c=E("div","card"),h=E("div","ct"),pv=E("div","t");h.textContent=t.n+" · 第"+(+p+1)+"页";pv.textContent=t.th[+p].replace(/^@/,"").slice(0,120);const b=E("button","","打开");b.onclick=()=>theory(t,+p);c.append(h,pv,b);A.appendChild(c)})}
