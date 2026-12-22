// Fire, worked out rather than drawn. We track how much fuel vapour is mixed into the air (Z).
// Where the mix is just right it burns: that surface is the flame. Inside it, soot forms and glows
// yellow-white. Where no soot has formed yet you see the bare blue reaction. Heat makes it rise.
const ZST='.17'; // the mix that burns
const FIRE_COMMON=`uniform vec2 dom,px;
float hot(float z){return z<${ZST}?z/${ZST}:max(0.,1.-(z-${ZST})/(1.-${ZST})*1.12);}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
`;
function makeFire(g,W,H,DX,DY){
  const P=s=>g.prog(FIRE_COMMON+s),vel=g.pair(W,H,'RG16F'),pr=g.pair(W,H,'R16F'),dv=g.fbo(W,H,'R16F'),sc=g.pair(W,H,'RGBA16F'),src=g.fbo(W,H,'RGBA16F'),px=[1/W,1/H],dom=[DX,DY];
  const back='vec2 back(sampler2D V,float dt,vec2 wind){vec2 a=texture(V,v).xy+wind;vec2 m=v-.5*dt*a/dom;a=texture(V,m).xy+wind;return v-dt*a/dom;}\n';
  const pAdv=P(back+`uniform sampler2D V,S;uniform float dt,t,buoy,stir,drag;uniform vec2 wind;
void main(){vec2 q=back(V,dt,wind);vec2 a=texture(V,q).xy;vec4 s=texture(S,v);float T=hot(s.x)*step(.004,s.x)+s.w*.35;a.y+=dt*buoy*T;
 vec2 p=v*dom;float e=.02;vec2 k=p*1.7+vec2(0,-t*9.);float c=n1(k+vec2(0,e))-n1(k-vec2(0,e)),d=n1(k+vec2(e,0))-n1(k-vec2(e,0));a+=dt*stir*vec2(c,-d)/e*(.25+T);
 vec2 k2=p*4.6+vec2(3.,-t*17.);c=n1(k2+vec2(0,e))-n1(k2-vec2(0,e));d=n1(k2+vec2(e,0))-n1(k2-vec2(e,0));a+=dt*stir*.35*vec2(c,-d)/e*T;
 a*=exp(-dt*drag);vec2 b=smoothstep(vec2(0),vec2(.04),v)*smoothstep(vec2(0),vec2(.04),1.-v);a*=mix(.92,1.,b.x*b.y);o=vec4(a,0,1);}`);
  const pBlur=P(`uniform sampler2D S;uniform vec2 d;uniform vec4 sg;void main(){vec4 c=texture(S,v),w=vec4(1);vec4 k=.5/(sg*sg+1e-5);for(int i=1;i<=9;i++){float x=float(i)*1.5-.5;vec4 e=exp(-x*x*k)*1.5;c+=(texture(S,v+d*x)+texture(S,v-d*x))*e;w+=2.*e;}o=c/w;}`);
  const pDiv=P(`uniform sampler2D V,S;uniform float gas;void main(){float l=texture(V,v-vec2(px.x,0)).x,r=texture(V,v+vec2(px.x,0)).x,b=texture(V,v-vec2(0,px.y)).y,t=texture(V,v+vec2(0,px.y)).y;vec2 h=dom*px;o=vec4((r-l)/(2.*h.x)+(t-b)/(2.*h.y)-gas*texture(S,v).x,0,0,1);}`);
  const pJac=P(`uniform sampler2D Q,D;float s(vec2 u){return u.x<0.||u.x>1.||u.y<0.||u.y>1.?0.:texture(Q,u).x;}void main(){float h=dom.x*px.x;o=vec4((s(v+vec2(px.x,0))+s(v-vec2(px.x,0))+s(v+vec2(0,px.y))+s(v-vec2(0,px.y))-h*h*texture(D,v).x)*.25,0,0,1);}`);
  const pGrad=P(`uniform sampler2D V,Q;void main(){vec2 h=2.*dom*px;o=vec4(texture(V,v).xy-vec2(texture(Q,v+vec2(px.x,0)).x-texture(Q,v-vec2(px.x,0)).x,texture(Q,v+vec2(0,px.y)).x-texture(Q,v-vec2(0,px.y)).x)/h,0,1);}`);
  const pSc=P(back+`uniform sampler2D V,S,F;uniform float dt,soot,burn,lean;uniform vec2 wind;
void main(){vec2 q=back(V,dt,wind);vec4 s=q.x<0.||q.x>1.||q.y<0.||q.y>1.?vec4(0):texture(S,q);vec4 f=texture(F,v);
 // f.y: how much of its own oxygen the fuel brings (a match head does, wood does not)
 float zt=1.-f.y;s.x=mix(s.x,f.y>.05?zt:max(s.x,1.),1.-exp(-dt*f.x));s.y=mix(s.y,1.,(1.-exp(-dt*f.x*3.))*f.y);float T=hot(s.x);
 float rich=smoothstep(${ZST}*.9,${ZST}*1.6,s.x);s.y+=dt*soot*rich*T*T*(1.-s.y);s.y*=exp(-dt*burn*(1.-rich));
 s.z+=dt*(f.z*8.+(1.-rich)*s.y*3.);s.z*=exp(-dt*.5);s.x*=exp(-dt*(.35+lean*(1.-smoothstep(0.,${ZST}*.92,s.x))));
 s.w=min(1.6,s.w*exp(-dt*5.)+dt*T*step(.02,s.x)*26.);s.w=mix(s.w,0.,1.-exp(-dt*f.x*2.));o=clamp(s,0.,3.);}`);
  const F={W,H,DX,DY,vel,sc,src,t:0,p:{buoy:700,stir:16,drag:.6,Dz:2,nu:1.6,soot:22,burn:260,gas:1.5,lean:40},
    step(dt,sub=6,wind=[0,0],it=26){const h=dt/sub,c=F.p,dx=F.DX/W;for(let i=0;i<sub;i++){F.t+=h;const base={dom,px,dt:h,t:F.t,wind};
      g.pass(pAdv,vel.b,{...base,V:vel.a,S:sc.a,...c});vel.swap();
      let s=Math.sqrt(2*c.nu*h)/dx,q=[s,s,s,s];g.pass(pBlur,vel.b,{S:vel.a,d:[px[0],0],sg:q});vel.swap();g.pass(pBlur,vel.b,{S:vel.a,d:[0,px[1]],sg:q});vel.swap();
      g.pass(pDiv,dv,{dom,px,V:vel.a,S:src,gas:c.gas});for(let k=0;k<it;k++){g.pass(pJac,pr.b,{dom,px,Q:pr.a,D:dv});pr.swap()}
      g.pass(pGrad,vel.b,{dom,px,V:vel.a,Q:pr.a});vel.swap();
      g.pass(pSc,sc.b,{...base,V:vel.a,S:sc.a,F:src,...c});sc.swap();
      s=Math.sqrt(2*c.Dz*h)/dx;q=[s,s*.25,s*.3,s];g.pass(pBlur,sc.b,{S:sc.a,d:[px[0],0],sg:q});sc.swap();g.pass(pBlur,sc.b,{S:sc.a,d:[0,px[1]],sg:q});sc.swap()}},
    size(x,y){F.DX=dom[0]=x;F.DY=dom[1]=y},
    clear(){for(const x of[vel.a,vel.b,pr.a,pr.b,sc.a,sc.b,src]){g.to(x);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)}F.t=0}};
  // turn the state into light
  F.glow=`vec3 black(float T){return vec3(1.,pow(T,1.55)*.62,pow(T,3.3)*.33)*pow(T,4.);}
vec4 fireLight(vec4 s){float z=s.x,T=hot(z);float soot=s.y*smoothstep(.04,.30,s.y);vec3 c=black(clamp(T*1.04,0.,1.1))*soot*9.;
 float sheet=exp(-pow((z-${ZST})/.055,2.));c+=vec3(.05,.17,1.)*sheet*exp(-s.y*11.)*exp(-s.w*4.2)*.17*smoothstep(.25,.95,T);c+=vec3(.30,.10,.24)*smoothstep(${ZST},.5,z)*exp(-s.y*14.)*.05;return vec4(c,1.-exp(-soot*1.3));}
`;
  return F;
}
