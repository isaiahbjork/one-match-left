// The objects: folding card, cardboard matches, and a camera with a real lens.
// Everything is lit by the simulated flame and nothing else.
const M4={mul:(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
  id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),tr:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),
  rx:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])},ry:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},rz:a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
  seq:(...m)=>m.reduce((a,b)=>M4.mul(a,b)),
  persp:(fy,as,n,f,jx=0,jy=0)=>{const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,jx,jy,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])},
  look:(e,c,u=[0,1,0])=>{const n=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];const f=n(e.map((v,i)=>v-c[i])),r=n(x(u,f)),w=x(f,r);return new Float32Array([r[0],w[0],f[0],0,r[1],w[1],f[1],0,r[2],w[2],f[2],0,-d(r,e),-d(w,e),-d(f,e),1])},
  pt:(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i])};
const STICK=3.5; // length of a match
const NOISE=`
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+7.)*.27+n2(p*4.3+3.)*.15+n2(p*8.7)*.08;}
float fb3(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.28+n3(p*4.3+3.)*.17;}
`;
const VHEAD=`#version 300 es
precision highp float;precision highp sampler2D;
uniform mat4 uM,uVP;out vec3 wp,wn,lp;out vec2 uv;flat out float face;
`+NOISE;
// the card: a strip bent through its folds, thick enough to have an edge
const CARD_VS=VHEAD+`in vec3 a;in vec2 e;uniform sampler2D uProf,uArr;uniform float uBt,uSd;
vec4 prof(float s){float x=clamp(s,0.,1.)*255.;int i=int(x);return mix(texelFetch(uProf,ivec2(i,0),0),texelFetch(uProf,ivec2(min(i+1,255),0),0),fract(x));}
vec3 at(vec2 q,float side,out vec3 n){vec4 p=prof(q.y);n=normalize(vec3(0,p.zw));vec3 P=vec3((q.x-.5)*${W.toFixed(2)},p.xy);
 float c=q.x-.5;P+=n*(.035*sin(q.y*9.+uSd)*c*2.+.05*(c*c*4.-.4)*sin(uSd*3.+q.y*4.));
 float t=uBt-texture(uArr,q).x;float b=smoothstep(-.25,1.1,t);if(b>0.){float k=n2(q*vec2(6.,14.)+uSd)*.7+n2(q*vec2(13.,30.)+uSd)*.3-.42;P+=n*(b*k*.55-b*b*.30);P.x-=c*b*.45;P.y+=b*b*.25*k;}
 return P+n*side*.019;}
void main(){vec3 n,n1,n2;vec2 q=a.xy;vec3 P=at(q,a.z,n);vec3 A=at(q+vec2(.012,0),a.z,n1),B=at(q+vec2(0,.005),a.z,n2);vec3 N=normalize(cross(B-P,A-P));if(dot(N,n)<0.)N=-N;N*=a.z>0.?1.:-1.;
 if(e.x!=0.)N=vec3(e.x,0,0);if(e.y!=0.)N=normalize(cross(n,vec3(1,0,0)))*e.y;
 face=e.x!=0.||e.y!=0.?2.:a.z>0.?0.:1.;uv=q;lp=P;vec4 w=uM*vec4(P,1);wp=w.xyz;wn=mat3(uM)*N;gl_Position=uVP*w;}`;
