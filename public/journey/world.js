{
if("scrollRestoration" in history)history.scrollRestoration="manual";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,FLAT=root.classList.contains("flat");
THREE.ColorManagement.enabled=false;
const LI=Math.PI,PD=1;
const D=JSON.parse(document.getElementById("journey-data").textContent);
const CSSV=getComputedStyle(root);
const F_INTER=CSSV.getPropertyValue("--font-inter").trim()||"Inter",F_SAC=CSSV.getPropertyValue("--font-sacramento").trim()||"Sacramento",F_UNB=CSSV.getPropertyValue("--font-unbounded").trim()||"Unbounded";

const JOURNEY={
  total:{desktop:1500,mobile:1000},
  ranges:{hero:[0,.08],welcome:[.08,.13],tunnel:[.13,.19],about:[.19,.31],experience:[.31,.47],skills:[.47,.6],projects:[.6,.76],contact:[.76,.9],ending:[.9,1]},
  cam:[
    [0,[0,1.9,6.5],[0,3.6,-30]],
    [.05,[0,3,-1],[0,5,-40]],
    [.11,[0,5.5,-55],[0,3.5,-100]],
    [.15,[0,2.8,-97],[0,2.6,-140]],
    [.19,[0,3,-129],[0,1.6,-150]],
    [.205,[0,3.3,-138],[0,2,-158]],
    [.24,[0,11,-137],[0,0,-149]],
    [.29,[11,3.4,-149],[3.5,2.2,-164]],
    [.33,[.6,3.2,-176],[0,1.6,-195]],
    [.47,[2.6,3.2,-292],[0,1.4,-310]],
    [.52,[2.2,3.1,-330],[0,2.2,-350]],
    [.565,[1.8,3,-362],[0,2.8,-385]],
    [.6,[1.6,3.1,-384],[0,10,-440]],
    [.655,[10,28,-416],[0,42,-440]],
    [.705,[5,74,-412],[0,79,-452]],
    [.76,[0,80.5,-427],[0,78.6,-455]],
    [.8,[0,30,-470],[0,4,-520]],
    [.83,[0,7.2,-496],[0,4.6,-526]],
    [.88,[0,6.6,-502],[0,4.4,-526]],
    [.93,[0,8.3,-544],[0,8,-566]],
    [.97,[0,8.1,-565.6],[0,7.5,-572]],
    [1,[0,7.9,-567.4],[0,7.3,-573]]
  ],
  offset:[[0,0],[.13,0],[.19,.15],[.58,.12],[.62,0],[.77,0],[.8,.15],[.9,.15],[.93,0],[1,0]],
  moods:[
    [0,"#5a86c0","#f3c697","#dcc4aa","#d9c4a2","#ece4d7","#ffd3a0",2.2],
    [.12,"#5583c2","#efcfa8","#d8c9b6","#cfc0a6","#ece6dc","#ffdcb0",2.3],
    [.2,"#4c80c6","#cfe0ee","#c9d6e1","#a29a8e","#e4ded4","#fff0da",2.3],
    [.46,"#5487c6","#e3dccd","#d3cfc5","#a09b92","#e4dccf","#ffe3bc",2.5],
    [.62,"#3a66a3","#f2b98a","#e3bfa0","#c7b6a3","#eadacb","#ffbb78",2.7],
    [.8,"#2f4c82","#eab48f","#aaa3a6","#a4a2a6","#e2dcdc","#ffd3ad",2.1],
    [.935,"#0b1222","#1d2942","#141c2e","#1a2030","#2b3346","#a8b8e2",.42],
    [1,"#0b1222","#1d2942","#141c2e","#1a2030","#2b3346","#a8b8e2",.42]
  ]
};
const DEBUG=/[?&]debug=1/.test(location.search);
const mob=innerWidth<760;
const secs=$$(".sec");
if(!FLAT){const T=mob?JOURNEY.total.mobile:JOURNEY.total.desktop;secs.forEach(s=>{const r=JOURNEY.ranges[s.dataset.scene];s.style.height=Math.max(100,(r[1]-r[0])*T)+"vh"})}
let actSec=null;const setAct=pp=>{const sc=secs.find(x=>{const r=JOURNEY.ranges[x.dataset.scene];return pp>=r[0]&&(pp<r[1]||r[1]===1)});if(sc!==actSec){if(actSec)actSec.classList.remove("act");if(sc)sc.classList.add("act");actSec=sc}};
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("in",e.isIntersecting)),{threshold:.25});secs.forEach(s=>io.observe(s));

const menuBtn=$("#menuBtn"),menu=$("#menu");
const setMenu=o=>{menu.classList.toggle("open",o);menuBtn.setAttribute("aria-expanded",String(o));menuBtn.setAttribute("aria-label",o?"Close menu":"Open menu");if(o)menu.querySelector("a").focus()};
menuBtn.addEventListener("click",()=>setMenu(!menu.classList.contains("open")));
addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);menuBtn.focus()}});
const goTo=id=>{const s=document.getElementById(id);if(!s)return;let y=s.offsetTop;if(!FLAT){const r=JOURNEY.ranges[s.dataset.scene];const max=document.documentElement.scrollHeight-innerHeight;y=Math.min(max,((r[0]+r[1])/2)*max)}scrollTo({top:y,behavior:FLAT?"auto":"smooth"})};
$$("[data-go]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();setMenu(false);goTo(a.dataset.go)}));
$("#toTop").addEventListener("click",()=>goTo("hero"));
const status=$("#status");
$("#copyMail").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(D.email);status.textContent="Email copied!"}catch(e){status.textContent="Could not copy."}setTimeout(()=>status.textContent="",2600)});

let actx=null,master=null,soundOn=false;const amb={};
const chirp=()=>{if(!actx)return;const T=actx.currentTime;const n=2+(Math.random()*3|0);for(let i=0;i<n;i++){const o=actx.createOscillator(),g=actx.createGain();o.type="sine";const t0=T+i*.11;o.frequency.setValueAtTime(2600+Math.random()*600,t0);o.frequency.exponentialRampToValueAtTime(4200+Math.random()*800,t0+.07);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.025,t0+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+.09);o.connect(g);g.connect(master);o.start(t0);o.stop(t0+.1)}};
const sndBtn=$("#snd");
const initAudio=()=>{try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=new AC();master=actx.createGain();master.gain.value=0;master.connect(actx.destination);
  const len=actx.sampleRate*4,buf=actx.createBuffer(1,len,actx.sampleRate),d=buf.getChannelData(0);let b=0;for(let i=0;i<len;i++){b=.985*b+.015*(Math.random()*2-1);d[i]=b*3.2}
  const src=actx.createBufferSource();src.buffer=buf;src.loop=true;const lp=actx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=520;const sg=actx.createGain();sg.gain.value=.5;const mkG=v=>{const g=actx.createGain();g.gain.value=v;g.connect(master);return g};amb.ocean=mkG(1);amb.city=mkG(0);amb.wind=mkG(0);amb.tun=mkG(0);
  const lfo=actx.createOscillator();lfo.frequency.value=.11;const lg=actx.createGain();lg.gain.value=.32;lfo.connect(lg);lg.connect(sg.gain);src.connect(lp);lp.connect(sg);sg.connect(amb.ocean);src.start();lfo.start();
  const nz=(type,f,q,v)=>{const s2=actx.createBufferSource();s2.buffer=buf;s2.loop=true;s2.playbackRate.value=.8+Math.random()*.4;const fl=actx.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=actx.createGain();g.gain.value=v;s2.connect(fl);fl.connect(g);s2.start();return g};
  nz("lowpass",170,.7,.9).connect(amb.city);
  const wd=nz("bandpass",900,.6,.35);wd.connect(amb.wind);const wl=actx.createOscillator();wl.frequency.value=.07;const wlg=actx.createGain();wlg.gain.value=.2;wl.connect(wlg);wlg.connect(wd.gain);wl.start();
  const tn=nz("bandpass",320,1.2,.7);const dl=actx.createDelay(1);dl.delayTime.value=.23;const fb2=actx.createGain();fb2.gain.value=.45;tn.connect(amb.tun);tn.connect(dl);dl.connect(fb2);fb2.connect(dl);dl.connect(amb.tun);
  const pad=actx.createGain();pad.gain.value=.05;const pf=actx.createBiquadFilter();pf.type="lowpass";pf.frequency.value=900;pad.connect(pf);pf.connect(master);
  [146.83,220,277.18,329.63].forEach((f,i)=>{const o=actx.createOscillator();o.type=i%2?"sine":"triangle";o.frequency.value=f;o.detune.value=(i-1.5)*4;const g=actx.createGain();g.gain.value=.22/(i+1);o.connect(g);g.connect(pad);o.start()})}catch(e){actx=null}};
const setSound=on=>{soundOn=on;sndBtn.classList.toggle("on",on);sndBtn.setAttribute("aria-pressed",String(on));sndBtn.setAttribute("aria-label",on?"Turn sound off":"Turn sound on");if(on&&!actx)initAudio();if(actx){if(actx.state==="suspended")actx.resume();master.gain.setTargetAtTime(on?.6:0,actx.currentTime,.4)}};
sndBtn.addEventListener("click",()=>setSound(!soundOn));

if(FLAT){secs.forEach(s=>s.classList.add("in"));$$(".jobs li,.groups li").forEach(l=>l.classList.add("act"))}
else if(!window.THREE){root.classList.remove("gl","locked");root.classList.add("flat");$("#loader").style.display="none"}
else world();

function world(){
const cv=$("#gl");
const R=new THREE.WebGLRenderer({canvas:cv,antialias:!mob,powerPreference:"high-performance"});
R.setPixelRatio(Math.min(devicePixelRatio,mob?1:1.5));
R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(45,1,.1,1600);
const C=h=>new THREE.Color(h).convertSRGBToLinear();
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
S.fog=new THREE.Fog(0xffffff,40,260);

const loader={done:0,total:9,shown:0};
const cnt=$("#cnt"),ldAuto=$("#ldAuto"),ldStart=$("#ldStart");
const tick=()=>{loader.done++};
const HELLOS=D.hellos;
const helloEl=$("#hello");
const ldBg=$("#ldBg");
const drawLd=()=>{if(!ldBg)return;const dp=Math.min(devicePixelRatio,1.5)*.75,W2=ldBg.clientWidth,H2=ldBg.clientHeight;if(!W2)return;ldBg.width=W2*dp|0;ldBg.height=H2*dp|0;const x=ldBg.getContext("2d");x.setTransform(dp,0,0,dp,0,0);const w=W2,h=H2,hz=h*.66;
  let rs=7;const rn=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
  const g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,"#0c1630");g.addColorStop(.45,"#28406e");g.addColorStop(.8,"#b9776a");g.addColorStop(1,"#f2a66a");x.fillStyle=g;x.fillRect(0,0,w,hz);
  const sg=x.createRadialGradient(w*.5,hz,0,w*.5,hz,w*.45);sg.addColorStop(0,"rgba(255,214,160,.85)");sg.addColorStop(.25,"rgba(255,170,110,.35)");sg.addColorStop(1,"rgba(255,150,90,0)");x.fillStyle=sg;x.fillRect(0,0,w,hz+40);
  x.fillStyle="rgba(255,255,255,.55)";for(let i=0;i<60;i++)x.fillRect(rn()*w,rn()*h*.3,1.2,1.2);
  const layers=[{t:.58,hmin:.18,hmax:.42,c:"rgba(70,86,128,.78)",lit:.08,a:.35},{t:.42,hmin:.24,hmax:.55,c:"rgba(30,38,62,.8)",lit:.16,a:.6},{t:.3,hmin:.3,hmax:.72,c:"rgba(10,13,22,.86)",lit:.24,a:.85}];
  layers.forEach((L,li)=>{let bx=-30;while(bx<w+30){const bw=w*(.04+rn()*.07),bh=hz*(L.hmin+rn()*(L.hmax-L.hmin)),y=hz-bh+li*8;const img=ldImgs[(rn()*3)|0];
      const sb=rn()<.45,sw=bw*(.45+rn()*.3),sh=bh*(.08+rn()*.14),sxo=bx+(bw-sw)*rn();x.save();x.beginPath();x.rect(bx,y,bw,h-y);if(sb)x.rect(sxo,y-sh,sw,sh+1);x.clip();
      if(img&&img.complete&&img.naturalWidth){const pt=x.createPattern(img,"repeat");const sc=(.22+li*.1)*(h/900);pt.setTransform&&pt.setTransform(new DOMMatrix([sc,0,0,sc,bx,y]));x.fillStyle=pt;x.fillRect(bx,y,bw,h-y)}
      x.fillStyle=L.c;x.fillRect(bx,y,bw,h-y);
      const cw=2+li*1.1,chh=3+li*1.4;for(let wy=(sb?y-sh:y)+8;wy<hz+li*8;wy+=chh*2.2)for(let wx=bx+5;wx<bx+bw-5;wx+=cw*2.2)if(rn()<L.lit){x.fillStyle=rn()<.85?`rgba(255,${185+rn()*50|0},${110+rn()*50|0},${L.a})`:`rgba(190,215,255,${L.a})`;x.fillRect(wx,wy,cw,chh)}
      x.restore();if(li>0&&rn()<.3){const ax=sb?sxo+sw/2:bx+bw/2,at=(sb?y-sh:y);x.fillStyle=L.c;x.fillRect(ax-1,at-hz*.05,2,hz*.05);x.fillStyle="rgba(255,60,50,.9)";x.beginPath();x.arc(ax,at-hz*.05,2.2,0,7);x.fill()}bx+=bw+rn()*w*.012}});
  const st=x.createLinearGradient(0,hz,0,h);st.addColorStop(0,"#1a1d27");st.addColorStop(1,"#07080c");x.fillStyle=st;x.fillRect(0,hz+16,w,h);
  const hzg=x.createLinearGradient(0,hz-60,0,hz+40);hzg.addColorStop(0,"rgba(255,170,120,0)");hzg.addColorStop(.6,"rgba(255,170,120,.22)");hzg.addColorStop(1,"rgba(255,170,120,0)");x.fillStyle=hzg;x.fillRect(0,hz-60,w,100);
  x.globalCompositeOperation="lighter";
  for(let i=0;i<70;i++){const bx2=rn()*w,by=hz+20+rn()*(h-hz)*.9,r=6+rn()*34*(by/h),k=rn();const col=k<.55?[255,190,120]:k<.8?[255,90,70]:[220,235,255];const bg=x.createRadialGradient(bx2,by,0,bx2,by,r);const a=.25+rn()*.45;bg.addColorStop(0,`rgba(${col},${a})`);bg.addColorStop(.7,`rgba(${col},${a*.6})`);bg.addColorStop(1,`rgba(${col},0)`);x.fillStyle=bg;x.beginPath();x.arc(bx2,by,r,0,7);x.fill()}
  for(let i=0;i<14;i++){const lx=(i+.5)/14*w,ly=hz+12;const lg2=x.createRadialGradient(lx,ly,0,lx,ly,22);lg2.addColorStop(0,"rgba(255,215,160,.9)");lg2.addColorStop(1,"rgba(255,215,160,0)");x.fillStyle=lg2;x.beginPath();x.arc(lx,ly,22,0,7);x.fill()}
  x.globalCompositeOperation="source-over"};
const ldImgs=["fac0","fac1","fac2"].map(n=>{const im=new Image();im.onload=()=>drawLd();im.src="/journey/tex/"+n+".jpg";return im});
drawLd();addEventListener("resize",()=>{if(!started)drawLd()});

