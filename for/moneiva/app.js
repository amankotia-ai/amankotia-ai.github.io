/* Moneiva homepage concept. No libraries. All loads, people, carriers and rates are fictional. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ic=n=>`<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const rand=s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296));

/* ---------- block edges: every block sits on one grid, centred on the page ---------- */
const COL={paper:'#fffdf3',soil:'#36100a'};
function edge(c){
  const u=innerWidth<=860?20:40, rows=+c.dataset.rows, w=c.parentElement.clientWidth, d=Math.min(devicePixelRatio||1,2), r=rand(+c.dataset.seed*7919);
  c.width=w*d;c.height=rows*u*d;c.style.height=rows*u+'px';
  const x=c.getContext('2d');x.scale(d,d);x.fillStyle=COL[c.dataset.color];
  const n=Math.ceil(w/2/u)+1, P=[1,.56,.27,.12];
  let prev=0;
  for(let i=-n;i<n;i++)for(let j=0;j<rows;j++){
    // neighbours lean the same way, so blocks gather into runs instead of noise
    const p=P[j]+(j&&prev?.12:0), on=r()<p; if(j==1)prev=on;
    if(on)x.fillRect(Math.floor(w/2+i*u),c.dataset.from=='top'?j*u:(rows-1-j)*u,u+.5,u+.5);
  }
}
const edges=()=>$$('.edge').forEach(edge);

/* ---------- shared UI parts ---------- */
/* status is the Moneiva mark itself: whole when covered, slipping when at risk, a bar missing when open */
const status=(k,t)=>`<span class="st" data-s="${k}"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="0" width="4.4" height="16"/><rect class="mid" x="5.8" width="4.4" height="9.5"/><rect x="11.6" width="4.4" height="16"/></svg><b>${t}</b></span>`;
const lorry=c=>`<div class="stage ${c||''}"><img src="/for/moneiva/img/truck-blue.webp" alt=""></div>`;

/* ---------- hero: load 48291, one thing at a time ---------- */
const STEPS=[
 {t:'12:30',n:'Calls the driver',ms:6200,s:['ok','Covered']},
 {t:'12:31',n:'Hears the problem',ms:6200,s:['risk','At risk']},
 {t:'12:32',n:'Checks the plan',ms:6000,s:['risk','At risk']},
 {t:'12:33',n:'Finds a truck',ms:9000,s:['open','Open']},
 {t:'12:36',n:'Covers the load',ms:0,s:['ok','Covered']}];
const TRUCKS=[
 {n:'Kettle Creek Transport',d:'6 mi',p:'3:15 PM',r:'$1,240',x:'$90 more',ok:1},
 {n:'Red Barn Lines',d:'22 mi',p:'4:50 PM',r:'$1,180',x:'$30 more',c:'alt'}];
let byYou=false,pickT=0,step=0,playing=!calm,left=0,t0=0,raf=0,seen=true;
const desk=$('#desk');
desk.innerHTML=`<div class="d-top"><div><b>Load 48291</b><span>Romeoville to Des Moines</span></div><div class="d-st" aria-live="polite"></div></div><div class="d-body"></div>
<div class="d-foot"><button class="play"></button>${STEPS.map((s,i)=>`<button data-i="${i}" aria-label="${s.t}, ${s.n}">${s.t}</button>`).join('')}</div>`;
const words=t=>t.split(' ').map((w,i)=>`<span style="animation-delay:${(.35+i*.2).toFixed(2)}s">${w}</span>`).join(' ');
const talk=(me,who,sub,line)=>`<div class="who ${me?'me':''}"><i>${me?'<svg viewBox="0 0 28 28"><use href="#mark"/></svg>':who[0]}</i><p><b>${who}</b><span>${sub}</span></p></div><canvas class="wave" aria-hidden="true"></canvas><p class="line said">${words(line)}</p>`;
const HOURS=Array.from({length:24},(_,i)=>`<i class="${i<4?'dock':i==4?'dock half':i>19?'late':''}" style="animation-delay:${i*22}ms"></i>`).join('');
function option(){const t=TRUCKS[pickT];return`${lorry(t.c)}<div class="opt-h"><b>${t.n}</b><span>${pickT+1} of 2</span><button class="nx" aria-label="See the other truck">${ic('swap')}</button></div>
 <dl class="figs"><div><dt>Away</dt><dd>${t.d}</dd></div><div class="${t.ok?'':'bad'}"><dt>Pickup</dt><dd>${t.p}</dd></div><div><dt>Rate</dt><dd>${t.r}<small>${t.x}</small></dd></div></dl>
 ${t.ok?`<button class="go" id="ok">Approve at ${t.r}</button>`:'<p class="no">Misses the dock by 20 minutes</p>'}`}