const STICK_VS=VHEAD+`in vec2 a;uniform float uBurn,uSd,uBend;
vec3 at(float ang,float h){float L=${STICK.toFixed(2)},y=h*L;float hd=smoothstep(L-.50,L-.30,y);float cap=clamp((y-(L-.20))/.20,0.,1.);float cl=sqrt(max(1.-cap*cap,0.));
 vec2 hs=mix(vec2(.134,.056),vec2(.170,.128),hd)*cl;float p=mix(5.,2.5,hd);
 float ch=smoothstep(.0,.22,uBurn-(L-y));float sh=mix(1.,.66,ch*(1.-hd*.45));hs*=sh;
 float c=cos(ang),s=sin(ang);float r=pow(pow(abs(c),p)+pow(abs(s),p),-1./p);vec3 P=vec3(c*r*hs.x,y,s*r*hs.y);
 P.xz*=1.+(n3(vec3(P.xz*9.,y*5.)+uSd*17.)-.5)*(.05+.10*hd);
 P+=ch*(vec3(fb3(vec3(P.xz*11.,y*7.)+uSd),0,fb3(vec3(P.zx*11.,y*7.)+uSd+9.))-.5)*mix(.05,.16,hd);
 float k=uBend*pow(max(y-1.,0.)/2.5,2.);float bc=max(0.,uBurn-(L-y)-.15);k+=bc*bc*.13*(h2(vec2(uSd,2.))>.5?1.:-1.);P.x+=k;P.y-=k*k*.3;P.z+=.02*sin(y*1.3+uSd*5.)*y*.4;return P;}
void main(){vec3 P=at(a.x,a.y);float d=.03;vec3 A=at(a.x+d,a.y)-at(a.x-d,a.y),B=at(a.x,min(a.y+.004,1.))-at(a.x,max(a.y-.004,0.));vec3 N=normalize(cross(B,A));if(a.y>.997)N=vec3(0,1,0);if(any(isnan(N)))N=vec3(cos(a.x),0,sin(a.x));
 uv=vec2(a.x,a.y);lp=P;vec4 w=uM*vec4(P,1);wp=w.xyz;wn=mat3(uM)*N;face=3.;gl_Position=uVP*w;}`;
