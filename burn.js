// How a match and a card burn over time.
// arrival times: how long the burn takes to reach every point of the card. Fire climbs, so up is faster.
function spread(pts,o={}){const w=96,h=224,d=new Float32Array(w*h).fill(1e4),dx=W/w,dy=LEN/h,sd=o.seed||5,f=(a,b)=>{const s=Math.sin(a*127.1+b*311.7+sd)*43758.5453;return s-Math.floor(s)},N=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;return(f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v};
  const B=Array.from({length:4000},()=>[]),put=(i,t)=>{if(t<d[i]){d[i]=t;B[Math.min(3999,t*100|0)].push(i)}},near=[];for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(a||b)near.push([a,b]);
  for(const[x,s,t]of pts)put(Math.min(h-1,s/dy|0)*w+Math.max(0,Math.min(w-1,(x+W/2)/dx|0)),t||0);
  for(let b=0;b<4000;b++)for(let q=0;q<B[b].length;q++){const i=B[b][q],t=d[i];if((t*100|0)<b)continue;const x=i%w,y=i/w|0;for(const[a,c]of near){const X=x+a,Y=y+c;if(X<0||Y<0||X>=w||Y>=h)continue;const l=Math.hypot(a*dx,c*dy),sp=(o.v||1.5)*(.45+1.2*N(X*.13,Y*.13))*(1+(o.up??.6)*c*dy/l)*(o.gate?o.gate(X*dx-W/2,Y*dy):1);put(Y*w+X,t+l/Math.max(.05,sp))}}
  return d}
// one struck match, t seconds after the scratch
const ease=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
function matchFire(t,o={}){const f=t<0?0:Math.exp(-Math.pow(Math.max(0,t-.05)/.17,2)),out=o.out!=null&&t>o.out?1:0,down=o.out!=null?1-ease(o.out-.55,o.out,t):1;
  return{phys:{gas:lerp(1.22,1.5,f)*lerp(.55,1,down),stir:lerp(16,520,f),Dz:lerp(2,.75,f),nu:lerp(1.6,.45,f),soot:lerp(22,150,f),buoy:lerp(700,820,f)},
    rate:t<0||out?0:lerp(55*down,95,f),rad:lerp(.165,.26,f)*lerp(.55,1,down),len:lerp(.30,.05,f),jet:f,ox:f>.05?.70*f+.06:0,smoke:t<0?0:out?lerp(1.2,0,ease(o.out,o.out+1.1,t)):f*.5,burn:t<0?-1:.10+.36*(1-Math.exp(-t*3.2))+t*(o.rate??.13),hot:t<0?0:out?Math.exp(-(t-o.out)*2.1):lerp(1,2.4,f)}}
function sparks(seed,p,dir,n=46){const r=rngs(seed),L=[];for(let i=0;i<n;i++){const a=Math.atan2(dir[1],dir[0])+(r()-.5)*(i<n*.6?1.1:5),v=(6+34*r()*r())*(i<n*.6?1.2:.8);L.push({p:[p[0]+(r()-.5)*.15,p[1]+(r()-.5)*.15,p[2]+(r()-.5)*.1],v:[Math.cos(a)*v,Math.sin(a)*v+4,(r()-.35)*12],t:r()*.09,l:.10+.42*r()*r(),s:.010+.016*r(),k:5+5*r()})}
  const at=(q,t)=>{const e=(1-Math.exp(-q.k*t))/q.k;return[q.p[0]+q.v[0]*e,q.p[1]+q.v[1]*e-60*t*t*.5,q.p[2]+q.v[2]*e]};
  return(t,sh)=>L.filter(q=>t>q.t&&t<q.t+q.l).map(q=>{const u=t-q.t,x=u/q.l,b=Math.pow(1-x,1.3)*55;return{a:at(q,Math.max(0,u-sh)),b:at(q,u),c:[b,b*lerp(.62,.22,x),b*lerp(.30,.03,x)],s:q.s}})}
