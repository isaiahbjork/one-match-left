// Puts one frame together: many quick exposures through a slightly different part of the lens,
// each lit from a different point inside the flame, averaged. That gives focus, soft shadows and clean edges.
function makeView(g,o={}){
  const S=makeScene(g),DOM=o.dom||[9,11.25],F=makeFire(g,o.fw||320,o.fh||400,DOM[0],DOM[1]);const txt=document.createElement('canvas'),tx=txt.getContext('2d');txt.width=1080;txt.height=1350;const tt=g.createTexture();let tk=null;let w=0,h=0,main,acc,bl=[];
  const emis=g.fbo(48,60,'RGBA16F',false,g.NEAREST),eb=new Float32Array(48*60*4);
  const pE=g.prog(FIRE_COMMON+F.glow+`uniform sampler2D S;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec2 u=v+(vec2(i,j)-1.5)/4./vec2(48,60);c+=min(fireLight(texture(S,u)).rgb,vec3(14.));}o=vec4(c/16.,1);}`);
  const pF=g.prog(`#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;
`+FIRE_COMMON+F.glow+`uniform sampler2D S;uniform vec3 uSm;uniform float uK,uTop,uWarm,uJet,uT;uniform vec2 uCore;
vec4 cub(vec2 u){vec2 z=vec2(textureSize(S,0));vec2 p=u*z-.5,f=fract(p);p-=f;vec2 a=f*f*(3.-2.*f);f=mix(f,a,.0);vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3;vec2 s0=w0+w1,s1=w2+w3;vec2 t0=(p+w1/s0-.5)/z,t1=(p+w3/s1+1.5)/z;return (texture(S,t0)*s0.x+texture(S,vec2(t1.x,t0.y))*s1.x)*s0.y+(texture(S,vec2(t0.x,t1.y))*s0.x+texture(S,t1)*s1.x)*s1.y;}
void main(){vec4 s=cub(v);vec4 f=fireLight(s);float ed=smoothstep(0.,.05,min(min(v.x,1.-v.x),v.y))*smoothstep(0.,uTop,1.-v.y);float sm=1.-exp(-s.z*.5);f.rgb*=uK;
 // while the head is still flaring, the light is fiercest right at the head and ragged further out
 if(uJet>.01){vec2 p=v*dom-uCore;float d=length(p)/.62;float r=n1(p*4.2-vec2(0,uT*19.))*.6+n1(p*9.-vec2(3.,uT*27.))*.4;f.rgb*=mix(1.,(.10+.9*exp(-d*d*.55)+5.*exp(-d*d*5.))*(.52+.75*r+.7*exp(-d*d*2.)),uJet);}
 f.rgb*=mix(vec3(1.),mix(vec3(1.05,.60,.22),vec3(1.,.93,.78),smoothstep(.5,5.,dot(f.rgb,vec3(.4,.5,.1)))),uWarm);o=vec4(f.rgb+uSm*sm,f.a*.45+sm*.35)*ed;}`,`#version 300 es
in vec2 a;out vec2 v;uniform mat4 uVP;uniform vec3 uO;uniform vec2 dom;void main(){v=a*.5+.5;gl_Position=uVP*vec4(uO+vec3(v*dom,0),1);}`);
  const quad=g.createVertexArray();{const b=g.createBuffer();g.bindVertexArray(quad);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null)}
  const pC=g.prog(`uniform sampler2D S;void main(){o=min(texture(S,v),vec4(60.));}`),pD=g.prog(`uniform sampler2D S;uniform vec2 px;void main(){vec3 c=vec3(0);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture(S,v+vec2(i,j)*px*1.)
.rgb*(i==0?2.:1.)*(j==0?2.:1.);o=vec4(c/16.,1);}`),pU=g.prog(`uniform sampler2D S;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture(S,v+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);o=vec4(c/16.*k,1);}`);
  const pP=g.prog(NOISE+`uniform sampler2D S,B,X;uniform float ex,uT,gr,vg,bk;uniform vec2 R;
vec3 tone(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=v-.5;vec3 h=vec3(texture(S,v-c*.0012).r,texture(S,v).g,texture(S,v+c*.0012).b);vec3 b=texture(B,v).rgb;h+=b*bk;h*=ex*(1.-vg*dot(c,c)*1.6);float l=dot(h,vec3(.3,.6,.1));h=mix(h,vec3(l)*vec3(1.05,1.,.9),.0);
 vec3 t=pow(tone(h),vec3(1./2.2));vec4 wd=texture(X,v);t=mix(t,wd.rgb/max(wd.a,.001),wd.a);vec2 q=gl_FragCoord.xy*1080./R.x;float n=n2(q*.62+fract(uT*.37)*vec2(931.,517.))+n2(q*1.3+fract(uT*.61)*vec2(313.,787.))-1.;float L=dot(t,vec3(.3,.6,.1));t+=n*gr*(.35+1.*sqrt(max(L,0.))*(1.-L));t+=(h2(gl_FragCoord.xy+uT)-.5)/255.;o=vec4(t,1);}`);
  const pSrc=g.prog(FIRE_COMMON+`uniform vec2 pos,dir;uniform float rate,len,rad,jet,uT,smoke,ox;void main(){vec2 p=v*dom-pos;float h=clamp(dot(p,dir),0.,len);vec2 q=p-dir*h;float an=atan(q.y,q.x);float r=rad*(1.+jet*(n1(vec2(an*1.6+uT*23.,uT*31.))*1.8-.6)*step(h,.02));float m=smoothstep(.05,-.05,length(q)-r);o=vec4(m*rate*(1.-jet*.6*n1(p*14.+uT*50.)),m*ox,m*smoke,0);}`);
  // sparks and embers: little streaks of light
  const pK=g.prog(`#version 300 es
precision highp float;in vec2 q;in vec4 c;out vec4 o;void main(){float d=length(q);o=vec4(c.rgb*exp(-d*d*3.2)*smoothstep(1.,.6,d),0);}`,`#version 300 es
in vec2 a;in vec3 p0;in vec3 p1;in vec4 col;in float sz;out vec2 q;out vec4 c;uniform mat4 uVP;uniform vec2 res;void main(){vec4 A=uVP*vec4(p0,1),B=uVP*vec4(p1,1);vec2 s=A.xy/A.w*res,e=B.xy/B.w*res;vec2 d=e-s;float l=length(d);d=l>.001?d/l:vec2(1,0);vec2 n=vec2(-d.y,d.x);float r=max(sz*res.y*3.8/A.w,1.1);float k=sz*res.y*3.8/A.w/r;vec2 P=mix(s,e,a.x*.5+.5)+d*a.x*r+n*a.y*r;q=vec2(a.x,a.y);c=col*k*k/(1.+l/r*.35);gl_Position=vec4(P/res,(A.z/A.w),1);}`,['a','p0','p1','col','sz']);
  const kv=g.createVertexArray(),kb=g.createBuffer();{g.bindVertexArray(kv);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,kb);[[1,3,0],[2,3,12],[3,4,24],[4,1,40]].forEach(([i,n,o])=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,44,o);g.vertexAttribDivisor(i,1)});g.bindVertexArray(null)}
  const size=(W2,H2)=>{if(W2===w&&H2===h)return;w=W2;h=H2;main=g.fbo(w,h,'RGBA16F',true);acc=g.fbo(w,h,'RGBA16F');bl=[];let a=w>>1,b=h>>1;for(let i=0;i<6;i++){bl.push([g.fbo(a,b,'RGBA16F'),g.fbo(a,b,'RGBA16F')]);a=Math.max(2,a>>1);b=Math.max(2,b>>1)}};
  // small words on top of the picture
  const words=L=>{const k=JSON.stringify(L);if(k===tk)return;tk=k;tx.clearRect(0,0,1080,1350);for(const[s,x,y,size,font,a,ls,w,st]of L)T(tx,s,x,y,size,font,`rgba(244,226,196,${a})`,{ls:ls||0,w:w||'400',st:st||'normal'});g.bindTexture(g.TEXTURE_2D,tt);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,txt);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)};
  const V={S,F,DOM,dom(x,y){DOM[0]=x;DOM[1]=y;F.size(x,y)},org:[-4.5,-1,1],light:{p:[0,0,0],c:[0,0,0],pw:0,cdf:null},
    // feed the fire. list: {p:[x,y], dir, len, rad, rate, jet, smoke}, plus cards that are burning
    fuel(list,cards=[]){g.disable(g.DEPTH_TEST);g.to(F.src);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);for(const s of list){pSrc({dom:DOM,pos:[s.p[0]-V.org[0],s.p[1]-V.org[1]],dir:s.dir||[0,-1],rate:s.rate??50,len:s.len??.3,rad:s.rad??.17,jet:s.jet||0,uT:F.t,smoke:s.smoke||0,ox:s.ox||0});g.full()}
      const O=new Float32Array([2/DOM[0],0,0,0,0,2/DOM[1],0,0,0,0,-.01,0,-1-2*V.org[0]/DOM[0],-1-2*V.org[1]/DOM[1],0,1]);g.blendEquation(g.MAX);for(const c of cards)S.feed(c.B,O,c.rate??45,F.t);g.blendEquation(g.FUNC_ADD);g.disable(g.BLEND)},
    // each particle: from, to, colour, size (cm)
    streaks(ps,VP){if(!ps.length)return;const d=new Float32Array(ps.length*11);ps.forEach((p,i)=>d.set([...p.a,...p.b,...p.c,0,p.s],i*11));g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);pK({uVP:VP,res:[w,h]});g.bindVertexArray(kv);g.bindBuffer(g.ARRAY_BUFFER,kb);g.bufferData(g.ARRAY_BUFFER,d,g.DYNAMIC_DRAW);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,ps.length);g.bindVertexArray(null)},
    // where in the flame is the light coming from?
    sense(){g.disable(g.BLEND);g.pass(pE,emis,{S:F.sc.a,dom:DOM,px:[1/F.W,1/F.H]});g.readPixels(0,0,48,60,g.RGBA,g.FLOAT,eb);let t=0,c=[0,0,0];const cd=new Float32Array(48*60);for(let i=0;i<cd.length;i++){const l=eb[i*4]*.4+eb[i*4+1]*.5+eb[i*4+2]*.1;t+=l;cd[i]=t;for(let k=0;k<3;k++)c[k]+=eb[i*4+k]}const A=DOM[0]*DOM[1]/2880;V.light={pw:t*A,c:c.map(x=>x*A),cdf:cd,tot:t}},
    pick(u,a,b){const{cdf:c,tot:t}=V.light;if(!t)return[0,0,0];let l=0,r=c.length-1,x=u*t;while(l<r){const m=l+r>>1;c[m]<x?l=m+1:r=m}return[V.org[0]+(l%48+a)/48*DOM[0],V.org[1]+((l/48|0)+b)/60*DOM[1],V.org[2]]},
    // the camera: eye, target, focus distance, aperture
    frame(list,cam,o={}){size(o.w||1080,o.h||1350);const n=o.n||16,seed=o.seed||0,rn=rngs(1234+seed*77);const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r};
      const s1=rn(),s2=rn(),s3=rn(),aim=o.aim||cam.at,K=o.power??9,amb=o.amb??.0016;
      for(let i=0;i<n;i++){const lamp=o.lamp,on=V.light.tot>0&&!lamp;const L=on?V.pick((hal(i+1,2)+s1)%1,(hal(i+1,3)+s2)%1,(hal(i+1,5)+s3)%1):lamp?lamp.p.map(x=>x+(rn()-.5)*1.6):[0,3,4];if(on)L[2]+=((hal(i+1,7)+s2)%1-.5)*.35;
        g.disable(g.BLEND);const items=typeof list==='function'?list((i+.5)/n):list;const sv=on||lamp?S.cast(items,L,aim):M4.id();
        const jx=((hal(i+1,2)+s2)%1-.5)*2/w,jy=((hal(i+1,3)+s3)%1-.5)*2/h,th=6.2832*((hal(i+1,5)+s1)%1),ap=cam.ap*Math.sqrt((hal(i+1,7)+s3)%1),ox=Math.cos(th)*ap,oy=Math.sin(th)*ap;
        const c=cam.path?cam.path((i+.5)/n):cam;const fd=c.fd||Math.hypot(...c.eye.map((v,k)=>v-c.at[k]));const lens=M4.id();lens[12]=-ox;lens[13]=-oy;lens[8]=-ox/fd;lens[9]=-oy/fd;const VP=M4.seq(M4.persp(c.fov,w/h,1,200,jx,jy),lens,M4.look(c.eye,c.at,c.up));
        g.to(main);g.clearColor(0,0,0,1);g.depthMask(true);g.enable(g.DEPTH_TEST);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
        const lc=lamp?lamp.c:V.light.c.map(x=>x*K);S.draw(items,VP,false,{uEye:c.eye,uL:L,uLc:lc,uSVP:sv,uSh:S.sm,uAmb:amb});
        g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);const sl=(V.light.pw*.05+.002);pF({uVP:VP,uO:V.org,dom:DOM,px:[1/F.W,1/F.H],S:F.sc.a,uK:o.fire??1.6,uTop:o.top??.12,uWarm:o.warm||0,uJet:o.jet||0,uT:F.t,uCore:o.core?[o.core[0]-V.org[0],o.core[1]-V.org[1]]:[0,0],uSm:[sl,sl*.72,sl*.5]});g.bindVertexArray(quad);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.bindVertexArray(null);if(o.extra)o.extra(VP,c,(i+.5)/n);g.depthMask(true);g.disable(g.DEPTH_TEST);
        g.to(acc);const hold=o.keep||0;if(!i){if(hold){g.blendFunc(g.ZERO,g.CONSTANT_ALPHA);g.blendColor(0,0,0,hold);pC({S:main});g.full()}else{g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)}}g.blendFunc(g.CONSTANT_ALPHA,g.ONE);g.blendColor(0,0,0,(1-hold)/n);pC({S:main});g.full();g.disable(g.BLEND)}
      let src=acc;for(const[a]of bl){g.pass(pD,a,{S:src,px:[1/src.w,1/src.h]});src=a}for(let i=bl.length-2;i>=0;i--){const a=bl[i][0],b=bl[i+1][0];g.to(a);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);pU({S:b,px:[1/b.w,1/b.h],k:.72});g.full();g.disable(g.BLEND)}
      words(o.words||[]);g.pass(pP,null,{S:acc,X:tt,B:bl[0][0],ex:o.ex??1,uT:seed,gr:o.gr??.07,vg:o.vg??.5,bk:o.bloom??.045,R:[g.canvas.width,g.canvas.height]})}};
  return V}