let headP=Promise.resolve(null);
const showHead=async()=>{const txt=await headP;if(!txt||started)return;let root;try{root=buildPacked(txt)}catch(e){return}
  const cv=$("#headCv");let r2;try{r2=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){return}
  r2.setPixelRatio(Math.min(devicePixelRatio,2));r2.outputColorSpace=THREE.SRGBColorSpace;r2.toneMapping=THREE.ACESFilmicToneMapping;r2.toneMappingExposure=1.05;
  const s2=new THREE.Scene(),c2=new THREE.PerspectiveCamera(24,1,.1,20);c2.position.set(0,0,2.85);
  s2.add(new THREE.HemisphereLight(0xc4d4ff,0x5a4636,.8*LI));const k=new THREE.DirectionalLight(0xffd2a8,1.7*LI);k.position.set(1.2,1.2,2.6);s2.add(k);const fl=new THREE.DirectionalLight(0xb8c8ff,.4*LI);fl.position.set(-2,.4,2);s2.add(fl);const rim=new THREE.DirectionalLight(0xffb070,1.6*LI);rim.position.set(-1.6,1.2,-2.2);s2.add(rim);
  const piv=new THREE.Group();root.position.set(0,-.52,-.1);piv.add(root);s2.add(piv);
  const eyes=[],glints=[];root.traverse(o=>{if(/^Eye_[LR]$/.test(o.name)&&o.children[0])eyes.push({m:o.children[0],sy:o.children[0].scale.y});if(/^Glint/.test(o.name))glints.push(o)});
  const ldEl=$("#loader");let ex=0,ey=0,px=0,py=0,bT=-9e9,nextBlink=performance.now()+2500;
  const notes=()=>{const r=cv.getBoundingClientRect();for(let i=0;i<5;i++){const n=document.createElement("span");n.className="note";n.textContent=i%2?"\u266B":"\u266A";const side=i%2?1:-1;n.style.left=(r.left+r.width/2+side*r.width*.3-15)+"px";n.style.top=(r.top+r.height*.45)+"px";ldEl.appendChild(n);const dx=side*(40+Math.random()*70),dy=-(120+Math.random()*120);n.animate([{transform:"translate(0,0) scale(.6) rotate(0deg)",opacity:0},{transform:`translate(${dx*.2}px,${dy*.2}px) scale(1.15) rotate(${side*6}deg)`,opacity:1,offset:.15},{transform:`translate(${dx*.65}px,${dy*.65}px) scale(1.25) rotate(${side*16}deg)`,opacity:1,offset:.65},{transform:`translate(${dx}px,${dy}px) scale(1.3) rotate(${side*25}deg)`,opacity:0}],{duration:1500+i*120,delay:i*90,easing:"cubic-bezier(.23,1,.32,1)",fill:"forwards"}).finished.then(()=>n.remove())}};
  cv.addEventListener("click",()=>{if(started)return;bT=performance.now();if(!red)notes()});
  const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r2.setSize(w,h,false);c2.aspect=w/h;c2.updateProjectionMatrix()};fit();addEventListener("resize",fit);
  let tx=0,ty=0,last=-9e9,ry=0,rx=0;const red=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mv=e=>{const q=e.touches?e.touches[0]:e;tx=(q.clientX/innerWidth-.5)*2;ty=(q.clientY/innerHeight-.5)*2;last=performance.now()};
  addEventListener("pointermove",mv,{passive:true});addEventListener("touchmove",mv,{passive:true});
  helloEl.animate([{opacity:1},{opacity:0}],{duration:500,easing:"ease-out",fill:"forwards"});$("#hl").animate([{opacity:1},{opacity:0}],{duration:500,fill:"forwards"});cv.classList.add("on");$(".ld-shadow").classList.add("on");
  let alive=true;const loop=t=>{if(!alive)return;const idle=performance.now()-last>2500;const gy=idle?(red?0:Math.sin(t*.0006)*.45):tx*1.05,gx=idle?(red?0:Math.sin(t*.0009)*.08):ty*.5;const f=red?1:.07;ry+=(gy-ry)*f;rx+=(gx-rx)*f;
    const now=performance.now(),bk=(now-bT)/700;let by=0,bn=0,bs=1;if(bk>=0&&bk<1&&!red){by=Math.sin(bk*Math.PI)*.14*(1-bk*.4);bn=Math.sin(bk*Math.PI*3)*.16*(1-bk);bs=1+Math.sin(bk*Math.PI)*.04}
    piv.rotation.set(rx+bn,ry,0);piv.position.y=(red?0:Math.sin(t*.0012)*.03)+by;piv.scale.setScalar(bs);
    const etx=idle?Math.sin(t*.0006)*.6:tx,ety=idle?0:ty;const ef=red?1:.18;ex+=(Math.max(-1,Math.min(1,etx))*.42-ex)*ef;ey+=(Math.max(-1,Math.min(1,ety))*.3-ey)*ef;
    let bl=1;if(!red){if(now>nextBlink){const k=(now-nextBlink)/150;if(k>=1)nextBlink=now+2600+Math.random()*2600;else bl=1-Math.sin(k*Math.PI)*.9}}
    eyes.forEach(e=>{e.m.rotation.set(ey,ex,0);e.m.scale.y=e.sy*bl});glints.forEach(g=>g.visible=bl>.6);
    if(!red){px+=(-tx-px)*.06;py+=(-ty-py)*.06;ldEl.style.setProperty("--sx",(px*26).toFixed(1)+"px");ldEl.style.setProperty("--sy",(py*16).toFixed(1)+"px");ldEl.style.setProperty("--kx",(px*12).toFixed(1)+"px")}r2.render(s2,c2);
    if(started){alive=false;setTimeout(()=>{removeEventListener("pointermove",mv);removeEventListener("touchmove",mv);removeEventListener("resize",fit);root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});r2.dispose();cv.remove()},1200)}else requestAnimationFrame(loop)};requestAnimationFrame(loop)};
const cineIntro=()=>new Promise(r=>{introT0=performance.now()/1000;$("#loader").classList.add("cine");setTimeout(r,reduceM?600:6200)});
const sayHello=async()=>{await document.fonts.load(`400 100px ${F_SAC}`).catch(()=>{});await new Promise(r=>setTimeout(r,350));
  const E="cubic-bezier(.23,1,.32,1)";
  for(let i=0;i<HELLOS.length;i++){const w=HELLOS[i],last=i===HELLOS.length-1,first=i===0;
    if(first||last){helloEl.classList.remove("ns");helloEl.innerHTML='<svg class="hsvg" viewBox="0 0 1000 320" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd9b0"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#bcd3ff"/></linearGradient></defs><text x="500" y="232" text-anchor="middle">Hello</text></svg>';
      const tx=helloEl.querySelector("text");helloEl.style.opacity=1;helloEl.getAnimations().forEach(a=>a.cancel());
      tx.animate([{strokeDashoffset:3200,fillOpacity:0},{strokeDashoffset:0,fillOpacity:0,offset:.78},{strokeDashoffset:0,fillOpacity:1}],{duration:reduceM?10:(first?2600:2200),easing:"ease-in-out",fill:"forwards"});
      await new Promise(r=>setTimeout(r,reduceM?200:(first?2900:2600)));
      if(!last){await helloEl.animate([{opacity:1},{opacity:0}],{duration:260,easing:"ease-out",fill:"forwards"}).finished}}
    else{helloEl.textContent=w;helloEl.classList.toggle("ns",/[^\u0000-ɏ]/.test(w));helloEl.getAnimations().forEach(a=>a.cancel());helloEl.style.opacity=0;
      await helloEl.animate([{opacity:0,transform:"translateY(-58%)"},{opacity:1,transform:"translateY(-62%)"}],{duration:280,easing:E,fill:"forwards"}).finished;
      await new Promise(r=>setTimeout(r,360));
      await helloEl.animate([{opacity:1,transform:"translateY(-62%)"},{opacity:0,transform:"translateY(-66%)"}],{duration:180,easing:"ease-in",fill:"forwards"}).finished}}
  await new Promise(r=>setTimeout(r,500));
  await helloEl.animate([{opacity:1,transform:"translateY(-62%) scale(1)"},{opacity:0,transform:"translateY(-62%) scale(1.04)"}],{duration:700,easing:E,fill:"forwards"}).finished};

const skyU={ct:{value:0},sg:{value:0},top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunDir:{value:V(0,.1,-1)},sunCol:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:"varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform float sg,ct;uniform vec3 top,hor,sunCol,sunDir;varying vec3 vP;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p*=2.03;a*=.5;}return v;}void main(){vec3 d=normalize(vP);float h=d.y;vec3 c=mix(hor,top,smoothstep(-.02,.55,h));float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(pow(s,420.)*2.2+pow(s,18.)*.28);if(h>0.){vec2 cu=d.xz/(h+.15)*1.4+vec2(ct*.01,ct*.003);float n=fb(cu);float cl=smoothstep(.5,.8,n)*smoothstep(.0,.16,h)*(1.-smoothstep(.5,.9,h));vec3 cc=mix(hor,vec3(1.),.4)*1.02+sunCol*pow(s,5.)*.55;c=mix(c,cc,cl*.5);}c=mix(c,hor*.92,smoothstep(.0,-.25,h));c=mix(c,pow(c,vec3(1.6))*.95,sg);gl_FragColor=vec4(c,1.);}"}));
sky.renderOrder=-1;S.add(sky);

const hemi=new THREE.HemisphereLight(0xffffff,0x888888,.9*LI);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2*LI);sun.castShadow=true;sun.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:220});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);

const bldM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,metalness:0,flatShading:true});
const stoneM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true});
const groundM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
const roadM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95});
const trunkM=new THREE.MeshStandardMaterial({color:C(0x5b4232),roughness:.95});
const seaM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.18,metalness:.35});
const lightM=new THREE.MeshBasicMaterial({color:C(0xffe2b0).multiplyScalar(4),toneMapped:false});
const winM=new THREE.MeshBasicMaterial({color:C(0xffd59a).multiplyScalar(2.2),toneMapped:false,transparent:true,opacity:.9});
const whiteM=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
const TXL=new THREE.TextureLoader();const ANI=Math.min(8,R.capabilities.getMaxAnisotropy());
const ltex=f=>{const t=TXL.load("/journey/tex/"+f);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t};
const TX={f0:ltex("fac0.jpg"),f1:ltex("fac1.jpg"),f2:ltex("fac2.jpg"),as:ltex("asph.jpg"),asN:ltex("asph_n.jpg"),pv:ltex("pave.jpg"),pvN:ltex("pave_n.jpg")};
const wmat=(mat,o)=>{const D={};if(o.side)D.WSIDE=1;if(o.top)D.WTOP=1;if(o.topN)D.WTOPN=1;mat.defines=Object.assign(mat.defines||{},D);
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{tTop:{value:o.top||null},tTopN:{value:o.topN||null},tS0:{value:o.side?o.side[0]:null},tS1:{value:o.side?o.side[1]:null},tS2:{value:o.side?o.side[2]:null},topS:{value:o.topS||4},sideS:{value:new THREE.Vector3(...(o.sideS||[30,30,20]))},wg:{value:o.gain||1},nStr:{value:o.nStr||1}});
    sh.vertexShader=sh.vertexShader.replace("void main() {","varying vec3 vWq,vNq;varying float vIq;\nvoid main() {").replace("#include <project_vertex>",`#include <project_vertex>
vec4 wq=vec4(transformed,1.);vec3 nq=objectNormal;vIq=0.;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;vec3 ip=(modelMatrix*instanceMatrix[3]).xyz;vIq=fract(sin(dot(floor(ip.xz),vec2(12.9898,78.233)))*43758.5453);
#endif
vWq=(modelMatrix*wq).xyz;vNq=normalize(mat3(modelMatrix)*nq);`);
    sh.fragmentShader=sh.fragmentShader.replace("void main() {","uniform sampler2D tTop,tTopN,tS0,tS1,tS2;uniform float topS,wg,nStr;uniform vec3 sideS;varying vec3 vWq,vNq;varying float vIq;\nvoid main() {").replace("#include <map_fragment>",`{vec3 an=abs(vNq);vec3 tc=vec3(1.);
if(an.y>.5){
#ifdef WTOP
tc=texture2D(tTop,vWq.xz/topS).rgb;
#endif
}else{
#ifdef WSIDE
float u=an.x>an.z?vWq.z:vWq.x;vec2 fu=vec2(u,vWq.y);tc=vIq<.34?texture2D(tS0,fu/sideS.x).rgb:(vIq<.67?texture2D(tS1,fu/sideS.y).rgb:texture2D(tS2,fu/sideS.z).rgb);
#endif
}
diffuseColor.rgb*=pow(tc,vec3(2.2))*wg;}`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
#ifdef WTOPN
if(abs(vNq.y)>.5){vec3 nm=texture2D(tTopN,vWq.xz/topS).xyz*2.-1.;nm.xy*=nStr;normal=normalize((viewMatrix*vec4(normalize(vec3(nm.x,nm.z,nm.y)),0.)).xyz);}
#endif`)};mat.customProgramCacheKey=()=>JSON.stringify(D)+(o.k||"");mat.needsUpdate=true;return mat};
const ashlar=(()=>{const c=document.createElement("canvas");c.width=c.height=512;const x=c.getContext("2d");x.fillStyle="#b9ab95";x.fillRect(0,0,512,512);const rows=4,rh=512/rows;
  for(let r=0;r<rows;r++){let bx=r%2?-64:0;while(bx<512){const bw=96+Math.random()*80;const t=Math.random();x.fillStyle=`rgb(${214+t*24|0},${200+t*22|0},${176+t*20|0})`;x.fillRect(bx+3,r*rh+3,bw-6,rh-6);
    for(let k=0;k<260;k++){x.fillStyle=Math.random()<.5?"rgba(90,70,45,.07)":"rgba(255,255,255,.08)";x.fillRect(bx+3+Math.random()*(bw-6),r*rh+3+Math.random()*(rh-6),2+Math.random()*5,1+Math.random()*3)}
    const g=x.createLinearGradient(0,r*rh,0,r*rh+rh);g.addColorStop(0,"rgba(255,255,255,.12)");g.addColorStop(1,"rgba(60,45,30,.14)");x.fillStyle=g;x.fillRect(bx+3,r*rh+3,bw-6,rh-6);bx+=bw}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t})();
const gateM=wmat(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),{side:[ashlar,ashlar,ashlar],sideS:[5,5,5],top:ashlar,topS:5,gain:1,k:"gate"});
const facM=wmat(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0}),{side:[TX.f0,TX.f1,TX.f2],sideS:[34,34,20],top:TX.as,topS:12,gain:1.7,k:"fac"});
wmat(roadM,{top:TX.as,topN:TX.asN,topS:5,gain:.72,nStr:.8,k:"road"});
wmat(groundM,{top:TX.pv,topN:TX.pvN,topS:3.2,gain:1.2,nStr:1,k:"ground"});
wmat(stoneM,{top:TX.pv,topN:TX.pvN,topS:2.6,gain:1.25,nStr:1,k:"stone"});
const WHT=new THREE.Color(1,1,1),GRT=new THREE.Color(.82,.84,.88);const mats=[];const ASPH=C(0x48494d),SEA=C(0x1f5266);
const SM=(hex,o={})=>{const m=new THREE.MeshStandardMaterial(Object.assign({color:C(hex),roughness:.75,flatShading:true},o));return m};

const groups={};["hero","tunnel","about","exp","skills","link","clouds","contact","end"].forEach(k=>{groups[k]=new THREE.Group();S.add(groups[k])});
const VIS={hero:[-1,.2],tunnel:[.05,.36],about:[.06,.5],exp:[.1,.63],skills:[.2,.7],link:[.2,.9],clouds:[.5,.9],contact:[.6,1.01],end:[.87,1.01]};

const box=new THREE.BoxGeometry(1,1,1);box.translate(0,.5,0);
const FAC=["#ffffff","#f4ece0","#e9eef2","#f6eadb","#eef0ea","#f2e4d2"].map(h=>C(h));
const inst=(list,mat,parent,geo=box,pal)=>{const m=new THREE.InstancedMesh(geo,mat,list.length);const o=new THREE.Object3D(),c=new THREE.Color();list.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.scale.set(b[3],b[4],b[5]);o.rotation.set(0,b[6]||0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(pal)c.copy(pal[(Math.abs(Math.round(b[0]*7.31+b[2]*3.17))+i)%pal.length]).multiplyScalar(b[7]||1);else c.setScalar(b[7]||1);m.setColorAt(i,c)});m.castShadow=true;m.receiveShadow=true;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;parent.add(m);return m};
const rnd=(a,b)=>a+Math.random()*(b-a);
const plane=(w,d,mat,x,y,z,parent)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m};

