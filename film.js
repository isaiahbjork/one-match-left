// "one match left": the shots, in order. Time is in seconds.
const FPS=24,DUR=29.4,BEAT=.6,CUTS={blue:.9,lucky:4.5,low:6.9,eleven:9.3,m1:11.7,m2:12.0,m3:12.3,m4:12.6,margot:12.9,last:15.9,end:27.3},RINGS=[24.6,26.3];
const CLOSED=[Math.PI/2-.22,Math.PI/2+.26];
let V,g,SH,cur=-1,ft=-1;
const v3=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),wob=(t,s,a)=>[Math.sin(t*1.1+s)*.6+Math.sin(t*2.3+s*2.)*.3,Math.sin(t*.9+s*3.)*.6+Math.sin(t*2.7+s)*.25,Math.sin(t*.7+s*5.)*.5].map(x=>x*a);
// a match whose head sits at h, leaning by a
const inHand=(b,h,a,m,o={})=>({m:M4.seq(M4.tr(...h),M4.rz(a),M4.ry(o.ry||0),M4.rx(o.rx||0),M4.tr(0,-STICK+.13,0)),b,burn:m.burn,hot:m.hot,sd:o.sd||3.3,bend:0,t:o.t||0});
// overshoot a little, the way card springs
const spring=(t,d,k=.16)=>{if(t<=0)return 0;const x=t/d;return 1-Math.exp(-x*4.2)*(Math.cos(x*5.2)+.55*Math.sin(x*5.2))};
function shotMatch(o){ // the usual shot: strike, settle, look at the book
  let sp,B;const me={t0:o.t0,t1:o.t1,cap:o.cap,init(){B=BK[o.book];B.leave(o.left);B.bt=-1e3;B.m=M4.ry(o.turn||0);V.dom(...(o.dom||[9,11.25]));V.F.clear();sp=sparks(o.t0*100|0,o.at(0),o.dir||[-.6,.8],o.ns??50);o._u=o.u0||0;if(o.u0)for(let i=0;i<22;i++){me.step(o.t0,1/FPS);o._u=o.u0}},
    pos:t=>o.at(t),
    step(t,dt){const k=t-o.t0-(o.lag||0),s=k<.35?(o.slow||.42):(o.speed||.6);o._u+=k<0?0:dt*s;const m=o._m=matchFire(o._u,o),p=o.at(t);V.org=o.org?o.org(p):[p[0]-V.DOM[0]/2,p[1]-V.DOM[1]*.30,p[2]];V.org[2]=p[2];Object.assign(V.F.p,m.phys);const a=o.lean(t);V.fuel([{p,dir:[Math.sin(a),-Math.cos(a)],...m}],o.cards?o.cards(t):[]);V.F.step(dt*s,8,o.wind?o.wind(t):[0,0])},
    draw(t){if(o.fold)B.fold(...o.fold(t));const u=o._u,sh=o.shutter||.5;return{items:k=>{const q=t+k*sh/FPS;return[B,inHand(B.b,o.at(q),o.lean(q),o._m,{t:u,sd:o.t0,ry:o.ry,rx:o.rx})]},cam:o.cam(t),opt:{power:typeof o.power==='function'?o.power(t):o.power||11,fire:lerp(1.6,o.flare||1.5,Math.min(1,o._m.jet||0)),jet:Math.min(1,(o._m.jet||0)*1.4),core:o.at(t),warm:Math.min(1,o._m.jet||0),extra:(VP,c,k)=>V.streaks(sp(u+k*.010,.012),VP)}}}};return me}
