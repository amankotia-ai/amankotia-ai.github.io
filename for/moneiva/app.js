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
  if(i==4)playing=false;btn();
}
function btn(){const b=$('.play',desk),end=step==4;b.setAttribute('aria-label',playing?'Pause':end?'Play again':'Play');
  b.innerHTML=playing?'<svg viewBox="0 0 16 16"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>':end?'<svg viewBox="0 0 16 16"><path d="M8 3a5 5 0 1 0 5 5h-1.6A3.4 3.4 0 1 1 8 4.6V7l4-3.2L8 .6z"/></svg>':'<svg viewBox="0 0 16 16"><path d="M4 2v12l9-6z"/></svg>'}
$('.play',desk).onclick=()=>{if(playing){left-=performance.now()-t0;playing=false;btn()}else if(step==4){playing=true;show(0)}else{playing=true;const l=left;t0=performance.now();left=l>0?l:STEPS[step].ms;btn()}};
$$('.d-foot [data-i]',desk).forEach(b=>b.onclick=()=>{playing=false;show(+b.dataset.i)});

/* call audio, drawn in blocks; the played part fills in */
const wr=rand(99),amp=Array.from({length:120},(_,i)=>{const env=Math.max(0,Math.sin(i*.31)+.55*Math.sin(i*.12+1)+.25);return Math.min(1,.04+env*(.4+.5*wr()))});
function drawWave(now){const c=$('.wave',desk);if(!c)return;const d=2,w=c.clientWidth,h=c.clientHeight,g=8,b=6;if(c.width!=w*d){c.width=w*d;c.height=h*d}
  const x=c.getContext('2d');x.clearRect(0,0,w*d,h*d);const n=Math.floor((w+2)/g),rows=Math.floor((h+2)/g),k=playing?Math.min(1,(now-t0)/STEPS[step].ms+.02):1;
  for(let i=0;i<n;i++){const on=i/n<k;let a=amp[(i+step*37)%120];const m=Math.max(1,Math.round(a*rows)|1);x.fillStyle=on?(step?'#2c68b8':'#36100a'):'#e3dace';
    for(let j=0;j<Math.min(m,rows);j++)x.fillRect(i*g*d,(h/2-(Math.min(m,rows)*g-2)/2+j*g)*d,b*d,b*d)}}
function tick(now){
  raf=requestAnimationFrame(tick);if(!seen)return;
  if(playing){const k=Math.min(1,1-(left-(now-t0))/STEPS[step].ms);const b=$(`.d-foot [data-i="${step}"]`,desk);b&&b.style.setProperty('--p',k);if(now-t0>=left&&step<4){byYou=false;show(step+1)}}
  drawWave(now);
}
/* pause the scene while it is off screen */
let hid=0;new IntersectionObserver(([e])=>{if(e.isIntersecting&&!seen){t0+=performance.now()-hid;seen=true}else if(!e.isIntersecting&&seen){hid=performance.now();seen=false}},{threshold:.02}).observe($('.hero'));

/* ---------- the record: pick a change, read the words behind it ---------- */
const TALK=`<svg class="v-call" viewBox="0 0 638 118" aria-hidden="true">${Array.from({length:80},(_,i)=>{const m=Math.max(1,Math.round(amp[(i+16)%120]*15)|1);return Array.from({length:m},(_,k)=>`<path d="M${i*8} ${56-(m-1)*4+k*8}h6v6h-6z"/>`).join('')}).join('')}</svg>`;
const SLOTS=`<div class="v-dock" role="img" aria-label="The dock's afternoon in 15 minute slots. The 2:30 slot is free again and 3:15 is booked. The dock closes at 4:30.">${Array.from({length:14},(_,n)=>`<i class="${n==6?'was':n==9?'now':[4,11,12].includes(n)?'free':''}">${n==6?'<b>2:30</b>':n==9?'<b>3:15</b>':n==0?'<b>1:00</b>':n==13?'<b>4:15</b>':''}</i>`).join('')}</div>`;
const TRIP=`<div class="v-trip" role="img" aria-label="Pickup in Romeoville at 3:15 PM today, delivery in Des Moines at 8 AM tomorrow"><p><b>Romeoville</b>3:15 PM today</p><p><b>Des Moines</b>8:00 AM tomorrow</p></div>`;
const REC=[
 ['Truck','Out until tomorrow','On its way','12:30','R','Ray, the driver','Call, 41 seconds',TALK,'I blew a tire outside Joliet. The shop says tomorrow at the earliest.'],
 ['Carrier','Kettle Creek','Tallgrass','12:36','D','Dana, day dispatch','Approved in Moneiva','<div class="v-truck"><img src="/for/moneiva/img/truck-blue.webp" alt=""></div>','Six miles away and $90 more. Book it.'],
 ['Pickup','3:15 PM','2:30 PM','12:36','N','Nora, Romeoville dock','Call, 26 seconds',SLOTS,'3:15 works. We’ll hold a door for them.'],
 ['Delivery','Still 8:00 AM','','12:37',0,'Moneiva','Email to the shipper and customer',TRIP,'The truck changed. Your delivery time didn’t.']];