const FONT=F_UNB;
const letterCache={};
const letterTex=ch=>{if(letterCache[ch])return letterCache[ch];const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.fillStyle="#fff";g.font=`300 210px ${FONT}, sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(ch,128,140);const t=new THREE.CanvasTexture(c);t.anisotropy=4;const meas=document.createElement("canvas").getContext("2d");meas.font=`300 210px ${FONT}, sans-serif`;letterCache[ch]={t,w:meas.measureText(ch).width/210};return letterCache[ch]};
const word3D=(text,size,front,side,depth=.25,layers=7)=>{const g=new THREE.Group();const letters=[];let x=0;const items=[...text].map(ch=>{const L=ch===" "?{w:.38}:letterTex(ch);const it={ch,L,x};x+=L.w*size+size*.08;return it});const W=x-size*.08;
  items.forEach(it=>{if(it.ch===" ")return;const lg=new THREE.Group();for(let k=0;k<layers;k++){const f=k===layers-1;const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:it.L.t,color:f?front:side,transparent:true,alphaTest:.35,depthWrite:true,fog:true,toneMapped:false,side:THREE.DoubleSide}));m.position.z=k/(layers-1)*depth;lg.add(m)}
    lg.position.x=it.x+it.L.w*size/2-W/2;g.add(lg);letters.push(lg)});return{g,letters,W}};

const wallText=(text,w,h,color)=>{const c=document.createElement("canvas");c.width=2048;c.height=Math.round(2048*h/w);const g=c.getContext("2d");g.fillStyle=color;let fs=c.height*.62;g.font=`300 ${fs}px ${FONT}, sans-serif`;g.textAlign="center";g.textBaseline="middle";
  const sp=fs*.1;const chars=[...text];const widthOf=()=>chars.reduce((a,ch)=>a+g.measureText(ch).width,0)+sp*(chars.length-1);while(widthOf()>c.width*.94&&fs>20){fs-=6;g.font=`300 ${fs}px ${FONT}, sans-serif`}
  let x=(c.width-widthOf())/2;g.textAlign="left";chars.forEach(ch=>{g.fillText(ch,x,c.height*.54);x+=g.measureText(ch).width+fs*.1});const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t};

const cardTex=(draw,w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");draw(g,w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
const wrap=(g,text,x,y,maxW,lh)=>{const words=text.split(" ");let line="";for(const w of words){const t=line?line+" "+w:w;if(g.measureText(t).width>maxW&&line){g.fillText(line,x,y);y+=lh;line=w}else line=t}if(line)g.fillText(line,x,y);return y+lh};

function mkAvatar(){
  const g=new THREE.Group();
  const M=(c,r)=>new THREE.MeshStandardMaterial({color:C(c),roughness:r==null?.75:r,metalness:0});
  const skin=M(0xd59a72,.62),beard=M(0x221713,.95),tee=M(0x9d9c99,.95),jeans=M(0x46698f,.88),shoe=M(0xeeeeee,.55),sole=M(0xc9c9cb,.6),capM=M(0x151619,.8),hpM=M(0x18191d,.4),cush=M(0x2a2b30,.9),frame=M(0x0d0e10,.3),white=M(0xffffff,.3),pupil=M(0x1a120e,.2),lip=M(0x5a2c24,.6),watch=M(0x111214,.35),brow=M(0x1b1210,.9);
  const add=(p,geo,m,x,y,z)=>{const me=new THREE.Mesh(geo,m);me.position.set(x||0,y||0,z||0);p.add(me);return me};
  const seg=(r1,r2,h,m)=>{const geo=new THREE.CylinderGeometry(r1,r2,h,20);geo.translate(0,-h/2,0);return new THREE.Mesh(geo,m)};
  const lathe=(pts,m,sz)=>{const me=new THREE.Mesh(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),28),m);me.scale.z=sz||1;return me};
  const legs=[-1,1].map(s=>{const hip=new THREE.Group();hip.position.set(s*.105,.9,0);g.add(hip);hip.add(seg(.105,.088,.44,jeans));add(hip,new THREE.SphereGeometry(.088,16,12),jeans,0,-.44,0);const knee=new THREE.Group();knee.position.y=-.44;hip.add(knee);knee.add(seg(.087,.09,.38,jeans));
    const up=add(knee,new THREE.SphereGeometry(.085,20,14),shoe,0,-.4,.05);up.scale.set(.95,.62,1.75);
    const so=add(knee,new THREE.CylinderGeometry(.09,.09,.045,24),sole,0,-.445,.05);so.scale.set(1,1,1.8);
    add(knee,new THREE.BoxGeometry(.06,.012,.07),M(0xf8f8f8,.5),0,-.36,.1).rotation.x=-.5;return{hip,knee}});
  const pel=lathe([[0,.84],[.2,.84],[.215,.92],[.205,1.02],[0,1.02]],jeans,.7);g.add(pel);
  const torso=new THREE.Group();torso.position.y=1.06;g.add(torso);
  torso.add(lathe([[0,-.1],[.215,-.1],[.225,0],[.245,.16],[.26,.32],[.262,.44],[.235,.53],[.16,.6],[.08,.625],[0,.625]],tee,.7));
  add(torso,new THREE.TorusGeometry(.065,.011,8,24),M(0x8e8d8a,.95),0,.62,.012).rotation.x=Math.PI/2;
  const nk=seg(.06,.066,.14,skin);nk.position.y=.74;torso.add(nk);
  const head=new THREE.Group();head.position.y=.84;head.scale.setScalar(1.22);torso.add(head);
  const hm=add(head,new THREE.SphereGeometry(.15,32,24),skin);hm.scale.set(.96,1.06,1);
  [-1,1].forEach(s=>{const e=add(head,new THREE.SphereGeometry(.035,12,10),skin,s*.143,-.005,-.005);e.scale.set(.5,1,.8)});
  const bd=add(head,new THREE.SphereGeometry(.155,32,18,Math.PI/2-1.5,3,Math.PI*.6,Math.PI*.34),beard);bd.scale.set(.97,1.06,1.03);
  const ch=add(head,new THREE.SphereGeometry(.05,14,10),beard,0,-.14,.07);ch.scale.set(1.25,.8,1);
  const hb=add(head,new THREE.SphereGeometry(.154,28,14,Math.PI+.1,Math.PI-.2,Math.PI*.22,Math.PI*.4),beard);hb.scale.set(.97,1.06,1.01);
  [-1,1].forEach(s=>{const sb=add(head,new THREE.BoxGeometry(.03,.07,.08),beard,s*.142,.03,-.01);sb.rotation.z=s*.12});
  const mu=add(head,new THREE.TorusGeometry(.034,.011,8,16,Math.PI),beard,0,-.05,.143);mu.scale.set(1.1,.5,1);
  const sm=add(head,new THREE.TorusGeometry(.024,.0045,6,14,Math.PI*.8),lip,0,-.07,.146);sm.rotation.z=Math.PI*1.1;
  const no=add(head,new THREE.SphereGeometry(.024,12,10),skin,0,-.015,.152);no.scale.set(1,1,1.1);
  [-1,1].forEach(s=>{const ey=add(head,new THREE.SphereGeometry(.026,14,12),white,s*.05,.018,.13);ey.scale.set(1,1.1,.55);add(head,new THREE.SphereGeometry(.014,10,8),pupil,s*.048,.016,.142);
    const bw=add(head,new THREE.BoxGeometry(.055,.014,.016),brow,s*.052,.068,.137);bw.rotation.z=-s*.12});
  const rr2=(w,h,r)=>{const sh=new THREE.Shape();const x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);return sh};
  [-1,1].forEach(s=>{const o=rr2(.088,.064,.016);o.holes.push(rr2(.066,.044,.01));const gl=add(head,new THREE.ExtrudeGeometry(o,{depth:.012,bevelEnabled:false,curveSegments:6}),frame,s*.051,.018,.148);gl.rotation.y=s*.12;
    add(head,new THREE.BoxGeometry(.01,.012,.13),frame,s*.1,.025,.085)});
  add(head,new THREE.BoxGeometry(.024,.01,.01),frame,0,.026,.158);
  const dome=add(head,new THREE.SphereGeometry(.163,32,16,0,Math.PI*2,0,Math.PI*.5),capM,0,.055,0);dome.scale.set(1,.86,1.05);
  add(head,new THREE.CylinderGeometry(.164,.164,.035,32),capM,0,.055,0).scale.z=1.05;
  add(head,new THREE.SphereGeometry(.016,10,8),capM,0,.195,0);
  const brim=add(head,new THREE.CylinderGeometry(.12,.12,.02,24,1,false,-Math.PI/2,Math.PI),capM,0,.06,.15);brim.rotation.y=Math.PI/2;brim.rotation.x=.22;brim.scale.set(1.15,1,1);
  const lc=document.createElement("canvas");lc.width=256;lc.height=128;const lx=lc.getContext("2d");lx.fillStyle="#fff";lx.font=`800 100px ${F_INTER}`;lx.textAlign="center";lx.textBaseline="middle";lx.fillText("100",128,68);const ltx=new THREE.CanvasTexture(lc);ltx.colorSpace=THREE.SRGBColorSpace;
  const logo=add(head,new THREE.PlaneGeometry(.12,.06),new THREE.MeshBasicMaterial({map:ltx,transparent:true,depthWrite:false}),0,.13,.148);logo.rotation.x=-.5;
  const band=add(head,new THREE.TorusGeometry(.178,.017,10,32,Math.PI),hpM,0,.02,-.01);band.scale.y=1.08;
  [-1,1].forEach(s=>{const cup=add(head,new THREE.CylinderGeometry(.062,.066,.055,24),hpM,s*.168,-.005,0);cup.rotation.z=Math.PI/2;cup.scale.set(1,1,1.22);const cu=add(head,new THREE.TorusGeometry(.052,.016,8,20),cush,s*.145,-.005,0);cu.rotation.y=Math.PI/2;cu.scale.set(1.22,1,1)});
  const arms=[-1,1].map(s=>{const sh=new THREE.Group();sh.position.set(s*.27,.49,0);torso.add(sh);add(sh,new THREE.SphereGeometry(.09,16,12),tee);sh.add(seg(.09,.083,.17,tee));sh.add(seg(.064,.056,.29,skin));const el=new THREE.Group();el.position.y=-.29;sh.add(el);add(el,new THREE.SphereGeometry(.052,14,10),skin);el.add(seg(.055,.045,.25,skin));
    const hand=new THREE.Group();hand.position.y=-.27;el.add(hand);const palm=add(hand,new THREE.SphereGeometry(.05,16,12),skin,0,-.02,0);palm.scale.set(.75,1.15,.55);
    for(let k=0;k<4;k++){const f=add(hand,new THREE.CylinderGeometry(.011,.01,.06,8),skin,0,-.075,(k-1.5)*.018);f.rotation.x=(k-1.5)*.05}
    const th=add(hand,new THREE.SphereGeometry(.016,10,8),skin,-s*.025,-.025,.03);th.scale.set(1,1.8,1);
    if(s<0){add(el,new THREE.CylinderGeometry(.048,.048,.03,18),watch,0,-.22,0);const fc=add(el,new THREE.BoxGeometry(.012,.036,.03),watch,s*.045,-.22,0)}
    return{sh,el,hand}});
  g.traverse(o=>{if(o.isMesh&&o.material!==logo.material)o.castShadow=true});
  return{g,legs,arms,torso,head,pose:"stand"};
}
const updAvatar=(A,t,pose)=>{const br=Math.sin(t*1.6)*.012;A.torso.scale.y=1+br*.6;
  if(pose==="sit"){A.arms.forEach(a=>{a.el.rotation.z=0;a.hand.visible=true});A.legs.forEach(l=>{l.hip.rotation.x=-1.45;l.knee.rotation.x=1.45});A.torso.position.y=.62;A.torso.rotation.x=.12;A.arms.forEach((a,i)=>{a.sh.rotation.x=-.75+Math.sin(t*12+i*2)*.04;a.sh.rotation.z=(i?1:-1)*.12;a.el.rotation.x=-.95});A.head.rotation.x=.12;A.head.rotation.y=Math.sin(t*.4)*.12}
  else{A.legs.forEach(l=>{l.hip.rotation.x=0;l.knee.rotation.x=0});A.torso.position.y=1.06;A.torso.rotation.x=0;A.arms.forEach((a,i)=>{const s=i?1:-1;a.sh.rotation.x=Math.sin(t*1.1+i)*.03;a.sh.rotation.z=s*(.13+br);a.el.rotation.x=-.18;a.el.rotation.z=-s*.05;a.hand.visible=true});A.head.rotation.y=Math.sin(t*.35)*.35;A.head.rotation.x=-.05+Math.sin(t*.5)*.03}};

function mkAuto(){
  const g=new THREE.Group();const body=new THREE.Group();g.add(body);
  const paint=SM(0xe9573f,{roughness:.35,metalness:.3,flatShading:false}),dark=SM(0x1b1b1f,{roughness:.5,flatShading:false}),chrome=SM(0xc9ccd2,{roughness:.25,metalness:.9,flatShading:false}),tyre=SM(0x141414,{roughness:.9,flatShading:false}),glass=new THREE.MeshStandardMaterial({color:C(0x9fb8c8),roughness:.05,metalness:.3,transparent:true,opacity:.75});
  const add=(geo,m,x,y,z)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;body.add(me);return me};
  add(new THREE.BoxGeometry(1.7,.5,3.6),paint,0,.58,0);
  add(new THREE.BoxGeometry(1.46,.5,1.9),glass,0,1.08,.15);
  add(new THREE.BoxGeometry(1.52,.08,1.66),paint,0,1.36,.2);
  [-1,1].forEach(s=>{add(new THREE.BoxGeometry(.06,.52,.1),paint,s*.73,1.08,-.78);add(new THREE.BoxGeometry(.06,.52,.1),paint,s*.73,1.08,1.08)});
  add(new THREE.BoxGeometry(1.74,.16,.12),dark,0,.4,-1.8);add(new THREE.BoxGeometry(1.74,.16,.12),dark,0,.4,1.8);
  add(new THREE.BoxGeometry(.9,.08,.04),chrome,0,.56,-1.81);
  const red=new THREE.MeshBasicMaterial({color:C(0xff3a2a),toneMapped:false});
  [-1,1].forEach(s=>{add(new THREE.BoxGeometry(.34,.12,.04),lightM,s*.6,.66,-1.81);add(new THREE.BoxGeometry(.32,.1,.04),red,s*.6,.68,1.81)});
  const wheels=[];
  [[-.82,-1.15],[.82,-1.15],[-.82,1.15],[.82,1.15]].forEach(([x,z])=>{const w=new THREE.Group();w.position.set(x,.32,z);body.add(w);const t=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.22,18),tyre);t.rotation.z=Math.PI/2;t.castShadow=true;w.add(t);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.24,10),chrome);hub.rotation.z=Math.PI/2;w.add(hub);wheels.push(w)});
  return{g,body,wheels};
}

const A=mkAvatar();S.add(A.g);
const AUTO=mkAuto();S.add(AUTO.g);
const birdM=new THREE.MeshBasicMaterial({color:C(0x24262b),side:THREE.DoubleSide});
const wingG=new THREE.BufferGeometry();wingG.setAttribute("position",new THREE.Float32BufferAttribute([0,0,-.18,0,0,.22,.95,0,.05],3));
const flocks=[[0,24,-75,30,10],[6,17,-178,16,7]].map(([cx,cy,cz,r,n],fi)=>{const g=new THREE.Group();S.add(g);const bs=[];for(let i=0;i<n;i++){const b=new THREE.Group();const L=new THREE.Mesh(wingG,birdM),Rw=new THREE.Mesh(wingG,birdM);Rw.scale.x=-1;const bd=new THREE.Mesh(new THREE.BoxGeometry(.12,.1,.5),birdM);b.add(L,Rw,bd);b.scale.setScalar(rnd(.9,1.3));g.add(b);bs.push({b,L,R:Rw,a:i/n*Math.PI*2*.35+rnd(-.1,.1),r:r+rnd(-4,4),y:rnd(-2,2),ph:rnd(0,6),sp:rnd(.9,1.1)})}return{g,bs,cx,cy,cz,fi}});
const traffic=[0x2b3a55,0x5a6b4a,0x3a3d44].map(c=>{const a=mkAuto();a.body.children[0].material.color.set(c);a.g.rotation.y=Math.PI;a.g.visible=false;S.add(a.g);return a});
const dustN=90,dustPos=new Float32Array(dustN*3),dustA=new Float32Array(dustN),dustS=new Float32Array(dustN),dustL=[];
for(let i=0;i<dustN;i++){dustL.push({life:0,vx:0,vy:0,vz:0});dustPos[i*3+1]=-99}
const dustG=new THREE.BufferGeometry();dustG.setAttribute("position",new THREE.BufferAttribute(dustPos,3));dustG.setAttribute("aA",new THREE.BufferAttribute(dustA,1));dustG.setAttribute("aS",new THREE.BufferAttribute(dustS,1));
const dustM=new THREE.ShaderMaterial({uniforms:{col:{value:new THREE.Color(.85,.7,.6)}},transparent:true,depthWrite:false,vertexShader:"attribute float aA,aS;varying float vA;void main(){vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aS*(300./-mv.z);gl_Position=projectionMatrix*mv;}",fragmentShader:"uniform vec3 col;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d)*vA;if(a<.003)discard;gl_FragColor=vec4(col,a);}"});
const dust=new THREE.Points(dustG,dustM);dust.frustumCulled=false;S.add(dust);let dustI=0,winT=0,sndT=0,chirpT=3;

const name1=word3D("ABHISHEK",3.1,C(0xffffff),C(0xb08a62),.35,8),name2=word3D("AGNIHOTRI",3.1,C(0xffffff),C(0xb08a62),.35,8),role=word3D("SOFTWARE DEVELOPER",1.05,C(0xffffff),C(0xd59ab0),.12,4);
const nameG=new THREE.Group();nameG.position.set(0,12.5,-38);name1.g.position.y=2.2;name2.g.position.y=-1.4;role.g.position.y=-4.2;nameG.add(name1.g,name2.g,role.g);groups.hero.add(nameG);
const scatter=[...name1.letters,...name2.letters,...role.letters].map(l=>({l,base:l.position.clone(),dir:V(rnd(-1,1),rnd(-.3,1),rnd(.2,1.2)).normalize().multiplyScalar(rnd(14,34)),rot:V(rnd(-3,3),rnd(-3,3),rnd(-2,2))}));

function buildHero(){
  const G=groups.hero;
  plane(800,14,groundM,0,0,6,G);
  const sea=plane(900,100,seaM,0,-.6,-48,G);G.userData.sea=sea;sea.receiveShadow=true;
  inst([[0,0,-.4,120,.55,.6]],stoneM,G);
  const tet=new THREE.TetrahedronGeometry(.6);const tl=[];for(let x=-60;x<60;x+=1.2)for(let r=0;r<2;r++)tl.push([x+rnd(-.3,.3),-.5+rnd(0,.2),-1.6-r*1.1+rnd(-.2,.2),1,1,1,rnd(0,6),rnd(.85,1.1)]);
  const tm=new THREE.InstancedMesh(tet,stoneM,tl.length);const o=new THREE.Object3D();tl.forEach((b,i)=>{o.position.set(b[0],b[1],b[2]);o.rotation.set(rnd(0,6),b[6],rnd(0,6));o.scale.setScalar(rnd(.8,1.1));o.updateMatrix();tm.setMatrixAt(i,o.matrix);tm.setColorAt(i,new THREE.Color().setScalar(b[7]))});tm.castShadow=true;tm.receiveShadow=true;G.add(tm);
  const lamps=[];for(let x=-55;x<=55;x+=10){lamps.push([x,0,1.2,.08,4.2,.08])}inst(lamps,bldM,G);
  const lampHeads=[];for(let x=-55;x<=55;x+=10)lampHeads.push([x,4.2,.9,.25,.12,.6]);inst(lampHeads,lightM,G);
  const bl=[];const n=mob?60:110;
  for(let i=0;i<n;i++){const a=rnd(-1.25,1.25);const R=rnd(118,150);const x=Math.sin(a)*R*1.25,z=-28-Math.cos(a)*R*.9;if(Math.abs(x)<16&&z>-150)continue;const h=a>.55?rnd(10,26):rnd(14,54);bl.push([x,0,z,rnd(5,10),h,rnd(5,10),rnd(0,1.5),rnd(.85,1.1)])}
  for(let i=0;i<(mob?14:26);i++){bl.push([rnd(-18,18),0,rnd(-150,-175),rnd(5,9),rnd(14,34),rnd(5,9),0,rnd(.85,1.05)])}
  inst(bl,facM,G,box,FAC);
  const neck=new THREE.BufferGeometry();const pts=[];for(let i=0;i<160;i++){const a=-1.2+i/159*2.4;const R=104;if(Math.abs(Math.sin(a)*R*1.25)<16)continue;pts.push(Math.sin(a)*R*1.25,1.2,-28-Math.cos(a)*R*.9)}
  neck.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));
  const dot=cardTex((g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,"rgba(255,240,210,1)");r.addColorStop(.3,"rgba(255,210,150,.6)");r.addColorStop(1,"rgba(255,200,140,0)");g.fillStyle=r;g.fillRect(0,0,w,h)},64,64);
  const pm=new THREE.PointsMaterial({map:dot,size:3.2,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffffff});G.add(new THREE.Points(neck,pm));G.userData.neck=pm;
}
const tunL=[];const TL_COLD=C(0xfff1e2),TL_HOT=C(0xffb070).multiplyScalar(3),TL_RING=C(0xffb877);
function buildTunnel(){
  const G=groups.tunnel;const z0=-100,z1=-134,L=z0-z1;
  const darkM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9});mats.push([darkM,.62]);
  [-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(L,4.6),darkM);w.rotation.y=-s*Math.PI/2;w.position.set(s*4.5,2.3,(z0+z1)/2);w.receiveShadow=true;G.add(w)});
  const ceil=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.5,L,28,1,true,Math.PI/2,Math.PI),darkM);ceil.rotation.x=Math.PI/2;ceil.position.set(0,4.6,(z0+z1)/2);ceil.material.side=THREE.DoubleSide;G.add(ceil);
  for(let z=z0;z>=z1;z-=4){const a=new THREE.Mesh(new THREE.TorusGeometry(4.45,.28,6,24,Math.PI),bldM);a.position.set(0,4.6,z);G.add(a);[-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.5,4.6,.5),bldM);p.position.set(s*4.3,2.3,z);G.add(p)});const lm=new THREE.Mesh(new THREE.BoxGeometry(1.6,.08,.3),lightM);lm.position.set(0,9,z-2);G.add(lm)}
  [["REACT &",-104.5],["NEXT.JS",-111],["AI",-119],["INTEGRATION",-125.5]].forEach(([txt,zr])=>{const chars=[...txt];
    const measure=sz=>chars.reduce((a,ch)=>a+(ch===" "?sz*.4:letterTex(ch).w*sz+sz*.1),0)-sz*.1;const size=Math.min(1.7,6.6/measure(1));const geo=new THREE.PlaneGeometry(size,size);let x=-measure(size)/2;
    chars.forEach(ch=>{if(ch===" "){x+=size*.4;return}const Lt=letterTex(ch),w=Lt.w*size;const xc=x+w/2;x+=w+size*.1;
      const outer=new THREE.Group(),inner=new THREE.Group();outer.add(inner);outer.position.set(xc,0,zr);G.add(outer);
      const front=new THREE.MeshBasicMaterial({map:Lt.t,color:new THREE.Color(),transparent:true,alphaTest:.35,toneMapped:false,side:THREE.DoubleSide});
      const sideM=new THREE.MeshBasicMaterial({map:Lt.t,color:C(0xb8644a),transparent:true,alphaTest:.35,toneMapped:false,side:THREE.DoubleSide});
      for(let k=0;k<6;k++){const m=new THREE.Mesh(geo,k===5?front:sideM);m.position.set(0,size*.36,(k-5)*.05);inner.add(m)}
      tunL.push({outer,inner,front,z:zr,x:xc,size,h:0,r:0})})});
  G.userData.rings=[];for(let z=z0;z>=z1;z-=4){const rm=new THREE.MeshBasicMaterial({color:new THREE.Color(),toneMapped:false});const ring=new THREE.Mesh(new THREE.TorusGeometry(4.12,.05,6,48,Math.PI),rm);ring.position.set(0,4.6,z+.3);G.add(ring);G.userData.rings.push({m:rm,z})}
  const stripM=new THREE.MeshBasicMaterial({color:C(0xffb877).multiplyScalar(1.6),toneMapped:false});[-3.95,3.95].forEach(x=>{const st=new THREE.Mesh(new THREE.BoxGeometry(.06,.03,L),stripM);st.position.set(x,.04,(z0+z1)/2);G.add(st)});
  const portal=[[-11,0,-100,14,16,4],[11,0,-100,14,16,4],[0,9.2,-100,8,7,4]];inst(portal,gateM,G);
  plane(9,L+6,roadM,0,.02,(z0+z1)/2,G);
}
function buildAbout(){
  const G=groups.about;
  plane(60,52,stoneM,0,.015,-158,G);
  const ab=word3D("ABOUT ME",2.6,C(0xffffff),C(0x9c8f80),.22,6);ab.g.rotation.x=-Math.PI/2;ab.g.position.set(0,.03,-146);G.add(ab.g);
  const gate=new THREE.Group();gate.position.set(0,0,-180);G.add(gate);
  const archShape=(w,h,ow,oh)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.lineTo(-w/2,0);const p=new THREE.Path();p.moveTo(-ow/2,0);p.lineTo(-ow/2,oh-ow/2);p.absarc(0,oh-ow/2,ow/2,Math.PI,0,true);p.lineTo(ow/2,0);p.lineTo(-ow/2,0);s.holes.push(p);return s};
  const ex=(shape,d)=>{const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:20});geo.translate(0,0,-d/2);return geo};
  const main=new THREE.Mesh(ex(archShape(15,17,6.2,12),5),stoneM);main.castShadow=true;main.receiveShadow=true;gate.add(main);
  [-1,1].forEach(s=>{const w=new THREE.Mesh(ex(archShape(7.5,11,2.8,7),4.2),stoneM);w.position.x=s*11.25;w.castShadow=true;w.receiveShadow=true;gate.add(w);
});
  const par=new THREE.Mesh(new THREE.BoxGeometry(15.4,.8,5.4),stoneM);par.position.y=17.4;gate.add(par);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(9,2,4),stoneM);cap.position.y=18.8;gate.add(cap);
  for(let k=-3;k<=3;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.3,.6,.3),stoneM);m.position.set(k*1.2,20.1,2);gate.add(m)}
  gate.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  const side=[];for(let i=0;i<(mob?16:30);i++){const s=Math.random()<.5?-1:1;side.push([s*rnd(26,60),0,rnd(-140,-200),rnd(6,12),rnd(8,26),rnd(6,12),0,rnd(.85,1.1)])}inst(side,facM,G,box,FAC);
}
const jobs=D.jobs;
const MS_Z=[-206,-232,-258,-284];
function buildExp(){
  const G=groups.exp;
  plane(7,130,roadM,0,.02,-240,G);
  const dash=[];for(let z=-180;z>-300;z-=4)dash.push([0,.03,z,.14,.01,1.8]);inst(dash,whiteM,G);
  const edge=[];[-3.4,3.4].forEach(x=>edge.push([x,0,-240,.3,.18,130]));inst(edge,stoneM,G);
  const msM=SM(0xf4f1ea,{flatShading:false,roughness:.8}),capM=SM(0xf0a13a,{flatShading:false,roughness:.7});
  jobs.forEach((j,i)=>{const g=new THREE.Group();g.position.set(.4,0,MS_Z[i]);G.add(g);
    [-3.9,3.9].forEach(x=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.22,7,.22),msM);p.position.set(x,3.5,-.12);p.castShadow=true;g.add(p)});const bar=new THREE.Mesh(new THREE.BoxGeometry(8,.2,.2),msM);bar.position.set(0,6.6,-.12);g.add(bar);
    const b=new THREE.Mesh(new THREE.BoxGeometry(4.8,3.1,.16),msM);b.position.y=5.2;b.castShadow=true;g.add(b);
    const t=cardTex((x,w,h)=>{x.fillStyle="#fbf7ef";x.fillRect(0,0,w,h);x.fillStyle="#f0a13a";x.fillRect(0,0,w,18);
      x.fillStyle="#f0a13a";rr(x,48,62,190,140,22);x.fill();x.fillStyle="#1b1d21";x.font=`400 104px ${FONT}, sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(String(i+1).padStart(2,"0"),143,136);
      x.textAlign="left";x.textBaseline="alphabetic";x.fillStyle="#4a4d54";x.font=`500 46px ${F_INTER}`;x.fillText(j[0],272,120);x.fillStyle="#1b1d21";x.font=`500 44px ${F_INTER}`;x.fillText(j[2],272,180);
      let fs=96;x.font=`300 ${fs}px ${FONT}, sans-serif`;while(x.measureText(j[1]).width>w-96&&fs>40){fs-=4;x.font=`300 ${fs}px ${FONT}, sans-serif`}x.fillText(j[1],48,360+(96-fs)*.3);
      if(i===0){x.fillStyle="#1f9d55";rr(x,48,440,300,64,32);x.fill();x.fillStyle="#fff";x.font=`600 36px ${F_INTER}`;x.fillText("Current",92,484)}},1024,654);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(4.7,3.0),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));f.position.set(0,5.2,.085);g.add(f)});
  const bl=[];for(let z=-185;z>-300;z-=rnd(7,12)){[-1,1].forEach(s=>{if(Math.random()<.85)bl.push([s*rnd(11,24),0,z,rnd(5,9),rnd(6,18),rnd(5,8),0,rnd(.85,1.1)])})}inst(bl,facM,G,box,FAC);
  const tr=[];for(let z=-188;z>-300;z-=9){[-1,1].forEach(s=>{if(s<0&&MS_Z.some(m=>Math.abs(m-z)<7))return;tr.push([s*7,0,z+rnd(-2,2),.2,2.2,.2])})}inst(tr,trunkM,G);
  const crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.4,0),SM(0xffffff),tr.length);const o=new THREE.Object3D();tr.forEach((b,i)=>{o.position.set(b[0],3.2,b[2]);o.scale.setScalar(rnd(.8,1.2));o.rotation.set(rnd(0,3),rnd(0,3),0);o.updateMatrix();crowns.setMatrixAt(i,o.matrix)});crowns.castShadow=true;{const gc=new THREE.Color();tr.forEach((b,i)=>{gc.setHSL(rnd(.24,.33),rnd(.35,.5),rnd(.26,.36));crowns.setColorAt(i,gc)})}crowns.material.flatShading=true;G.add(crowns);
}
const groupsData=D.groups;
const SB_Z=[-322,-346,-370];const boards=[];
function buildSkills(){
  const G=groups.skills;
  plane(8,100,roadM,0,.02,-345,G);
  const bl=[],bal=[],win=[];
  for(let z=-300;z>-388;z-=rnd(5,8)){[-1,1].forEach(s=>{const w=rnd(5,8),h=rnd(9,18),x=s*(4.2+w/2);bl.push([x,0,z,w,h,rnd(5,7.5),0,rnd(.82,1.08)]);for(let y=3;y<h-1;y+=3){bal.push([s*4.4,y,z,.9,.18,rnd(3,5),0,rnd(.7,.9)]);if(Math.random()<.5)win.push([s*4.2,y+.6,z+rnd(-1.5,1.5),.05,1,.8])}})}
  inst(bl,facM,G,box,FAC);inst(bal,stoneM,G);const wm=inst(win,winM,G);wm.castShadow=false;G.userData.win=wm;
  const wires=new THREE.BufferGeometry();const wp=[];for(let k=0;k<(mob?16:34);k++){const z=rnd(-300,-388),y=rnd(5,11),z2=z+rnd(-6,6);wp.push(-4.3,y,z,0,y-1.2,(z+z2)/2,0,y-1.2,(z+z2)/2,4.3,y+rnd(-1,1),z2)}
  wires.setAttribute("position",new THREE.Float32BufferAttribute(wp,3));G.add(new THREE.LineSegments(wires,new THREE.LineBasicMaterial({color:0x2a1d1a,transparent:true,opacity:.6})));
  const cloth=[];const cc=[0xd9543c,0xe8a23c,0x3c7fa0,0xc23c6a,0x5e8a3c];for(let k=0;k<(mob?14:30);k++){const s=Math.random()<.5?-1:1;const m=new THREE.Mesh(new THREE.PlaneGeometry(rnd(.6,1.2),rnd(.8,1.4)),SM(cc[k%5],{side:THREE.DoubleSide}));m.position.set(s*rnd(3,3.8),rnd(4,10),rnd(-300,-388));m.rotation.y=Math.PI/2;G.add(m)}
  groupsData.forEach((d,i)=>{const s=i%2?1:-1;const g=new THREE.Group();g.position.set(.3,4.9,SB_Z[i]);G.add(g);
    const t=cardTex((x,w,h)=>{x.fillStyle="#fbf3ea";rr(x,0,0,w,h,36);x.fill();x.fillStyle="#b0573b";x.fillRect(0,0,w,14);x.fillStyle="#1b1d21";x.font=`300 92px ${FONT}, sans-serif`;x.fillText(d[0],54,140);x.font=`500 36px ${F_INTER}`;x.fillStyle="#6a4a40";x.fillText(d[1],56,200);
      const sm=d[2].length>6,fs=sm?34:40,ph=sm?54:62,st=sm?66:78;let cx=54,cy=sm?250:270;x.font=`500 ${fs}px ${F_INTER}`;d[2].forEach(n=>{const tw=x.measureText(n).width+(sm?38:44);if(cx+tw>w-40){cx=54;cy+=st}x.fillStyle="#f1dccb";rr(x,cx,cy,tw,ph,ph/2);x.fill();x.fillStyle="#3a2420";x.fillText(n,cx+(sm?19:22),cy+ph*.69);cx+=tw+12})},1024,560);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(5.2,2.84),new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,side:THREE.DoubleSide}));g.add(m);
    const rg=new THREE.BufferGeometry();rg.setAttribute("position",new THREE.Float32BufferAttribute([-2.4,1.4,0,-4.4,2.9,0,2.4,1.4,0,3.8,2.9,0],3));const rope=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0x2a1d1a,transparent:true,opacity:.8}));g.add(rope);boards.push({g,m,z:SB_Z[i]})});
}
const cards=[];
function buildLink(){
  const G=groups.link;
  plane(900,116,seaM,0,-.6,-450,G);
  const tw=new THREE.Group();tw.position.set(0,0,-442);tw.rotation.y=Math.PI/2;G.add(tw);
  const legGeo=new THREE.BoxGeometry(1.4,32,1.8);
  [-1,1].forEach(s=>{const l=new THREE.Mesh(legGeo,stoneM);l.position.set(s*3.2,26,0);l.rotation.z=s*.14;l.castShadow=true;tw.add(l);const lb=new THREE.Mesh(new THREE.BoxGeometry(1.6,12,2),stoneM);lb.position.set(s*5.5,6,0);tw.add(lb)});
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.3,24,4),stoneM);sp.position.y=52;sp.rotation.y=Math.PI/4;sp.castShadow=true;tw.add(sp);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(600,1,12),stoneM);deck.position.set(0,12,-442);deck.castShadow=true;deck.receiveShadow=true;G.add(deck);
  const piers=[];for(let x=-300;x<=300;x+=24)if(Math.abs(x)>8)piers.push([x,-1,-442,2,13,2]);inst(piers,stoneM,G);
  const cp=[];for(let k=0;k<14;k++){const y=40+k*1.5;[-1,1].forEach(dir=>[-1,1].forEach(side=>{cp.push(0,y,-442,dir*(18+k*7),12.6,-442+side*5.5)}))}
  const cg=new THREE.BufferGeometry();cg.setAttribute("position",new THREE.Float32BufferAttribute(cp,3));const cl=new THREE.LineSegments(cg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75}));G.add(cl);G.userData.cables=cl.material;
  
}
function buildClouds(){
  const G=groups.clouds;
  const ct=cardTex((g,w,h)=>{for(let k=0;k<9;k++){const x=rnd(w*.25,w*.75),y=rnd(h*.4,h*.62),r=rnd(w*.12,w*.24);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(.6,"rgba(255,255,255,.55)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,w,h)}},256,256);
  ct.colorSpace=THREE.LinearSRGBColorSpace;const cm=new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,fog:false,color:0xffffff});G.userData.cm=cm;
  for(let k=0;k<(mob?60:130);k++){const s=new THREE.Sprite(cm);s.position.set(rnd(-90,90),rnd(54,70),rnd(-380,-560));const sc=rnd(16,40);s.scale.set(sc,sc*.55,1);G.add(s)}
  const P=D.projects;
  const POS=[[-11.5,81.6,-450,.38],[0,82.2,-455,0],[11.5,81.6,-450,-.38]];
  const TL=new THREE.TextureLoader();
  P.forEach((p,i)=>{const g=new THREE.Group();g.position.set(POS[i][0],POS[i][1],POS[i][2]);g.rotation.y=POS[i][3];G.add(g);const inner=new THREE.Group();g.add(inner);
    const fr=new THREE.Mesh(new THREE.BoxGeometry(9.4,7.6,.25),new THREE.MeshStandardMaterial({color:C(0xefe4d4),roughness:.6,metalness:0}));fr.position.y=-.9;inner.add(fr);
    const img=new THREE.Mesh(new THREE.PlaneGeometry(9,4.7),new THREE.MeshBasicMaterial({color:0xdddddd,toneMapped:false}));img.position.set(0,.45,.13);inner.add(img);
    TL.load(p[1],t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;img.material.map=t;img.material.color.set(0xffffff);img.material.needsUpdate=true;tick()},undefined,tick);
    const cap=cardTex((x,w,h)=>{x.fillStyle="#f6eee3";x.fillRect(0,0,w,h);x.fillStyle="#c2602f";x.font=`300 30px ${FONT}, sans-serif`;x.fillText("0"+(i+1),40,58);x.fillStyle="#2a1e16";x.font=`300 60px ${FONT}, sans-serif`;x.fillText(p[0],40,128);let cx=40;x.font=`500 28px ${F_INTER}`;p[2].forEach(n=>{const tw=x.measureText(n).width+32;x.fillStyle="rgba(194,96,47,.12)";rr(x,cx,160,tw,46,23);x.fill();x.fillStyle="#5b4a3e";x.fillText(n,cx+16,192);cx+=tw+10});x.font=`600 28px ${F_INTER}`;const lt="View Live Site  \u2197",lw=x.measureText(lt).width+44;x.fillStyle="#c9622f";rr(x,w-lw-40,152,lw,62,31);x.fill();x.fillStyle="#ffffff";x.fillText(lt,w-lw-18,193)},1024,270);
    const cm2=new THREE.Mesh(new THREE.PlaneGeometry(9,2.37),new THREE.MeshBasicMaterial({map:cap,toneMapped:false}));cm2.position.set(0,-3.2,.13);inner.add(cm2);
    const rope=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,30,4),whiteM);[-4,4].forEach(x=>{const r=rope.clone();r.position.set(x,18,0);g.add(r)});
    cards.push({g,inner,url:p[3],hit:[fr,img,cm2],tx:0,ty:0,i})});
}
const icons=[];
function buildContact(){
  const G=groups.contact;
  plane(140,60,stoneM,0,.02,-530,G);
  const gt=word3D(D.wall,1.5,C(0x3b2a1f),C(0xc2602f),.3,8);gt.g.position.set(0,8.2,-529.6);G.add(gt.g);
  const plM=new THREE.MeshStandardMaterial({color:0x2a2c33,roughness:.55,metalness:.2});mats.push([plM,.17]);
  const wall=new THREE.Mesh(new THREE.BoxGeometry(24,11,1),gateM);wall.position.set(0,5.5,-531);wall.castShadow=true;wall.receiveShadow=true;G.add(wall);
  const stM=new THREE.MeshBasicMaterial({color:C(0xffb070),toneMapped:false});
  [[0,10.9,-530.45,24.2,.12,.12],[0,.2,-530.45,24.2,.12,.12]].forEach(([x,y,z,w,h,d])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),stM);b.position.set(x,y,z);G.add(b)});
    [-15,-9,9,15].forEach(x=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,5.2,8),plM);p.position.set(x,2.6,-518);p.castShadow=true;G.add(p);const h=new THREE.Mesh(new THREE.SphereGeometry(.32,14,10),stM);h.position.set(x,5.3,-518);G.add(h)});
  const bl=[];for(let i=0;i<(mob?18:34);i++){const a=rnd(0,Math.PI);const x=Math.cos(a)*rnd(30,56),z=-536-Math.sin(a)*rnd(8,18);bl.push([x,0,z,rnd(6,10),rnd(6,16),rnd(6,10),rnd(0,1),rnd(.85,1.1)])}inst(bl,facM,G,box,FAC);
  const IC={email:"M4 6h16v12H4zM4 7l8 6 8-6",whatsapp:"M12 3.5a8.5 8.5 0 00-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1012 3.5z",github:"M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4a3 3 0 00-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 00-1.3-3.2 4.3 4.3 0 00-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 00-6 0C6.6 2.6 5.6 3 5.6 3a4.3 4.3 0 00-.1 3.2A4.6 4.6 0 004.2 9.4c0 4.6 2.8 5.6 5.5 6a3 3 0 00-.8 2.3V21",linkedin:"M4 9h3v11H4zM5.5 4a1.6 1.6 0 110 3.2 1.6 1.6 0 010-3.2zM10 9h3v1.6c.5-1 1.6-1.8 3.2-1.8 3 0 3.8 2 3.8 4.6V20h-3v-5.8c0-1.4-.3-2.6-1.8-2.6s-2.2 1.1-2.2 2.6V20h-3z",resume:"M7 3h7l4 4v14H7zM14 3v4h4M12 10v7m0 0l-3-3m3 3l3-3"};const L=D.wallLinks.map(l=>[l[0],l[1],IC[l[2]]]);
  L.forEach((d,i)=>{const g=new THREE.Group();g.position.set(-8+i*4,4.1,-529.9);G.add(g);
    const t=cardTex((x,w,h)=>{x.fillStyle="#f6eee3";rr(x,8,8,w-16,h-16,70);x.fill();x.strokeStyle="rgba(194,96,47,.85)";x.lineWidth=6;rr(x,14,14,w-28,h-28,64);x.stroke();x.strokeStyle="#2a1e16";x.lineWidth=10;x.lineCap="round";x.lineJoin="round";x.save();x.translate(w/2-120,h/2-150);x.scale(10,10);x.lineWidth=1.3;x.stroke(new Path2D(d[2]));x.restore();x.fillStyle="#5b4a3e";x.font=`500 46px ${F_INTER}`;x.textAlign="center";x.fillText(d[0],w/2,h-58)},512,512);
    const tsM=new THREE.MeshStandardMaterial({color:C(0xe9dccb),roughness:.7});const m=new THREE.Mesh(new THREE.BoxGeometry(3.1,3.1,.35),[tsM,tsM,tsM,tsM,new THREE.MeshBasicMaterial({map:t,toneMapped:false}),tsM]);g.add(m);icons.push({g,m,url:d[1],i})});
}
let roomLight=null;
function buildEnd(){
  const G=groups.end;
  const fz=-565,W=44,H=26,hx=1.4,y0=6.8,y1=9.3;
  const fM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9});mats.push([fM,.75]);
  [[-(W/2+hx)/2,0,(W/2-hx),H],[(W/2+hx)/2,0,(W/2-hx),H]].forEach(([x,y,w,h])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.6),fM);b.position.set(x,h/2,fz);b.castShadow=true;b.receiveShadow=true;G.add(b)});
  const bot=new THREE.Mesh(new THREE.BoxGeometry(hx*2,y0,.6),fM);bot.position.set(0,y0/2,fz);G.add(bot);const top=new THREE.Mesh(new THREE.BoxGeometry(hx*2,H-y1,.6),fM);top.position.set(0,y1+(H-y1)/2,fz);G.add(top);
  const wins=[];for(let x=-19;x<=19;x+=4.2)for(let y=1.6;y<24;y+=3.6){if(Math.abs(x)<2&&y>5&&y<11)continue;wins.push([x,y,fz+.31,1.6,1.8,.02,0,Math.random()<.25?1:.25])}
  const wm=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),wins.length);const o=new THREE.Object3D(),c=new THREE.Color();wins.forEach((b,i)=>{o.position.set(b[0],b[1]-.9,b[2]);o.scale.set(b[3],b[4],b[5]);o.updateMatrix();wm.setMatrixAt(i,o.matrix);c.setRGB(1,.82,.55).multiplyScalar(b[7]);wm.setColorAt(i,c)});G.add(wm);
  const fl=6.4,bz=fz-9.25,L2=[];G.userData.lights=L2;
  const SMs=(hex,r,m)=>new THREE.MeshStandardMaterial({color:C(hex),roughness:r==null?.7:r,metalness:m||0});
  const bx=(w,h,d,mat,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;G.add(m);return m};
  const plaster=cardTex((x,w,h)=>{x.fillStyle="#d9d1c5";x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=Math.random();x.fillStyle=v<.5?"rgba(120,100,80,.035)":"rgba(255,255,255,.05)";x.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*3,2+Math.random()*3)}},512,512);plaster.wrapS=plaster.wrapT=THREE.RepeatWrapping;plaster.repeat.set(3,2);
  const room=new THREE.Mesh(new THREE.BoxGeometry(8,4.4,9),new THREE.MeshStandardMaterial({map:plaster,color:C(0xf2ece4),roughness:.95,side:THREE.BackSide}));room.position.set(0,8.6,fz-4.8);room.receiveShadow=true;G.add(room);
  const wood=cardTex((x,w,h)=>{const rows=8,pw=w/rows;for(let r=0;r<rows;r++){let y=-Math.random()*h;while(y<h){const ln=h*(.35+Math.random()*.4);const t=Math.random();x.fillStyle=`rgb(${118+t*40|0},${78+t*28|0},${48+t*18|0})`;x.fillRect(r*pw,y,pw,ln);for(let g=0;g<26;g++){x.strokeStyle=`rgba(${40+Math.random()*30|0},${24+Math.random()*16|0},12,${.08+Math.random()*.14})`;x.lineWidth=.6+Math.random()*1.4;x.beginPath();const gx=r*pw+Math.random()*pw;x.moveTo(gx,y);for(let k=0;k<=12;k++)x.lineTo(gx+Math.sin(k*.9+g)*2.5,y+ln*k/12);x.stroke()}x.fillStyle="rgba(20,12,6,.55)";x.fillRect(r*pw,y,pw,2);y+=ln}x.fillStyle="rgba(20,12,6,.6)";x.fillRect(r*pw,0,2,h)}},1024,1024);wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(4,4.4);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(8,9),new THREE.MeshStandardMaterial({map:wood,roughness:.42,metalness:.05}));floor.rotation.x=-Math.PI/2;floor.position.set(0,fl+.005,fz-4.8);floor.receiveShadow=true;G.add(floor);
  const rug=cardTex((x,w,h)=>{x.fillStyle="#3c4650";x.fillRect(0,0,w,h);x.strokeStyle="#c9b48a";x.lineWidth=10;x.strokeRect(26,26,w-52,h-52);x.lineWidth=3;x.strokeRect(48,48,w-96,h-96);for(let i=0;i<14000;i++){x.fillStyle=Math.random()<.5?"rgba(0,0,0,.06)":"rgba(255,255,255,.04)";x.fillRect(Math.random()*w,Math.random()*h,2,2)}},512,384);
  const rg=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.5),new THREE.MeshStandardMaterial({map:rug,roughness:1}));rg.rotation.x=-Math.PI/2;rg.position.set(0,fl+.012,fz-6.9);rg.receiveShadow=true;G.add(rg);
  const city=cardTex((x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#070b18");g.addColorStop(.62,"#1b2a4a");g.addColorStop(1,"#3a3f5c");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="rgba(255,255,255,.8)";for(let i=0;i<70;i++)x.fillRect(Math.random()*w,Math.random()*h*.45,1.5,1.5);x.fillStyle="#f3f0e2";x.beginPath();x.arc(w*.78,h*.18,22,0,7);x.fill();
    for(let layer=0;layer<3;layer++){let bx2=-20;while(bx2<w){const bw=40+Math.random()*90,bh=h*(.25+Math.random()*.45)*(1-layer*.18);const y=h-bh;x.fillStyle=["#121a2c","#0d1322","#080c16"][layer];x.fillRect(bx2,y,bw,bh);for(let wy=y+10;wy<h-6;wy+=12)for(let wx=bx2+6;wx<bx2+bw-6;wx+=10)if(Math.random()<.32){x.fillStyle=Math.random()<.8?`rgba(255,${190+Math.random()*50|0},${110+Math.random()*60|0},${.5+layer*.15})`:"rgba(180,210,255,.6)";x.fillRect(wx,wy,5,6)}bx2+=bw+Math.random()*12}}
    const hz=x.createLinearGradient(0,h*.6,0,h);hz.addColorStop(0,"rgba(255,170,110,0)");hz.addColorStop(1,"rgba(255,170,110,.18)");x.fillStyle=hz;x.fillRect(0,0,w,h)},1024,512);
  const wv=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.2),new THREE.MeshBasicMaterial({map:city,toneMapped:false,color:C(0x9aa4c0)}));wv.position.set(0,fl+2.35,bz+.02);G.add(wv);
  const frM=SMs(0x2b2622,.5);bx(3.8,.08,.12,frM,0,fl+1.22,bz+.06);bx(3.8,.08,.12,frM,0,fl+3.48,bz+.06);[-1.86,0,1.86].forEach(x=>bx(.07,2.3,.1,frM,x,fl+2.35,bz+.06));bx(4,.06,.3,SMs(0xe8e1d6,.6),0,fl+1.17,bz+.14);
  const curM=new THREE.MeshStandardMaterial({color:C(0xe9dfcf),roughness:1,side:THREE.DoubleSide,transparent:true,opacity:.92});[-2.25,2.25].forEach(x=>{const cg=new THREE.PlaneGeometry(.75,2.9,24,1);const ps=cg.attributes.position;for(let i=0;i<ps.count;i++)ps.setZ(i,Math.sin(ps.getX(i)*26)*.05);cg.computeVertexNormals();const c2=new THREE.Mesh(cg,curM);c2.position.set(x,fl+2.2,bz+.2);G.add(c2)});bx(5.2,.04,.04,SMs(0x222222,.4,.6),0,fl+3.68,bz+.22);
  const moon=new THREE.PointLight(C(0x8fa6d8),0,7,PD);moon.position.set(0,fl+2.4,bz+.6);G.add(moon);L2.push([moon,1.1]);
  const shelfM=SMs(0x6b4a33,.6);const sx=-3.1;bx(1.2,2.6,.36,shelfM,sx,fl+1.3,bz+.2);
  for(let r=0;r<4;r++){const y=fl+.18+r*.62;bx(1.1,.03,.34,SMs(0x7a5639,.6),sx,y,bz+.24);let x0=sx-.5;while(x0<sx+.45){const bw2=.04+Math.random()*.06,bh2=.3+Math.random()*.2;const cc=[0x8c2f2a,0x2f4f6f,0xd8c9a8,0x3f5a3a,0x1f1f24,0xb7843c,0x5d3a5a][Math.random()*7|0];const bk=bx(bw2,bh2,.22,SMs(cc,.8),x0+bw2/2,y+.015+bh2/2,bz+.27);if(Math.random()<.15)bk.rotation.z=.15;x0+=bw2+.004}}
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(.22,.17,.42,20),SMs(0xc9c2b6,.5));pot.position.set(3.25,fl+.21,bz+.6);pot.castShadow=true;G.add(pot);
  const leafM=new THREE.MeshStandardMaterial({color:C(0x5c9a48),roughness:.6,side:THREE.DoubleSide});const lg=new THREE.PlaneGeometry(.11,.5,1,4);{const ps=lg.attributes.position;for(let i=0;i<ps.count;i++){const y=ps.getY(i)+.25;ps.setX(i,ps.getX(i)*Math.sin(Math.min(1,y/.5)*Math.PI)*1.2);ps.setZ(i,y*y*.5)}lg.translate(0,.25,0);lg.computeVertexNormals()}for(let i=0;i<46;i++){const lf=new THREE.Mesh(lg,leafM);lf.position.set(3.25,fl+.4+Math.random()*.6,bz+.6);lf.rotation.set(rnd(-.9,.9),rnd(0,6.3),rnd(-.9,.9));lf.scale.setScalar(rnd(.8,1.5));lf.castShadow=true;G.add(lf)}
  const art=cardTex((x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,"#e9a15f");g.addColorStop(1,"#3b5d8a");x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle="rgba(15,18,28,.85)";x.beginPath();x.moveTo(0,h);for(let i=0;i<=10;i++)x.lineTo(i*w/10,h*(.55+Math.sin(i*1.7)*.1));x.lineTo(w,h);x.fill();x.fillStyle="#f6e7c8";x.beginPath();x.arc(w*.65,h*.32,28,0,7);x.fill()},300,400);
  bx(.9,1.2,.04,SMs(0x1c1c1c,.5),3.96,fl+2.3,fz-6.5,-Math.PI/2);const ap=new THREE.Mesh(new THREE.PlaneGeometry(.78,1.06),new THREE.MeshStandardMaterial({map:art,roughness:.7}));ap.position.set(3.93,fl+2.3,fz-6.5);ap.rotation.y=-Math.PI/2;G.add(ap);
  const deskM=new THREE.MeshStandardMaterial({map:wood,color:C(0xcaa27e),roughness:.5});const dk=bx(2.8,.05,1.15,deskM,0,fl+.78,fz-7.6);
  const mtl=SMs(0x1b1b1d,.35,.7);[[-1.3,-.5],[1.3,-.5],[-1.3,.5],[1.3,.5]].forEach(([x,z])=>bx(.05,.76,.05,mtl,x,fl+.38,fz-7.6+z));
  const scr=cardTex((x,w,h)=>{x.fillStyle="#0e1220";x.fillRect(0,0,w,h);x.fillStyle="#161b2e";x.fillRect(0,0,w,26);["#ff5f57","#febc2e","#28c840"].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(18+i*18,13,5,0,7);x.fill()});const L=["const journey = {","  stack: ['React', 'Next.js'],","  next: 'your project',","};"];x.font="500 30px ui-monospace, monospace";L.forEach((l,i)=>{x.fillStyle=["#c792ea","#7fdbca","#c3e88d","#c3c7d9"][i];x.fillText(l,40,90+i*48)});x.fillStyle="#c3c7d9";x.fillRect(40,90+4*48-24,14,28)},640,360);
  bx(1.5,.88,.04,SMs(0x0b0b0c,.3,.4),0,fl+1.36,fz-7.98);const ms=new THREE.Mesh(new THREE.PlaneGeometry(1.44,.82),new THREE.MeshBasicMaterial({map:scr,toneMapped:false}));ms.position.set(0,fl+1.36,fz-7.955);G.add(ms);
  bx(.06,.42,.06,mtl,0,fl+1.0,fz-8.02);bx(.36,.02,.22,mtl,0,fl+.815,fz-7.98);
  bx(.95,.025,.3,SMs(0x2a2a2e,.6),0,fl+.817,fz-7.45);bx(.07,.025,.11,SMs(0x2a2a2e,.6),.62,fl+.817,fz-7.45);
  const mug=new THREE.Mesh(new THREE.CylinderGeometry(.045,.04,.1,16),SMs(0xf1ede6,.4));mug.position.set(-.75,fl+.855,fz-7.35);mug.castShadow=true;G.add(mug);
  const lb=bx(.16,.02,.16,mtl,-1.12,fl+.815,fz-7.85);const a1=bx(.025,.5,.025,mtl,-1.12,fl+1.05,fz-7.85);a1.rotation.z=-.25;const a2=bx(.025,.4,.025,mtl,-.98,fl+1.38,fz-7.82);a2.rotation.z=.9;
  const lamp=new THREE.Mesh(new THREE.ConeGeometry(.1,.16,20,1,true),SMs(0x1d1d1d,.4,.5));lamp.material.side=THREE.DoubleSide;lamp.position.set(-.82,fl+1.46,fz-7.8);lamp.rotation.z=.7;G.add(lamp);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.035,12,8),new THREE.MeshBasicMaterial({color:C(0xffd9a8).multiplyScalar(3),toneMapped:false}));bulb.position.set(-.79,fl+1.42,fz-7.8);G.add(bulb);
  roomLight=new THREE.PointLight(C(0xffc48a),0,6,PD);roomLight.position.set(-.75,fl+1.35,fz-7.6);G.add(roomLight);
  const mg=new THREE.PointLight(C(0x7fa8ff),0,3.5,PD);mg.position.set(0,fl+1.35,fz-7.5);G.add(mg);G.userData.mg=mg;
  const pend=new THREE.Mesh(new THREE.CylinderGeometry(.06,.32,.24,24,1,true),SMs(0x1d1d1d,.5,.4));pend.material.side=THREE.DoubleSide;pend.position.set(.2,fl+3.75,fz-6.6);G.add(pend);bx(.01,.5,.01,mtl,.2,fl+4.1,fz-6.6);
  const pb=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),new THREE.MeshBasicMaterial({color:C(0xffe2b8).multiplyScalar(2.4),toneMapped:false}));pb.position.set(.2,fl+3.66,fz-6.6);G.add(pb);
  const fil=new THREE.PointLight(C(0xffe0bd),0,6,PD);fil.position.set(0,fl+2.1,fz-4.6);G.add(fil);L2.push([fil,.9]);const pl=new THREE.PointLight(C(0xffd6a6),0,9,PD);pl.position.set(.2,fl+3.5,fz-6.6);G.add(pl);L2.push([pl,1.6]);
  const chM=SMs(0x26282e,.85),chP=SMs(0x18181a,.35,.6),ch=new THREE.Group();ch.position.set(0,fl,fz-6.62);G.add(ch);
  const cp=(m,w,h,d,x,y,z,rx,ry)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.set(rx||0,ry||0,0);q.castShadow=true;ch.add(q);return q};
  cp(chM,.56,.09,.54,0,.5,0);cp(chM,.52,.62,.08,0,.95,.26,-.1);cp(chP,.05,.36,.05,0,.27,0);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;cp(chP,.04,.035,.34,Math.sin(a)*.15,.08,Math.cos(a)*.15,0,a)}
  [-.3,.3].forEach(x=>{cp(chP,.04,.2,.04,x,.62,.02);cp(chM,.06,.04,.3,x,.73,.02)});

}

