const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,still=/[?&]still/.test(location.search),phone=matchMedia('(max-width:760px)');
const INK='#0d0f10',OR='#ff5a45',T=60/79,CY=T*3;              // the picture shows every third beat, so it stays calm
const g=(t,c,w)=>Math.exp(-(((t-c)/w)**2)),ez=k=>1-(1-k)**3,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ctx=c=>{const d=Math.min(devicePixelRatio||1,2),W=c.clientWidth,H=c.clientHeight,w=Math.round(W*d),h=Math.round(H*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);return[x,W,H]};
let raf=0,t0=null,fake=null,ready=false;const wake=()=>{if(ready)raf||=requestAnimationFrame(()=>frame())};
const vis=new Set(),seen={};new IntersectionObserver(()=>{});
const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target.id):vis.delete(e.target.id));wake()});$$('section').forEach(s=>io.observe(s));
const ramp=(id,t,d)=>{const r=$('#'+id).getBoundingClientRect();if(seen[id]==null&&(still||r.top<innerHeight*.6))seen[id]=still?-99:t;return calm?1:seen[id]==null?0:cl((t-seen[id])/d)};

let press=0,ac,src=[],gain=[],on=false,t00=0;const BT=1.05,buf=[];
const wv=(t,p)=>.95*g(t,.105,.03)*Math.sin(490*t)+.45*g(t,.135,.022)*Math.sin(760*t+.2)+.74*g(t,.425,.014)*Math.sin(892*t)+(p?1.12:.3)*g(t,.487,.015)*Math.sin(792*t+.35);
$('#play').onclick=()=>{
  if(!ac){ac=new(window.AudioContext||webkitAudioContext)();const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;lp.connect(ac.destination);
    for(const p of[0,1]){const b=ac.createBuffer(1,ac.sampleRate*BT,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.tanh(wv(i/ac.sampleRate,p)*1.7)*.75;buf[p]=b;gain[p]=ac.createGain();gain[p].gain.value=+(p===press);gain[p].connect(lp)}}
  if(on){src.forEach(s=>s.stop());on=false}else{ac.resume();t00=ac.currentTime+.05;src=buf.map((b,p)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(gain[p]);s.start(t00);return s});on=true}
  $('#play').setAttribute('aria-pressed',on);$('#play').textContent=on?'Stop':'Hear the beat'};
$$('.switch button').forEach((b,i,A)=>{b.tabIndex=i?-1:0;b.onclick=()=>{press=i;A.forEach(o=>{o.setAttribute('aria-checked',o===b);o.tabIndex=o===b?0:-1});gain.forEach((n,p)=>n.gain.setTargetAtTime(+(p===i),ac.currentTime,.04));wake()};b.onkeydown=e=>{if(/Arrow/.test(e.key)){e.preventDefault();A[1-i].focus();A[1-i].click()}}});

/* the pressure line: move along it to read a day */
{const ln=$('#ln'),x=$('#x'),D=Heat.DATA.line;const at=f=>{f=cl(f,0,.999);const s=f*13,i=s|0;let e=s-i;e=e*e*(3-2*e);const v=D[i]+(D[i+1]-D[i])*e;x.style.left=f*100+'%';x.children[0].style.top=(1-v)*100+'%';const c=x.children[1];c.style.top=`calc(${(1-v)*100}% - 40px)`;c.style.transform=f>.7?'translateX(calc(-100% - 24px))':'';const n=13-Math.round(s);c.textContent=(n?n+(n>1?' days ago':' day ago'):'Today')+(v>.6?', high':v>.45?', raised':', normal')};at(.79);ln.onpointermove=ln.onpointerdown=e=>{const r=ln.getBoundingClientRect();at((e.clientX-r.left)/r.width)}}
/* studies. The drawing is `people` in heat.js: 91 x 25 glows on wide screens, 25 x 91 on phones */
const B=[['225','people at UPMC'],['50','at the University of Minnesota'],['1,000','in the pivotal study'],['1,000','planned for ACOUSTIC-1']];let pick=-1;
function people(k){Heat.DATA.people=[...(phone.matches?[25,91]:[91,25]),k,pick];if(still)Heat.draw($('#people'),'people',1.2,{q:Heat.DATA.people,bg:'#f4f4f3'});else Heat.wake()}
$$('#key button').forEach((b,i)=>{const set=v=>()=>{pick=v;$('#big').textContent=v<0?'1,275':B[v][0];$('#what').textContent=v<0?'people so far':B[v][1];E.d=-1;wake()};b.onmouseenter=b.onfocus=b.onclick=set(i);b.onmouseleave=b.onblur=set(-1)});

