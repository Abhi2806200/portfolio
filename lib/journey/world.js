import * as THREE from "three";
import { JOURNEY, LIGHT_SCALE, MOBILE_WIDTH, POINT_DECAY } from "./config";
import { readSceneData, readSceneFonts } from "./sceneData";
import { setupPage } from "./ui";
import { createAmbience } from "./audio";
import { smoothstep as ss, randomBetween as rnd } from "./math";
import { addSeaReflection, createPost } from "./post";
import { createKit, roundRect } from "./kit";
import { createAtmosphere } from "./atmosphere";
import { createCameraPath, keyframeValue } from "./camera";
import { buildHero as buildHeroChapter } from "./chapters/hero";
import { buildTunnel as buildTunnelChapter } from "./chapters/tunnel";
import { buildAbout as buildAboutChapter } from "./chapters/about";
import { buildExperience as buildExperienceChapter } from "./chapters/experience";
import { buildSkills as buildSkillsChapter } from "./chapters/skills";
import { buildLink as buildLinkChapter } from "./chapters/link";
import { buildProjects as buildProjectsChapter } from "./chapters/projects";
import { buildContact as buildContactChapter } from "./chapters/contact";
import { buildEnding as buildEndingChapter } from "./chapters/ending";
import { fetchPackedModel, loadCarMesh, loadEnvironment, loadPackedModel, parsePackedModel } from "./assets";