$('#log').innerHTML=REC.map((r,i)=>`<li${i?'':' class="on"'}><button aria-expanded="${!i}" aria-controls="why${i}"><span>${r[0]}<time>${r[3]}</time></span><b>${r[1]}</b>${r[2]?`<s>${r[2]}</s>`:'<em>On time</em>'}</button><div class="why" id="why${i}"><div class="who ${r[4]?'':'me'}"><i>${r[4]||'<svg viewBox="0 0 28 28"><use href="#mark"/></svg>'}</i><p><b>${r[5]}</b><span>${r[6]}</span></p></div><div class="proof">${r[7]}</div><p class="words">“${r[8]}”</p></div></li>`).join('');
$$('#log button').forEach(b=>b.onclick=()=>$$('#log li').forEach(l=>{const on=l==b.parentElement;l.classList.toggle('on',on);$('button',l).setAttribute('aria-expanded',on)}));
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
 {v:'Dispatch',d:'Breakdown calls, day or night. It logs the problem and gets help moving.',img:'dispatch',alt:'An empty prairie highway with grain silos on the horizon',
  ui:`<div class="plan-w">${PLAN}</div><div class="s-b"><p class="s-t"><b>Left rear, outside tire</b></p><p class="s-d">I-80 west, mile 342. Help at 2:40 AM.</p></div>`}];
$('#posters').innerHTML=JOBS.map((j,i)=>`<article class="poster p-${j.img}${i?'':' on'}"><img src="/for/moneiva/img/${j.img}.webp" alt="${j.alt}" loading="lazy"><button class="head" aria-expanded="${!i}"><h3>${j.v}</h3><span class="def">${j.d}</span><span class="more">${ic('arrow')}</span></button><div class="slip">${j.ui}</div></article>`).join('');
$$('.poster').forEach(p=>$('.head',p).onclick=()=>$$('.poster').forEach(q=>{const on=q==p;q.classList.toggle('on',on);$('.head',q).setAttribute('aria-expanded',on)}));

