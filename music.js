// Brazilian phonk: кодпен жасалған (файл керек емес). 132 BPM, бұрмаланған (distorted) 808 бас + ковбелл + жылдам hi-hat.
let MC,mg,dist,mOn=false,mTm,nT=0,mSt=0;const BPM=132,SPS=60/BPM/4;
function mctx(){if(!MC){MC=new(window.AudioContext||window.webkitAudioContext)();
const comp=MC.createDynamicsCompressor();
dist=MC.createWaveShaper();const n=4096,curve=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;curve[i]=Math.tanh(x*3.4)}
dist.curve=curve;dist.oversample="4x";
mg=MC.createGain();mg.gain.value=.55;
mg.connect(dist);dist.connect(comp);comp.connect(MC.destination)}
if(MC.state=="suspended")MC.resume();return MC}
function env(o,t,d,v,pre){const g=MC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
if(pre){o.connect(pre);pre.connect(g)}else o.connect(g);g.connect(mg);o.start(t);o.stop(t+d+.05)}
const osc=(ty,f)=>{const o=MC.createOscillator();o.type=ty;o.frequency.value=f;return o};
function kick(t){const o=osc("sine",150);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.1);env(o,t,.22,1)}
function bass808(t,f,d){const o=osc("sine",f*1.6);o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);env(o,t,d,.95)}
function cowbell(t){[800,540].forEach(x=>{const b=MC.createBiquadFilter();b.type="bandpass";b.frequency.value=x;b.Q.value=4;env(osc("square",x),t,.14,.22,b)})}
function hat(t,open){const d=open?.22:.045,n=MC.sampleRate*d|0,b=MC.createBuffer(1,n,MC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
const s=MC.createBufferSource();s.buffer=b;const f=MC.createBiquadFilter();f.type="highpass";f.frequency.value=8000;const g=MC.createGain();
g.gain.setValueAtTime(open?.16:.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(mg);s.start(t)}
function snare(t){const n=MC.sampleRate*.12|0,b=MC.createBuffer(1,n,MC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
const s=MC.createBufferSource();s.buffer=b;const f=MC.createBiquadFilter();f.type="bandpass";f.frequency.value=1800;f.Q.value=.7;const g=MC.createGain();
g.gain.setValueAtTime(.28,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);s.connect(f);f.connect(g);g.connect(mg);s.start(t)}
const ROOT=[73.4,73.4,65.4,61.7]; // D2,D2,C2,B1 — D minor айналым
function stp(n,t){const s=n%16,bar=(n>>4)%4;
if(s==0||s==11)kick(t);
if(s==0||s==8)bass808(t,ROOT[bar],.5);
if([2,6,10,14].includes(s))cowbell(t);
if(s==4||s==12)snare(t);
hat(t,s==14)}
function sched(){while(nT<MC.currentTime+.2){stp(mSt,nT);nT+=SPS;mSt++}}
function toggleMusic(){const b=document.getElementById("mbtn");mctx();
if(mOn){clearInterval(mTm);mOn=false;b.textContent="🎵"}else{nT=MC.currentTime+.1;mSt=0;mTm=setInterval(sched,50);mOn=true;b.textContent="🔊"}}
// Тақырыпты аяқтағандағы қысқа дыбыс (PK-де де қолданылады)
function fanfare(){mctx();const t=MC.currentTime+.05;kick(t);bass808(t,61.7,.5);cowbell(t+.08);cowbell(t+.2);cowbell(t+.32);hat(t+.42,true)}
// Тест аяқталғандағы Brazilian phonk жеңіс музыкасы (~5 секунд): 2 такт грув + соңғы соққы
let vTm;
function victory(good){mctx();const was=mOn;if(mOn)toggleMusic();clearTimeout(vTm);if(good)confetti();
const t0=MC.currentTime+.1,N=32,end=t0+N*SPS;
mg.gain.cancelScheduledValues(0);mg.gain.setValueAtTime(.55,t0);
for(let i=0;i<N;i++)stp(i,t0+i*SPS);
kick(end);bass808(end,49,1.1);cowbell(end);cowbell(end+.09);cowbell(end+.18);
const n=MC.sampleRate*.4|0,b=MC.createBuffer(1,n,MC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
const s=MC.createBufferSource();s.buffer=b;const f=MC.createBiquadFilter();f.type="highpass";f.frequency.value=2500;const g=MC.createGain();
g.gain.setValueAtTime(.25,end);g.gain.exponentialRampToValueAtTime(.0001,end+.4);s.connect(f);f.connect(g);g.connect(mg);s.start(end);
mg.gain.setValueAtTime(.55,end+.5);mg.gain.linearRampToValueAtTime(0,end+1.3);
vTm=setTimeout(()=>{mg.gain.cancelScheduledValues(0);mg.gain.value=.55;if(was)toggleMusic()},(end-MC.currentTime+1.4)*1000)}
function confetti(){for(let i=0;i<40;i++){const s=document.createElement("span");s.textContent=["🎉","⭐","✨","🏆"][i%4];
s.style.cssText=`position:fixed;top:-30px;left:${Math.random()*100}vw;font-size:${16+Math.random()*16}px;animation:fall ${2+Math.random()*2}s linear forwards;pointer-events:none;z-index:9`;document.body.appendChild(s);setTimeout(()=>s.remove(),4500)}}
(()=>{const b=document.createElement("button");b.id="mbtn";b.textContent="🎵";b.title="Brazilian phonk";b.style.cssText="position:fixed;right:14px;bottom:14px;z-index:8;font-size:20px;border-radius:50%;width:48px;height:48px;padding:0";b.onclick=toggleMusic;document.body.appendChild(b)})();