const cam=(t,s,eye0,eye1,at0,at1,k,o={})=>{const e=v3(eye0,eye1,k).map((x,i)=>x+wob(t,s,o.w??.10)[i]),a=v3(at0,at1,k).map((x,i)=>x+wob(t,s+9,(o.w??.10)*.35)[i]);return{eye:e,at:a,fov:o.fov||.42,ap:o.ap??.16,fd:o.fd}};
let BK={};
async function init(canvas,o={}){g=GL(canvas);await loadFonts();V=makeView(g,o);for(const k in BOOKS)BK[k]=V.S.book(k);
  const c=CUTS;
  const open=(t,a,d=.75,to=[.07,-.17])=>{const k=spring(t-a,d);return[lerp(CLOSED[0],to[0],k),lerp(CLOSED[1],to[1],k)]};
  const macro=(t0,t1,book,s,at,eye,lean)=>shotMatch({t0,t1,book,left:3,turn:.2*s,dom:[4.6,5.75],slow:.34,at:()=>at,lean:()=>lean,fold:()=>[.07,-.17],cam:t=>cam(t,s,eye,eye.map((x,i)=>x+(at[i]-x)*.06),at,at,(t-t0)/(t1-t0),{fov:.40,ap:.085,w:.03}),power:9,flare:1.3,ns:70,dir:[-s,.7]});
  SH=[
   {t0:0,t1:c.blue,init(){V.F.clear()},step(){V.fuel([]);V.org=[-4.5,0,1]},draw:t=>({items:[],cam:cam(t,1,[0,2,18],[0,2,18],[0,2,0],[0,2,0],0),opt:{}})},
   shotMatch({t0:c.blue,t1:c.lucky,cap:'9:40 PM',book:'blue',left:15,turn:-.20,at:t=>{const k=ease(c.blue+1.3,c.blue+2.5,t),e=1-Math.exp(-(t-c.blue)*9);return[1.55+.45*(1-e)+.35*k,2.55-.7*(1-e)+1.35*k,1.75-.2*k].map((x,i)=>x+wob(t,2,.05)[i])},lean:t=>.55-.12*ease(c.blue+1.3,c.blue+2.5,t),fold:t=>open(t,c.blue+1.55),
     cam:t=>cam(t,1,[-1.4,2.6,17.6],[-1.0,4.6,21.5],[0,2.35,.3],[.1,3.75,.3],ease(c.blue+.9,c.blue+2.9,t),{ap:.15})}),
   shotMatch({t0:c.lucky,t1:c.low,cap:'11:55 PM',book:'lucky',left:11,turn:.16,lag:.10,at:t=>{const k=(t-c.lucky)/.15,d=Math.min(1,k),u=ease(c.lucky+.16,c.lucky+.85,t);return[-1.5+2.7*d+.65*u,.74+2.5*u,.62+1.0*u].map((x,i)=>x+wob(t,5,.05*u)[i])},lean:t=>1.05-.6*ease(c.lucky+.1,c.lucky+.8,t),dir:[1,.35],fold:t=>open(t,c.lucky+1.15,.6),
     cam:t=>cam(t,4,[1.3,1.6,14.5],[.9,4.2,20.5],[.1,1.55,.3],[.1,3.7,.3],ease(c.lucky+.35,c.lucky+1.9,t),{ap:.15})}),
   shotMatch({t0:c.low,t1:c.eleven,cap:'1:20 AM',book:'low',left:7,turn:.24,at:t=>[1.75-.9*ease(c.low+.7,c.low+2.3,t),4.0+.15*Math.sin(t*2.),1.65].map((x,i)=>x+wob(t,7,.05)[i]),lean:()=>.42,fold:()=>[.10,-.20],
     cam:t=>cam(t,7,[-3.2,2.6,16.2],[-1.6,3.4,19.6],[.2,3.05,.3],[.15,3.2,.3],(t-c.low)/2.4,{ap:.24,fd:lerp(16.6,19.4,(t-c.low)/2.4)})}),
   shotMatch({t0:c.eleven,t1:c.m1,cap:'3:05 AM',book:'eleven',left:4,turn:-.12,at:t=>{const k=ease(c.eleven+.45,c.eleven+1.15,t),z=1.7-3.1*k;return[2.55-2.45*ease(c.eleven+.85,c.eleven+1.75,t),4.55,z].map((x,i)=>x+wob(t,11,.04)[i])},lean:t=>.5-.3*ease(c.eleven+.8,c.eleven+1.6,t),fold:()=>[.05,-.10],thru:1,
     cam:t=>cam(t,11,[1.4,3.9,22.4],[.6,4.1,20.6],[.1,3.55,.3],[.1,3.75,.3],(t-c.eleven)/2.4),power:t=>lerp(12,52,ease(c.eleven+.55,c.eleven+1.05,t))}),
   macro(c.m1,c.m2,'lucky',1,[.3,4.2,1.6],[1.6,3.9,8.2],.3),macro(c.m2,c.m3,'low',-1,[-.2,4.4,1.6],[-2.0,4.9,7.6],-.5),macro(c.m3,c.m4,'eleven',1,[.1,4.1,1.6],[.6,3.2,7.0],.9),macro(c.m4,c.margot,'blue',-1,[0,4.3,1.6],[-.9,4.3,6.4],-.15),
   shotMatch({t0:c.margot,t1:c.last,cap:'4:50 AM',book:'margot',left:1,turn:.10,u0:9,out:9.85,rate:.17,power:20,at:t=>[1.95,4.3,1.7].map((x,i)=>x+wob(t,13,.05)[i]),lean:()=>.35,fold:t=>open(t,c.margot+.30,.7),ns:0,
     cam:t=>cam(t,13,[-1.2,3.2,19.5],[-.8,4.1,20.6],[0,2.7,.3],[.05,3.75,.3],ease(c.margot,c.margot+1.4,t))}),
   last()];
  return V}