const ground2=plane(900,300,groundM,0,-.01,-245,S);const ground3=plane(900,220,groundM,0,-.01,-617,S);

let posCurve,lookCurve;
const buildCurves=()=>{posCurve=new THREE.CatmullRomCurve3(JOURNEY.cam.map(k=>V(...k[1])),false,"centripetal");lookCurve=new THREE.CatmullRomCurve3(JOURNEY.cam.map(k=>V(...k[2])),false,"centripetal")};
buildCurves();
const curveAt=(p,cur,out)=>{const K=JOURNEY.cam;let i=0;while(i<K.length-2&&p>K[i+1][0])i++;const t=Math.min(1,Math.max(0,(p-K[i][0])/(K[i+1][0]-K[i][0])));const e=t*t*(3-2*t);return cur.getPoint((i+(t*.35+e*.65))/(K.length-1),out)};
const lerpKeys=(K,p)=>{if(p<=K[0][0])return K[0][1];for(let i=0;i<K.length-1;i++){if(p<=K[i+1][0]){const t=(p-K[i][0])/(K[i+1][0]-K[i][0]);const e=t*t*(3-2*t);return K[i][1]+(K[i+1][1]-K[i][1])*e}}return K[K.length-1][1]};
const moods=JOURNEY.moods.map(m=>({p:m[0],top:C(m[1]),hor:C(m[2]),fog:C(m[3]),ground:C(m[4]),bld:C(m[5]),sun:C(m[6]),sunI:m[7]}));
const M={top:new THREE.Color(),hor:new THREE.Color(),fog:new THREE.Color(),ground:new THREE.Color(),bld:new THREE.Color(),sun:new THREE.Color(),sunI:2};
const mood=p=>{let i=0;while(i<moods.length-2&&p>moods[i+1].p)i++;const a=moods[i],b=moods[i+1];let t=Math.min(1,Math.max(0,(p-a.p)/(b.p-a.p)));t=t*t*(3-2*t);["top","hor","fog","ground","bld","sun"].forEach(k=>M[k].copy(a[k]).lerp(b[k],t));M.sunI=a.sunI+(b.sunI-a.sunI)*t};