/* ---------- built for your operation: one day, driven by the scroll ---------- */
{
const DAY=[
 {at:370,nm:'Your rules',h:'your rules.',via:'Sample email',ask:'Riverbend Grocery is short $38 of apples.',art:'<div class="a-sum"><b>$38.00</b><span>Credited today</span></div>',why:'You credit anything under $50 the same day.',src:'Learned from your claims policy'},
 {at:700,nm:'Your exceptions',h:'your exceptions.',via:'Sample check call',ask:'Luis has missed two check calls.',art:'<div class="a-text"><p>All good, Luis?</p><p>Rolling. There by 2:15.</p></div>',why:'He never picks up while driving, so it texted.',src:'Learned from your carrier notes'},
 {at:980,nm:'Your people',h:'who to call.',via:'Sample late truck',ask:'A truck is 40 minutes late to Cedar Hollow.',art:`<div class="a-call"><p><b>Pete, the gate</b><span>He’ll hold the door</span></p>${TALK}</div>`,why:'Pete will wait, as long as someone asks him.',src:'Learned from Dana, 14 years in dispatch'},
 {at:1265,nm:'Its limits',h:'when to stop.',via:'Sample driver call',ask:'“The rim’s cracked. Can I still drive on it?”',art:'<div class="a-join"><i>M</i><p><b>Mae, night dispatch</b><span>Joined the call in 12 seconds</span></p></div>',why:'It didn’t guess. Safety calls go to a person.',src:'Learned from your safety team'}];
const T0=300,hm=m=>`${(m/60|0)%12||12}:${String(Math.floor(m%60)).padStart(2,'0')} ${m<720?'AM':'PM'}`;
const learn=$('#learn'),dayEl=$('#day'),rail=$('.rail',dayEl),sun=$('.sun',dayEl),land=$('.land',dayEl),nowEl=$('.now',dayEl);
const STOP=[0,.13,.37,.61,.85];
$('#says').insertAdjacentHTML('beforeend',DAY.map(d=>`<div><h2>It knows <em>${d.h}</em></h2></div>`).join(''));
$('#moments').innerHTML=DAY.map(d=>`<article><header><b>${hm(d.at)}</b><span>${d.via}</span></header><p class="ask-l">${d.ask}</p><div class="art">${d.art}</div><footer><p>${d.why}</p><small>${d.src}</small></footer></article>`).join('');
rail.insertAdjacentHTML('beforeend',DAY.map((d,i)=>`<button data-s="${i+1}" style="left:${STOP[i+1]*100}%" aria-label="${hm(d.at)}, ${d.nm}"><span>${d.nm}</span></button>`).join(''));
/* sky top, sky bottom, light on the land */
const SKY=[[[126,170,207],[250,222,190],.74],[[150,199,235],[253,232,196],.95],[[140,196,240],[214,236,252],1.04],[[129,180,218],[255,222,156],.98],[[13,27,46],[52,76,104],.3]];
/* the sun, as [across, height above the horizon] */
const SUN=[[.43,-.16],[.45,.035],[.51,.86],[.55,.4],[.56,-.16]];
const mix=(a,b,t)=>a+(b-a)*t,steps=$$('#says>div'),cards=$$('#moments article'),marks=$$('button',rail);
const SPAN=4.35;let shown=-1;
const spot=()=>{const r=learn.getBoundingClientRect(),len=r.height-dayEl.offsetHeight;return{top:r.top+scrollY,len,s:Math.min(4,Math.max(0,-r.top/len)*SPAN)}};
function daylight(){
  const {s}=spot(),i=Math.min(3,s|0),f=s-i,t=Math.min(1,Math.max(0,(f-.18)/.64)),e=t*t*(3-2*t),x=mix(STOP[i],STOP[i+1],e);
  const m=mix(i?DAY[i-1].at:T0,DAY[i].at,e),A=SKY[i],B=SKY[i+1],c=k=>`rgb(${A[k].map((v,n)=>Math.round(mix(v,B[k][n],e)))})`;
  dayEl.style.background=`linear-gradient(${c(0)},${c(1)} 72%)`;
  land.style.filter=`brightness(${mix(A[2],B[2],e).toFixed(3)})`;
  const W=dayEl.clientWidth,H=dayEl.clientHeight,hz=H-land.offsetHeight*.8+(land.offsetTop+land.offsetHeight-H),P=SUN[i],Q=SUN[i+1];
  sun.style.transform=`translate(${(W*(W<=1240?.47:mix(P[0],Q[0],e))).toFixed(1)}px,${(hz-mix(P[1],Q[1],e)*(hz-H*.13)).toFixed(1)}px)`;
  rail.style.setProperty('--x',x);nowEl.textContent=hm(m);
  const n=Math.round(i+e);
  if(n!==shown){shown=n;steps.forEach((d,k)=>{d.classList.toggle('on',k===n);d.classList.toggle('past',k<n)});cards.forEach((d,k)=>{d.classList.toggle('on',k===n-1);d.classList.toggle('past',k<n-1)});marks.forEach((b,k)=>{b.classList.toggle('on',k===n-1);b.classList.toggle('did',k<n)});dayEl.classList.toggle('begun',n>0);dayEl.classList.toggle('night',n===4)}
}
let dq=0;const tick=()=>{if(!dq)dq=requestAnimationFrame(()=>{dq=0;const r=learn.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)daylight()})};
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);land.addEventListener('load',daylight);daylight();
const toStep=(s,b)=>{const p=spot();scrollTo({top:p.top+p.len*s/SPAN,behavior:b})};
marks.forEach(b=>b.addEventListener('click',()=>{if(!moved)toStep(+b.dataset.s,calm?'instant':'smooth')}));
/* drag the clock along the road */
let hold=null,moved=false;
rail.addEventListener('pointerdown',e=>{if(e.button)return;hold=e.clientX;moved=false});
addEventListener('pointermove',e=>{if(hold===null)return;if(!moved&&Math.abs(e.clientX-hold)<5)return;moved=true;dayEl.classList.add('drag');
  const r=rail.getBoundingClientRect(),x=Math.min(.85,Math.max(0,(e.clientX-r.left)/r.width));let i=0;while(i<3&&x>STOP[i+1])i++;
  const q=(x-STOP[i])/(STOP[i+1]-STOP[i]),t=.5-Math.sin(Math.asin(1-2*q)/3);toStep(i+(q<=0?0:q>=1?1:.18+.64*t),'instant')});