const LIT=`#version 300 es
precision highp float;precision highp sampler2D;precision highp sampler2DShadow;
in vec3 wp,wn,lp;in vec2 uv;flat in float face;out vec4 o;
uniform vec3 uEye,uL,uLc;uniform mat4 uSVP;uniform sampler2DShadow uSh;uniform float uAmb;
`+NOISE+`
float shade(vec3 P,vec3 N,float off){vec4 q=uSVP*vec4(P+N*off,1);if(q.w<=0.)return 1.;vec3 c=q.xyz/q.w*.5+.5;if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998))))return 1.;return texture(uSh,vec3(c.xy,c.z-.00035));}
vec3 lit(vec3 P,vec3 N,vec3 alb,float ro,float f0,float thru,vec3 tc){
 vec3 V=normalize(uEye-P);vec3 D=uL-P;float d2=dot(D,D);vec3 L=D/sqrt(d2);float at=1./(d2+.05);float nl=dot(N,L);float sh=shade(P,N*sign(nl),nl>0.?.018:.085);
 float a=ro*ro,a2=a*a;vec3 H=normalize(L+V);float nv=max(dot(N,V),.02),nh=max(dot(N,H),0.),l=max(nl,0.);float D1=nh*nh*(a2-1.)+1.;float ds=a2/(3.14159*D1*D1);float k=(ro+1.)*(ro+1.)/8.;float vs=1./((l*(1.-k)+k)*(nv*(1.-k)+k)*4.);float fr=f0+(1.-f0)*pow(1.-max(dot(V,H),0.),5.);
 vec3 c=(alb/3.14159+ds*vs*fr)*l*sh*at*uLc;
 c+=tc*thru*max(-nl,0.)*at*uLc/3.14159*sh;
 c+=alb*uLc*.010/(d2*.35+3.)*(.6+.4*N.y);            // light that has already bounced around
 c+=alb*vec3(.55,.75,1.)*uAmb*(.35+.65*max(N.y*.4+N.z*.6,0.));
 return c;}
`;
const CARD_FS=LIT+`uniform sampler2D uOut,uIn,uArr;uniform vec3 uCard;uniform float uBt,uSd,uStrk;
const float LEN=${LEN.toFixed(2)},WD=${W.toFixed(2)};
void main(){vec2 q=uv;float s=q.y*LEN,x=(q.x-.5)*WD;vec3 N=normalize(wn);
 float t=uBt-texture(uArr,q).x+(fb(vec2(x,s)*7.+uSd)-.5)*.35;float hole=.55+1.5*fb(vec2(x,s)*2.3+9.);if(t>hole)discard;
 vec3 art=face<.5?texture(uOut,q).rgb:texture(uIn,vec2(q.x,1.-q.y)).rgb;art=pow(art,vec3(2.2));vec3 core=pow(uCard,vec3(2.2));
 vec2 cm=vec2(x,s);float fi=fb(cm*vec2(38.,9.)+uSd)*.5+fb(cm*vec2(8.,42.)-uSd)*.5;float gr=n2(cm*95.);float ink=1.;
 // cracked folds, rubbed edges, and the odd scuff
 float fold=min(min(abs(s-1.15),abs(s-1.53)),min(abs(s-5.32),abs(s-5.73)));float nz=fb(cm*vec2(6.,30.)+uSd*3.);
 float cz=fb(vec2(x*9.+uSd*5.,s*2.));float w=smoothstep(.012+.034*cz*cz,.0,abs(fold-.012*(nz-.5)))*smoothstep(.30,.52,cz)*.85;
 float ed=min(min(q.x,1.-q.x)*WD,min(s,LEN-s));float cor=1.-smoothstep(0.,.22,length(vec2(min(q.x,1.-q.x)*WD,min(s,LEN-s))));w=max(w,smoothstep(.034+.07*cor,.004,ed+.055*(nz-.30))*.9);w=max(w,smoothstep(.73,.86,fb(cm*2.3+uSd*7.))*smoothstep(.50,.80,fb(cm*vec2(30.,60.)))*.5);
 w=max(w,smoothstep(.965,.995,n2(vec2(x*1.2+s*.25,s*46.-x*9.)+uSd))*.28);
 if(face>1.5){art=core*(.75+.4*fi);w=0.;ink=0.;}
 vec3 alb=mix(art*(.90+.20*fi),core*(.8+.4*fi),w);ink*=1.-w;alb*=.96+.08*gr;
 float ro=mix(.88,.50,ink);float bump=.10;
 if(uStrk>.5&&face<.5&&s>.16&&s<.68){float g=n2(cm*70.);alb=vec3(.022,.014,.016)*(.6+g);ro=.75;bump=.5;float st=smoothstep(.62,.9,n2(vec2(x*.9+s*.6,s*34.+x*7.)))*.5;alb+=vec3(.10,.08,.07)*st;}
 vec3 T=normalize(vec3(1,0,0)-N*N.x),B=cross(N,T);float e1=.012;float n0=fb(cm*26.+uSd),nx=fb((cm+vec2(e1,0))*26.+uSd),ny=fb((cm+vec2(0,e1))*26.+uSd);N=normalize(N-(T*(nx-n0)+B*(ny-n0))/e1*bump*.014);
 float f0=.04;
 // staple
 if(face<.5){vec2 k=vec2(abs(x+.05+.02*sin(uSd))-.29,s-.80-x*.04);float r=length(vec2(max(k.x,0.),k.y));float sd=smoothstep(.10,.02,length(vec2(max(k.x,0.),k.y-.045)));alb*=1.-.6*sd;if(r<.032){float z=sqrt(max(1.-r*r/.001024,0.));N=normalize(N*z+B*(k.y/.032));alb=vec3(.30,.27,.24)*(.5+.6*n2(cm*vec2(9.,50.)));ro=.34;f0=.55;}}
 float sc=smoothstep(-.85,-.02,t);vec3 brown=alb*vec3(.55,.30,.14)+vec3(.012,.005,.001);alb=mix(alb,brown,sc);float ch=smoothstep(-.10,.06,t);float lum=dot(art,vec3(.3,.6,.1));
 alb=mix(alb,vec3(.008,.0075,.0075)+lum*.016+smoothstep(.5,1.4,t)*.022*fi,ch);ro=mix(ro,.62,ch);
 vec3 c=lit(wp,N,alb,ro,f0,(1.-ch)*.20,sqrt(max(alb,0.))*vec3(1.,.55,.22));
 float ln=exp(-pow((t-.05)/.055,2.))*(.45+1.1*n2(cm*22.+uBt*2.));float vein=1.-smoothstep(.0,.055,abs(fb(cm*9.+uSd)-.5));float cr=vein*smoothstep(.42,.72,n2(cm*3.3+uBt*.35))*smoothstep(.95,.08,t)*step(0.,t);float lp2=exp(-pow((t-hole+.05)/.045,2.))*step(.1,t);
 c+=vec3(1.,.21,.028)*(ln*5.+cr*1.1+lp2*1.3*(.4+n2(cm*9.+uBt)))*(.8+.4*n2(vec2(uBt*9.,x*3.)));
 o=vec4(c,1);}`;