let dbgObj=null;
if(DEBUG){window.__dbg={S,cam,nameG,groups,R,A,AUTO,pc:posCurve,ca:curveAt};const mk=(cur,col)=>{const g=new THREE.BufferGeometry().setFromPoints(cur.getPoints(600));return new THREE.Line(g,new THREE.LineBasicMaterial({color:col,depthTest:false}))};dbgObj=new THREE.Group();dbgObj.add(mk(posCurve,0xff00aa),mk(lookCurve,0x00ccff));S.add(dbgObj);$("#dbg").style.display="block"}

const steps=[buildHero,buildTunnel,buildAbout,buildExp,buildSkills,buildLink,buildClouds,buildContact,buildEnd];

const mkPost=()=>{
  const gl2=true;
  const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
  const rt=(ms,depth)=>{const pr=Object.assign({},o,{depthBuffer:!!depth});return ms&&gl2?new THREE.WebGLRenderTarget(1,1,Object.assign({samples:4},pr)):new THREE.WebGLRenderTarget(1,1,pr)};
  const main=rt(true,true),refl=rt(false,true),brt=rt(),grt=rt(),sbA=rt(),sbB=rt(),lv=[0,1,2,3,4].map(()=>[rt(),rt()]);
  const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
  const VS="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const sm=(f,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
  const bright=sm("uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.2,l),1.);}",{t:{value:null},th:{value:1.1}});
  const blur=sm("uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}",{t:{value:null},d:{value:new THREE.Vector2()}});
  const god=sm("uniform sampler2D t;uniform vec2 sp;varying vec2 vUv;void main(){vec2 dl=(vUv-sp)/48.;vec2 uv=vUv;float il=1.;vec3 c=vec3(0.);for(int i=0;i<48;i++){uv-=dl;c+=texture2D(t,uv).rgb*il;il*=.962;}gl_FragColor=vec4(c/48.,1.);}",{t:{value:null},sp:{value:new THREE.Vector2(.5,.5)}});
  const comp=sm(`uniform sampler2D t,b0,b1,b2,b3,b4,g,sb;uniform float ex,bs,tm,gr,ca,gk,dof;varying vec2 vUv;
vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.432951)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.076,.0284),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=ex/.6;return clamp(O*fit(I*c),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 dc=vUv-.5;float r2=dot(dc,dc);vec3 c=vec3(texture2D(t,vUv-dc*ca).r,texture2D(t,vUv).g,texture2D(t,vUv+dc*ca).b);
vec3 bl=texture2D(b0,vUv).rgb*.6+texture2D(b1,vUv).rgb*.7+texture2D(b2,vUv).rgb*.8+texture2D(b3,vUv).rgb*.9+texture2D(b4,vUv).rgb;
c=mix(c,texture2D(sb,vUv).rgb,smoothstep(.16,.5,r2)*dof);c=aces(c+bl*bs+texture2D(g,vUv).rgb*gk);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
c=mix(c,c*c*(3.-2.*c),.26);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.12);c*=1.-smoothstep(.14,.62,r2)*.32;c+=(h(vUv*731.+tm)-.5)*gr;gl_FragColor=vec4(c,1.);}`,{t:{value:main.texture},b0:{value:lv[0][0].texture},b1:{value:lv[1][0].texture},b2:{value:lv[2][0].texture},b3:{value:lv[3][0].texture},b4:{value:lv[4][0].texture},g:{value:grt.texture},sb:{value:sbB.texture},gk:{value:0},dof:{value:.55},ex:{value:1},bs:{value:.5},tm:{value:0},gr:{value:.03},ca:{value:.0015}});
  const pass=(m,tgt)=>{quad.material=m;R.setRenderTarget(tgt);R.render(qs,qc)};
  const mCam=new THREE.PerspectiveCamera(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),texM=new THREE.Matrix4();
  const hgt=-.6,clip=[new THREE.Plane(new THREE.Vector3(0,1,0),-hgt+.02)];const _d=new THREE.Vector3(),_t=new THREE.Vector3();
  let useRefl=true,slow=0;
  const reflU={tRefl:{value:refl.texture},texM:{value:texM},rs:{value:1},wt:{value:0}};
  return{reflU,
    size(w,h){const pr=R.getPixelRatio();const W2=Math.max(1,Math.round(w*pr)),H2=Math.max(1,Math.round(h*pr));main.setSize(W2,H2);refl.setSize(W2>>1,H2>>1);brt.setSize(W2>>1,H2>>1);grt.setSize(Math.max(1,W2>>1),Math.max(1,H2>>1));sbA.setSize(Math.max(1,W2>>2),Math.max(1,H2>>2));sbB.setSize(Math.max(1,W2>>2),Math.max(1,H2>>2));lv.forEach((q,i)=>{const sc=1<<(i+1);q[0].setSize(Math.max(1,W2/sc|0),Math.max(1,H2/sc|0));q[1].setSize(Math.max(1,W2/sc|0),Math.max(1,H2/sc|0))})},
    render(t,dt,hide,rs,gr){
      slow=dt>.034?slow+dt:Math.max(0,slow-dt*.5);if(slow>2.5)useRefl=false;reflU.rs.value=useRefl?rs:0;reflU.wt.value=t;
      if(reflU.rs.value>.01){cam.updateMatrixWorld();_d.set(0,0,-1).applyQuaternion(cam.quaternion);mCam.position.copy(cam.position);mCam.position.y=2*hgt-mCam.position.y;_t.copy(cam.position).add(_d);_t.y=2*hgt-_t.y;mCam.up.set(0,1,0).applyQuaternion(cam.quaternion);mCam.up.y*=-1;mCam.lookAt(_t);mCam.projectionMatrix.copy(cam.projectionMatrix);mCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);mCam.updateMatrixWorld();mCam.matrixWorldInverse.copy(mCam.matrixWorld).invert();
        texM.copy(bias).multiply(mCam.projectionMatrix).multiply(mCam.matrixWorldInverse);
        hide.forEach(m=>m.visible=false);R.clippingPlanes=clip;R.setRenderTarget(refl);R.render(S,mCam);R.clippingPlanes=[];hide.forEach(m=>m.visible=true)}
      R.setRenderTarget(main);R.render(S,cam);
      bright.uniforms.t.value=main.texture;pass(bright,brt);
      lv.forEach((q,i)=>{const src=i?lv[i-1][0]:brt;blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(1/q[1].width,0);pass(blur,q[1]);blur.uniforms.t.value=q[1].texture;blur.uniforms.d.value.set(0,1/q[0].height);pass(blur,q[0])});
      if(gr&&gr.k>.01){god.uniforms.t.value=brt.texture;god.uniforms.sp.value.set(gr.x,gr.y);pass(god,grt)}comp.uniforms.gk.value=gr?gr.k:0;
      blur.uniforms.t.value=main.texture;blur.uniforms.d.value.set(2/sbA.width,0);pass(blur,sbA);blur.uniforms.t.value=sbA.texture;blur.uniforms.d.value.set(0,2/sbB.height);pass(blur,sbB);
      comp.uniforms.ex.value=R.toneMappingExposure;comp.uniforms.tm.value=t%10;pass(comp,null)}}};