const drop=()=>{if(hold!==null&&moved)toStep(Math.round(spot().s),calm?'instant':'smooth');hold=null;dayEl.classList.remove('drag')};addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
rail.addEventListener('click',e=>{if(moved||e.target.closest('button'))return;const r=rail.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;let k=0;STOP.forEach((v,n)=>{if(Math.abs(v-x)<Math.abs(STOP[k]-x))k=n});toStep(k,calm?'instant':'smooth')});
}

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

/* ---------- what it does: one message comes in, the road runs to every record it changes ---------- */
const SYS=[['Transport','TMS'],['Warehouse','WMS'],['Orders','ERP'],['Finance','Billing']];
const crate=(x,y)=>`<path d="M${x} ${y}h11v11h-11z" fill="#c69a63"/><path d="M${x+4} ${y}h3v11h-3z" fill="#e6c896"/>`;
const GLYPH=[
 '<path d="M8 40C16 18 28 46 40 14" fill="none" stroke="#36100a" stroke-width="7"/><path d="M8 40C16 18 28 46 40 14" fill="none" stroke="#ffe14a" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M4 36h8v8H4zM36 8h8v8h-8z" fill="#fff" stroke="#36100a" stroke-width="2"/>',
 [0,1,2,3,4,5,6,7].map(n=>n<2?crate(5+n*14,6):crate(5+(n-2)%3*14,n<5?19:32)).join('')+'<path class="gap" d="M34 7h9v9h-9z" fill="none" stroke="#36100a" stroke-width="1.5" stroke-dasharray="2.5 2"/><g class="full">'+crate(33,6)+'</g>',
 '<path d="M9 5h30v38H9z" fill="#fff" stroke="#36100a" stroke-width="2"/><path d="M15 14h18M15 21h18M15 37h18" stroke="#d9cfc3" stroke-width="3"/><path d="M12 25.5h24v7H12z" fill="#a9d5f6"/><path d="M15 29h12" stroke="#36100a" stroke-width="3"/>',
 '<path d="M9 5h30v35l-5 3.5-5-3.5-5 3.5-5-3.5-5 3.5-5-3.5z" fill="#fff" stroke="#36100a" stroke-width="2"/><path d="M18.5 15h4v14h-4zM25.5 15h4v14h-4z" fill="#36100a"/>'];
const CASES=[
 ['mail','Email','Riverbend Grocery','Receiving, 9:05 AM','We’re two cases short on order 7720.',[['Delivered','Delivered, 2 short'],['24 cases out','22 received'],['Complete','2 cases owed'],['Invoice due','Invoice on hold']]],
 ['phone','Call','Luis, the driver','Load 48302, 1:10 PM','I’m stuck in traffic. I won’t be there until 4:30.',[['Arrives 3:00','Arrives 4:30'],['Door 4 at 3:00','Door 4 at 4:30'],0,0]],
 ['chat','Text','Kettle Creek','Carrier, 5:12 PM','We waited three hours at that dock.',[['No wait logged','3 hours waited'],0,0,['No detention','Detention to approve']]]];
