export const FULLSCREEN_VERTEX = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";

export const BRIGHT_FRAGMENT =
  "uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.2,l),1.);}";

export const BLUR_FRAGMENT =
  "uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}";

export const GOD_RAYS_FRAGMENT =
  "uniform sampler2D t;uniform vec2 sp;varying vec2 vUv;void main(){vec2 dl=(vUv-sp)/48.;vec2 uv=vUv;float il=1.;vec3 c=vec3(0.);for(int i=0;i<48;i++){uv-=dl;c+=texture2D(t,uv).rgb*il;il*=.962;}gl_FragColor=vec4(c/48.,1.);}";

export const COMPOSITE_FRAGMENT = `uniform sampler2D t,b0,b1,b2,b3,b4,g,sb;uniform float ex,bs,tm,gr,ca,gk,dof;varying vec2 vUv;
vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.432951)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.076,.0284),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=ex/.6;return clamp(O*fit(I*c),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 dc=vUv-.5;float r2=dot(dc,dc);vec3 c=vec3(texture2D(t,vUv-dc*ca).r,texture2D(t,vUv).g,texture2D(t,vUv+dc*ca).b);
vec3 bl=texture2D(b0,vUv).rgb*.6+texture2D(b1,vUv).rgb*.7+texture2D(b2,vUv).rgb*.8+texture2D(b3,vUv).rgb*.9+texture2D(b4,vUv).rgb;
c=mix(c,texture2D(sb,vUv).rgb,smoothstep(.16,.5,r2)*dof);c=aces(c+bl*bs+texture2D(g,vUv).rgb*gk);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
c=mix(c,c*c*(3.-2.*c),.26);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.12);c*=1.-smoothstep(.14,.62,r2)*.32;c+=(h(vUv*731.+tm)-.5)*gr;gl_FragColor=vec4(c,1.);}`;

export const RGBE_DECODE_FRAGMENT =
  "uniform sampler2D t;varying vec2 vUv;void main(){vec4 v=texture2D(t,vUv);gl_FragColor=vec4(v.rgb*exp2(v.a*255.-128.),1.);}";

export const SEA_VERTEX_HEAD = "uniform mat4 texM;varying vec4 vRP;varying vec3 vWP;\nvoid main() {";
export const SEA_VERTEX_BODY = "#include <project_vertex>\nvRP=texM*modelMatrix*vec4(transformed,1.);vWP=(modelMatrix*vec4(transformed,1.)).xyz;";
export const SEA_FRAGMENT_HEAD = "uniform sampler2D tRefl;uniform float rs,wt;varying vec4 vRP;varying vec3 vWP;\nvoid main() {";
export const SEA_FRAGMENT_BODY = `{vec2 ru=vRP.xy/vRP.w;float w1=sin(vWP.z*1.7+wt*1.3)*.6+sin(vWP.x*.9-wt*.8)*.4+sin((vWP.x+vWP.z)*3.1+wt*2.1)*.25;ru+=vec2(w1*.004,w1*.006);
vec3 rc=vec3(0.);float ws=0.;for(int k=-3;k<=3;k++){float f=float(k)/3.;float w=1.-abs(f)*.6;rc+=texture2D(tRefl,ru+vec2(0.,f*.012)).rgb*w;ws+=w;}rc/=ws;
float fr=.08+.92*pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,rc,rs*clamp(fr*1.15,0.,.9));float spk=pow(max(0.,sin(vWP.x*6.3+wt*2.2+w1*2.)*sin(vWP.z*8.7-wt*1.6)),30.);gl_FragColor.rgb+=spk*rs*vec3(1.,.86,.72)*.9;}
#include <tonemapping_fragment>`;

export const SKY_VERTEX = "varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";

export const SKY_FRAGMENT =
  "uniform float sg,ct;uniform vec3 top,hor,sunCol,sunDir;varying vec3 vP;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p*=2.03;a*=.5;}return v;}void main(){vec3 d=normalize(vP);float h=d.y;vec3 c=mix(hor,top,smoothstep(-.02,.55,h));float s=max(dot(d,normalize(sunDir)),0.);c+=sunCol*(pow(s,420.)*2.2+pow(s,18.)*.28);if(h>0.){vec2 cu=d.xz/(h+.15)*1.4+vec2(ct*.01,ct*.003);float n=fb(cu);float cl=smoothstep(.5,.8,n)*smoothstep(.0,.16,h)*(1.-smoothstep(.5,.9,h));vec3 cc=mix(hor,vec3(1.),.4)*1.02+sunCol*pow(s,5.)*.55;c=mix(c,cc,cl*.5);}c=mix(c,hor*.92,smoothstep(.0,-.25,h));c=mix(c,pow(c,vec3(1.6))*.95,sg);gl_FragColor=vec4(c,1.);}";

export const SURFACE_VERTEX_HEAD = "varying vec3 vWq,vNq;varying float vIq;\nvoid main() {";
export const SURFACE_VERTEX_BODY = `#include <project_vertex>
vec4 wq=vec4(transformed,1.);vec3 nq=objectNormal;vIq=0.;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;vec3 ip=(modelMatrix*instanceMatrix[3]).xyz;vIq=fract(sin(dot(floor(ip.xz),vec2(12.9898,78.233)))*43758.5453);
#endif
vWq=(modelMatrix*wq).xyz;vNq=normalize(mat3(modelMatrix)*nq);`;
export const SURFACE_FRAGMENT_HEAD =
  "uniform sampler2D tTop,tTopN,tS0,tS1,tS2;uniform float topS,wg,nStr;uniform vec3 sideS;varying vec3 vWq,vNq;varying float vIq;\nvoid main() {";
export const SURFACE_MAP_FRAGMENT = `{vec3 an=abs(vNq);vec3 tc=vec3(1.);
if(an.y>.5){
#ifdef WTOP
tc=texture2D(tTop,vWq.xz/topS).rgb;
#endif
}else{
#ifdef WSIDE
float u=an.x>an.z?vWq.z:vWq.x;vec2 fu=vec2(u,vWq.y);tc=vIq<.34?texture2D(tS0,fu/sideS.x).rgb:(vIq<.67?texture2D(tS1,fu/sideS.y).rgb:texture2D(tS2,fu/sideS.z).rgb);
#endif
}
diffuseColor.rgb*=pow(tc,vec3(2.2))*wg;}`;
export const SURFACE_NORMAL_FRAGMENT = `#include <normal_fragment_maps>
#ifdef WTOPN
if(abs(vNq.y)>.5){vec3 nm=texture2D(tTopN,vWq.xz/topS).xyz*2.-1.;nm.xy*=nStr;normal=normalize((viewMatrix*vec4(normalize(vec3(nm.x,nm.z,nm.y)),0.)).xyz);}
#endif`;