let post=null;if(!mob){try{post=mkPost()}catch(e){post=null}}
if(post){R.toneMapping=THREE.NoToneMapping;skyU.sg.value=1;
  seaM.onBeforeCompile=sh=>{Object.assign(sh.uniforms,post.reflU);
    sh.vertexShader=sh.vertexShader.replace("void main() {","uniform mat4 texM;varying vec4 vRP;varying vec3 vWP;\nvoid main() {").replace("#include <project_vertex>","#include <project_vertex>\nvRP=texM*modelMatrix*vec4(transformed,1.);vWP=(modelMatrix*vec4(transformed,1.)).xyz;");
    sh.fragmentShader=sh.fragmentShader.replace("void main() {","uniform sampler2D tRefl;uniform float rs,wt;varying vec4 vRP;varying vec3 vWP;\nvoid main() {").replace("#include <tonemapping_fragment>",`{vec2 ru=vRP.xy/vRP.w;float w1=sin(vWP.z*1.7+wt*1.3)*.6+sin(vWP.x*.9-wt*.8)*.4+sin((vWP.x+vWP.z)*3.1+wt*2.1)*.25;ru+=vec2(w1*.004,w1*.006);
vec3 rc=vec3(0.);float ws=0.;for(int k=-3;k<=3;k++){float f=float(k)/3.;float w=1.-abs(f)*.6;rc+=texture2D(tRefl,ru+vec2(0.,f*.012)).rgb*w;ws+=w;}rc/=ws;
float fr=.08+.92*pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,rc,rs*clamp(fr*1.15,0.,.9));float spk=pow(max(0.,sin(vWP.x*6.3+wt*2.2+w1*2.)*sin(vWP.z*8.7-wt*1.6)),30.);gl_FragColor.rgb+=spk*rs*vec3(1.,.86,.72)*.9;}
#include <tonemapping_fragment>`)};seaM.needsUpdate=true}
const CAR_V=18830,CAR_I=57162;
const loadCar=async()=>{try{const TL2=new THREE.TextureLoader();const tex=(f,srgb)=>new Promise((res,rej)=>TL2.load("/journey/model/"+f,t=>{t.flipY=false;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;res(t)},undefined,rej));
  const [txt,d,orm,n]=await Promise.all([fetch("/journey/model/car.bin").then(r=>{if(!r.ok)throw new Error("car");return r.arrayBuffer()}),tex("c-d.jpg",true),tex("c-orm.jpg"),tex("c-n.jpg")]);
  const b=txt;
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(b,0,CAR_V*3),3));g.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(b,CAR_V*12,CAR_V*3),3));const uvA=new THREE.BufferAttribute(new Float32Array(b,CAR_V*24,CAR_V*2),2);g.setAttribute("uv",uvA);g.setIndex(new THREE.BufferAttribute(new Uint32Array(b,CAR_V*32,CAR_I),1));
  const m=new THREE.MeshStandardMaterial({map:d,aoMap:orm,roughnessMap:orm,metalnessMap:orm,normalMap:n,envMapIntensity:.45,color:new THREE.Color(.78,.78,.78)});
  const me=new THREE.Mesh(g,m);me.scale.setScalar(2.05);me.position.y=.315*2.05;me.rotation.y=CAR_ROT;me.castShadow=true;me.receiveShadow=true;
  AUTO.body.children.forEach(c=>c.visible=false);AUTO.body.add(me);AUTO.real=me}catch(e){}tick()};
