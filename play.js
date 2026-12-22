// The live page. You get a matchbook, some matches and a dark room.
const $=q=>document.querySelector(q),cv=$('#c'),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ORDER=['blue','lucky','low','eleven','margot','mine'];
let mine='Your Place';
BOOKS.mine={name:'mine',card:'#e9e1d0',out:'#0d4b46',inn:'#0a3a37',flapc:'#d8452e',head:[.62,.09,.05],tip:[.80,.74,.62],stick:[.80,.70,.52],left:15,wear:4.4,
  cover(c,w,h){T(c,'meet me at',w/2,h*.20,50,'Deco',cream,{ls:9,w:'600'});T(c,mine||' ',w/2,h*.44,300,'Script',cream,{rot:-.05,max:w*.80});c.fillStyle=cream;for(let i=0;i<3;i++)c.fillRect(w*.2,h*(.575+i*.018),w*.6,3)},
  flap(c,w,h){T(c,(mine||' ').toUpperCase(),w/2,h*.50,58,'Deco',cream,{ls:12,w:'600',max:w*.84})},
  inside(c,w,h){T(c,mine||' ',w/2,h*.30,230,'Script',cream,{rot:-.05,max:w*.84});T(c,'TELL THEM I SENT YOU',w/2,h*.58,36,'Deco',cream,{ls:7,w:'600'})}};
let P,B,key='blue',held=null,falling=[],ptr={x:0,y:3,down:false,id:null},fold=0,want=0,lampOn=1,cat=null,heat=0,film=null,ac=null,buf={},mast,loops={},lastT=0,fno=0,res=1,slow=16,gone=0,moved=0,did={};
const HZ=1.5,near=(x,y)=>Math.hypot(x,y);
// ---- sound ----
function audio(){if(ac)return ac.resume();ac=new AudioContext({sampleRate:SR});mast=ac.createDynamicsCompressor();mast.threshold.value=-14;mast.connect(ac.destination);
  const make=(n,sec,f)=>setTimeout(()=>{const b=Snd.bus(sec);f(b);const a=ac.createBuffer(2,b.l.length,SR);a.copyToChannel(b.l,0);a.copyToChannel(b.r,1);buf[n]=a;if(n==='flame'||n==='blaze'){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=a;s.loop=true;s.loopStart=.6;s.loopEnd=sec-.4;g.gain.value=0;s.connect(g).connect(mast);s.start();loops[n]=g}},0);
  make('scratch',.2,b=>Snd.scratch(b,0,.12,1,0));make('flare',1.2,b=>Snd.flare(b,.01,1,0));make('card',.5,b=>Snd.card(b,.01,1));make('snuff',1,b=>Snd.snuff(b,.01,1));make('flame',4,b=>Snd.flame(b,0,4,1,0));make('blaze',5,b=>Snd.blaze(b,0,5,()=>1,1));make('flare2',1.2,b=>Snd.flare(b,.043,1,0))}
