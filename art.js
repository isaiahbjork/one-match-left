// The matchbooks. Every place here is made up. Units are centimetres; the card is one strip,
// W wide and LEN long: flap, bottom fold, back, spine, cover.
const W=3.9,SEG={flap:1.15,base:.40,back:3.75,spine:.45,cover:3.55},LEN=9.30,PX=1024/W;
const FONTS=[['Script','yellowtail-latin-400-normal'],['Deco','josefin-sans-latin-400-normal','400'],['Deco','josefin-sans-latin-600-normal','600'],['Deco','josefin-sans-latin-700-normal','700'],['Bod','playfair-display-latin-700-italic','700','italic'],['Bod','playfair-display-latin-400-normal','400'],['Ball','playball-latin-400-normal'],['Caps','marcellus-sc-latin-400-normal'],['Pen','reenie-beanie-latin-400-normal']];
const loadFonts=()=>Promise.all(FONTS.map(async([n,f,w='400',s='normal'])=>{const x=new FontFace(n,`url(${loadFonts.base||''}fonts/${f}.woff2)`,{weight:w,style:s});await x.load();document.fonts.add(x)}));
const rngs=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296);
function T(c,str,x,y,size,font,col,{ls=0,al='center',rot=0,max=0,w='400',st='normal'}={}){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.textAlign=al;c.textBaseline='alphabetic';c.letterSpacing=ls+'px';c.font=`${st} ${w} ${size}px ${font}`;const m=c.measureText(str).width;if(max&&m>max){c.scale(max/m,max/m)}c.fillText(str,al==='center'?ls/2:0,0);c.restore()}
function hatch(c,x,y,w,h,step,col,lw,ang=1,r=Math.random){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.strokeStyle=col;c.lineWidth=lw;for(let i=-h;i<w;i+=step){c.beginPath();const j=(r()-.5)*step*.3;c.moveTo(x+i+j,y+(ang>0?h:0));c.lineTo(x+i+h*.75+j,y+(ang>0?0:h));c.stroke()}c.restore()}
// an etched deco tower: lit face, hatched side
function tower(c,x,base,w,h,ink,bg,r,o={}){const steps=o.steps??3,sp=o.spire;let y=base,cw=w;const hs=[];for(let i=0;i<steps;i++){const hh=h*(i===0?.52:.48/(steps-1));hs.push([cw,hh]);cw*=.74}
  for(const[ww,hh]of hs){const L=x-ww/2,f=ww*.42;y-=hh;c.fillStyle=bg;c.fillRect(L-3,y-3,ww+6,hh+3);c.fillStyle=ink;c.fillRect(L,y,f,hh);hatch(c,L+f,y,ww-f,hh,6.2,ink,1.9,1,r);c.strokeStyle=ink;c.lineWidth=2.4;c.strokeRect(L,y,ww,hh);
    c.fillStyle=bg;const n=Math.max(2,Math.round(f/13));for(let i=0;i<n;i++)for(let q=y+14;q<y+hh-8;q+=15)if(r()>.22)c.fillRect(L+f*(i+.5)/n-2,q,4,7)}
  if(sp){c.fillStyle=ink;c.beginPath();c.moveTo(x-cw*.36,y);c.lineTo(x,y-sp);c.lineTo(x+cw*.36,y);c.fill();c.fillRect(x-1.4,y-sp*1.5,2.8,sp*.6)}}