/* The scroll scene. One idea: sound comes in to the sensor as rings; from above, the rings straighten into a chart.
   60 pictures of the sensor, one drawing on the ground, three lines of copy. Sizes are read on resize only, never while scrolling. */
const turn=await(await fetch('/for/sensydia/turn.json')).json(),tc=$('#turn'),tx=tc.getContext('2d'),wc=$('#wave'),ticks=$('.ticks'),steps=$$('.step').map(e=>[e,+e.dataset.in,+e.dataset.out]),paint=Heat.direct(wc);
const N=turn.length,pic=[],tk=[0,1,2,3].flatMap(n=>[[n,.17,phone.matches?'First':'First sound'],[n,.585,phone.matches?'Second':'Second sound']]).map(([n,p,s])=>{const e=document.createElement('span');e.textContent=s;ticks.append(e);return[e,n,p]});
let M,cur=-1,shown=-1,beatT=.1,last=null,topY=0;
const measure=()=>{const s=$('.stage'),e=$('#top');M={W:s.clientWidth,H:s.clientHeight,L:e.offsetHeight-s.clientHeight,y:e.offsetTop,m:phone.matches};shown=-1;
  const{W,H,m}=M,d=Math.min(devicePixelRatio||1,2);M.h=m?Math.min(H*.62,W*1.18):Math.min(H*1.12,W*.70);M.w=M.h*1.25;tc.width=Math.round(M.w*d);tc.height=Math.round(M.h*d);tc.style.width=M.w+'px';tc.style.height=M.h+'px';
  // where the sensor stands: hero, from above, and at the start of the chart. x, y of its base, and size
  M.at=m?[[W*.50,H*.62,1],[W*.52,H*.56,1.05],[W*.17,H*.50,.50]]:[[W*.67,H*.63,1],[W*.66,H*.53,1.12],[W*.13,H*.53,.62]]};