export function startJourney() {
if("scrollRestoration" in history)history.scrollRestoration="manual";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,FLAT=root.classList.contains("flat");
THREE.ColorManagement.enabled=false;
const LI=LIGHT_SCALE,PD=POINT_DECAY;
const D=readSceneData();
const fonts=readSceneFonts(root);
const F_INTER=fonts.body,F_SAC=fonts.script,F_UNB=fonts.display;
const DEBUG=/[?&]debug=1/.test(location.search);
const mob=innerWidth<MOBILE_WIDTH;
const page=setupPage({flat:FLAT,mobile:mob,email:D.email});
const setAct=page.setActiveProgress;
const ambience=createAmbience($("#snd"));
const setSound=ambience.setSound;
if(!FLAT)world();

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
const showHead=async()=>{const txt=await headP;if(!txt||started)return;let root;try{root=parsePackedModel(txt)}catch(e){return}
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


const kit=createKit(R,S,fonts,mob);
const atmosphere=createAtmosphere(kit);const M=atmosphere.mood;const cameraPath=createCameraPath();
const {building:bldM,stone:stoneM,ground:groundM,road:roadM,trunk:trunkM,sea:seaM,light:lightM,window:winM,white:whiteM,gate:gateM,facade:facM}=kit.materials;
const SM=(hex,o={})=>kit.standard(hex,o);

const groups={};["hero","tunnel","about","exp","skills","link","clouds","contact","end"].forEach(k=>{groups[k]=new THREE.Group();S.add(groups[k])});
const VIS={hero:[-1,.2],tunnel:[.05,.36],about:[.06,.5],exp:[.1,.63],skills:[.2,.7],link:[.2,.9],clouds:[.5,.9],contact:[.6,1.01],end:[.87,1.01]};

const box=kit.box;
const FAC=kit.facadePalette;
const inst=(list,mat,parent,geo=box,pal)=>kit.instanced(list,mat,parent,geo,pal);
const plane=(w,d,mat,x,y,z,parent)=>kit.plane(w,d,mat,x,y,z,parent);
const FONT=F_UNB;
const letterTex=ch=>{const l=kit.letter(ch);return{t:l.texture,w:l.width}};
const word3D=(text,size,front,side,depth,layers)=>{const w=kit.word3D(text,size,front,side,depth,layers);return{g:w.group,letters:w.letters,W:w.width}};
const cardTex=(draw,w,h)=>kit.canvasTexture(draw,w,h);
const rr=roundRect;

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
const dust=new THREE.Points(dustG,dustM);dust.frustumCulled=false;S.add(dust);let dustI=0;

const chapters=[];let hero=null;
function buildHero(){hero=buildHeroChapter(kit,groups.hero);groups.hero.userData.sea=hero.sea;chapters.push(hero)}
function buildTunnel(){chapters.push(buildTunnelChapter(kit,groups.tunnel))}
function buildAbout(){buildAboutChapter(kit,groups.about)}
function buildExp(){chapters.push(buildExperienceChapter(kit,groups.exp,D.jobs,{items:$$("#jobs li"),marker:$("#rcar")}))}
function buildSkills(){chapters.push(buildSkillsChapter(kit,groups.skills,D.groups,$$("#groups li")))}
let projects=null,contact=null;
function buildLink(){chapters.push(buildLinkChapter(kit,groups.link))}
function buildClouds(){projects=buildProjectsChapter(kit,groups.clouds,D.projects,$$(".plist>li"),tick);chapters.push(projects)}
function buildContact(){contact=buildContactChapter(kit,groups.contact,D.wall,D.wallLinks);chapters.push(contact)}
function buildEnd(){chapters.push(buildEndingChapter(kit,groups.end))}

const ground2=plane(900,300,groundM,0,-.01,-245,S);const ground3=plane(900,220,groundM,0,-.01,-617,S);



if(DEBUG){window.__dbg={S,cam,groups,R,A,AUTO};$("#dbg").style.display="block"}

const steps=[buildHero,buildTunnel,buildAbout,buildExp,buildSkills,buildLink,buildClouds,buildContact,buildEnd];

let post=null;if(!mob){try{post=createPost(R,S,cam)}catch(e){post=null}}
if(post){R.toneMapping=THREE.NoToneMapping;atmosphere.usePostProcessing();
  addSeaReflection(seaM,post.reflectionUniforms)}
const loadCar=async()=>{try{const me=await loadCarMesh();AUTO.body.children.forEach(c=>c.visible=false);AUTO.body.add(me);AUTO.real=me}catch(e){}tick()};
headP=fetchPackedModel("head").catch(()=>null);
const loadAvatar=async()=>{try{const root=await loadPackedModel("avatar");let hd=null,bd=null;root.traverse(o=>{if(o.name==="Head")hd=o;if(o.name==="Body")bd=o});
  root.traverse(o=>{if(o.material)useEnv(o.material)});A.parts=A.g.children.slice();A.g.add(root);A.glb=root;A.glbHead=hd;A.glbBody=bd}catch(e){}};
const loadEnv=async()=>{try{S.environment=await loadEnvironment(R)}catch(e){}tick()};
loader.total=steps.length+3+2+2;
const fontsReady=Promise.all([`300 100px ${FONT}`,`200 100px ${FONT}`,`500 40px ${F_INTER}`,`600 40px ${F_INTER}`].map(f=>document.fonts?document.fonts.load(f).catch(()=>{}):Promise.resolve())).then(()=>{tick();tick()});
let built=false,started=false,introT0=0;const cinePos=new THREE.CatmullRomCurve3([V(-78,40,96),V(-42,22,58),V(-8,9,30),V(0,1.9,6.5)]),cineLook=new THREE.CatmullRomCurve3([V(10,2,-90),V(6,4,-70),V(2,4,-45),V(0,3.6,-30)]);
const useEnv=m=>{if(S.environment&&m.isMeshStandardMaterial&&!m.envMap){m.envMap=S.environment;m.needsUpdate=true}};
const runBuild=async()=>{for(const s of steps){await new Promise(r=>setTimeout(r,30));try{s()}catch(e){console.error(e)}tick()}await Promise.all([loadEnv(),loadCar()]);loadAvatar();S.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial){useEnv(o.material);if(o!==AUTO.real)o.material.envMapIntensity=o.material===seaM?.8:.16}});built=true;resize();R.compile(S,cam)};
fontsReady.then(runBuild);

let W=innerWidth,H=innerHeight,isMob=W<760;
const resize=()=>{W=innerWidth;H=innerHeight;isMob=W<760;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=isMob?58:45;cam.updateProjectionMatrix();if(hero)hero.title.scale.setScalar(Math.min(1,cam.aspect*1.15+.08));if(post)post.setSize(W,H)};
addEventListener("resize",resize);resize();