const cream='#ecdfc4';
const BOOKS={
  blue:{name:'The Blue Hour',card:'#d9d4c8',out:'#1f35a8',inn:'#16246f',head:[.80,.76,.70],tip:[.62,.10,.07],stick:[.74,.60,.42],left:15,rows:1,
    cover(c,w,h){const r=rngs(7);const b=h*.60;[[.13,.17,150,2],[.88,.18,170,2],[.27,.17,260,3],[.76,.18,300,3],[.40,.16,390,4,42],[.63,.17,340,3,30],[.52,.19,520,5,74]].forEach(([x,ww,hh,st,sp])=>tower(c,w*x,b,w*ww,hh*.92,cream,'#1f35a8',r,{steps:st,spire:sp}));
      c.fillStyle=cream;c.fillRect(w*.04,b,w*.92,3);for(let i=0;i<7;i++){c.fillRect(w*(.08+r()*.3),b+12+i*9,w*(.12+r()*.45),2.2)}},
    flap(c,w,h){T(c,'THE BLUE HOUR',w/2,h*.50,62,'Deco',cream,{ls:15,w:'600'});T(c,'close cover before striking',w/2,h*.80,24,'Deco',cream,{ls:3})},
    inside(c,w,h){T(c,'you are now in',w/2,h*.19,44,'Bod',cream,{st:'italic',w:'700'});T(c,'THE BLUE HOUR',w/2,h*.36,96,'Deco',cream,{ls:9,w:'700',max:w*.84});T(c,'COCKTAILS TILL SUNRISE',w/2,h*.47,36,'Deco',cream,{ls:7,w:'600'});T(c,'TOP FLOOR, 40 HARBOR ST.',w/2,h*.62,34,'Deco',cream,{ls:5});T(c,'KLondike 5-0112',w/2,h*.71,34,'Deco',cream,{ls:5})}},
  lucky:{name:"Lucky's",card:'#e6dfd0',out:'#c3200f',inn:'#a3170b',head:[.10,.20,.52],tip:[.75,.72,.66],stick:[.80,.70,.52],left:11,striker:1,
    cover(c,w,h){T(c,'meet me at',w*.10,h*.17,62,'Script',cream,{al:'left'});T(c,"Lucky's",w*.50,h*.40,290,'Script',cream,{rot:-.05,max:w*.88});T(c,'OPEN ALL NIGHT',w*.92,h*.54,44,'Deco',cream,{al:'right',ls:5,w:'600'});T(c,'NEVER CLOSED, NOT ONCE',w*.92,h*.60,30,'Deco',cream,{al:'right',ls:4})},
    flap(c,w,h){c.fillStyle=cream;c.fillRect(0,h*.02,w,h*.10);c.fillRect(0,h*.62,w,h*.05);for(let i=0;i<9;i++)if(i%2)c.fillRect(w*i/9,h*.72,w/9,h*.28)},
    inside(c,w,h){T(c,"Lucky's",w*.5,h*.27,210,'Script',cream,{rot:-.05});['EGGS, ANY STYLE','PIE, ANY HOUR','COFFEE UNTIL YOU SAY STOP'].forEach((s,i)=>T(c,s,w/2,h*(.44+i*.085),40,'Deco',cream,{ls:5,w:'600',max:w*.86}));T(c,'2ND AVE. AT THE LIGHT',w/2,h*.76,32,'Deco',cream,{ls:5})}},
  low:{name:'The Low Room',card:'#c9b98f',out:'#0f0d0c',inn:'#120f0d',flapc:'#e6c46a',head:[.02,.36,.22],tip:[.01,.05,.04],stick:[.72,.38,.09],left:7,
    cover(c,w,h){const g='#d9a441';T(c,'THE',w/2,h*.17,56,'Deco',g,{ls:14,w:'600'});T(c,'LOW ROOM',w/2,h*.33,140,'Deco',g,{ls:6,w:'700',max:w*.86});c.strokeStyle=g;c.lineWidth=5;for(let i=0;i<9;i++){const x=w*(.16+i*.085);c.beginPath();c.moveTo(x,h*.40);c.lineTo(x,h*(.47+.10*Math.abs(Math.sin(i*1.9+1))));c.stroke();c.beginPath();c.arc(x,h*(.47+.10*Math.abs(Math.sin(i*1.9+1)))+9,9,0,7);c.fillStyle=g;c.fill()}},
    flap(c,w,h){T(c,'THE LOW ROOM',w/2,h*.60,112,'Deco','#17110a',{ls:5,w:'700',max:w*.90});T(c,'MIND YOUR HEAD',w/2,h*.86,26,'Deco','#17110a',{ls:7,w:'600'})},
    inside(c,w,h){const g='#d8b483';T(c,'Down the stairs, on your left',w/2,h*.17,44,'Deco',g,{ls:3,max:w*.82});T(c,'THE LOW ROOM',w/2,h*.33,112,'Deco',g,{ls:5,w:'700',max:w*.84});T(c,'9 THIRD ST.',w/2,h*.43,40,'Deco',g,{ls:6,w:'600'});T(c,'(no sign outside)',w/2,h*.51,38,'Deco',g,{ls:3});T(c,'KLondike 5-0163',w/2,h*.63,38,'Deco',g,{ls:5});T(c,'Music till they stop us',w/2,h*.78,56,'Bod',g,{st:'italic',w:'700'})}},
  eleven:{name:'Eleven West Eleventh',card:'#c8b594',out:'#cdb896',inn:'#c4ae8a',head:[.66,.05,.04],tip:[.35,.02,.02],stick:[.78,.66,.46],left:4,
    cover(c,w,h){const r='#c43a22';c.fillStyle=r;for(let i=0;i<3;i++){const y=h*(-.02+i*.115);c.beginPath();c.moveTo(0,y+h*.10);c.lineTo(0,y+h*.155);c.lineTo(w,y-h*.145);c.lineTo(w,y-h*.20);c.fill()}
      T(c,'Eleven West',w*.41,h*.545,128,'Ball',r,{rot:-.30});T(c,'Eleventh St.',w*.60,h*.625,128,'Ball',r,{rot:-.30});},
    flap(c,w,h){T(c,'RING TWICE',w/2,h*.55,64,'Deco','#c43a22',{ls:12,w:'700'});T(c,'KLondike 5-0111',w/2,h*.82,30,'Deco','#c43a22',{ls:4,w:'600'})},
    inside(c,w,h){const r='#b8331d';T(c,'supper, dancing,',w/2,h*.28,88,'Ball',r);T(c,'and then some',w/2,h*.40,88,'Ball',r);T(c,'ELEVEN WEST ELEVENTH ST.',w/2,h*.60,40,'Deco',r,{ls:4,w:'600',max:w*.86});T(c,'RING TWICE',w/2,h*.70,40,'Deco',r,{ls:8,w:'600'})}},
  margot:{name:'Hotel Margot',card:'#a99a7c',out:'#74c99b',inn:'#7accA0',flapc:'#a8977a',head:[.86,.72,.10],tip:[.7,.5,.05],stick:[.80,.68,.46],left:1,
    cover(c,w,h){const k='#14231b';T(c,'Hotel',w/2,h*.24,60,'Caps',k,{ls:5});T(c,'MARGOT',w/2,h*.35,124,'Caps',k,{ls:12,max:w*.80});c.fillStyle=k;c.fillRect(w*.42,h*.395,w*.16,3);T(c,'Rooms by the night',w/2,h*.47,46,'Caps',k,{ls:4});T(c,'or the rest of your life',w/2,h*.525,46,'Caps',k,{ls:3,max:w*.84})},
    flap(){},
    inside(c,w,h){c.save();const k='rgba(24,34,110,.93)';T(c,'call me',w*.47,h*.25,205,'Pen',k,{rot:-.07});T(c,'before you run out',w*.50,h*.41,128,'Pen',k,{rot:-.05,max:w*.84});T(c,'KL 5-0147',w*.50,h*.64,190,'Pen',k,{rot:-.03,max:w*.84});T(c,'J.',w*.74,h*.80,150,'Pen',k,{rot:-.10});c.strokeStyle=k;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(w*.12,h*.685);c.bezierCurveTo(w*.3,h*.672,w*.6,h*.672,w*.87,h*.655);c.stroke();c.restore()}}
};
// paint one book: outside and inside of the strip
function paintBook(b){const mk=()=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(LEN*PX);return c};const o=mk(),i=mk(),co=o.getContext('2d'),ci=i.getContext('2d'),H=o.height,at=s=>s*PX;
  co.fillStyle=b.out;co.fillRect(0,0,1024,H);if(b.flapc){co.fillStyle=b.flapc;co.fillRect(0,0,1024,at(SEG.flap+SEG.base))}
  const sec=(c,s,h,f)=>{c.save();c.beginPath();c.rect(0,at(s),1024,at(h));c.clip();c.translate(0,at(s));f(c,1024,at(h));c.restore()};
  sec(co,0,SEG.flap,b.flap);if(b.striker){co.fillStyle='#2a1d1f';co.fillRect(0,at(.16),1024,at(.52))}
  sec(co,LEN-SEG.cover,SEG.cover,b.cover);
  // the inside is read with the cover open, so it runs the other way up the strip
  ci.fillStyle=b.inn;ci.fillRect(0,0,1024,H);sec(ci,0,SEG.cover,b.inside);
  return{o,i}}