const STICK_FS=LIT+`uniform vec3 uHead,uTip,uWood;uniform float uBurn,uSd,uHot,uT;
void main(){float L=${STICK.toFixed(2)};float y=uv.y*L;vec3 N=normalize(wn);vec2 q=vec2(lp.x*1.,y);vec3 p3=vec3(lp.x,y,lp.z);
 float fi=fb(vec2(lp.x*26.+lp.z*14.,y*5.)+uSd*9.);float sp=n3(p3*vec3(40.,22.,40.)+uSd);vec3 alb=uWood*(.72+.5*fi);alb=mix(alb,alb*vec3(.8,.62,.42),smoothstep(.60,.8,sp)*.6);
 float edge=L-1.05+.06*n2(vec2(uv.x*1.2,uSd))+.03*sin(uSd*40.);alb=mix(alb,alb*vec3(.56,.40,.28),smoothstep(edge-.03,edge+.02,y));
 float dip=L-.40+.035*sin(uv.x*1.+uSd*9.)+.03*n2(vec2(uv.x*2.,uSd));float hd=smoothstep(dip-.012,dip+.012,y);
 float g=n3(p3*52.+uSd*5.),g2=fb3(p3*17.+uSd*3.);vec3 head=uHead*(.75+.35*g2)*(.88+.24*g);head=mix(head,uTip,smoothstep(.085,.045,length(vec2(lp.x+.01,(L-.13)-y))+.02*g)*step(0.,lp.z));alb=mix(alb,head,hd);
 float ro=mix(.82,.58,hd);float bp=mix(.25,.55,hd);
 float d=uBurn-(L-y)+(fb(vec2(uv.x*1.5,y*7.)+uSd)-.5)*.22;float sc=smoothstep(-.30,.0,d);alb=mix(alb,alb*vec3(.32,.17,.09),sc);float ch=smoothstep(-.03,.05,d);
 float ck=smoothstep(.09,.0,abs(fract(y*5.5+fb(vec2(uv.x*2.,y*3.)+uSd)*1.6)-.5)*.5)*ch;vec3 coal=vec3(.011)+vec3(.016)*g2;alb=mix(alb,coal*(1.-.6*ck),ch);ro=mix(ro,.5,ch);bp=mix(bp,1.1,ch);
 float e=.008;vec3 P0=p3*mix(24.,19.,ch)+uSd;float n0=fb3(P0);vec3 gd=vec3(fb3(P0+vec3(e*20.,0,0)),fb3(P0+vec3(0,e*20.,0)),fb3(P0+vec3(0,0,e*20.)))-n0;gd-=N*dot(gd,N);N=normalize(N-gd*bp*1.2);
 vec3 c=lit(wp,N,alb,ro,.04,.12*(1.-ch)*(1.-hd),alb*vec3(1.2,.6,.25));
 float fl=.75+.5*n2(vec2(uT*7.,y*3.));float rim=exp(-pow((d-.03)/.05,2.));float deep=smoothstep(.45,.72,n3(p3*13.+vec3(0,-uT*.8,0)))*ch;
 c+=vec3(1.,.17,.02)*uHot*fl*(rim*2.6+deep*(1.4+2.2*hd)+ck*.8);
 o=vec4(c,1);}`;
const SH_FS=`#version 300 es
precision highp float;precision highp sampler2D;in vec3 wp,wn,lp;in vec2 uv;flat in float face;uniform sampler2D uArr;uniform float uBt,uSd,uCardOn;out vec4 o;`+NOISE+`
void main(){if(uCardOn>.5){vec2 cm=vec2((uv.x-.5)*${W.toFixed(2)},uv.y*${LEN.toFixed(2)});float t=uBt-texture(uArr,uv).x+(fb(cm*7.+uSd)-.5)*.35;if(t>.55+1.5*fb(cm*2.3+9.))discard;}o=vec4(1);}`;