// files arrive coarse to fine; only the pictures near the scroll position are kept decoded, so memory stays small
const blob=[],busy=new Set(),REST=[0,39,59],hold={},url=n=>`/for/sensydia/turn/${phone.matches?'s':'l'}/${n}.webp`,get=async n=>{const r=await fetch(url(n));if(!r.ok)throw n;return r.blob()};
const near=f=>{for(let d=0;d<N;d++){if(pic[f-d])return f-d;if(pic[f+d])return f+d}return -1};
const keep=f=>{for(let i=0;i<N;i++){const by=Math.abs(i-f);if(by>12){if(pic[i]&&i!==shown){pic[i].close();pic[i]=null}}else if(blob[i]&&!pic[i]&&!busy.has(i)){busy.add(i);createImageBitmap(blob[i]).then(b=>{pic[i]=b;if(shown===-1||Math.abs(i-want)<Math.abs(shown-want))wake()}).catch(()=>{}).finally(()=>busy.delete(i))}}};
let want=0,sharp=false;
const rest=async f=>{hold[f]=await createImageBitmap(await get('h'+String(f).padStart(2,'0')));shown=-1;wake()};
const pics=(async()=>{await rest(0).catch(()=>{});const q=[...new Set([39,59,20,10,30,49,5,15,25,35,45,54,...Array(N).keys()])];const run=async()=>{while(q.length){const i=q.shift();try{blob[i]=await get(String(i).padStart(2,'0'));keep(want)}catch{}}};await Promise.all([run(),run(),run(),run()]);for(const f of[39,59])await rest(f).catch(()=>{})})();
const io2=(k)=>k*k*(3-2*k),mixv=(a,b,k)=>a+(b-a)*k;
function scene(t){
  const{W,H,m,at}=M,goal=cl((scrollY-M.y)/M.L),dt=last==null?0:Math.min(.05,t-last);last=t;
  cur=cur<0||still||calm?goal:Math.abs(goal-cur)<.0004?goal:cur+(goal-cur)*(1-Math.exp(-dt*11));const p=cur;
  // rise (0 to 1) turns the camera; flat (0 to 1) moves to the chart and straightens the rings
  const rise=cl((p-.05)/.34),fl=cl((p-.50)/.27),flat=io2(fl),A=rise*39+cl(fl*1.35)*20,f=Math.round(A),k=io2(rise);
  const[ox,oy,z]=[0,1,2].map(i=>mixv(mixv(at[0][i],at[1][i],k),at[2][i],flat));
  steps.forEach(([e,a,b])=>e.classList.toggle('on',p>=a&&p<b));
  if(f!==want){want=f;keep(f)}const sh=hold[f],n=sh?f:near(f),a=A,i0=Math.floor(a),T0=turn[i0],T1=turn[Math.min(N-1,i0+1)],q=j=>mixv(T0[j],T1[j],a-i0);
  if(n>=0&&(n!==shown||sharp!==!!sh)){tx.clearRect(0,0,tc.width,tc.height);tx.drawImage(sh||pic[n],0,0,tc.width,tc.height);shown=n;sharp=!!sh}
  tc.style.transform=`translate3d(${ox-q(0)*M.w*z}px,${oy-q(1)*M.h*z}px,0) scale(${z})`;
  // time. Slow when quiet; the real 57 beats a minute of the recording when it plays
  press0+=(press-press0)*(still||calm?1:1-Math.exp(-dt*7));
  if(on){const real=(ac.currentTime-t00)/BT+.07,e=real-beatT-Math.round(real-beatT);beatT+=dt/BT+e*Math.min(1,dt*6)}else if(!calm)beatT+=dt*.30;if(still)beatT=.1+t*.3;
  const cm=q(2)*M.h*z,len=mixv(m?5.2:6.2,m?11:8.6,flat),d=Math.min(devicePixelRatio||1,1.25);
  paint(wc,'wave',t,{bg:'#f4f4f3',dpr:1.25,q:[ox*d,oy*d,cm*d,mixv(q(3),1,flat),flat,beatT%64,press0,mixv(m?11:14,60,flat),len,m?2:1.2,...(m?[-2,-1,H*.27*d,H*.40*d,H*.74*d,H*.84*d]:[W*.20*d,W*.50*d,-2,-1,9e4,9.1e4])]});
  const show=p>.80;ticks.classList.toggle('on',show);if(show){const y=oy+cm*(m?5.4:3.9)+8;tk.forEach(([e,j,ph])=>{const u=((ph+j-beatT)%4+4)%4,x=ox+(2.6+len*u)*cm;e.style.transform=`translate(${x}px,${y}px) translateX(-50%)`;e.style.opacity=x>W+60?0:cl((x-ox-cm*4.4)/40)})}
  return cur!==goal;
}
let press0=0;measure();
const E={};
function frame(){raf=0;const n=fake??performance.now()/1000;t0??=n;const t=n-t0;
  const go=vis.has('top')&&scene(t);
  if(vis.has('studies')){const k=ramp('studies',t,2.2),z=k+'/'+innerWidth;if(E.d!==z){people(k);E.d=z}}
  if(!still&&(go||(!calm&&(vis.has('top')||seen.studies==null||t-seen.studies<3))))wake()}
const heatAt=window.__at;window.__at=s=>{heatAt&&heatAt();t0=0;fake=s;['top','studies'].forEach(i=>vis.add(i));E.d=-1;frame()};
addEventListener('resize',()=>{E.d=-1;measure();wake()});addEventListener('scroll',wake,{passive:true});
await document.fonts.ready;measure();t0=null;ready=true;wake();if(still)await pics;window.__ready=true;