const say=(n,v=1,r=1)=>{if(!ac||!buf[n])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];s.playbackRate.value=r*(.94+Math.random()*.12);g.gain.value=v;s.connect(g).connect(mast);s.start()};
// ---- the book ----
function deal(k,again){key=k;if(B){for(const t of[B.o,B.i,B.pt])g.deleteTexture(t);if(B.arr!==P.S.cold)g.deleteTexture(B.arr)}B=P.S.book(k);B.m=M4.ry(-.10);B.leave(BOOKS[k].left);fold=0;want=0;if(!again){held=null;falling=[]}cat=null;heat=again?-1.5:0;gone=0;if(!held)P.F.clear();document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.k===k));$('#mine').hidden=k!=='mine'}
const headOf=s=>M4.pt(M4.mul(B.m,s.m),[0,STICK-.13,0]),lit=s=>s.u!=null&&s.out==null;
function light(s,quiet){if(s.u!=null)return;s.u=0;s.sp=sparks(Math.random()*1e4|0,s.pos||headOf(s),[Math.random()-.5,.9],quiet?18:46);say(Math.random()>.5?'flare':'flare2',quiet?.45:.9);if(!quiet)did.lit=1}
// where on the card is this point in space? the nearest surface to the camera wins
function onCard(x,y){if(Math.abs(x)>W/2+.05)return null;let best=null,z=-9;for(let i=0;i<256;i++){const py=B.prof[i*4],pz=B.prof[i*4+1];if(Math.abs(py-y)<.07&&pz>z){z=pz;best=i/255*LEN}}return best}
function ignite(x,s){cat={t:0};if(B.arr!==P.S.cold)g.deleteTexture(B.arr);B.arr=P.S.arr(spread([[clamp(x,-1.9,1.9),s,0]],{v:1.15,up:.4,seed:Math.random()*99}))}
// ---- one step of the world ----
function world(dt){
  if(Math.abs(want-fold)>.001){fold+=(want-fold)*(1-Math.exp(-dt*9))}B.fold(lerp(CLOSED[0],.07,fold),lerp(CLOSED[1],-.17,fold));
  const all=[...B.sticks.filter(s=>s.on),...(held?[held]:[]),...falling];
  // the tip floats above your thumb so you can see it, but it drops onto the flap when your thumb is there
  if(held){const h=held,tx=ptr.x-.30,ty=lerp(ptr.y+1.55,.6,(1-ease(1.3,h.u==null?2:3.1,ptr.y))*ease(-2.6,-2,ptr.y));const ox=h.pos[0],oy=h.pos[1],k=1-Math.exp(-dt*26);h.pos[0]+=(tx-ox)*k;h.pos[1]+=(ty-oy)*k;const vx=(h.pos[0]-ox)/dt,vy=(h.pos[1]-oy)/dt,v=near(vx,vy);h.lean+=((.36-clamp(vx*.012,-.35,.35))-h.lean)*(1-Math.exp(-dt*10));
    const flap=h.u==null&&Math.abs(h.pos[0])<2.15&&h.pos[1]>-.35&&h.pos[1]<1.55;h.pos[2]+=((flap?.72:HZ)-h.pos[2])*(1-Math.exp(-dt*18));
    if(flap&&v>4.5){h.rub=(h.rub||0)+v*dt;if(!h.scr||h.scr<fno-7){h.scr=fno;say('scratch',clamp(v/30,.3,.9),.8+v/60)}if(h.rub>1.1&&v>6.5)light(h)}else h.rub=(h.rub||0)*Math.exp(-dt*3)}
  let hot=0,n=0;
  for(const s of all){if(s.u==null)continue;s.u+=dt*.72;s.t=s.u;const m=s.m2=matchFire(s.u,{out:s.out,rate:.105});s.burn=m.burn;s.hot=m.hot;if(s.out==null&&m.burn>3.0){s.out=s.u;say('snuff',.6);if(s===held)held=drop(s)}if(lit(s)){hot++;n=Math.max(n,m.jet)}}
  // fire spreads: head to head, and to the card if you hold it there
  for(const a of all)if(lit(a)&&a.u>.16){const p=a.pos||headOf(a);for(const b of all)if(b!==a&&b.u==null){const q=b.pos||headOf(b),dx=q[0]-p[0],dy=q[1]-p[1];if(Math.abs(dx)<.56&&dy>-.40&&dy<1.5&&b!==held&&(b.pos||fold>.5)){b.h=(b.h||0)+dt*(dy>.2?1.6:1);if(b.h>.24)light(b,true)}}}
  if(!cat){let on=null;const f=held&&lit(held)?held:null;if(f){const s=onCard(f.pos[0],f.pos[1]+.45);if(s!=null&&(fold>.9||fold<.1))on=[f.pos[0],s]}if(!on&&hot>5&&fold>.5){const a=B.sticks.find(s=>s.on&&lit(s)&&s.u>1.6);if(a){const p=headOf(a);on=[p[0],onCard(p[0],p[1]+.7)||6.3];heat+=dt*2}}heat=on||heat<0?heat+dt:Math.max(0,heat-dt*2);if(heat>1.5&&on)ignite(...on)}
  else{cat.t+=dt;B.bt=cat.t*.9-.2;if(cat.t>1.1)B.sticks.forEach((s,i)=>s.on&&s.u==null&&cat.t>1.1+i*.13&&light(s,true));if(cat.t>4)B.sticks.forEach((s,i)=>{if(s.on&&cat.t>5+i*.12)s.on=false});if(cat.t>10.5)deal(key,1)}
  if(!cat&&!B.sticks.some(s=>s.on)&&!held&&!falling.length){gone+=dt;if(gone>1.2)deal(key)}
  falling=falling.filter(s=>{s.v[1]-=26*dt;for(let k=0;k<3;k++)s.pos[k]+=s.v[k]*dt;s.lean+=s.w*dt;return s.pos[1]>-9});
  // physics for the air: whichever match is flaring hardest sets the mood
  const big=cat?ease(.2,1.2,cat.t)*(1-ease(6.5,8.5,cat.t)):clamp((hot-3)/6,0,1),mm=matchFire(n>.02?.05+.17*Math.sqrt(-Math.log(clamp(n,.001,.999))):3),ph=mm.phys;
  Object.assign(P.F.p,{gas:lerp(ph.gas,.62,big),stir:lerp(ph.stir,180,big),Dz:lerp(ph.Dz,.7,big),nu:lerp(ph.nu,.5,big),soot:lerp(ph.soot,50,big),buoy:lerp(ph.buoy,900,big)});
  P.org[2]+=((held&&held.u!=null?held.pos[2]:.42)-P.org[2])*.3;
  const src=[];for(const s of all)if(s.u!=null&&s.m2&&(s.m2.rate>0||s.m2.smoke>.02)){const p=s.pos||headOf(s),a=s.lean||0,top=s.pos?Math.max(0,s.burn-.9):Math.max(0,s.burn-.9);const d=[Math.sin(a),-Math.cos(a)];src.push({p:[p[0]+d[0]*top,p[1]+d[1]*top],dir:d,...s.m2,rate:s.m2.rate*(hot>4?.7:1)})}
  P.fuel(src,cat&&cat.t<9?[{B,rate:38*(1-ease(6,8.5,cat.t))}]:[]);P.F.step(Math.min(dt,.034)*.72,5);
  if(loops.flame&&loops.blaze){loops.flame.gain.setTargetAtTime(hot?Math.min(1.6,.7+hot*.12):0,ac.currentTime,.06);loops.blaze.gain.setTargetAtTime(big*.8,ac.currentTime,.25)}
  const glow=hot||(cat&&cat.t<8.5);lampOn=glow?0:Math.min(1,lampOn+dt*.8);return{hot,n,all,big}}
