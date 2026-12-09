// Supabase қосылымы: ойыншының прогресін (теңге, скин, атақ) сақтайды және жалпы рейтинг көрсетеді.
// ЕСКЕРТУ: мұнда ешқандай нақты логин жүйесі жоқ, тек есім бойынша сақтайды —
// яғни бұл "жеке аккаунт қорғауы" емес, тек ортақ сыныптастар арасындағы жинақ/рейтинг үшін.
const SUPA_URL="https://vkbdgtqoynilswclxcpu.supabase.co";
const SUPA_KEY="sb_publishable_hbisIFJPYzdzUY3CM-XufA_c48K0s2D";
let supa=null;
try{if(window.supabase)supa=window.supabase.createClient(SUPA_URL,SUPA_KEY)}catch(e){}
async function supaLoadProfile(name){
if(!supa)return null;
try{const{data,error}=await supa.from("tg_profiles").select("*").eq("name",name).maybeSingle();
if(error||!data)return null;
return{coins:data.coins||0,uSkins:data.u_skins||["skin_none"],uTitles:data.u_titles||["title_none"],skin:data.skin||"skin_none",title:data.title||"title_none"}}
catch(e){return null}}
async function supaSaveProfile(name,p){
if(!supa)return;
try{await supa.from("tg_profiles").upsert({name,coins:p.coins,u_skins:p.uSkins,u_titles:p.uTitles,skin:p.skin,title:p.title,updated_at:new Date().toISOString()})}catch(e){}}
async function supaLeaderboard(limit){
if(!supa)return[];
try{const{data,error}=await supa.from("tg_profiles").select("name,coins").order("coins",{ascending:false}).limit(limit||10);
return error||!data?[]:data}catch(e){return[]}}