const cell=(a,b,c)=>`<div><dt>${a}</dt><dd>${b}</dd>${c?`<s>${c}</s>`:''}</div>`;
const BODY=[
 ()=>talk(1,'Moneiva','AI operator for Northfork','Hi Ray, this is Northfork’s AI operator. Are you on track for the 2:30 pickup?'),
 ()=>talk(0,'Ray','Driver, Tallgrass Freight','No. I blew a tire outside Joliet. The shop says tomorrow at the earliest.'),
 ()=>`<p class="line">Ray’s truck is ready too late. This has to load today.</p><div class="day" role="img" aria-label="The dock loads until 4:30 PM today. The load is due at 8 AM tomorrow. Ray’s truck is ready after that."><p class="due">Due 8:00 AM</p><div class="hours">${HOURS}</div><p class="k1"><b>Dock open</b>until 4:30 PM</p><p class="k2"><b>Ray’s truck</b>at the earliest</p></div>`,
 option,
 ()=>`${lorry()}<div class="opt-h"><b>Kettle Creek has the load</b><span class="sv">${ic('tick')}In your TMS</span></div>
 <dl class="figs fin">${cell('Pickup','3:15 PM','2:30 PM')}${cell('Rate','$1,240','$1,150')}${cell('Approved by',byYou?'You':'Dana')}</dl><p class="told"><span>${ic('tick')}Shipper told</span><span>${ic('tick')}Customer told</span><span>${ic('tick')}Ray told</span></p>`];
function hook(){const ok=$('#ok');if(ok)ok.onclick=()=>{byYou=true;show(4)};
  const nx=$('.nx',desk);if(nx)nx.onclick=()=>{pickT=1-pickT;if(playing){playing=false;btn()}$('.beat',desk).innerHTML=option();hook();$('.nx',desk).focus({preventScroll:true})}}