const drop=s=>{s.v=[clamp(ptr.vx||0,-12,12)*.5,2.2,0];s.w=(Math.random()-.5)*5;if(lit(s)){s.out=s.u;say('snuff',.7)}falling.push(s);return null};
// ---- draw ----
function shape(){const a=innerWidth/innerHeight,H=Math.min(1350,innerHeight*Math.min(2,devicePixelRatio||1))*res;return[Math.max(2,Math.round(H*a)),Math.round(H)]}
const eye=()=>[ptr.x*-.10,3.5+(ptr.y-3)*.05,27],FOV=()=>innerWidth/innerHeight<.62?.50:.395;
function toWorld(e){const nx=e.clientX/innerWidth*2-1,ny=1-e.clientY/innerHeight*2,t=Math.tan(FOV()/2)*(27-HZ);return[nx*t*innerWidth/innerHeight,3.4+ny*t]}
function loop(now){requestAnimationFrame(loop);if(document.hidden)return;const raw=now-lastT;lastT=now;if(film)return film.tick(now);if(raw>400)return;const dt=clamp(raw/1000,.004,.05);slow+=(raw-slow)*.05;
  if(fno%45===44){if(slow>24&&res>.45)res*=.88;else if(slow<17.4&&res<1)res=Math.min(1,res*1.06)}
  fno++;const w=world(dt);P.sense();const[W2,H2]=shape();if(cv.width!==W2||cv.height!==H2){cv.width=W2;cv.height=H2}
  const items=[B];for(const s of[...(held?[held]:[]),...falling])items.push({...s,m:M4.seq(M4.tr(...s.pos),M4.rz(s.lean),M4.tr(0,-STICK+.13,0)),b:B.b,burn:s.burn??-1,hot:s.hot||0});
  const lead=held&&held.u!=null?held:w.all.find(lit),dark=lampOn>0&&P.light.pw<.02,l=lampOn*lampOn*(3-2*lampOn);
  P.frame(items,{eye:eye(),at:[0,3.4,.3],fov:FOV(),ap:.10,fd:26.4},{w:W2,h:H2,n:w.hot||cat?3:2,keep:w.hot||cat?.22:.6,seed:fno%997,power:lerp(12,7,w.big),fire:lerp(1.6,1.15,Math.max(w.n,w.big)),jet:lead&&w.hot<3?w.n:0,core:lead?(lead.pos||headOf(lead)):null,warm:Math.max(w.n,w.big),top:.2,aim:[0,3.2,0],gr:.05,amb:dark?.0016+.004*l:.0022,lamp:dark?{p:[-7,11,13],c:[270*l,295*l,360*l]}:null,extra:(VP,c,k)=>{for(const s of w.all)if(s.sp&&s.u<.6)P.streaks(s.sp(s.u+k*.01,.012),VP)}});
  hint(w)}
