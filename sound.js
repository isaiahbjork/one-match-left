// Every sound is made here, from noise and sine waves. No samples.
// Works in the browser and in node: each function adds into a stereo pair of Float32Arrays.
const SR=48000;
const Snd=(()=>{
  const TAU=Math.PI*2,rnd=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},hz=m=>440*Math.pow(2,(m-69)/12);
  const bus=sec=>({l:new Float32Array(sec*SR|0),r:new Float32Array(sec*SR|0)});
  const put=(b,i,x,pan=0)=>{if(i<0||i>=b.l.length)return;b.l[i]+=x*Math.min(1,1-pan);b.r[i]+=x*Math.min(1,1+pan)};
  // state-variable filter: returns [low, band, high]
  const svf=()=>{let a=0,c=0;return(x,f,q=.7)=>{const g=Math.tan(Math.PI*Math.min(f,SR*.45)/SR),k=1/q,h=1/(1+g*(g+k)),v3=x-c,v1=h*(a+g*v3),v2=c+g*v1;a=2*v1-a;c=2*v2-c;return[v2,v1,x-k*v1-v2]}};
  const env=(t,a,d)=>t<0?0:t<a?t/a:Math.exp(-(t-a)/d);
  const each=(b,t0,len,f)=>{const s=t0*SR|0,n=len*SR|0;for(let i=0;i<n;i++)f(i/SR,s+i)};

  // ---- instruments ----
  // upright bass: a plucked string, with the finger and the wood
  const bass=(b,t,m,v=1,len=.62)=>{const f=hz(m),N=SR/f,n=N|0,L=new Float32Array(n+2),r=rnd(m*97+t*1000|0),lp=svf(),body=svf(),pk=svf();for(let i=0;i<n;i++)L[i]=pk(r()*2-1,900,.6)[0]*1.5;let p=0,z=0;const fr=N-n;
    each(b,t,len+.25,(u,i)=>{const a=L[p],c=L[(p+1)%n];const y=a*(1-fr*.5)+c*fr*.5;const nx=(y+z)*.5*.9965;z=y;L[p]=nx;p=(p+1)%n;const g=u<len?1:Math.exp(-(u-len)*26);const w=lp(y,1300,.7)[0],bd=body(y,105,2.2)[1];const kn=u<.012?(r()*2-1)*(1-u/.012)*.10:0;put(b,i,(w*.85+bd*.85+Math.sin(TAU*f*u)*.30*Math.exp(-u*3.2)+kn)*v*g*Math.min(1,u*400)*.55)})};
  // piano: slightly stretched partials, three strings each, a felt hammer
  const piano=(b,t,m,v=1,len=1.6,pan=(m-66)/60)=>{const f=hz(m),B=.00032*Math.pow(2,(m-60)/14),P=[],r=rnd(m*31+7);const br=.45+.55*v;for(let k=1;k<15;k++){const fk=f*k*Math.sqrt(1+B*k*k);if(fk>9000)break;const a=Math.pow(k,-1.15)*Math.exp(-k*(.36-.22*br))*(Math.abs(Math.sin(k*Math.PI/7.6))+.12);for(const d of[-.35,.30])P.push([TAU*fk*(1+d*.0007),a,(.55+k*.28)*Math.pow(2,(m-60)/22),r()*TAU])}
    const h=svf();each(b,t,len+.5,(u,i)=>{let s=0;for(const[w,a,d,ph]of P)s+=a*Math.sin(w*u+ph)*(.72*Math.exp(-u*d*1.9)+.28*Math.exp(-u*d*.42));const g=(u<len?1:Math.exp(-(u-len)*9))*Math.min(1,u*700);s+=h((r()*2-1)*Math.exp(-u*130),1300,.8)[0]*.7;put(b,i,s*g*v*.23,pan)})};
  // vibraphone: soft mallet, slow fan
  const vibes=(b,t,m,v=1,len=2.2,pan=(m-70)/40)=>{const f=hz(m);each(b,t,len+.4,(u,i)=>{const tr=1+.26*Math.sin(TAU*4.6*(u+t));const g=u<len?1:Math.exp(-(u-len)*8);put(b,i,(Math.sin(TAU*f*u)*Math.exp(-u*1.1)+.24*Math.sin(TAU*f*3.99*u)*Math.exp(-u*5)+.06*Math.sin(TAU*f*10.1*u)*Math.exp(-u*26))*tr*g*Math.min(1,u*500)*v*.16,pan)})};
  // brushes on a snare: the sweep and the tap
  const brush=(b,t,v=1,tap=0)=>{const r=rnd(t*7919|0),f=svf(),h=svf();each(b,t,tap?.22:.42,(u,i)=>{const e=tap?env(u,.004,.045):Math.sin(Math.min(1,u/.42)*Math.PI)**1.5*.55;const n=f(r()*2-1,tap?3900:5200,.6)[1];const b2=tap?h(r()*2-1,320,1.5)[1]*Math.exp(-u*42)*.7:0;put(b,i,(n*.34+b2*.4)*e*v*.42,.18)})};
  const ride=(b,t,v=1)=>{const r=rnd(t*3571|0),h=svf();const F=[3170,4117,5231,6473,7919,9127];each(b,t,.9,(u,i)=>{let s=0;F.forEach((f,k)=>s+=Math.sin(TAU*f*u+k*k)*Math.exp(-u*(3+k)));s=s*.13+h(r()*2-1,7600,.9)[2]*.40*Math.exp(-u*24);put(b,i,s*env(u,.001,.30)*v*.10,-.28)})};
  const pad=(b,t,len,notes,v=1)=>{notes.forEach((m,k)=>{const f=hz(m),q=svf(),r=rnd(k*77+3);const ph=[r(),r(),r()];each(b,t,len,(u,i)=>{const g=Math.sin(Math.min(1,u/(len*.45))*Math.PI/2)**2*Math.min(1,(len-u)/(len*.3));let s=0;for(let d=0;d<3;d++){const w=(f*(1+(d-1)*.0028)*u+ph[d])%1;s+=w*2-1}s=q(s,500+700*g,.6)[0];put(b,i,s*g*v*.022,((k%2)*2-1)*.45)})})};

  // ---- fire ----
  const scratch=(b,t,len=.13,v=1,pan=.1)=>{const r=rnd(t*991|0),f=svf(),h=svf();let gr=0;each(b,t,len,(u,i)=>{if(r()<.055)gr=r();gr*=.93;const x=u/len,n=(r()*2-1);const s=f(n*(.25+gr*2.2),2300+2600*x,.9)[1]+h(n,640,1.2)[1]*.35*gr;put(b,i,s*Math.min(1,u*90)*(x>.85?(1-x)/.15:1)*v*.62,pan+(x-.5)*.3)})};
  // the head going up: a hiss that tears open, a soft thump of air, then spitting
  const flare=(b,t,v=1,pan=.12)=>{const r=rnd(t*1237|0),a=svf(),c=svf(),d=svf();let ck=0;each(b,t,1.1,(u,i)=>{const n=r()*2-1,e=env(u,.016,.17),e2=env(u,.05,.36);if(r()<.0040*Math.exp(-u*3.4))ck=(.4+r())*(r()>.5?1:-1);ck*=.55;const flut=1+.45*Math.sin(TAU*31*u+3*Math.sin(u*47));let s=a(n,900+6200*Math.exp(-u*5.2),.55)[0]*e*1.15*flut+c(n,3600,.5)[2]*Math.exp(-u*15)*Math.min(1,u*260)*.55+d(n,120,.9)[0]*e2*3.2+ck*.75*Math.exp(-u*1.6);put(b,i,Math.tanh(s*1.25)*v*.55,pan)})};
  // a flame that has settled: mostly air, barely there
  const flame=(b,t,len,v=1,pan=.1)=>{const r=rnd(t*577+5|0),a=svf(),c=svf();let w=0,ck=0;each(b,t,len,(u,i)=>{const n=r()*2-1;w+=((r()*2-1)-w)*.0009;if(r()<.00006)ck=.5*(r()*2-1);ck*=.6;const g=Math.min(1,u*4)*Math.min(1,(len-u)*18);put(b,i,(a(n,230+w*2600,.8)[0]*(1.0+w*9)+c(n,1900,.6)[1]*.10+ck*.5)*g*v*.16,pan)})};
  // paper burning: roar, flutter, and crackle in proportion to how much is alight
  const blaze=(b,t,len,amt,v=1)=>{const r=rnd(4242),a=svf(),c=svf(),d=svf(),q=svf();let ck=0,cp=0,w=0,w2=0;each(b,t,len,(u,i)=>{const k=amt(u);if(k<=0)return;const n=r()*2-1;w+=((r()*2-1)-w)*.0011;w2+=((r()*2-1)-w2)*.006;if(r()<.0011*k){ck=(r()*r()*1.7+.12)*(r()>.5?1:-1);cp=r()*1.4-.7}ck*=.62;const fl=1+w*14+w2*2.2;const s=a(n,170+260*k,.7)[0]*2.6*fl+c(n,900,.6)[1]*.20*fl;put(b,i,Math.tanh(s*k*.9)*v*.42);put(b,i,(ck*.9+q(ck,2600,2.)[1]*1.1)*k*v*.55,cp)})};
  const snuff=(b,t,v=1)=>{const r=rnd(88),a=svf();each(b,t,.9,(u,i)=>{put(b,i,a(r()*2-1,2600*Math.exp(-u*2.4)+700,.8)[1]*env(u,.02,.20)*v*.16,.15)})};
  // card: the snap of a cover, and the fold taking the strain
  const card=(b,t,v=1)=>{const r=rnd(t*313|0),a=svf(),c=svf();let ck=0;each(b,t,.42,(u,i)=>{if(r()<.010*Math.exp(-u*9))ck=(r()*2-1);ck*=.7;const n=r()*2-1;put(b,i,(a(n,420,1.1)[1]*env(u,.004,.030)*1.1+c(n,1700,.8)[1]*env(u,.05,.09)*.28+ck*.24)*v*.5,-.1)})};

  // ---- the city ----
  const city=(b,t,len,v=1)=>{const r=rnd(1717),a=svf(),c=svf(),a2=svf(),c2=svf();each(b,t,len,(u,i)=>{const g=Math.min(1,u/2.2)**1.4*Math.min(1,(len-u)*200);const sw=.5+.5*Math.sin(u*.9+.4),n=r()*2-1,m=r()*2-1;if(i<b.l.length){b.l[i]+=(a(n,190,.7)[0]*2.2+c(n,620+260*sw,.7)[1]*.16*sw)*g*v*.16;b.r[i]+=(a2(m,190,.7)[0]*2.2+c2(m,620+260*(1-sw),.7)[1]*.16*(1-sw))*g*v*.16}})};
  // an old telephone: a clapper running between two bells
  const phone=(b,t,len=1.0,v=1)=>{const A=[[1046,1,4.2],[2110,.55,6],[2890,.34,8],[4320,.18,12]],B=[[1244,1,4.4],[2515,.52,6],[3420,.30,8],[5100,.15,12]];const step=.0265;for(let k=0;k*step<len;k++){const S=k%2?A:B;each(b,t+k*step,k*step>len-.06?1.5:.24,(u,i)=>{let s=0;for(const[f,a,d]of S)s+=a*Math.sin(TAU*f*u)*Math.exp(-u*d);put(b,i,s*Math.min(1,u*2400)*(k*step>len-.06?1:Math.min(1,(.24-u)*50))*v*.030,.06)})}};
  const lift=(b,t,v=1)=>{const r=rnd(5),a=svf(),c=svf();for(const[o,f,g]of[[0,1500,1],[.055,900,.8],[.13,2300,.35]])each(b,t+o,.14,(u,i)=>{const n=r()*2-1;put(b,i,(a(n,f,2.4)[1]*Math.exp(-u*75)+c(n,240,1.6)[1]*Math.exp(-u*42)*.9)*g*v*.55)})};

  // ---- room ----
  const reverb=(b,wet,o={})=>{const T=o.time||1.7,D=[1427,1801,2203,2741,3253,3767,4391,4973].map(x=>x*(o.size||1)|0),L=D.map(n=>new Float32Array(n)),p=D.map(()=>0),z=D.map(()=>0),g=D.map(n=>Math.pow(10,-3*n/SR/T)),dm=o.damp??.32,pre=(o.pre||.012)*SR|0,N=b.l.length,out={l:new Float32Array(N),r:new Float32Array(N)};let hp1=0,hp2=0;
    for(let i=0;i<N;i++){const x=i>=pre?b.l[i-pre]:0,y=i>=pre?b.r[i-pre]:0;let s=0;const v=[];for(let k=0;k<8;k++){v[k]=L[k][p[k]];s+=v[k]}s*=.25;for(let k=0;k<8;k++){let f=(v[k]-s)*g[k];z[k]+=(f-z[k])*(1-dm);L[k][p[k]]=z[k]+(k&1?y:x)*.5;p[k]=(p[k]+1)%D[k]}let l=v[0]-v[2]+v[4]-v[6],r=v[1]-v[3]+v[5]-v[7];hp1+=(l-hp1)*.012;hp2+=(r-hp2)*.012;out.l[i]=(l-hp1)*wet;out.r[i]=(r-hp2)*wet}return out};
  const mix=(o,b,g=1)=>{for(let i=0;i<o.l.length;i++){o.l[i]+=b.l[i]*(typeof g==='function'?g(i/SR):g);o.r[i]+=b.r[i]*(typeof g==='function'?g(i/SR):g)}return o};
  const lowpass=(b,f)=>{for(const c of[b.l,b.r]){const a=svf(),d=svf();for(let i=0;i<c.length;i++){const F=typeof f==='function'?f(i/SR):f;c[i]=d(a(c[i],F,.6)[0],F,.8)[0]}}return b};

  // ---- the film ----
  // One song. Each match brings back a little more of it, and it stops when the light does.
  const film=()=>{const c=CUTS,T0=c.last,TB=T0+2.55,q=BEAT,m=bus(DUR),dry=bus(DUR),room=bus(DUR);const sw=(b,s=0)=>c.blue+(b+s*.64)*q;
    // music, by place
    const M=bus(DUR);
    [[0,29],[1,32],[2,36],[3,39],[4,34],[5,41],[6,37],[7,41],[8,44],[9,48],[10,43],[11,46],[12,36],[13,40]].forEach(([b,n])=>bass(M,sw(b),n+12,.95));bass(M,sw(9,1),48,.4,.2);bass(M,sw(3,1),44,.35,.2);
    [[0,[56,60,63,67]],[2,[55,60,63,68],1],[4,[56,60,61,65]],[5,[56,58,61,65],1]].forEach(([b,n,s])=>n.forEach((x,k)=>vibes(M,sw(b,s)+k*.012,x+12,.62,1.4)));
    for(let b=5.999;b<14;b++){const B=Math.round(b);brush(M,sw(B)-.02,.85);if(B%2)brush(M,sw(B),.95,1);ride(M,sw(B),.8);if(B%2)ride(M,sw(B,1),.55)}
    [[6,[53,56,60,63]],[7,[53,56,60,65],1]].forEach(([b,n,s])=>n.forEach((x,k)=>vibes(M,sw(b,s)+k*.01,x+12,.40,1.)));
    // the tune, first heard in the basement
    [[10,0,77,.9],[10,1,79,.62],[11,0,77,.8],[11,1,73,.62],[12,0,76,.85],[12,1,73,.55],[13,0,72,.8],[13,1,68,.55]].forEach(([b,s,n,v])=>piano(M,sw(b,s),n,v*.8,.5));
    [[10,[53,58,61]],[11,[53,58,61],1],[12,[52,58,61]],[13,[52,55,58],1]].forEach(([b,n,s])=>n.forEach(x=>piano(M,sw(b,s),x,.42,.42)));
    // up at Eleven West the party is behind a door
    const door=bus(DUR);[[14,29],[15,32],[16,36],[17,28]].forEach(([b,n])=>bass(door,sw(b),n+12,1.3));for(let b=14;b<18;b++){brush(door,sw(b),1.4,1);ride(door,sw(b),1.2)}[[14,77],[14,79,1],[15,80],[16,79,1],[17,77]].forEach(([b,n,s])=>piano(door,sw(b,s),n,.95,.6));[[14,[56,60,63,67]],[16,[55,60,64,70]]].forEach(([b,n])=>n.forEach(x=>piano(door,sw(b),x,.62,1.)));
    const t1=c.eleven,t2=c.eleven+.45,t3=c.eleven+1.15;lowpass(door,t=>lerp(5200,430,ease(t2,t3,t)));mix(M,door,t=>t<c.m1?.78:0);
    // four strikes, climbing
    [36,40,43,46].forEach((n,k)=>{const t=c.m1+k*q/2;bass(M,t,n+12,1.1,.25);[n+24,n+28,n+34].forEach(x=>piano(M,t,x,.95,.24))});
    // the old match: one note, then nothing
    piano(M,c.margot+.02,60,.50,1.05);piano(M,c.margot+q*1.02,56,.34,.6);
    // the last one: the tune again, alone, slowly
    const R=[[.75,77,.55],[1.30,79,.42],[1.75,77,.50],[2.45,73,.50]];R.forEach(([t,n,v])=>piano(M,T0+t,n,v,2.2));[[.75,[49,56]],[2.45,[46,53]]].forEach(([t,n])=>n.forEach(x=>piano(M,T0+t,x,.36,2.2)));
    const G=[[3.35,75,.52],[3.90,77,.50],[4.45,80,.62],[5.35,79,.50],[5.90,77,.44],[6.45,72,.50],[7.25,75,.44],[7.95,72,.36]];G.forEach(([t,n,v])=>piano(M,T0+t,n,v,2.6));[[3.35,[49,56,60]],[4.45,[53,56,63]],[5.35,[49,56,60]],[6.45,[44,51,60]]].forEach(([t,n],k)=>n.forEach(x=>piano(M,T0+t,x,.40,2.6)));[[3.35,37],[4.45,41],[5.35,37],[6.45,44]].forEach(([t,n])=>bass(M,T0+t,n,.9,1.1));
    pad(M,TB-.2,3.2,[53,56,60,63],1.0);pad(M,TB+2.4,5.2,[56,60,63,67,70],1.0);[80,84,87,91].forEach((n,k)=>vibes(M,TB+4.0+k*.33,n,.34,2.4));
    // it plays only while something is lit
    const gate=t=>{const f=(a,b)=>t>=a&&t<b?Math.min(1,(t-a)*60)*Math.min(1,(b-t)*50):0;return Math.max(f(c.blue-.01,c.m1),f(c.m1-.01,c.margot),f(c.margot-.01,T0),f(T0,c.end))};mix(m,M,t=>gate(t)*(t<c.margot?.80:.92));mix(room,M,t=>gate(t)*(t<c.low?.35:t<c.eleven?.55:t<T0?.45:.9));
    // fire
    const st=(t,v,o={})=>{if(!o.no)scratch(dry,t-(o.pre??.10),o.len||.13,v*.9,o.pan||.15);flare(dry,t,v,o.pan||.15)};
    st(c.blue,1.0);st(c.lucky+.11,1.0,{pre:.13,len:.17});st(c.low,.95);st(c.eleven,.95);st(c.m1,.85,{pan:-.2});st(c.m2,.9,{pan:.25});st(c.m3,.95,{pan:-.1});st(c.m4,1.,{pan:.1});st(T0,1.15,{pre:.17,len:.18});
    flame(dry,c.blue+.3,c.lucky-c.blue-.34,1);flame(dry,c.lucky+.4,c.low-c.lucky-.44,1);flame(dry,c.low+.3,c.eleven-c.low-.34,1);flame(dry,c.eleven+.3,c.m1-c.eleven-.34,1);flame(dry,c.margot,1.42,1.3);snuff(dry,c.margot+1.42,1.2);flame(dry,T0+.4,2.6,1.2);
    card(dry,c.blue+1.56,1);card(dry,c.lucky+1.16,1);card(dry,c.margot+.31,1);
    blaze(dry,TB,6.4,u=>ease(.05,1.5,u)*(1-ease(2.7,5.6,u))+.10*ease(1,2,u)*(1-ease(4.6,6.3,u)),1);
    city(dry,TB+4.0,c.end-TB-4.0,1);
    const ph=bus(DUR);RINGS.forEach((t,i)=>phone(ph,t,i?.60:.95,1));lowpass(ph,t=>lerp(1900,5200,ease(RINGS[0],RINGS[1]+.3,t)));mix(dry,ph,t=>t<c.end?1.35:0);mix(room,ph,t=>t<c.end?1.5:0);
    lift(dry,RINGS[1]+.62,.55);
    mix(room,dry,.16);mix(m,dry);const wet=reverb(room,.30,{time:1.9});mix(m,wet,t=>t<c.end?1:Math.exp(-(t-c.end)*7));
    // gentle glue, then a ceiling
    let e=0;for(let i=0;i<m.l.length;i++){const p=Math.max(Math.abs(m.l[i]),Math.abs(m.r[i]))*1.75;e+=(p-e)*(p>e?.004:.00006);const g=1.75/(1+Math.max(0,e-.36)*.95);m.l[i]=Math.tanh(m.l[i]*g*.95)*.86;m.r[i]=Math.tanh(m.r[i]*g*.95)*.86}
    return m};
  const wav=(b,from=0)=>{const s=from*SR|0,n=b.l.length-s,d=new DataView(new ArrayBuffer(44+n*4)),w=(o,t)=>[...t].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');d.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,SR,true);d.setUint32(28,SR*4,true);d.setUint16(32,4,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,n*4,true);for(let i=0;i<n;i++){d.setInt16(44+i*4,Math.max(-1,Math.min(1,b.l[s+i]))*32767,true);d.setInt16(46+i*4,Math.max(-1,Math.min(1,b.r[s+i]))*32767,true)}return d.buffer};
  return{bus,mix,reverb,scratch,flare,flame,blaze,snuff,card,phone,piano,vibes,bass,brush,ride,film,wav}})();