function show(i){
  step=i;pickT=0;left=STEPS[i].ms;t0=performance.now();
  const S=STEPS[i],st=$('.d-st',desk);if(!st.firstChild)st.innerHTML=status(...S.s);else{st.firstChild.dataset.s=S.s[0];$('b',st).textContent=S.s[1]}
  $('.d-body',desk).innerHTML=`<div class="beat b${i}">${BODY[i]()}</div>`;hook();
  $$('.d-foot [data-i]',desk).forEach((b,n)=>{n==i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current');b.style.setProperty('--p',n<i||(n==i&&!playing)||i==4?1:0)});
  if(i==4)playing=false;btn();drive(i);
}
function btn(){const b=$('.play',desk),end=step==4;b.setAttribute('aria-label',playing?'Pause':end?'Play again':'Play');
  b.innerHTML=playing?'<svg viewBox="0 0 16 16"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>':end?'<svg viewBox="0 0 16 16"><path d="M8 3a5 5 0 1 0 5 5h-1.6A3.4 3.4 0 1 1 8 4.6V7l4-3.2L8 .6z"/></svg>':'<svg viewBox="0 0 16 16"><path d="M4 2v12l9-6z"/></svg>'}
$('.play',desk).onclick=()=>{if(playing){left-=performance.now()-t0;playing=false;btn()}else if(step==4){playing=true;resetTrucks();show(0)}else{playing=true;const l=left;t0=performance.now();left=l>0?l:STEPS[step].ms;btn()}};
$$('.d-foot [data-i]',desk).forEach(b=>b.onclick=()=>{playing=false;show(+b.dataset.i)});

/* trucks: one eased run per scene, wheels turn with the distance covered */
const WH=[83.5,163.5,758.5,837,1140].map(x=>[x/1216,227/260]);
const T={A:mk('#truckA','truck-red'),B:mk('#truckB','truck-blue')};
function mk(s,f){const el=$(s);const wheels=WH.map(([x,y])=>{const w=document.createElement('span');w.className='wheel';w.style.backgroundImage=`url(/for/moneiva/img/${f}.webp)`;w.dataset.x=x;w.dataset.y=y;el.append(w);return w});return{el,wheels,x:-1.15,from:-1.15,to:-1.15,t:0,d:1}}
function sizeTrucks(){for(const t of[T.A,T.B]){const w=t.el.clientWidth,h=w*260/1216,r=w*25/1216;t.w=w;t.wheels.forEach(e=>{const x=e.dataset.x*w,y=e.dataset.y*h;Object.assign(e.style,{width:2*r+'px',left:x-r+'px',top:y-r+'px',backgroundSize:`${w}px ${h}px`,backgroundPosition:`${-(x-r)}px ${-(y-r)}px`})})}}
const run=(t,to,d,e)=>{t.from=t.x;t.to=to;t.t=performance.now();t.d=calm?1:d*1000;t.e=e};
const eOut=k=>1-(1-k)**3,eIO=k=>k<.5?2*k*k:1-(-2*k+2)**2/2;
function place(t){const p=t.x*t.w;t.el.style.transform=`translate3d(${p}px,0,0)`;const a=p/(t.w*33/1216)*57.3;t.wheels.forEach(w=>w.style.transform=`rotate(${a}deg)`)}
function resetTrucks(){T.A.x=T.B.x=T.A.to=T.B.to=-1.15}
function drive(i){
  const W=innerWidth, stop=innerWidth<=860?.1:(Math.max(40,(W-1280)/2)+20)/T.A.w;
  $('#truckA').classList.toggle('stopped',i>=1);
  if(i==0)run(T.A,stop-.32,6,eOut);
  if(i==1)run(T.A,stop,2.2,eOut);
  if(i==2||i==3){if(T.A.x<stop-.02)run(T.A,stop,1.5,eOut);T.B.x=T.B.to=T.B.from=-1.15}
  if(i<2)T.B.x=T.B.to=T.B.from=-1.15;
  if(i==4){if(T.A.x<stop-.02)T.A.x=T.A.from=T.A.to=stop;run(T.B,W/T.B.w-1.03,7,eIO)}
}
/* call audio, drawn in blocks; the played part fills in */
const wr=rand(99),amp=Array.from({length:120},(_,i)=>{const env=Math.max(0,Math.sin(i*.31)+.55*Math.sin(i*.12+1)+.25);return Math.min(1,.04+env*(.4+.5*wr()))});
function drawWave(now){const c=$('.wave',desk);if(!c)return;const d=2,w=c.clientWidth,h=c.clientHeight,g=8,b=6;if(c.width!=w*d){c.width=w*d;c.height=h*d}
  const x=c.getContext('2d');x.clearRect(0,0,w*d,h*d);const n=Math.floor((w+2)/g),rows=Math.floor((h+2)/g),k=playing?Math.min(1,(now-t0)/STEPS[step].ms+.02):1;
  for(let i=0;i<n;i++){const on=i/n<k;let a=amp[(i+step*37)%120];const m=Math.max(1,Math.round(a*rows)|1);x.fillStyle=on?(step?'#2c68b8':'#36100a'):'#e3dace';
    for(let j=0;j<Math.min(m,rows);j++)x.fillRect(i*g*d,(h/2-(Math.min(m,rows)*g-2)/2+j*g)*d,b*d,b*d)}}
function tick(now){
  raf=requestAnimationFrame(tick);if(!seen)return;
  if(playing){const k=Math.min(1,1-(left-(now-t0))/STEPS[step].ms);const b=$(`.d-foot [data-i="${step}"]`,desk);b&&b.style.setProperty('--p',k);if(now-t0>=left&&step<4){byYou=false;show(step+1)}}
  for(const t of[T.A,T.B])if(t.x!=t.to){const k=Math.min(1,(now-t.t)/t.d);t.x=t.from+(t.to-t.from)*(t.e||eOut)(Math.max(0,k));if(k>=1)t.x=t.to;place(t)}else place(t);
  drawWave(now);
}
/* pause the scene while it is off screen */
let hid=0;new IntersectionObserver(([e])=>{if(e.isIntersecting&&!seen){t0+=performance.now()-hid;seen=true}else if(!e.isIntersecting&&seen){hid=performance.now();seen=false}},{threshold:.02}).observe($('.hero'));

/* ---------- the record ---------- */
const diff=(a,b)=>`<s>${a}</s>${ic('arrow')}<b>${b}</b>`;
const LOG=[
 ['12:30','phone','Called Ray, the driver','Two hours before pickup','41 seconds'],
 ['12:31','tms','Status changed','Blown tire, ready tomorrow',diff('Covered','At risk')],
 ['12:36','tms','Carrier changed','Approved by Dana, day dispatch',diff('Tallgrass','Kettle Creek')],
 ['','tms','Pickup moved','The dock held the slot',diff('2:30 PM','3:15 PM')],
 ['','mail','Told the shipper and customer','The truck changed','2 emails']];
$('#log').innerHTML=LOG.map(r=>`<li><time>${r[0]}</time><i class="sys ${r[1]}">${ic(r[1])}</i><p><b>${r[2]}</b><span>${r[3]}</span></p><div class="chg">${r[4]}</div></li>`).join('');
$('.log-top .d-st').innerHTML=status('ok','Covered');

/* contour map: marching squares over smooth noise. The route runs west, Romeoville to Des Moines. */
function map(){
  const el=$('#map'),W=el.clientWidth,H=el.clientHeight,small=innerWidth<=860,g=small?7:9,r=rand(5),L=[...Array(26*26)].map(r);
  const nz=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=t=>t*t*(3-2*t),a=f(x-X),b=f(y-Y),q=(i,j)=>L[((i%26)+26)%26+26*(((j%26)+26)%26)];return(q(X,Y)*(1-a)+q(X+1,Y)*a)*(1-b)+(q(X,Y+1)*(1-a)+q(X+1,Y+1)*a)*b};
  const F=(x,y)=>nz(x/150,y/120)+.45*nz(x/62+9,y/55+4)+.16*nz(x/24+3,y/24);
  const nx=Math.ceil(W/g),ny=Math.ceil(H/g),v=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(F(i*g,j*g));
  let d='';const at=(i,j)=>v[j*(nx+1)+i];
  for(let l=.35;l<1.4;l+=.2)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),e=at(i,j+1),k=(a>l)|(b>l)<<1|(c>l)<<2|(e>l)<<3;if(k==0||k==15)continue;
    const m=(p,q)=>(l-p)/(q-p),t=[(i+m(a,b))*g,j*g],R=[(i+1)*g,(j+m(b,c))*g],B=[(i+m(e,c))*g,(j+1)*g],Lf=[i*g,(j+m(a,e))*g];
    const S={1:[Lf,t],2:[t,R],3:[Lf,R],4:[R,B],5:[Lf,t,R,B],6:[t,B],7:[Lf,B],8:[B,Lf],9:[t,B],10:[t,R,B,Lf],11:[R,B],12:[R,Lf],13:[t,R],14:[Lf,t]}[k];
    for(let s=0;s<S.length;s+=2)d+=`M${S[s][0].toFixed(1)} ${S[s][1].toFixed(1)}L${S[s+1][0].toFixed(1)} ${S[s+1][1].toFixed(1)}`}
  const u=small?20:40,rr=rand(41);let bl='';const cols=Math.ceil(W/u);
  for(let j=0;j<H/u;j++)for(let i=0;i<cols;i++){const x=W-(i+1)*u,edgeL=x<u*3,p=edgeL?(x<u?.6:x<u*2?.2:0):0,q=j>=H/u-2?(j>=H/u-1?.35:0):0;if(rr()<Math.max(p,q))bl+=`<rect x="${x}" y="${j*u}" width="${u+.5}" height="${u+.5}"/>`}
  const P=(x,y)=>[x*W,y*H],A=P(small?.66:.70,small?.54:.50),J=P(small?.60:.625,small?.78:.665),D=small?P(.16,.40):P(.10,.80);
  const pathD=small?`M${A}C${W*.58} ${H*.26} ${W*.48} ${H*.72} ${W*.38} ${H*.56}S${W*.26} ${H*.32} ${D}`:`M${A}C${W*.60} ${H*.26} ${W*.52} ${H*.56} ${W*.44} ${H*.52}S${W*.34} ${H*.80} ${W*.27} ${H*.74}S${W*.16} ${H*.70} ${D}`;
  const lab=(p,a,b,dx,dy,an='start')=>`<g transform="translate(${p[0]+dx} ${p[1]+dy})"><text text-anchor="${an}" fill="#36100a" font-size="${small?13:15}" font-weight="600" paint-order="stroke" stroke="#d8edfc" stroke-width="5" stroke-linejoin="round">${a}<tspan x="0" dy="${small?16:19}" font-weight="400">${b}</tspan></text></g>`;
  const sq=(p,f,s=12)=>`<rect x="${p[0]-s/2}" y="${p[1]-s/2}" width="${s}" height="${s}" fill="${f}" stroke="#36100a" stroke-width="2"/>`;
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Route map: Romeoville, Illinois to Des Moines, Iowa. The first truck stopped in Joliet."><rect width="${W}" height="${H}" fill="#d8edfc"/><path d="${d}" fill="none" stroke="#5b93d6" stroke-width="1" opacity=".5"/><g fill="#fffdf3">${bl}</g>
  <path d="${pathD}" fill="none" stroke="#36100a" stroke-width="${small?9:13}" stroke-linecap="square"/><path class="lane" d="${pathD}" fill="none" stroke="#ffe14a" stroke-width="${small?1.5:2.5}" stroke-dasharray="${small?'8 7':'13 11'}"/>
  <path d="M${A}L${J}" stroke="#b3341c" stroke-width="2.500" stroke-dasharray="3 5"/>${sq(A,'#ffe14a')}${sq(D,'#bdf0bc')}${sq(J,'#b3341c')}
  ${lab(A,'Romeoville, IL','Pickup, 3:15 PM',16,-10)}${lab(J,'Joliet, IL','Ray stopped here',16,14)}${lab(D,'Des Moines, IA','Delivery, 8:00 AM',small?-8:-20,small?-34:36)}</svg>`.replace('2.500','2.5');
}

/* ---------- four verbs: each card draws its own subject ---------- */
const cr=rand(11),odd=[37,38,64,201],gone=[118,119];
const bars=(n,f)=>Array.from({length:22},(_,i)=>`<i style="height:${n==0?4:n==1?(i<8?4+Math.round(cr()*3)*6:4):4+Math.round(Math.abs(Math.sin(i*.7)+Math.sin(i*.33))*3+cr()*2)*6}px"></i>`).join('');
const wheel=(x,y,k)=>`<rect x="${x}" y="${y}" width="17" height="7" rx="1.5" ${k?'fill="#ffe14a" stroke="#36100a" stroke-width="1.5"':'fill="#36100a"'}/>`;
const axle=(x,k)=>`<path d="M${x+8.5} 12v76" stroke="#cbbdb0" stroke-width="3"/>`+wheel(x,4)+wheel(x,13)+wheel(x,80)+wheel(x,89,k);
const PLAN=`<svg class="plan" viewBox="0 0 320 124" role="img" aria-label="Truck from above. The outside tire at the left rear is marked."><g transform="matrix(1 0 0 -1 0 100)">${axle(16,1)}${axle(42)}${axle(204)}${axle(230)}<path d="M296 12v76" stroke="#cbbdb0" stroke-width="3"/>${wheel(287,11)}${wheel(287,82)}<rect x="2" y="22" width="238" height="56" rx="2" fill="#fff" stroke="#36100a" stroke-width="1.5"/><path d="M250 20h38q22 4 22 30t-22 30h-38z" fill="#a9d5f6" stroke="#36100a" stroke-width="1.5"/><path d="M276 26q10 24 0 48" fill="none" stroke="#36100a" stroke-width="1.5"/></g></svg>`;
const JOBS=[
 {v:'Cover',d:'A carrier drops out. It finds another and brings it to you to approve.',img:'cover',alt:'A lone semi truck on a level highway behind a ploughed field',
  ui:`${lorry()}<div class="s-b"><p class="s-t"><b>Kettle Creek</b>${status('ok','Covered')}</p><p class="s-d">Picks up at 3:15 PM for $1,240</p></div>`},
 {v:'Chase',d:'Check calls to drivers and carriers, until someone picks up.',img:'chase',alt:'A row of parked semi trucks in a gravel lot',
  ui:`<div class="calls">${[['1:05','No answer'],['1:35','Voicemail'],['2:05','Marcus']].map((c,i)=>`<div class="${i==2?'hit':''}"><span class="bars">${bars(i)}</span><b>${c[1]}</b><time>${c[0]} PM</time></div>`).join('')}</div><div class="s-b"><p class="s-t"><b>New ETA, 5:20 PM</b></p><p class="s-d">Third call. The unload ran long.</p></div>`},
 {v:'Claim',d:'Shortages and damage. It turns the email thread into a claim.',img:'claim',alt:'A loading dock with a pallet of cartons, some crushed',
  ui:`<div class="cases" role="img" aria-label="312 cases: 306 good, 4 crushed, 2 missing">${Array.from({length:312},(_,i)=>`<i${odd.includes(i)?' class="o"':gone.includes(i)?' class="g"':''}></i>`).join('')}</div><div class="s-b"><p class="s-t"><b>306 of 312 cases</b></p><p class="s-key"><span><i class="o"></i>4 crushed</span><span><i class="g"></i>2 missing</span></p></div>`},
 {v:'Dispatch',d:'Breakdown calls, day or night. It logs the problem and gets help moving.',img:'dispatch',alt:'A tire service truck parked behind a stopped trailer on a prairie highway',
  ui:`<div class="plan-w">${PLAN}</div><div class="s-b"><p class="s-t"><b>Left rear, outside tire</b></p><p class="s-d">I-80 west, mile 342. Help at 2:40 AM.</p></div>`}];
$('#posters').innerHTML=JOBS.map((j,i)=>`<article class="poster p-${j.img}${i?'':' on'}"><img src="/for/moneiva/img/${j.img}.webp" alt="${j.alt}" loading="lazy"><button class="head" aria-expanded="${!i}"><h3>${j.v}</h3><span class="def">${j.d}</span><span class="more">${ic('arrow')}</span></button><div class="slip">${j.ui}</div></article>`).join('');
$$('.poster').forEach(p=>$('.head',p).onclick=()=>$$('.poster').forEach(q=>{const on=q==p;q.classList.toggle('on',on);$('.head',q).setAttribute('aria-expanded',on)}));

/* ---------- training: permissions recolour the day ---------- */
const RULES=[['Confirm a pickup',96,'act'],['Chase a driver',58,'act'],['Move a dock appointment',28,'ask'],['Book a new carrier',16,'ask'],['Take a safety call',2,'watch',1]];
const V=[['watch','Shadow'],['ask','Suggest'],['act','Act']];
$('#permit').innerHTML=RULES.map((r,i)=>`<div class="rule"><p><b>${r[0]}</b><span>${r[1]} a day</span></p>${r[3]?`<span class="lock">${ic('lock')}Always a person</span>`:`<div class="seg" role="group" aria-label="${r[0]}" data-i="${i}"><i class="thumb"></i>${V.map(([k,n])=>`<button data-v="${k}">${n}</button>`).join('')}</div>`}</div>`).join('');
const yr=rand(77),order=RULES.flatMap((r,i)=>Array(r[1]).fill(i)).map(i=>[yr(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
$('#yard').innerHTML=order.map((k,i)=>`<i data-k="${k}" style="--d:${(i%40)*8}ms"></i>`).join('');
function paint(){const n={act:0,ask:0,watch:0};RULES.forEach((r,i)=>{n[r[2]]+=r[1];const g=$(`.seg[data-i="${i}"]`);if(g){g.dataset.on=r[2];$$('button',g).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==r[2]))}});
  $$('#yard i').forEach(b=>b.className='q-'+RULES[b.dataset.k][2]);
  $('#tally').textContent=`${n.act} of 200 jobs done alone. ${n.ask} wait for your OK.${n.watch?` ${n.watch} stay with your team.`:''}`}
$$('.seg button').forEach(b=>b.onclick=()=>{RULES[b.parentElement.dataset.i][2]=b.dataset.v;paint()});paint();

/* ---------- start: the email is the form ---------- */
const ask=$('#ask'),job=$('#job');
const text=()=>`Hi Moneiva, we’d like to hand off ${job.value}. Can you show us a pilot on our own data?`;
job.onchange=()=>$('#jobt').textContent=job.value;
ask.addEventListener('submit',e=>{e.preventDefault();location.href='mailto:hello@moneiva.com?subject='+encodeURIComponent('A job for Moneiva')+'&body='+encodeURIComponent(text())});

/* ---------- what it does: an interchange. Messages in, finished work out, one exit to a person ---------- */
function flow(){
  const el=$('#flow'),W=el.clientWidth,H=el.clientHeight,sm=W<720,k=sm?40:52,fs=sm?16:24,B=sm?72:136;
  const cx=W*(sm?.46:.485),cy=H*(sm?.39:.42),xl=sm?88:236,xr=W-(sm?96:270),top=k/2+2,bot=cy*2-top,rw=sm?8:13;
  const ys=n=>Array.from({length:n},(_,i)=>top+(bot-top)*i/(n-1));
  const IN=[['phone','Calls'],['mail','Emails'],['chat','Texts']],OUT=sm?['TMS','Warehouse','ERP','Finance']:['Transport (TMS)','Warehouse (WMS)','Orders (ERP)','Finance'];
  const inP=ys(3).map(y=>`M${xl} ${y}C${(xl+cx)/2} ${y} ${(xl+cx)/2} ${cy} ${cx} ${cy}`),outP=ys(4).map(y=>`M${cx} ${cy}C${(cx+xr)/2} ${cy} ${(cx+xr)/2} ${y} ${xr} ${y}`);
  const ty=H-k/2-2,team=`M${cx} ${cy}V${ty}`,all=[...inP,...outP,team];
  const car=(p,f,d,a,b)=>calm?'':`<rect x="-7" y="-7" width="14" height="14" fill="${f}" stroke="#36100a" stroke-width="2" opacity="0"><animateMotion path="${p}" dur="8s" begin="${d}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;0;1;1" keyTimes="0;${a};${b};1"/><animate attributeName="opacity" dur="8s" begin="${d}s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;${a+.01};${b-.01};${b};1"/></rect>`;
  const T=(x,y,t,a='start')=>`<text x="${x}" y="${y+fs*.35}" text-anchor="${a}" font-size="${fs}" letter-spacing="-.02em" fill="#36100a">${t}</text>`;
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Calls, emails and texts go into Moneiva. Finished work comes out in your transport, warehouse, order and finance systems. What it isn’t sure about goes to your team.">
  <path d="${all.join('')}" fill="none" stroke="#36100a" stroke-width="${rw}"/><path d="${all.join('')}" fill="none" stroke="#ffe14a" stroke-width="${sm?1.5:2.5}" stroke-dasharray="${sm?'8 7':'13 11'}"/>
  ${inP.map((p,i)=>car(p,'#a9d5f6',i*2.6,.02,.42)).join('')}${outP.map((p,i)=>car(p,'#bdf0bc',[0,2.6,5.2,2.6][i],.46,.86)).join('')}${car(team,'#e1dbff',5.2,.46,.8)}
  ${ys(3).map((y,i)=>`<rect x="${sm?0:1}" y="${y-k/2}" width="${k}" height="${k}" rx="6" fill="#d8edfc"/><svg x="${k/2-(sm?9:11)}" y="${y-(sm?9:11)}" width="${sm?18:22}" height="${sm?18:22}" color="#36100a"><use href="#${IN[i][0]}"/></svg>${sm?'':T(k+18,y,IN[i][1])}`).join('')}
  ${sm?ys(3).map((y,i)=>`<text x="0" y="${y+k/2+17}" font-size="14" fill="#73564e">${IN[i][1]}</text>`).join(''):''}
  ${ys(4).map((y,i)=>`<rect x="${xr-7}" y="${y-7}" width="14" height="14" fill="#bdf0bc" stroke="#36100a" stroke-width="2"/>${T(xr+(sm?16:26),y,OUT[i])}`).join('')}
  <rect x="${cx-7}" y="${ty-7}" width="14" height="14" fill="#e1dbff" stroke="#36100a" stroke-width="2"/>${T(cx+(sm?18:26),ty,sm?'Your team, if unsure':'Your team, when it isn’t sure')}
  <rect x="${cx-B/2}" y="${cy-B/2}" width="${B}" height="${B}" rx="${sm?8:12}" fill="#36100a"/><svg x="${cx-B*.21}" y="${cy-B*.21}" width="${B*.42}" height="${B*.42}" fill="#fff"><use href="#mark"/></svg></svg>`;
}