const stage=$('#flow');
stage.innerHTML=`<svg class="roads" aria-hidden="true"></svg>
 <div class="msg"><div class="chan" role="group" aria-label="How the message arrives">${CASES.map((c,i)=>`<button data-i="${i}">${ic(c[0])}${c[1]}</button>`).join('')}</div><div class="m-in" aria-live="polite"></div></div>
 <div class="hub"><svg aria-label="Moneiva" role="img"><use href="#mark"/></svg></div>
 <ul class="recs">${SYS.map((y,i)=>`<li><svg viewBox="0 0 48 48" aria-hidden="true">${GLYPH[i]}</svg><div><span>${y[0]}<small>${y[1]}</small></span><p></p></div></li>`).join('')}</ul>
 <p class="team">Not sure? It goes to your team.</p>`;
let kase=0,played=false;
function flow(){
  const W=stage.clientWidth,H=stage.clientHeight,o=stage.getBoundingClientRect();
  const box=e=>{const r=e.getBoundingClientRect();return{l:r.left-o.left,r:r.right-o.left,b:r.bottom-o.top,x:(r.left+r.right)/2-o.left,y:(r.top+r.bottom)/2-o.top}};
  const m=box($('.msg',stage)),h=box($('.hub',stage)),R=$$('.recs li',stage).map(box),tm=box($('.team',stage)),sm=innerWidth<=860,w=sm?12:20;
  let inn,out,team;
  if(sm){
    $('.team',stage).style.right='';
    inn=`M${h.x} ${m.b-4}V${h.y}`;
    out=R.map(b=>`M${h.x} ${h.y}V${b.y-14}Q${h.x} ${b.y} ${h.x+14} ${b.y}H${b.l+4}`);
    team=`M${h.x} ${h.y}H${tm.l-12}`;
  }else{
    const tx=(h.r+R[0].l)/2;
    inn=`M${m.r-4} ${h.y}H${h.x}`;
    out=R.map(b=>{const d=Math.sign(b.y-h.y),q=Math.min(26,Math.abs(b.y-h.y)/2);return`M${h.x} ${h.y}H${tx-q}Q${tx} ${h.y} ${tx} ${h.y+d*q}V${b.y-d*q}Q${tx} ${b.y} ${tx+q} ${b.y}H${b.l+4}`});
    team=`M${h.x} ${h.y}V${H+10}`;$('.team',stage).style.right=W-h.x+30+'px';
  }
  const all=[inn,...out,team].join(''),svg=$('.roads',stage);
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=`<path d="${all}" fill="none" stroke="#36100a" stroke-width="${w}"/><path d="${all}" fill="none" stroke="#8a6a5f" stroke-width="${sm?1.5:2}" stroke-dasharray="${sm?'6 6':'10 10'}"/><path class="run in" pathLength="1" d="${inn}"/>${out.map((d,i)=>`<path class="run out" data-i="${i}" pathLength="1" d="${d}"/>`).join('')}`;
  mark();
}
function mark(){$$('.run.out',stage).forEach((p,i)=>p.classList.toggle('off',!CASES[kase][5][i]))}
function play(i){
  kase=i;const c=CASES[i];stage.dataset.k=i;stage.classList.remove('go-now');
  $$('.chan button',stage).forEach((b,n)=>b.setAttribute('aria-pressed',n==i));
  $('.m-in',stage).innerHTML=`<p class="m-q">“${c[4]}”</p><p class="m-by"><b>${c[2]}</b><span>${c[3]}</span></p>`;
  $$('.recs li',stage).forEach((l,n)=>{const v=c[5][n];l.classList.toggle('off',!v);$('p',l).innerHTML=v?`<s>${v[0]}</s><b>${v[1]}</b>`:'<i>No change</i>'});
  mark();void stage.offsetWidth;if(played)stage.classList.add('go-now');
}
$$('.chan button',stage).forEach(b=>b.onclick=()=>{played=true;play(+b.dataset.i)});play(0);
new IntersectionObserver((e,ob)=>{if(e[0].isIntersecting){played=true;stage.classList.add('go-now');ob.disconnect()}},{threshold:.4}).observe(stage);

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

let rw=0;function layout(){edges();flow();map()}
addEventListener('resize',()=>{if(innerWidth==rw)return;rw=innerWidth;layout()});rw=innerWidth;layout();show(0);raf=requestAnimationFrame(tick);