const FEED_FS=`#version 300 es
precision highp float;precision highp sampler2D;in vec3 wp,wn,lp;in vec2 uv;flat in float face;uniform sampler2D uArr;uniform float uBt,uSd,uRate,uT;out vec4 o;`+NOISE+`
void main(){vec2 cm=vec2((uv.x-.5)*${W.toFixed(2)},uv.y*${LEN.toFixed(2)});float t=uBt-texture(uArr,uv).x+(fb(cm*7.+uSd)-.5)*.35;float k=smoothstep(-.10,.02,t)*smoothstep(.42,.16,t);k*=smoothstep(.34,.62,n2(cm*vec2(1.3,1.1)+vec2(uSd,uT*1.1))+.10);o=vec4(k*uRate,0,smoothstep(.1,.3,t)*smoothstep(1.2,.4,t)*.12,0);}`;
function profile(a1,a2){const K=256,o=new Float32Array(K*4),P=Math.PI,ang=s=>{const st=(x,r,v)=>{const t=Math.min(1,Math.max(0,(s-x+r)/(2*r)));return v*t*t*(3-2*t)};return P+st(1.15,.05,P/2)+st(1.55,.05,P/2)+st(5.30,.06,a1)+st(5.75,.06,a2)};
  let y=1.15,z=.40;for(let i=0;i<K;i++){const s=i/(K-1)*LEN,f=ang(s);o.set([y,z,Math.sin(f),-Math.cos(f)],i*4);const n=8;for(let k=0;k<n;k++){const h=LEN/(K-1)/n,g=ang(s+h*(k+.5));y+=Math.cos(g)*h;z+=Math.sin(g)*h}}return o}