let mx=0,my=0,pmx=0,pmy=0,cx=-200,cy=-200,ccx=-200,ccy=-200;const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
addEventListener("pointermove",e=>{mx=e.clientX/W*2-1;my=e.clientY/H*2-1;cx=e.clientX;cy=e.clientY},{passive:true});
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
const openUrl=u=>{const a=document.createElement("a");a.href=u;if(/^https?:/.test(u)){a.target="_blank";a.rel="noopener noreferrer"}document.body.appendChild(a);a.click();a.remove()};
let hoverTarget=null;
cv.addEventListener("click",()=>{if(hoverTarget)openUrl(hoverTarget.url)});
const pick=()=>{if(!projects||!contact)return;if(groups.clouds.visible||groups.contact.visible){ptr.set(mx,-my);ray.setFromCamera(ptr,cam);hoverTarget=projects.pick(ray,pS);if(hoverTarget)contact.clearHover();else hoverTarget=contact.pick(ray,pS);cv.style.cursor=hoverTarget?"pointer":"";cv.style.pointerEvents="auto"}else{projects.clearHover();contact.clearHover();if(hoverTarget){hoverTarget=null;cv.style.cursor=""}}};

const start=()=>{started=true;root.classList.remove("locked");$("#loader").classList.add("gone");setSound(true);scrollTo(0,0);setTimeout(()=>$("#loader").style.display="none",1100)};
$("#startBtn").addEventListener("click",start);

const words=$$("#wtxt .wd"),wtxtEl=$("#wtxt"),curEl=$("#cur"),dbg=$("#dbg"),fade=$("#fade");
let pS=0,last=performance.now(),looping=false,orbit=null,ldDone=false;
const P=new THREE.Vector3();const frame={time:0,delta:0,progress:0,camera:cam,cameraTarget:P,pointer:{x:0,y:0},hover:false,reducedMotion:false};const Lk=new THREE.Vector3(),tmp=new THREE.Vector3();
if(DEBUG){let drag=null;orbit={on:false,th:0,ph:.4,r:30};addEventListener("keydown",e=>{if(e.key==="o")orbit.on=!orbit.on});cv.addEventListener("pointerdown",e=>{if(orbit.on)drag={x:e.clientX,y:e.clientY}});addEventListener("pointerup",()=>drag=null);addEventListener("pointermove",e=>{if(drag){orbit.th-=(e.clientX-drag.x)*.006;orbit.ph=Math.max(-.2,Math.min(1.4,orbit.ph+(e.clientY-drag.y)*.004));drag={x:e.clientX,y:e.clientY}}});addEventListener("wheel",e=>{if(orbit.on){orbit.r=Math.max(4,orbit.r+e.deltaY*.03)}},{passive:true})}

