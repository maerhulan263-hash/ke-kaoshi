// KZ phonk: код арқылы жасалған (файл керек емес). 140 BPM, D minor, 808 бас, ковбелл, домбыра ұқсас "жорға" ырғағы.
let MC,mg,mOn=false,mTm,nT=0,mSt=0;const SPS=60/140/4;
function mctx(){if(!MC){MC=new(window.AudioContext||window.webkitAudioContext)();const c=MC.createDynamicsCompressor();mg=MC.createGain();mg.gain.value=.5;mg.connect(c);c.connect(MC.destination)}
if(MC.state=="suspended")MC.resume();return MC}
function env(o,t,d,v,pre){const g=MC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
if(pre){o.connect(pre);pre.connect(g)}else o.connect(g);g.connect(mg);o.start(t);o.stop(t+d+.05)}
const osc=(ty,f)=>{const o=MC.createOscillator();o.type=ty;o.frequency.value=f;return o};
function kick(t){const o=osc("sine",150);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.12);env(o,t,.25,.9)}
function nz(t,d,v,hp){const n=MC.sampleRate*d|0,b=MC.createBuffer(1,n,MC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
const s=MC.createBufferSource();s.buffer=b;const f=MC.createBiquadFilter();f.type="highpass";f.frequency.value=hp;const g=MC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(mg);s.start(t)}
function bell(t,f){[f,f*1.504].forEach(x=>{const b=MC.createBiquadFilter();b.type="bandpass";b.frequency.value=x*1.6;b.Q.value=3;env(osc("square",x),t,.16,.07,b)})}
function bass(t,f,d){const o=osc("sine",f*1.4);o.frequency.setValueAtTime(f*1.4,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);env(o,t,d,.8)}
function pluck(t,f){const l=MC.createBiquadFilter();l.type="lowpass";l.frequency.value=2200;env(osc("sawtooth",f),t,.28,.13,l);env(osc("triangle",f*2),t,.15,.08)}
const ROOT=[73.4,73.4,58.3,65.4],MEL=[[293.7,349.2,440,392],[293.7,349.2,440,392],[349.2,392,440,523.3],[440,392,349.2,293.7]],CB=[587.3,784];
function stp(n,t){const s=n%16,b=n>>4&3;
if([0,7,10].includes(s))kick(t);if(s==4||s==12)nz(t,.15,.35,1500);if(s%2==0||s>13)nz(t,.04,.08,7000);
if([0,6,10].includes(s))bass(t,ROOT[b],.4);if([0,2,3].includes(s%4))pluck(t,MEL[b][s>>2]);
if([0,3,6,8,11,14].includes(s))bell(t,CB[(s>>1)%2])}
function sched(){while(nT<MC.currentTime+.2){stp(mSt,nT);nT+=SPS;mSt++}}
function toggleMusic(){const b=document.getElementById("mbtn");mctx();
if(mOn){clearInterval(mTm);mOn=false;b.textContent="🎵"}else{nT=MC.currentTime+.1;mSt=0;mTm=setInterval(sched,50);mOn=true;b.textContent="🔊"}}
// Тақырыпты аяқтағандағы жеңіс әуені
function fanfare(){mctx();const t=MC.currentTime+.05;kick(t);
[[293.7,0],[349.2,.11],[440,.22],[587.3,.33],[698.5,.44],[880,.55],[1174.7,.7]].forEach(([f,d])=>{pluck(t+d,f);if(d>.5)bell(t+d,f)});bass(t+.7,73.4,.8);nz(t+.7,.3,.3,3000)}
// Тақырып аяқталғандағы ұзын KZ phonk жеңіс музыкасы (~15 секунд): 8 такт + финал соққы
let vTm;
function victory(good){mctx();const was=mOn;if(mOn)toggleMusic();clearTimeout(vTm);if(good)confetti();
const t0=MC.currentTime+.15,N=128,SC=[587.3,698.5,784,880,1046.5,880,784,698.5],end=t0+N*SPS;
mg.gain.cancelScheduledValues(0);mg.gain.setValueAtTime(.5,t0);
for(let i=0;i<N;i++){const t=t0+i*SPS;stp(i,t);if(i>=64)pluck(t,SC[i%8])}
kick(end);bass(end,73.4,1.4);[587.3,784,1174.7].forEach(f=>{bell(end,f);pluck(end,f/2)});nz(end,.5,.3,3000);
mg.gain.setValueAtTime(.5,end+.4);mg.gain.linearRampToValueAtTime(0,end+1.8);
vTm=setTimeout(()=>{mg.gain.cancelScheduledValues(0);mg.gain.value=.5;if(was)toggleMusic()},(end-MC.currentTime+1.9)*1000)}
function confetti(){for(let i=0;i<40;i++){const s=document.createElement("span");s.textContent=["🎉","⭐","✨","🏆"][i%4];
s.style.cssText=`position:fixed;top:-30px;left:${Math.random()*100}vw;font-size:${16+Math.random()*16}px;animation:fall ${2+Math.random()*2}s linear forwards;pointer-events:none;z-index:9`;document.body.appendChild(s);setTimeout(()=>s.remove(),4500)}}
(()=>{const b=document.createElement("button");b.id="mbtn";b.textContent="🎵";b.title="KZ phonk";b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:8;font-size:20px;border-radius:50%;width:48px;height:48px;padding:0";b.onclick=toggleMusic;document.body.appendChild(b)})();