const CAR_ROT=Math.PI;
const getPacked=async n=>{try{const r=await fetch("/journey/model/"+n+".bin");if(r.ok){const ab=await r.arrayBuffer();if(ab.byteLength>8&&new DataView(ab).getUint32(0,true)<ab.byteLength)return ab}}catch(e){}const r2=await fetch("/journey/model/"+n+".txt");if(!r2.ok)throw new Error(n);return r2.text()};if(!FLAT)headP=getPacked("head").catch(()=>null);
const buildPacked=txt=>{let u8;if(typeof txt==="string"){const raw=atob(txt.trim());u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i)}else u8=new Uint8Array(txt);const b=u8.buffer;const hl=new DataView(b).getUint32(0,true);const J=JSON.parse(new TextDecoder().decode(u8.subarray(4,4+hl)));const B=4+hl;
  const mats=J.mats.map(m=>{const c=m.c;const mt=new THREE.MeshStandardMaterial({color:new THREE.Color(c[0],c[1],c[2]),roughness:m.r,metalness:m.mt,envMapIntensity:.5});if(m.e)mt.emissive=new THREE.Color(...m.e);if(m.b){mt.transparent=true;mt.opacity=c[3];mt.depthWrite=false}return mt});
  const mk=i=>{const n=J.nodes[i],o=new THREE.Group();o.name=n.name||"";if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);
    if(n.mesh!=null){const d=J.meshes[n.mesh],g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Int16Array(b,B+d.p,d.v*3),3,true));if(d.no!=null)g.setAttribute("normal",new THREE.BufferAttribute(new Int8Array(b,B+d.no,d.v*3),3,true));let mt=mats[d.m];if(d.co!=null){g.setAttribute("color",new THREE.BufferAttribute(new Uint8Array(b,B+d.co,d.v*3),3,true));mt=mt.clone();mt.vertexColors=true}g.setIndex(new THREE.BufferAttribute(d.i32?new Uint32Array(b,B+d.i,d.ic):new Uint16Array(b,B+d.i,d.ic),1));if(d.no==null)g.computeVertexNormals();
      const me=new THREE.Mesh(g,mt);me.position.fromArray(d.c);me.scale.fromArray(d.s);me.castShadow=!mt.transparent;me.receiveShadow=true;o.add(me)}
    (n.children||[]).forEach(c=>o.add(mk(c)));return o};
  const root=new THREE.Group();J.roots.forEach(i=>root.add(mk(i)));return root};
const loadAvatar=async()=>{try{const root=buildPacked(await getPacked("avatar"));let hd=null,bd=null;root.traverse(o=>{if(o.name==="Head")hd=o;if(o.name==="Body")bd=o});
  root.traverse(o=>{if(o.material)useEnv(o.material)});A.parts=A.g.children.slice();A.g.add(root);A.glb=root;A.glbHead=hd;A.glbBody=bd}catch(e){}};
const loadEnv=async()=>{try{const r=await fetch("/journey/model/sky.png");if(!r.ok)throw new Error("env");const bm=await createImageBitmap(await r.blob(),{premultiplyAlpha:"none",colorSpaceConversion:"none"});const t=new THREE.Texture(bm);t.colorSpace=THREE.NoColorSpace;t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;const hrt=new THREE.WebGLRenderTarget(bm.width,bm.height,{type:THREE.HalfFloatType,depthBuffer:false});const hq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{t:{value:t}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"uniform sampler2D t;varying vec2 vUv;void main(){vec4 v=texture2D(t,vUv);gl_FragColor=vec4(v.rgb*exp2(v.a*255.-128.),1.);}",depthTest:false,depthWrite:false}));const hs=new THREE.Scene();hs.add(hq);const prt=R.getRenderTarget();R.setRenderTarget(hrt);R.render(hs,new THREE.OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(prt);hrt.texture.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(R);const rtx=pm.fromEquirectangular(hrt.texture);S.environment=rtx.texture;t.dispose();hrt.dispose();hq.geometry.dispose();hq.material.dispose();pm.dispose()}catch(e){}tick()};
loader.total=steps.length+3+2+2;
const fontsReady=Promise.all([`300 100px ${FONT}`,`200 100px ${FONT}`,`500 40px ${F_INTER}`,`600 40px ${F_INTER}`].map(f=>document.fonts?document.fonts.load(f).catch(()=>{}):Promise.resolve())).then(()=>{tick();tick()});
let built=false,started=false,introT0=0;const cinePos=new THREE.CatmullRomCurve3([V(-78,40,96),V(-42,22,58),V(-8,9,30),V(0,1.9,6.5)]),cineLook=new THREE.CatmullRomCurve3([V(10,2,-90),V(6,4,-70),V(2,4,-45),V(0,3.6,-30)]);
const useEnv=m=>{if(S.environment&&m.isMeshStandardMaterial&&!m.envMap){m.envMap=S.environment;m.needsUpdate=true}};
const runBuild=async()=>{for(const s of steps){await new Promise(r=>setTimeout(r,30));try{s()}catch(e){console.error(e)}tick()}await Promise.all([loadEnv(),loadCar()]);loadAvatar();S.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial){useEnv(o.material);if(o!==AUTO.real)o.material.envMapIntensity=o.material===seaM?.8:.16}});built=true;resize();R.compile(S,cam)};
fontsReady.then(runBuild);

let W=innerWidth,H=innerHeight,isMob=W<760;
const resize=()=>{W=innerWidth;H=innerHeight;isMob=W<760;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=isMob?58:45;cam.updateProjectionMatrix();nameG.scale.setScalar(Math.min(1,cam.aspect*1.15+.08));if(post)post.size(W,H)};
addEventListener("resize",resize);resize();

let mx=0,my=0,pmx=0,pmy=0,cx=-200,cy=-200,ccx=-200,ccy=-200;const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
addEventListener("pointermove",e=>{mx=e.clientX/W*2-1;my=e.clientY/H*2-1;cx=e.clientX;cy=e.clientY},{passive:true});
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
const openUrl=u=>{const a=document.createElement("a");a.href=u;if(/^https?:/.test(u)){a.target="_blank";a.rel="noopener noreferrer"}document.body.appendChild(a);a.click();a.remove()};
let hoverCard=null,hoverIcon=null;
cv.addEventListener("click",e=>{if(hoverCard)openUrl(hoverCard.url);else if(hoverIcon)openUrl(hoverIcon.url)});
const pick=()=>{ptr.set(mx,-my);ray.setFromCamera(ptr,cam);hoverCard=null;hoverIcon=null;if(groups.clouds.visible&&pS>.66&&pS<.8){const hits=ray.intersectObjects(cards.flatMap(c=>c.hit),false);if(hits.length)hoverCard=cards.find(c=>c.hit.includes(hits[0].object))}
  if(!hoverCard&&groups.contact.visible&&pS>.82){const hits=ray.intersectObjects(icons.map(i=>i.m),false);if(hits.length)hoverIcon=icons.find(i=>i.m===hits[0].object)}cv.style.cursor=hoverCard||hoverIcon?"pointer":"";cv.style.pointerEvents="auto"};

const start=()=>{started=true;root.classList.remove("locked");$("#loader").classList.add("gone");setSound(true);scrollTo(0,0);setTimeout(()=>$("#loader").style.display="none",1100)};
$("#startBtn").addEventListener("click",start);

let lastJk=-1,rcarT=-1;const rcar=$("#rcar"),plis=$$(".plist>li");const jobsLi=$$("#jobs li"),groupsLi=$$("#groups li"),words=$$("#wtxt .wd"),wtxtEl=$("#wtxt"),curEl=$("#cur"),dbg=$("#dbg"),fade=$("#fade");
let pS=0,last=performance.now(),looping=false,orbit=null,ldDone=false;
const P=new THREE.Vector3(),Lk=new THREE.Vector3(),tmp=new THREE.Vector3(),sunOff=V(-26,22,-30);
if(DEBUG){let drag=null;orbit={on:false,th:0,ph:.4,r:30};addEventListener("keydown",e=>{if(e.key==="o")orbit.on=!orbit.on});cv.addEventListener("pointerdown",e=>{if(orbit.on)drag={x:e.clientX,y:e.clientY}});addEventListener("pointerup",()=>drag=null);addEventListener("pointermove",e=>{if(drag){orbit.th-=(e.clientX-drag.x)*.006;orbit.ph=Math.max(-.2,Math.min(1.4,orbit.ph+(e.clientY-drag.y)*.004));drag={x:e.clientX,y:e.clientY}}});addEventListener("wheel",e=>{if(orbit.on){orbit.r=Math.max(4,orbit.r+e.deltaY*.03)}},{passive:true})}

