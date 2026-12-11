// 学生资源中心 + 学习交流聊天室。需要先在 Supabase 运行 server.sql 和 hub.sql，并用邮箱登录。
const CATS={notes:"课堂笔记",srs:"СӨЖ / СРС 作业资料",exam:"考试资料",dict:"专业词典",tips:"学习经验",textbook:"教材资料"};
const OKX=["pdf","docx","pptx","png","jpg","jpeg"];
let chatCh=null,hubUser=null,hubProf=null,hubAdmin=false,hf={cat:"",uni:"",course:"",q:"",sort:"new",mine:false};
const hbk=()=>sbc.storage.from("hub");
const say=(b,t)=>{const p=E("div","t");p.textContent=t;b.appendChild(p);return p};
const cred=r=>r.status=="verified"?"✅ 已审核":(Number(r.likes)>=5&&Number(r.ratings_n)>=3&&Number(r.rating)>=4)?"👍 社区认可":"⏳ 待验证";
const rpath=r=>[r.university,r.faculty,r.major,r.course,r.semester].filter(Boolean).join(" → ");
async function names(ids){const u=[...new Set(ids)],m={};if(!u.length)return m;const{data}=await sbc.from("sh_profiles").select("user_id,display_name").in("user_id",u);(data||[]).forEach(x=>m[x.user_id]=x.display_name);return m}
async function gate(then){const box=E("div","card");A.appendChild(box);
if(!sbc){say(box,"在线模块加载失败（请检查网络）。");return}
try{const{data:s}=await sbc.auth.getSession();
if(!s.session){say(box,"请先用邮箱登录（无需密码，我们会发送登录链接）：");const i=E("input","ci");i.type="email";i.placeholder="email";const b=E("button","","发送登录链接");b.onclick=async()=>{const{error}=await sbc.auth.signInWithOtp({email:i.value.trim(),options:{emailRedirectTo:location.href.split("#")[0]}});say(box,error?"错误："+error.message:"请查收邮件，并在同一个浏览器中打开链接。")};box.append(i,b);return}
hubUser=s.session.user;const{data:p,error:pe}=await sbc.from("sh_profiles").select("*").eq("user_id",hubUser.id).maybeSingle();
if(pe){say(box,"服务器尚未配置（尚未运行 server.sql / hub.sql）："+pe.message);return}
if(!p){say(box,"创建你的资料（昵称会显示在排行榜、资源和聊天室）：");const n=E("input","ci"),u=E("input","ci"),m=E("input","ci");n.placeholder="昵称（2–24字）";u.placeholder="大学";m.placeholder="专业";const b=E("button","","保存");b.onclick=async()=>{const{error}=await sbc.from("sh_profiles").upsert({user_id:hubUser.id,display_name:n.value.trim(),university:u.value.trim()||null,major:m.value.trim()||null});if(error)say(box,"错误："+error.message);else{box.remove();gate(then)}};box.append(n,u,m,b);return}
hubProf=p;const{data:ad}=await sbc.from("sh_admins").select("user_id").eq("user_id",hubUser.id).maybeSingle();hubAdmin=!!ad;box.remove();then()}catch(e){say(box,"错误："+e.message)}}
function hub(){curSub=null;A.innerHTML=head()+`<h1>资源中心</h1><p class="s">笔记、作业资料、考试资料和学习经验。✅已审核＝管理员检查过；👍社区认可＝评价较好；⏳待验证＝尚未审核。点赞多不等于内容正确。</p>`;gate(hubList)}
async function hubList(){const bar=E("div","card"),cat=E("select"),sort=E("select"),uni=E("input","ci"),cou=E("input","ci"),qq=E("input","ci");
cat.innerHTML=`<option value="">全部类型</option>`+Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("");cat.value=hf.cat;
sort.innerHTML=`<option value="new">最新</option><option value="hot">最热门</option><option value="top">评分最高</option>`;sort.value=hf.sort;
uni.placeholder="大学";cou.placeholder="课程";qq.placeholder="搜索标题";uni.value=hf.uni;cou.value=hf.course;qq.value=hf.q;
const go=E("button","","搜索"),up=E("button","","⬆ 上传资料"),mine=E("button","r",hf.mine?"查看全部":"我的上传");bar.append(cat,sort,uni,cou,qq,go,up,mine);A.appendChild(bar);const out=E("div");A.appendChild(out);
const load=async()=>{out.textContent="加载中…";let q=sbc.from("sh_resource_view").select("*").neq("status","removed");
if(hf.cat)q=q.eq("category",hf.cat);if(hf.uni)q=q.ilike("university","%"+hf.uni+"%");if(hf.course)q=q.ilike("course","%"+hf.course+"%");if(hf.q)q=q.ilike("title","%"+hf.q+"%");if(hf.mine)q=q.eq("user_id",hubUser.id);
q=hf.sort=="hot"?q.order("likes",{ascending:false}):hf.sort=="top"?q.order("rating",{ascending:false,nullsFirst:false}):q.order("created_at",{ascending:false});
const{data,error}=await q.limit(50);out.textContent="";if(error){say(out,"加载失败（是否已运行 hub.sql？）："+error.message);return}
if(!data.length){say(out,"没有找到资料。成为第一个上传的人吧！");return}
data.forEach(r=>{const c=E("div","card"),h=E("div","ct"),b=E("div","t"),p=E("div","t");c.style.cursor="pointer";h.textContent=r.title;b.textContent=`${cred(r)} · ${CATS[r.category]||r.category} · 👍${r.likes||0} · ⭐${r.rating||"-"} · 💬${r.comments||0}`;p.textContent=rpath(r)+(r.author?" · 上传者："+r.author:"");c.append(h,b,p);c.onclick=()=>hubView(r.id);out.appendChild(c)})};
go.onclick=()=>{hf={...hf,cat:cat.value,sort:sort.value,uni:uni.value.trim(),course:cou.value.trim(),q:qq.value.trim()};load()};up.onclick=hubUpload;mine.onclick=()=>{hf.mine=!hf.mine;hub()};load()}
async function hubView(id){A.innerHTML=head()+`<div class="crumb"><a href="#" id="hb">← 资源中心</a></div>`;A.querySelector("#hb").onclick=e=>{e.preventDefault();hub()};const box=E("div","card");A.appendChild(box);
try{const{data:r,error}=await sbc.from("sh_resource_view").select("*").eq("id",id).maybeSingle();if(error||!r){say(box,"资料不存在或已下架。");return}
const h=E("h1"),m=E("div","t");h.textContent=r.title;m.textContent=`${cred(r)} · ${CATS[r.category]||""} · ${rpath(r)} · 上传者：${r.author||"?"} · ${r.file_name}`;box.append(h,m);
if(r.description){const d=E("div");d.style.whiteSpace="pre-wrap";d.textContent=r.description;box.appendChild(d)}
const{data:su}=await hbk().createSignedUrl(r.file_path,3600);
if(su&&su.signedUrl){const ty=r.file_type;if(ty=="pdf"){const f=E("iframe");f.src=su.signedUrl;f.style.cssText="width:100%;height:70vh;border:1px solid var(--bd);border-radius:10px;margin-top:10px";box.appendChild(f)}else if(ty=="png"||ty=="jpg"||ty=="jpeg"){const im=E("img");im.src=su.signedUrl;im.style.cssText="max-width:100%;margin-top:10px;border-radius:10px";box.appendChild(im)}
const a=E("a");a.href=su.signedUrl;a.target="_blank";a.rel="noopener";a.textContent="📥 在新窗口打开 / 下载";a.style.cssText="display:block;margin:8px 0";box.appendChild(a)}
const uid=hubUser.id,q1=t=>sbc.from(t).select("*").eq("resource_id",id).eq("user_id",uid).maybeSingle(),[lk,fv,rt]=await Promise.all([q1("sh_likes"),q1("sh_favs"),q1("sh_ratings")]),liked=!!lk.data,faved=!!fv.data;
const row=E("div","row"),B=(l,f,c)=>{const b=E("button",c||"",l);b.onclick=f;row.appendChild(b)};
B((liked?"💔 取消点赞":"👍 点赞")+"（"+(r.likes||0)+"）",async()=>{liked?await sbc.from("sh_likes").delete().eq("resource_id",id).eq("user_id",uid):await sbc.from("sh_likes").insert({resource_id:id,user_id:uid});hubView(id)});
B(faved?"★ 取消收藏":"☆ 收藏",async()=>{faved?await sbc.from("sh_favs").delete().eq("resource_id",id).eq("user_id",uid):await sbc.from("sh_favs").insert({resource_id:id,user_id:uid});hubView(id)});
const rs=E("select");rs.innerHTML=`<option value="">评分${rt.data?"（我："+rt.data.stars+"星）":""}</option>`+[5,4,3,2,1].map(n=>`<option value="${n}">${n} 星</option>`).join("");
rs.onchange=async()=>{if(!rs.value)return;await sbc.from("sh_ratings").upsert({resource_id:id,user_id:uid,stars:+rs.value},{onConflict:"resource_id,user_id"});hubView(id)};row.appendChild(rs);box.appendChild(row);
say(box,`评分 ${r.rating||"-"}（${r.ratings_n||0} 人） · 评论 ${r.comments||0}`);
const rp=E("select");rp.innerHTML=`<option value="">举报…</option><option value="wrong">内容有错误</option><option value="duplicate">重复资料</option><option value="copyright">侵权内容</option><option value="other">其他</option>`;
rp.onchange=async()=>{if(!rp.value)return;const{error}=await sbc.from("sh_reports").insert({resource_id:id,user_id:uid,reason:rp.value});say(box,error?(/duplicate|unique/i.test(error.message)?"你已经举报过这份资料。":"举报失败："+error.message):"已提交举报，管理员会处理。");rp.value=""};box.appendChild(rp);
if(hubAdmin){const ad=E("div","row");[["✅ 标记已审核","verified"],["⏳ 恢复待验证","pending"],["🚫 下架","removed"]].forEach(([l,s])=>{const b=E("button",s=="removed"?"r":"",l);b.onclick=async()=>{const{error}=await sbc.from("sh_resources").update({status:s}).eq("id",id);if(error)say(box,"失败："+error.message);else hubView(id)};ad.appendChild(b)});box.append(E("div","t","管理员操作："),ad)}
const cb=E("div","card");A.appendChild(cb);cb.append(E("h2","","评论"));const{data:cs}=await sbc.from("sh_comments").select("*").eq("resource_id",id).order("created_at",{ascending:true}).limit(100),nm2=await names((cs||[]).map(c=>c.user_id));
(cs||[]).forEach(c=>{const x=E("div","wrow"),t=E("div","t"),b=E("div");t.textContent=(nm2[c.user_id]||"用户")+" · "+new Date(c.created_at).toLocaleDateString();b.textContent=c.body;x.append(t,b);if(hubAdmin||c.user_id==uid){const d=E("button","r","删除");d.onclick=async()=>{await sbc.from("sh_comments").delete().eq("id",c.id);hubView(id)};x.appendChild(d)}cb.appendChild(x)});
const ci=E("input","ci");ci.style.width="70%";ci.placeholder="写评论（≤500字）";const cbtn=E("button","","发表");cbtn.onclick=async()=>{const v=ci.value.trim();if(!v)return;const{error}=await sbc.from("sh_comments").insert({resource_id:id,user_id:uid,body:v.slice(0,500)});if(error)say(cb,"失败："+error.message);else hubView(id)};cb.append(ci,cbtn)}catch(e){say(box,"错误："+e.message)}}
function hubUpload(){A.innerHTML=head()+`<h1>上传资料</h1>`;const box=E("div","card");A.appendChild(box);const F={},mk=(k,ph,req)=>{const i=E("input","ci");i.placeholder=ph+(req?"（必填）":"");i.style.width="100%";F[k]=i;box.appendChild(i)};
mk("title","标题",1);const ds=E("textarea");ds.rows=3;ds.placeholder="简介（可选，≤1000字）";box.appendChild(ds);
const cat=E("select");cat.innerHTML=Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v}</option>`).join("");box.appendChild(cat);
mk("university","大学",1);mk("faculty","学院");mk("major","专业");mk("course","课程",1);mk("semester","学期，例如 2026秋季");
const file=E("input");file.type="file";file.accept=".pdf,.docx,.pptx,.png,.jpg,.jpeg";box.appendChild(file);
const ck=E("input"),cl=E("label");ck.type="checkbox";cl.append(ck," 我确认我有权分享这份资料（不侵犯版权，不含他人隐私）");box.appendChild(E("div","t")).appendChild(cl);
const st=E("div","e"),b=E("button","","上传"),msg=t=>{st.textContent=t};box.append(b,st);
b.onclick=async()=>{const fl=file.files[0],title=F.title.value.trim();
if(title.length<2||!F.university.value.trim()||!F.course.value.trim()||!fl)return msg("请填写标题、大学、课程并选择文件");
const ext=(fl.name.split(".").pop()||"").toLowerCase();if(!OKX.includes(ext))return msg("只支持 PDF、DOCX、PPTX、PNG、JPG");if(fl.size>20*1048576)return msg("文件不能超过 20MB");if(!ck.checked)return msg("请先确认你有权分享该资料");
b.disabled=true;msg("上传中…");const p=hubUser.id+"/"+Date.now()+"-"+fl.name.replace(/[^\w.\-]+/g,"_"),up=await hbk().upload(p,fl,{contentType:fl.type||undefined});if(up.error){b.disabled=false;return msg("上传失败："+up.error.message)}
const v=k=>F[k].value.trim()||null,{error}=await sbc.from("sh_resources").insert({user_id:hubUser.id,title,description:ds.value.trim().slice(0,1000)||null,category:cat.value,university:v("university"),faculty:v("faculty"),major:v("major"),course:v("course"),semester:v("semester"),file_path:p,file_name:fl.name,file_type:ext,file_size:fl.size});
if(error){await hbk().remove([p]);b.disabled=false;return msg("保存失败："+error.message)}msg("上传成功，当前为“待验证”，管理员审核后会显示“已审核”。");setTimeout(hub,1500)}}
async function chat(){curSub=null;A.innerHTML=head()+`<h1>学习交流聊天室</h1><p class="s">请友善交流，与学习无关的内容可能被管理员删除。</p>`;
gate(async()=>{const box=E("div","card"),list=E("div");list.style.cssText="max-height:55vh;overflow:auto";box.appendChild(list);A.appendChild(box);
const add=async m=>{const n=(await names([m.user_id]))[m.user_id]||"用户",r=E("div","wrow"),t=E("div","t"),b=E("div");t.textContent=n+" · "+new Date(m.created_at).toLocaleTimeString();b.textContent=m.body;r.append(t,b);
if(hubAdmin||m.user_id==hubUser.id){const d=E("button","r","删除");d.onclick=async()=>{await sbc.from("sh_messages").delete().eq("id",m.id);r.remove()};r.appendChild(d)}list.appendChild(r);list.scrollTop=list.scrollHeight};
const{data,error}=await sbc.from("sh_messages").select("*").order("created_at",{ascending:false}).limit(50);if(error){say(box,"聊天室未配置（尚未运行 hub.sql）："+error.message);return}
for(const m of data.reverse())await add(m);
const i=E("input","ci");i.style.width="70%";i.placeholder="输入消息（≤500字）";const b=E("button","","发送"),send=async()=>{const v=i.value.trim();if(!v)return;i.value="";const{data:d,error}=await sbc.from("sh_messages").insert({user_id:hubUser.id,body:v.slice(0,500)}).select().single();if(error)say(box,"发送失败："+error.message);else add(d)};
b.onclick=send;i.onkeydown=e=>{if(e.key=="Enter")send()};box.append(i,b);
chatCh=sbc.channel("sh_room").on("postgres_changes",{event:"INSERT",schema:"public",table:"sh_messages"},p=>{if(p.new.user_id!=hubUser.id)add(p.new)}).subscribe()})}