function hint(w){const t=film?'':cat?'':!did.open?'open it':!did.took&&fold>.8?'take a match':held&&held.u==null?'drag it fast across the bottom flap':held&&w.hot===1&&!did.spread?'now touch the others':'';const h=$('#hint');if(h.dataset.t!==t){h.dataset.t=t;h.classList.remove('on');setTimeout(()=>{h.textContent=h.dataset.t;h.classList.toggle('on',!!h.dataset.t)},260)}if(w.hot>2)did.spread=1}
// ---- hands ----
cv.addEventListener('pointerdown',e=>{if(film)return;audio();e.preventDefault();cv.setPointerCapture(e.pointerId);[ptr.x,ptr.y]=toWorld(e);ptr.down=true;moved=0;if(cat||held)return;
  if(fold>.8){let b=null,d=.42;for(const s of B.sticks)if(s.on&&!lit(s)){const p=headOf(s),y=clamp(ptr.y,1.2,3.5),q=near(ptr.x-p[0],ptr.y-y)-(s.m[14]>.2?.06:0);if(q<d){d=q;b=s}}if(b){b.on=false;const p=headOf(b);held={pos:[p[0],p[1],p[2]+.2],lean:0,sd:b.sd,bend:b.bend,u:b.u??null};did.took=1;say('card',.35,1.7)}}});
cv.addEventListener('pointermove',e=>{const[x,y]=toWorld(e);if(ptr.down)moved+=near(x-ptr.x,y-ptr.y);ptr.vx=(x-ptr.x)*30;ptr.x=x;ptr.y=y;if(!film)cv.style.cursor=held?'grabbing':Math.abs(x)<2.1&&y>0&&y<8?'grab':'default'});
const up=()=>{ptr.down=false;if(film)return;if(held){held=drop(held);return}if(!cat&&moved<.3&&Math.abs(ptr.x)<2.2&&ptr.y>-.3&&ptr.y<(fold>.5?8:4)){want=want?0:1;if(want)did.open=1;say('card',.8)}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const i=ORDER.indexOf(key);if(e.key==='ArrowRight')deal(ORDER[(i+1)%6]);else if(e.key==='ArrowLeft')deal(ORDER[(i+5)%6]);else if(e.key==='Escape'&&film)film.stop();else if(e.key===' '&&!film&&e.target.tagName!=='BUTTON'){e.preventDefault();for(const s of[...B.sticks,...(held?[held]:[])])if(lit(s)){s.out=s.u}say('snuff',1)}});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{audio();if(film)film.stop();deal(b.dataset.k);if(b.dataset.k==='mine')$('#mine').focus()});
let deb;$('#mine').addEventListener('input',e=>{mine=e.target.value.trim()||'Your Place';clearTimeout(deb);deb=setTimeout(()=>{const f=fold,w=want;deal('mine');fold=f;want=w},180)});
// ---- the film, played live ----
let track=null;const score=()=>track||(track=new Promise((ok,no)=>{const w=new Worker('score.js');w.onmessage=e=>{ok(e.data);w.terminate()};w.onerror=no}));
async function watch(){audio();const b=$('#film');b.disabled=true;b.textContent='tuning up';held=null;const d=await score();b.disabled=false;b.textContent='stop';const a=ac.createBuffer(2,d.l.length,SR);a.copyToChannel(d.l,0);a.copyToChannel(d.r,1);const s=ac.createBufferSource();s.buffer=a;s.connect(ac.destination);const from=14/FPS,t0=ac.currentTime+.12-from;for(const k in loops)loops[k].gain.setTargetAtTime(0,ac.currentTime,.05);s.start(ac.currentTime+.12,from);cur=-1;ft=-1;document.body.classList.add('film');let f0=-1,q=.8,cost=30;
  film={tick(){const t=ac.currentTime-t0,f=Math.floor(t*FPS);if(t>=DUR)return film.stop();if(f<14||f===f0)return;f0=f;const n0=performance.now(),H=Math.round(Math.min(1350,innerHeight*Math.min(2,devicePixelRatio||1))*q),W2=Math.round(H*.8);if(cv.width!==W2||cv.height!==H){cv.width=W2;cv.height=H}frame(f,{n:4,w:W2,h:H});g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));cost+=(performance.now()-n0-cost)*.1;if(f%12===0){if(cost>37&&q>.45)q*=.93;else if(cost<24&&q<1)q=Math.min(1,q*1.06)}},stop(){try{s.stop()}catch(e){}film=null;b.innerHTML='watch the film <small>(flashing lights)</small>';document.body.classList.remove('film');deal(key)}}}
$('#film').onclick=()=>film?film.stop():watch();
(async()=>{try{await init(cv);V.S.quick=true;const wide=innerWidth/innerHeight>.95;P=makeView(g,wide?{dom:[14,11.2],fw:400,fh:320}:{dom:[9,11.25],fw:256,fh:320});P.S.quick=true;P.org=[-P.DOM[0]/2,-1.1,HZ];deal('blue');document.body.classList.add('ready');requestAnimationFrame(t=>{lastT=t;loop(t)});setTimeout(()=>score().catch(()=>{}),1500)}catch(e){console.error(e);$('#hint').textContent='This needs a browser with WebGL 2.';$('#hint').classList.add('on')}})();