// the last match, the card catching, and what the embers were
function last(){const c=CUTS,T0=c.last,TB=T0+2.55;let B,sp,u=0,m,arrv,cool=0;const city=makeCity(g,0,17.2,9.6,-3.5);const em=[];call_=city.win.filter(w=>!w.back&&w.y<19&&w.y>18&&Math.abs(w.x)<1.3).sort((a,b)=>Math.abs(a.x-.5)-Math.abs(b.x-.5))[0];city.win.forEach(w=>{if(w!==call_&&Math.hypot(w.x-call_.x,(w.y-call_.y)*.8)<.42)w.dark=1});
  const at=t=>{const k=ease(T0+1.75,TB,t),e=1-Math.exp(-(t-T0)*9),z=ease(TB+.7,TB+1.8,t);return[2.35+.4*(1-e)-.62*k+1.6*z,5.6-.6*(1-e)+1.45*k-2.2*z,1.7-1.15*k+1.3*z].map((x,i)=>x+wob(t,17,.05*(1-k))[i])},lean=t=>.45+.25*ease(T0+1.6,TB,t);
  const bt=t=>(t-TB)*1.0-.25;
  return{t0:T0,t1:DUR,cap:null,init(){B=BK.margot;B.leave(0);B.fold(.07,-.17);B.m=M4.ry(.04);V.dom(9.6,12);V.F.clear();u=0;sp=sparks(777,at(T0),[-.6,.8],60);const arr=spread([[1.75,9.15,0],[1.9,8.9,.05]],{v:1.75,up:.22,seed:8,gate:(x,s)=>s<5.6?.55:1});B.arr=V.S.arr(arr);
      if(!em.length){const r=rngs(41),pr=B.prof;const ord=city.win.map((w,i)=>i).filter(i=>!city.win[i].dark&&city.win[i]!==call_),n=Math.min(420,ord.length);for(let i=0;i<n;i++){let x,s,a,q=0;do{x=(r()-.5)*W*.96;s=5.8+r()*3.4;a=arr[Math.min(223,s/LEN*224|0)*96+Math.min(95,(x/W+.5)*96|0)]}while(a>3.6&&q++<30);const j=Math.min(255,s/LEN*255|0),w=city.win[ord[i]],tb=TB+.25+a+r()*.9;em.push({w,i:ord[i],t:tb,p:[x,pr[j*4],pr[j*4+1]+.1],tA:lerp(TB+3.85,TB+5.65,Math.pow(r(),.8)),s:r()*99,v:1.5+1.7*r(),z:r()})}city.map=new Map(em.map(e=>[e.i,e]))}},
    step(t,dt){const k=t-T0,s=k<.35?.42:t>TB+.3?.62:.6;u+=dt*s;m=matchFire(u,{out:t>TB+1.35?(cool||(cool=u)):null});const p=at(t),a=lean(t),b=ease(TB,TB+.5,t);V.org=[-4.6,1.4,p[2]];if(t>TB)V.org[2]=lerp(p[2],.55,b);Object.assign(V.F.p,m.phys);if(b>0&&u>.8)Object.assign(V.F.p,{gas:lerp(1.22,.55,b),stir:lerp(16,240,b),Dz:lerp(2,.62,b),nu:lerp(1.6,.42,b),soot:lerp(22,60,b),buoy:lerp(700,900,b)});B.bt=t<TB?-1e3:bt(t);const f=1-ease(TB+2.7,TB+4.0,t);V.fuel(m.rate>0?[{p,dir:[Math.sin(a),-Math.cos(a)],...m,rate:m.rate*lerp(1,1.6,b)}]:[],t>TB?[{B,rate:36*f}]:[]);V.F.step(dt*s,8)},
    draw(t){const near=ease(RINGS[0]-.4,CUTS.end+.25,t);const rise=ease(TB+2.5,TB+6.6,t),e0=[-.7,5.7,17.5],dz=28*Math.pow(1.75/28,near),nw=1-(dz-1.75)/26.25,e1=[lerp(0,call_.x-.06,nw),lerp(19.3,call_.y+.04,nw),dz-3.5],a0=[.05,5.5,.3],a1=[lerp(0,call_.x,nw),lerp(20,call_.y+.02,nw),-3.5];const pre=ease(T0+.2,TB+1.,t);const C=cam(t,17,v3(e0,[-.4,6.1,16.2],pre),e1,v3(a0,[.05,6.0,.3],pre),a1,rise,{w:.09*(1-rise*.8)*(1-near*.9),ap:lerp(.16,.05,rise)});
      const dawn=ease(TB+3.6,TB+6.8,t);const swirl=(e,q)=>{const x=q-e.t,h=e.v*x+.35*x*x;return[e.p[0]+.55*Math.sin(x*1.7+e.s)*x*.55+.25*Math.sin(x*4.1+e.s*3)*Math.min(1,x),e.p[1]+h,e.p[2]+(e.z-.35)*1.2*x+.2*Math.sin(x*3.+e.s*7)]};
      const ep=(e,q)=>{const k=Math.pow(ease(e.tA-2.6,e.tA,q),1.15);const f=swirl(e,Math.min(q,e.tA));return v3(f,[e.w.x,e.w.y,-3.5],k)};
      const on=(w,i)=>{if(w.dark||w===call_)return 0;const e=city.map.get(i);if(e)return ease(e.tA-.25,e.tA+.12,t);return ease(0,.12,t-lerp(TB+4.75,TB+7.4,w.t))};
      let call=0;for(const r of RINGS)for(const o of[0,.0])if(t>r)call=Math.max(call,(t<r+1.0?.75+.25*Math.sin((t-r)*62):.55));
      return{items:q=>[B,inHand(B.b,at(t+q*.5/FPS),lean(t),m,{t:u,sd:2.2})],cam:C,opt:{power:lerp(lerp(11,19,ease(T0+.5,T0+1.6,t)),8,ease(TB+.3,TB+1.1,t)),jet:Math.min(1,(m.jet||0)*1.4),core:at(t),fire:lerp(1.5,1.0,ease(TB+.6,TB+2.4,t)),warm:Math.max(ease(TB,TB+.9,t),Math.min(1,m.jet||0)),top:lerp(.12,.55,ease(TB+1.,TB+2.6,t)),aim:[0,5,0],bloom:.05,extra:(VP,cc,k)=>{const q=t+k*.5/FPS;if(dawn>0){g.disable(g.DEPTH_TEST);city.draw(VP,q,on,dawn,call,1-.6*ease(RINGS[0],RINGS[0]+.35,t),[lerp(1.1,0,ease(RINGS[1]-.55,RINGS[1]+.25,t)),t<RINGS[1]-.55?0:t<RINGS[1]+.62?.3:1]);g.enable(g.DEPTH_TEST)}V.streaks(sp(u+k*.010,.012),VP);const L=[];for(const e of em){if(q<e.t||t>e.tA+.15)continue;const x=q-e.t,fl=.6+.4*Math.sin(x*17+e.s*9),b=(5.5*Math.exp(-x*.55)+1.6)*fl*(1-ease(e.tA-.1,e.tA+.15,t))*ease(0,.08,x);L.push({a:ep(e,q-.010),b:ep(e,q),c:[b,b*.30,b*.05],s:.016+.014*e.z})}V.streaks(L,VP)}}}}}}
// draw frame f. Fire has a memory, so a jump means running the shot up to that point.
function frame(f,o={}){const t=f/FPS,dt=1/FPS;let i=SH.findIndex(s=>t<s.t1);if(i<0)i=SH.length-1;const s=SH[i];
  if(i!==cur||f<=ft){cur=i;s.reset&&s.reset();s.init();ft=Math.ceil(s.t0*FPS-1e-6)-1}
  for(let k=ft+1;k<=f;k++)s.step(k/FPS,dt);ft=f;V.sense();const d=s.draw(t),w=[];
  if(s.cap){const a=ease(s.t0+.10,s.t0+.35,t)*(1-ease(s.t1-.25,s.t1,t))*.92;if(a>0)w.push([s.cap,540,1268,40,'Deco',+a.toFixed(3),10,'600'])}
  const end=t>=CUTS.end;if(end){const a=ease(CUTS.end+.25,CUTS.end+.6,t)*(1-ease(DUR-.45,DUR-.1,t));w.push(['one match left',540,692,60,'Deco',+a.toFixed(3),3,'600'])}
  V.frame(d.items,d.cam,{seed:f,n:o.n||16,w:o.w,h:o.h,...d.opt,ex:end?0:1,words:w})}