const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const loop=now=>{requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
  if(!ldDone){const target=Math.round(loader.done/loader.total*100);loader.shown+=Math.max(.6,(target-loader.shown)*.12)*(target>loader.shown?1:0);loader.shown=Math.min(target,loader.shown);cnt.textContent=String(Math.floor(loader.shown)).padStart(3,"0");document.documentElement.style.setProperty("--lp",loader.shown+"%");
    if(loader.shown>=100&&built){ldDone=true;const r=ldAuto.getBoundingClientRect();ldAuto.style.setProperty("--x",r.left+180+"px");ldAuto.classList.add("off");$("#count").classList.add("gone");sayHello().then(cineIntro).then(()=>{$("#loader").classList.add("sunset");showHead();ldStart.classList.add("on");$("#startBtn").focus()})}}
  if(!built)return;
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);const p=Math.min(1,Math.max(0,scrollY/max));
  pS+=(p-pS)*(1-Math.exp(-dt*5.5));if(Math.abs(p-pS)<1e-5)pS=p;
  Object.entries(VIS).forEach(([k,r])=>groups[k].visible=pS>=r[0]&&pS<=r[1]);
  mood(pS);skyU.top.value.copy(M.top);skyU.hor.value.copy(M.hor);S.fog.color.copy(M.fog);
  bldM.color.copy(M.bld);facM.color.copy(M.bld);gateM.color.copy(M.bld);stoneM.color.copy(M.bld).multiply(GRT);groundM.color.copy(M.bld).multiply(GRT);roadM.color.copy(M.bld);seaM.color.copy(SEA).lerp(M.top,.25).lerp(M.hor,.12);
  mats.forEach(([m,k])=>m.color.copy(M.bld).multiplyScalar(k));
  hemi.color.copy(M.top).lerp(M.hor,.5).lerp(WHT,.25);hemi.groundColor.copy(M.bld).multiplyScalar(.6);hemi.intensity=(.55+M.sunI*.18)*(S.environment?.6:1)*LI;sun.color.copy(M.sun);sun.intensity=M.sunI*LI;skyU.sunCol.value.copy(M.sun);
  const fogFar=pS>.47&&pS<.6?150:pS>.9?120:300;S.fog.far+=(fogFar-S.fog.far)*.05;S.fog.near=S.fog.far*.18;
  curveAt(pS,posCurve,P);curveAt(pS,lookCurve,Lk);
  pmx+=(mx-pmx)*(1-Math.exp(-dt*3));pmy+=(my-pmy)*(1-Math.exp(-dt*3));
  if(orbit&&orbit.on){cam.position.set(Lk.x+Math.sin(orbit.th)*Math.cos(orbit.ph)*orbit.r,Lk.y+Math.sin(orbit.ph)*orbit.r,Lk.z+Math.cos(orbit.th)*Math.cos(orbit.ph)*orbit.r);cam.lookAt(Lk)}
  else if(!started&&introT0>0){let u=Math.min(1,Math.max(0,(t-introT0)/(reduceM?.01:7)));u=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;cinePos.getPointAt(u,cam.position);cineLook.getPointAt(u,tmp);cam.lookAt(tmp)}
  else{cam.position.copy(P);if(fine&&!isMob){tmp.set(pmx*.55,-pmy*.3,0).applyQuaternion(cam.quaternion);cam.position.add(tmp)}cam.lookAt(Lk)}
  const ox=isMob?0:lerpKeys(JOURNEY.offset,pS);if(isMob)cam.setViewOffset(W,H,0,H*.14*ss(.15,.2,pS)*(1-ss(.9,.93,pS)),W,H);else cam.setViewOffset(W,H,-W*ox,0,W,H);
  sky.position.copy(cam.position);
  sun.position.copy(Lk).add(sunOff);sun.target.position.copy(Lk);skyU.sunDir.value.copy(sunOff).normalize();
  if(pS<.12){skyU.sunDir.value.set(-.15,.05,-1)}
  const sc=ss(.012,.075,pS);scatter.forEach(s=>{s.l.position.copy(s.base).addScaledVector(s.dir,sc);s.l.rotation.set(s.rot.x*sc,s.rot.y*sc,s.rot.z*sc);s.l.children.forEach(m=>m.material.opacity=1-sc)});
  nameG.position.y=12.5+Math.sin(t*.6)*.15;
  if(groups.hero.userData.neck)groups.hero.userData.neck.opacity=.9;
  if(groups.tunnel.visible){tunL.forEach(L=>{const d=P.z-L.z;const rT=ss(30,14,d);const pT=ss(7,-.5,d),sg=L.x<0?-1:1;L.outer.position.x=L.x+sg*pT*(3.9-Math.abs(L.x))*.8;L.outer.rotation.y=-sg*pT*1.1;L.r+=(rT-L.r)*(1-Math.exp(-dt*6));L.inner.rotation.x=-Math.PI/2*(1-L.r);
      let hT=0,sx=0;if(fine&&!isMob&&L.r>.6){tmp.set(0,L.size*.5,0).applyMatrix4(L.inner.matrixWorld).project(cam);const dx=(tmp.x-mx)*cam.aspect,dy=tmp.y+my;const dd=Math.hypot(dx,dy);if(tmp.z<1&&dd<.22){hT=1-dd/.22;sx=Math.sign(dx)}}
      L.h+=(hT-L.h)*(1-Math.exp(-dt*9));L.inner.position.z=L.h*.9;L.inner.rotation.y=L.h*.45*sx;L.inner.rotation.z=L.h*Math.sin(t*9+L.z)*.06;const sc=1+L.h*.14;L.outer.scale.set(sc,sc,sc);
      const pass=ss(9,0,Math.abs(d));L.front.color.copy(TL_COLD).multiplyScalar(1+pass*.35).lerp(TL_HOT,L.h)});
    groups.tunnel.userData.rings.forEach(r=>{const d=P.z-r.z;const on=ss(28,6,d);r.m.color.copy(TL_RING).multiplyScalar(.12+on*(2.2+Math.sin(t*3+r.z)*.25))})}
  wtxtEl.style.setProperty("--px",(-pmx*16).toFixed(1)+"px");wtxtEl.style.setProperty("--py",(-pmy*10).toFixed(1)+"px");
  setAct(pS);
  const wl=ss(.08,.125,pS);words.forEach((w,i)=>w.classList.toggle("on",wl>i/words.length*.85+.04&&pS<.135));
  curEl.style.opacity=started&&fine&&pS<.06?1:0;ccx+=(cx-ccx)*.18;ccy+=(cy-ccy)*.18;curEl.style.transform=`translate(${ccx+18}px,${ccy+18}px)`;
  let pose="stand";A.g.visible=true;
  if(pS<.13){A.g.position.set(1.8,0,.9);A.g.rotation.y=Math.PI+.25}
  else if(pS<.31){A.g.position.set(5.6,0,-160);A.g.rotation.y=.55}
  else if(pS>.9){A.g.position.set(0,6.4,-571.75);A.g.rotation.y=Math.PI;pose="sit"}
  else A.g.visible=false;
  updAvatar(A,t,pose);
  if(A.glb){const st=pose!=="sit";A.glb.visible=true;A.parts.forEach(c=>c.visible=false);A.glb.position.y=st?0:-.2;A.glb.rotation.x=st?0:.06;{if(A.glbHead){A.glbHead.rotation.y=Math.sin(t*.35)*.3;A.glbHead.rotation.x=Math.sin(t*.5)*.03}if(A.glbBody)A.glbBody.scale.y=1+Math.sin(t*1.6)*.006}}
  let ax=8.6,az=-163,ar=0,moving=0;
  if(pS>=.31&&pS<.6){const l=ss(.31,.6,pS);az=Math.min(-186,P.z-11.5);ax=.8+Math.sin(az*.08)*.25;moving=Math.abs(p-pS)*400;ar=Math.cos(az*.08)*.02;AUTO.g.visible=true}
  else if(pS>=.6){ax=1.2;az=-388;AUTO.g.visible=pS<.7}else AUTO.g.visible=pS>.12;
  if(pS>=.285&&pS<.31){const l=ss(.285,.31,pS),u=1-l;ax=8.6*u*u+.8*(1-u*u);az=-163*u*u-332*l*u-186*l*l;const dx=2*u*(.8-8.6),dz=2*u*(-166+163)+2*l*(-186+166);ar=Math.atan2(-dx,-dz)*Math.min(1,l*5);AUTO.g.visible=true;moving=.02}
  AUTO.g.position.set(ax,0,az);AUTO.g.rotation.y=ar;AUTO.body.position.y=moving>.01?Math.sin(t*22)*.012:0;AUTO.wheels.forEach(w=>w.rotation.x-=moving*dt*30);
  if(AUTO.g.visible&&moving>.01&&!reduceM){const n=Math.min(3,1+Math.floor(moving*4));for(let k=0;k<n;k++){const i=dustI++%dustN,q=dustL[i];tmp.set(rnd(-.7,.7),.15,1.9).applyAxisAngle(V(0,1,0),ar).add(AUTO.g.position);dustPos[i*3]=tmp.x;dustPos[i*3+1]=tmp.y;dustPos[i*3+2]=tmp.z;q.life=1;q.vx=rnd(-.4,.4);q.vy=rnd(.3,.8);q.vz=rnd(.6,1.6);dustS[i]=rnd(.6,1)}}
  for(let i=0;i<dustN;i++){const q=dustL[i];if(q.life>0){q.life-=dt/1.4;dustPos[i*3]+=q.vx*dt;dustPos[i*3+1]+=q.vy*dt;dustPos[i*3+2]+=q.vz*dt;dustS[i]+=dt*1.6;dustA[i]=Math.max(0,q.life)*.35}else dustA[i]=0}
  dustG.attributes.position.needsUpdate=true;dustG.attributes.aA.needsUpdate=true;dustG.attributes.aS.needsUpdate=true;dustM.uniforms.col.value.copy(M.ground).lerp(M.hor,.3);
  const trOn=pS>.3&&pS<.6;traffic.forEach((a,i)=>{a.g.visible=trOn;if(!trOn)return;const z=P.z-150+((t*13+i*48)%144);a.g.visible=z<P.z-8;a.g.position.set(-2.75,0,z);a.wheels.forEach(w=>w.rotation.x+=dt*15)});
  flocks.forEach(f=>{const on=f.fi?(pS>.2&&pS<.32):pS<.16;f.g.visible=on;if(!on)return;f.bs.forEach(o=>{const a=o.a+t*.12*o.sp;o.b.position.set(f.cx+Math.cos(a)*o.r,f.cy+o.y+Math.sin(t*.7+o.ph)*.6,f.cz+Math.sin(a)*o.r*.6);o.b.rotation.y=-a;const fl=reduceM?.2:Math.sin(t*9*o.sp+o.ph)*.55;o.L.rotation.z=fl;o.R.rotation.z=-fl})});
  const wmS=groups.skills.userData.win;if(wmS&&groups.skills.visible&&!reduceM&&t-winT>.18){winT=t;const c3=new THREE.Color();for(let k=0;k<3;k++){const i=Math.random()*wmS.count|0;c3.setScalar(Math.random()<.3?.12:rnd(.7,1.1));wmS.setColorAt(i,c3)}wmS.instanceColor.needsUpdate=true}
  if(actx&&soundOn&&t-sndT>.25){sndT=t;const T=actx.currentTime;amb.ocean.gain.setTargetAtTime(1-ss(.1,.18,pS),T,.5);amb.tun.gain.setTargetAtTime(ss(.07,.1,pS)*(1-ss(.19,.23,pS)),T,.5);amb.city.gain.setTargetAtTime((ss(.18,.26,pS)*(1-ss(.58,.64,pS)))*.9,T,.6);amb.wind.gain.setTargetAtTime(ss(.6,.66,pS)*(1-ss(.86,.9,pS)),T,.6);
    if((pS<.14||(pS>.2&&pS<.32))&&t>chirpT){chirpT=t+rnd(3,7);chirp()}}
  let jk=0;if(pS>.31&&pS<.47){jk=MS_Z.findIndex(z=>z<P.z-3);if(jk<0)jk=MS_Z.length-1}
  if(jk!==lastJk){lastJk=jk;jobsLi.forEach((li,i)=>li.classList.toggle("act",i===jk))}
  if(rcar&&jobsLi[jk]){const tp=jobsLi[jk].offsetTop+4;if(Math.abs(tp-rcarT)>.5){rcarT=tp;rcar.style.top=tp+"px"}}
  if(pS>.47&&pS<.6){let k=0;boards.forEach((b,i)=>{if(P.z<b.z+24)k=i});groupsLi.forEach((li,i)=>li.classList.toggle("act",i===k))}else groupsLi.forEach((li,i)=>li.classList.toggle("act",i===0));
  boards.forEach(b=>{const d=P.z-b.z;const o=ss(32,14,d)*(1-ss(2,-3,d));b.m.material.opacity=o;b.g.visible=o>.01;b.g.position.y=4.9+(1-o)*.6});
  if(plis.length)plis.forEach((l,i)=>l.classList.toggle("act",!!hoverCard&&hoverCard.i===i));if(groups.clouds.visible){pick();cards.forEach(c=>{const h=c===hoverCard;c.tx+=((h?-my*.25:0)-c.tx)*.12;c.ty+=((h?mx*.35:0)-c.ty)*.12;c.inner.rotation.set(c.tx,c.ty,0);c.inner.position.y=Math.sin(t*.8+c.i*1.7)*.25;const s=h?1.04:1;c.inner.scale.lerp(tmp.set(s,s,s),.15)});groups.clouds.userData.cm.color.copy(M.hor).lerp(new THREE.Color(1,1,1),post?.25:.55)}
  if(groups.contact.visible){if(!groups.clouds.visible)pick();icons.forEach(ic=>{const h=ic===hoverIcon;ic.g.rotation.y=Math.sin(t*.7+ic.i)*.12+(h?Math.sin(t*4)*.08:0);ic.g.position.y=4.1+Math.sin(t*1.2+ic.i)*.08+(h?.25:0)})}
  if(!groups.clouds.visible&&!groups.contact.visible){hoverCard=hoverIcon=null;cv.style.cursor=""}
  if(groups.link.visible&&groups.link.userData.cables)groups.link.userData.cables.color.copy(M.hor).lerp(new THREE.Color(1,1,1),.4);
  if(roomLight){const r=ss(.9,.97,pS);roomLight.intensity=r*2.6*LI;groups.end.userData.mg.intensity=r*1.4*LI;groups.end.userData.lights.forEach(([l,k])=>l.intensity=r*k*LI)}
  R.toneMappingExposure=(post?.92:1.05)+ss(.93,.99,pS)*.25;
  if(pS>.996&&!looping&&started){looping=true;fade.classList.add("on");setTimeout(()=>{root.style.scrollBehavior="auto";scrollTo(0,0);pS=0;setTimeout(()=>{fade.classList.remove("on");looping=false},500)},1000)}
  if(DEBUG){const sc2=Object.entries(JOURNEY.ranges).find(([k,r])=>pS>=r[0]&&pS<=r[1]);dbg.textContent=`progress ${pS.toFixed(4)}\nscroll   ${p.toFixed(4)}\nscene    ${sc2?sc2[0]:"-"}\norbit    ${orbit&&orbit.on?"on (o)":"off (o)"}`}
  skyU.ct.value=reduceM?0:t;
  if(post){tmp.copy(skyU.sunDir.value).normalize();const fd=cam.getWorldDirection(V()).dot(tmp);tmp.multiplyScalar(400).add(cam.position).project(cam);const gx=(tmp.x+1)/2,gy=(tmp.y+1)/2;const edge=1-ss(.35,.75,Math.max(Math.abs(gx-.5),Math.abs(gy-.5)));grP.x=gx;grP.y=gy;grP.k=ss(.15,.55,fd)*edge*(1-ss(.86,.9,pS))*(pS<.32?.9:.55);post.render(t,dt,[groups.hero.userData.sea,ground2],ss(.17,.12,pS),grP)}else R.render(S,cam)};
const grP={x:.5,y:.5,k:0};const reduceM=matchMedia("(prefers-reduced-motion: reduce)").matches;
requestAnimationFrame(loop);
}
}