/* ---------- who it's for: one sample exchange each ---------- */
const WHO=[
 ['Trucking and asset carriers','phone','Driver, unit 1187','Call, 2:12 AM','I’ve got a flat on I-80. Left rear, on the outside.',['Noted the unit, place and fault','Opened the breakdown case','Texted the driver what happens next'],'Maintenance system'],
 ['3PLs and freight brokerages','mail','Carrier, load 48317','Email, 4:40 PM','Tomorrow’s driver is Luis, 402-555-0148.',['Read the name and number','Added both to the load','Set a call for two hours before pickup'],'TMS'],
 ['Food and goods distributors','mail','Customer, order 7720','Email, 9:05 AM','Two cases came in crushed.',['Checked them against the order','Chose disposal over a costly return trip','Replied to the customer'],'ERP'],
 ['E-commerce and fulfillment','chat','Shopper, order 5518','Text, Sunday 7:20 PM','Where’s my order?',['Found the delivery','Replied with the new time','Noted the question on the order'],'Order system'],
 ['Public transit and mobility','phone','Rider, morning trip','Call, 6:48 AM','Can I move my 9:00 ride to 10:30?',['Found the trip','Moved it to 10:30','Texted a confirmation'],'Trip schedule']];
$('#wholist').innerHTML=WHO.map((w,i)=>`<button data-i="${i}">${w[0]}</button>`).join('');
function who(i){const w=WHO[i];$$('#wholist button').forEach((b,n)=>b.setAttribute('aria-pressed',n==i));
  $('#case').innerHTML=`<div class="c-in"><div class="who"><i>${ic(w[1])}</i><p><b>${w[2]}</b><span>${w[3]}</span></p></div><p class="c-q">“${w[4]}”</p><ul>${w[5].map(t=>`<li>${ic('tick')}${t}</li>`).join('')}</ul></div><p class="c-f"><span>Written to</span><b>${w[6]}</b></p>`}
$$('#wholist button').forEach(b=>b.onclick=()=>who(+b.dataset.i));who(0);

/* ---------- nav ---------- */
const nav=$('.nav'),bg=$('.burger'),menu=$('#menu');
const open=o=>{menu.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);nav.classList.toggle('stuck',o||scrollY>8)};
bg.onclick=()=>open(!menu.classList.contains('open'));menu.onclick=()=>open(false);addEventListener('keydown',e=>e.key=='Escape'&&open(false));
addEventListener('scroll',()=>nav.classList.toggle('stuck',scrollY>8||menu.classList.contains('open')),{passive:true});

let rw=0;function layout(){edges();sizeTrucks();flow();map()}
addEventListener('resize',()=>{if(innerWidth==rw)return;rw=innerWidth;layout();drive(step)});rw=innerWidth;layout();show(0);raf=requestAnimationFrame(tick);