function makeScene(g){
  const cardP=g.prog(CARD_FS,CARD_VS,['a','e']),stickP=g.prog(STICK_FS,STICK_VS,['a']),cardS=g.prog(SH_FS,CARD_VS,['a','e']),stickS=g.prog(SH_FS,STICK_VS,['a']);
  const mesh=(attrs,idx)=>{const v=g.createVertexArray();g.bindVertexArray(v);attrs.forEach(([d,n],i)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,0,0)});const b=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx),g.STATIC_DRAW);g.bindVertexArray(null);return{v,n:idx.length}};
  const NU=56,NS=300,a=[],e=[],ix=[];
  for(const sd of[1,-1]){const o=a.length/3;for(let j=0;j<=NS;j++)for(let i=0;i<=NU;i++){a.push(i/NU,j/NS,sd);e.push(0,0)}for(let j=0;j<NS;j++)for(let i=0;i<NU;i++){const k=o+j*(NU+1)+i;ix.push(k,k+1,k+NU+1,k+1,k+NU+2,k+NU+1)}}
  for(const x of[0,1]){const o=a.length/3;for(let j=0;j<=NS;j++)for(const sd of[1,-1]){a.push(x,j/NS,sd);e.push(x?1:-1,0)}for(let j=0;j<NS;j++){const k=o+j*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  for(const y of[0,1]){const o=a.length/3;for(let i=0;i<=NU;i++)for(const sd of[1,-1]){a.push(i/NU,y,sd);e.push(0,y?1:-1)}for(let i=0;i<NU;i++){const k=o+i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const card=mesh([[a,3],[e,2]],ix);
  const rod=(NA,NH)=>{const sa=[],si=[];for(let j=0;j<=NH;j++){const t=j/NH,h=t<.55?t/.55*.80:.80+(1-Math.pow(1-(t-.55)/.45,1.6))*.20;for(let i=0;i<=NA;i++)sa.push(i/NA*Math.PI*2,h)}for(let j=0;j<NH;j++)for(let i=0;i<NA;i++){const k=j*(NA+1)+i;si.push(k,k+1,k+NA+1,k+1,k+NA+2,k+NA+1)}return mesh([[sa,2]],si)};
  const stick=rod(28,110),rough=rod(14,34); // the rough one is for the live page, where nobody will count the edges
  // where the card is burning, seen flat-on by the fire simulation: this is what feeds the flames
  const feedP=g.prog(FEED_FS,CARD_VS,['a','e']);
  const S=2048,sm=g.tex(S,S,'D24',g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);const sf=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,sf);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,sm.t,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);const shadow={fb:sf,w:S,h:S};
  const image=c=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);const x=g.getExtension('EXT_texture_filter_anisotropic');if(x)g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
  const AW=96,AH=224,none=new Float32Array(AW*AH).fill(1e4),arr=d=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.R16F,AW,AH,0,g.RED,g.FLOAT,d);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);return t};
  const cold=arr(none);
  // one physical matchbook
  const book=(key,o={})=>{const b=BOOKS[key]||key,im=paintBook(b),pt=g.createTexture();g.bindTexture(g.TEXTURE_2D,pt);g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,256,1,0,g.RGBA,g.FLOAT,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
    const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),r=rngs(b.name.length*7919+b.out.charCodeAt(2)),sticks=[];
    for(let k=0;k<15;k++){const back=k<8,i=back?k:k-8,x=back?(i-3.5)*.475:(i-3)*.475;sticks.push({m:M4.seq(M4.tr(x+(r()-.5)*.02,.05+(r()-.5)*.05,back?.13:.25),M4.rz((r()-.5)*.018),M4.rx(back?.0:.012)),sd:r()*10,bend:(r()-.5)*.05,on:true})}
    const B={b,o:image(im.o),i:image(im.i),pt,card:hex(b.card),sticks,sd:b.wear??r()*10,m:M4.id(),bt:-1e3,arr:cold,a1:.1,a2:-.2,fold(a1,a2){B.a1=a1;B.a2=a2;g.bindTexture(g.TEXTURE_2D,pt);g.texSubImage2D(g.TEXTURE_2D,0,0,0,256,1,g.RGBA,g.FLOAT,B.prof=profile(a1,a2));return B},
      leave(n){const ord=[8,14,9,0,13,7,10,1,12,6,2,11,5,3,4];sticks.forEach(s=>s.on=false);ord.slice(15-n).forEach(i=>sticks[i].on=true);return B}};return B.fold(.1,-.2)};
  const draw=(list,VP,sh,C)=>{for(const it of list){if(it.sticks){const B=it,u={uM:B.m,uVP:VP,uProf:B.pt,uArr:B.arr,uBt:B.bt,uSd:B.sd,uCardOn:1};if(sh)cardS(u);else cardP({...u,...C,uOut:B.o,uIn:B.i,uCard:B.card,uStrk:B.b.striker?1:0});g.bindVertexArray(card.v);g.drawElements(g.TRIANGLES,card.n,g.UNSIGNED_INT,0);
        const press=M4.mul(B.m,M4.tr(0,0,-.12*Math.min(1,Math.max(0,B.a1/1.3))));for(const s of B.sticks)if(s.on)one(M4.mul(press,s.m),s,B.b,VP,sh,C)}else one(it.m,it,it.b,VP,sh,C)}g.bindVertexArray(null)};
  const one=(m,s,b,VP,sh,C)=>{const u={uM:m,uVP:VP,uBurn:s.burn??-1,uSd:s.sd,uBend:s.bend||0,uCardOn:0,uArr:cold,uBt:-1e3};if(sh)stickS(u);else stickP({...u,...C,uHead:b.head,uTip:b.tip,uWood:b.stick,uHot:s.hot||0,uT:s.t||0});const k=api.quick&&(sh||!(s.burn>0))?rough:stick;g.bindVertexArray(k.v);g.drawElements(g.TRIANGLES,k.n,g.UNSIGNED_INT,0)};
  const feed=(B,VP,rate,t)=>{feedP({uM:B.m,uVP:VP,uProf:B.pt,uArr:B.arr,uBt:B.bt,uSd:B.sd,uRate:rate,uT:t});g.bindVertexArray(card.v);g.drawElements(g.TRIANGLES,card.n,g.UNSIGNED_INT,0);g.bindVertexArray(null)};
  const api={quick:false,feed,book,draw,shadow,sm,arr,AW,AH,cold,
    // depth from the flame's point of view
    cast(list,L,aim){const V=M4.look(L,aim),P=M4.persp(2.5,1,.25,40),VP=M4.mul(P,V);g.to(shadow);g.enable(g.DEPTH_TEST);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,3);draw(list,VP,true);g.disable(g.POLYGON_OFFSET_FILL);return VP}};
  return api;
}