const loop=now=>{requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
  if(!ldDone){const target=Math.round(loader.done/loader.total*100);loader.shown+=Math.max(.6,(target-loader.shown)*.12)*(target>loader.shown?1:0);loader.shown=Math.min(target,loader.shown);cnt.textContent=String(Math.floor(loader.shown)).padStart(3,"0");document.documentElement.style.setProperty("--lp",loader.shown+"%");
    if(loader.shown>=100&&built){ldDone=true;const r=ldAuto.getBoundingClientRect();ldAuto.style.setProperty("--x",r.left+180+"px");ldAuto.classList.add("off");$("#count").classList.add("gone");sayHello().then(cineIntro).then(()=>{$("#loader").classList.add("sunset");showHead();ldStart.classList.add("on");$("#startBtn").focus()})}}
  if(!built)return;
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);const p=Math.min(1,Math.max(0,scrollY/max));
  pS+=(p-pS)*(1-Math.exp(-dt*5.5));if(Math.abs(p-pS)<1e-5)pS=p;
  Object.entries(VIS).forEach(([k,r])=>groups[k].visible=pS>=r[0]&&pS<=r[1]);
  atmosphere.applyMood(pS);
  cameraPath.sample(pS,P,Lk);
  pmx+=(mx-pmx)*(1-Math.exp(-dt*3));pmy+=(my-pmy)*(1-Math.exp(-dt*3));
  if(orbit&&orbit.on){cam.position.set(Lk.x+Math.sin(orbit.th)*Math.cos(orbit.ph)*orbit.r,Lk.y+Math.sin(orbit.ph)*orbit.r,Lk.z+Math.cos(orbit.th)*Math.cos(orbit.ph)*orbit.r);cam.lookAt(Lk)}
  else if(!started&&introT0>0){let u=Math.min(1,Math.max(0,(t-introT0)/(reduceM?.01:7)));u=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;cinePos.getPointAt(u,cam.position);cineLook.getPointAt(u,tmp);cam.lookAt(tmp)}
  else{cam.position.copy(P);if(fine&&!isMob){tmp.set(pmx*.55,-pmy*.3,0).applyQuaternion(cam.quaternion);cam.position.add(tmp)}cam.lookAt(Lk)}
  const ox=isMob?0:keyframeValue(JOURNEY.offset,pS);if(isMob)cam.setViewOffset(W,H,0,H*.14*ss(.15,.2,pS)*(1-ss(.9,.93,pS)),W,H);else cam.setViewOffset(W,H,-W*ox,0,W,H);
  atmosphere.follow(cam,Lk,pS);
  frame.time=t;frame.delta=dt;frame.reducedMotion=reduceM;frame.progress=pS;frame.hover=fine&&!isMob;frame.pointer.x=mx;frame.pointer.y=my;
  frame.horizon=M.horizon;frame.postProcessing=!!post;pick();
  chapters.forEach(ch=>ch.update(frame));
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
  dustG.attributes.position.needsUpdate=true;dustG.attributes.aA.needsUpdate=true;dustG.attributes.aS.needsUpdate=true;dustM.uniforms.col.value.copy(M.ground).lerp(M.horizon,.3);
  const trOn=pS>.3&&pS<.6;traffic.forEach((a,i)=>{a.g.visible=trOn;if(!trOn)return;const z=P.z-150+((t*13+i*48)%144);a.g.visible=z<P.z-8;a.g.position.set(-2.75,0,z);a.wheels.forEach(w=>w.rotation.x+=dt*15)});
  flocks.forEach(f=>{const on=f.fi?(pS>.2&&pS<.32):pS<.16;f.g.visible=on;if(!on)return;f.bs.forEach(o=>{const a=o.a+t*.12*o.sp;o.b.position.set(f.cx+Math.cos(a)*o.r,f.cy+o.y+Math.sin(t*.7+o.ph)*.6,f.cz+Math.sin(a)*o.r*.6);o.b.rotation.y=-a;const fl=reduceM?.2:Math.sin(t*9*o.sp+o.ph)*.55;o.L.rotation.z=fl;o.R.rotation.z=-fl})});
  ambience.update(t,pS);
  R.toneMappingExposure=(post?.92:1.05)+ss(.93,.99,pS)*.25;
  if(pS>.996&&!looping&&started){looping=true;fade.classList.add("on");setTimeout(()=>{root.style.scrollBehavior="auto";scrollTo(0,0);pS=0;setTimeout(()=>{fade.classList.remove("on");looping=false},500)},1000)}
  if(DEBUG){const sc2=Object.entries(JOURNEY.ranges).find(([k,r])=>pS>=r[0]&&pS<=r[1]);dbg.textContent=`progress ${pS.toFixed(4)}\nscroll   ${p.toFixed(4)}\nscene    ${sc2?sc2[0]:"-"}\norbit    ${orbit&&orbit.on?"on (o)":"off (o)"}`}
  atmosphere.setTime(reduceM?0:t);
  if(post){tmp.copy(atmosphere.sunDirection).normalize();const fd=cam.getWorldDirection(V()).dot(tmp);tmp.multiplyScalar(400).add(cam.position).project(cam);const gx=(tmp.x+1)/2,gy=(tmp.y+1)/2;const edge=1-ss(.35,.75,Math.max(Math.abs(gx-.5),Math.abs(gy-.5)));grP.x=gx;grP.y=gy;grP.k=ss(.15,.55,fd)*edge*(1-ss(.86,.9,pS))*(pS<.32?.9:.55);post.render(t,dt,[groups.hero.userData.sea,ground2],ss(.17,.12,pS),grP)}else R.render(S,cam)};
const grP={x:.5,y:.5,k:0};const reduceM=matchMedia("(prefers-reduced-motion: reduce)").matches;
requestAnimationFrame(loop);
}
}
