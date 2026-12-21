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

/* ---------- built for your operation: four answers turn the average grid into your fingerprint ---------- */
(()=>{
const TEACH=[
 {nm:'Your rules',say:'Credit short orders under',pick:1,opt:[
  ['$25','$25.','Riverbend Grocery is $38 short. It waits for your OK.'],
  ['$50','$50.','Riverbend Grocery is $38 short. It’s credited today.'],
  ['$100','$100.','Riverbend is $38 short and Cedar Hollow $86. Both are credited today.']]},
 {nm:'Your exceptions',say:'When Luis won’t pick up,',pick:0,opt:[
  ['Text him','text him.','He answers when he stops: “Rolling. There by 2:15.”'],
  ['Call again','call again.','It tries him in ten minutes, once he’s off the ramp.'],
  ['Try dispatch','try his dispatcher.','His dispatcher has him 40 miles out.']]},
 {nm:'Your people',say:'When a truck runs late, call',pick:0,opt:[
  ['Pete','Pete at the gate.','Pete holds the door until 4:40.'],
  ['Dana','Dana in dispatch.','Dana moves the appointment to 5:00.'],
  ['The front desk','the front desk.','They add it to the board for the evening shift.']]},
 {nm:'Its limits',say:'A safety question goes to',pick:0,opt:[
  ['Night dispatch','night dispatch.','Mae joins the driver’s call in 12 seconds.'],
  ['Safety lead','your safety lead.','They get the call, with everything the driver said.'],
  ['You','you, day or night.','Your phone rings. The driver stays on the line.']]}];
const sec=$('#learn'),pin=$('#teach'),pv=$('#print'),px=pv.getContext('2d'),SOIL='#36100a',SPAN=5.35;
$('#lessons').insertAdjacentHTML('beforeend',TEACH.map((q,n)=>`<div><h2>${q.say} <em></em></h2><div class="opts" role="group" aria-label="${q.say}">${q.opt.map((o,k)=>`<button data-n="${n}" data-k="${k}">${o[0]}</button>`).join('')}</div><p class="so" aria-live="polite"></p><small>Sample names</small></div>`).join('')+'<div><h2>No one else <em>runs like you.</em></h2><p class="so">In a real rollout it learns from your calls, your emails and your team. The answers stay yours to change.</p></div>');
$('#taught').innerHTML=TEACH.map((q,n)=>`<button data-s="${n+1}">${q.nm}</button>`).join('');
const pages=$$('#lessons>div'),tabs=$$('#taught button');
const rnd=(a,b)=>{const v=Math.sin(a*91.7+b*247.3)*43758.5453;return v-Math.floor(v)},cl=v=>v<0?0:v>1?1:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
/* each answer bends the print its own way: ridge count, core, lean, ripple */
const SHAPE=()=>{const [a,b,c,d]=TEACH.map(q=>q.pick);return{F:[6.600,7.800,9][a],cy:[-.2,-.1,.02][a],tw:[1,0,-2][b],cx:[.1,-.05,0][b],lean:[.3,-.34,.02][c],w:[.16,.42,.03][d],k:[3.600,2.600,6][d]}};
let from=SHAPE(),to=from,go=1,L=0,want=0,shown=-1,PW=0,PH=0,raf=0,last=0,mx=9,my=9,push=0,over=false;
const now=()=>{const e=sm(0,1,go),o={};for(const k in to)o[k]=mix(from[k],to[k],e);o.e=e;o.t0=from.tw;o.t1=to.tw;return o};
function answer(n,k){const q=TEACH[n];from={...now()};from.tw=go<1&&go<.5?from.t0:to.tw;q.pick=k;to=SHAPE();go=calm?1:0;paint(n);wake()}
function paint(n){const q=TEACH[n],o=q.opt[q.pick],p=pages[n+1];$('em',p).textContent=o[1];$('.so',p).textContent=o[2];$$('button',p).forEach((b,k)=>b.setAttribute('aria-pressed',k===q.pick))}
TEACH.forEach((q,n)=>paint(n));
const spot=()=>{const r=sec.getBoundingClientRect(),len=r.height-pin.offsetHeight;return{top:r.top+scrollY,len,s:cl(-r.top/len)*SPAN}};
function read(){const s=Math.min(5,spot().s),i=Math.min(4,s|0),e=sm(.2,.8,s-i),n=Math.round(i+e);want=Math.min(4,i+e);if(calm)L=want;
  if(n!==shown){shown=n;pages.forEach((d,k)=>{d.classList.toggle('on',k===n);d.classList.toggle('past',k<n)});tabs.forEach((b,k)=>{b.setAttribute('aria-current',k===n-1);b.classList.toggle('did',k<n)})}
  wake()}
function size(){const d=Math.min(devicePixelRatio||1,2);PW=pv.clientWidth;PH=pv.clientHeight;pv.width=PW*d;pv.height=PH*d;px.setTransform(d,0,0,d,0,0);read();draw()}
function draw(){
  px.clearRect(0,0,PW,PH);px.fillStyle=SOIL;
  const small=PW<=860,x0=small?0:PW*.52,y1=small?PH*.44:PH,top=small?64:72,CY=Math.round((top+y1)/2),g=Math.max(3,Math.round((y1-top)*(small?.43:.44)/(small?24:38))),HH=g*(small?24:38),CX=Math.round((x0+PW)/2),p=now(),out=1-sm(3.200,4,L),grow=L/4*1.160;
  const nx=Math.ceil((PW-x0)/2/g),ny=Math.ceil((y1-CY)/g);
  for(let i=-nx;i<=nx;i++)for(let j=-ny;j<=ny;j++){
    const X=CX+i*g,Y=CY+j*g;if(X<x0||Y<top||Y>y1)continue;
    const v=j*g/HH,u=i*g/HH/.78,q=Math.hypot(u,v)*(1+.025*Math.sin(Math.atan2(v,u)*5+1)),n=rnd(i,j);
    let z=.4,white=false;
    if(q<1&&L>.001){const reach=grow-q-n*.13,m=sm(0,.1,reach);
      if(m>0){let uu=u-p.cx-p.lean*v,vv=v-p.cy;const dx=u-mx,dy=v-my,near=Math.exp(-(dx*dx+dy*dy)*13)*push;
        const s=sm(.1,.8,vv),r=Math.hypot(uu*.92,vv*(vv<0?.84:1.02)),b=vv*1.02+.2*uu*uu,th=Math.atan2(vv,uu)/6.28319;
        const ph=mix(r,b,s)*p.F+p.w*Math.sin(uu*p.k+vv*2.400)+.1*Math.sin(uu*9-vv*7)+near*.9,wave=t=>Math.sin(6.28319*(ph+t*th*(1-s)));
        const w=p.e<1?mix(wave(p.t0),wave(p.t1),p.e):wave(p.t1),ridge=cl(.52+w*.8)*.98*(1-.75*sm(.9,1,q)*n);
        z=mix(z,ridge,m);white=(m<1&&L<3.995)||(p.e<1&&p.e>0&&Math.abs(q-p.e*1.150)<.035)}
    }else if(q>=1)z*=cl(out*1.400-n*.4);
    if(z<.1)continue;const d=Math.round(g*z*2)/2,a=Math.round((X-d/2)*2)/2,b=Math.round((Y-d/2)*2)/2;if(white){px.fillStyle='#fff';px.fillRect(a,b,d,d);px.fillStyle=SOIL}else px.fillRect(a,b,d,d)}}
function step(t){raf=0;const dt=Math.min(.05,(t-last)/1e3||.016);last=t;L+=(want-L)*Math.min(1,dt*9);if(Math.abs(want-L)<.002)L=want;go=Math.min(1,go+dt/.8);const pt=over?1:0;push+=(pt-push)*Math.min(1,dt*7);if(Math.abs(pt-push)<.004)push=pt;draw();if(L!==want||go<1||push!==pt)wake()}
const wake=()=>{if(!raf){if(performance.now()-last>120)last=performance.now();raf=requestAnimationFrame(step)}};
/* the ridges give way under the cursor */
pin.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||calm||PW<=860)return;const r=pv.getBoundingClientRect(),HH=(PH-72)*.44;mx=(e.clientX-r.left-PW*.76)/HH/.78;my=(e.clientY-r.top-(72+PH)/2)/HH;over=Math.hypot(mx,my)<1.050;if(over||push>0)wake()});
pin.addEventListener('pointerleave',()=>{over=false;wake()});
$('#lessons').addEventListener('click',e=>{const b=e.target.closest('button');if(b)answer(+b.dataset.n,+b.dataset.k)});
tabs.forEach(b=>b.onclick=()=>{const p=spot();scrollTo({top:p.top+p.len*b.dataset.s/SPAN,behavior:calm?'instant':'smooth'})});
addEventListener('scroll',()=>{const r=sec.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)read()},{passive:true});
new ResizeObserver(size).observe(pv);size();
})();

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

/* ---------- who it's for: a phone call, heard, understood and answered by an orb of squares ---------- */
(()=>{
const CALLS=[
 ['Trucking','trucking fleets.','Sample driver, 2:12 AM','I’ve got a flat on I-80. Left rear, on the outside.','I-80','Got it, unit 1187. Your breakdown case is open. Are you safely off the road?','Saved in the maintenance system'],
 ['Brokerage','freight brokerages.','Sample carrier, 4:40 PM','Tomorrow’s driver is Luis. He’ll be there at 8:00.','LUIS','Thanks. Luis is on load 48317. I’ll call him two hours before pickup.','Saved in the TMS'],
 ['Distribution','food distributors.','Sample customer, 9:05 AM','Two cases came in crushed.','2','Sorry about that. Both are credited, and there’s no need to send them back.','Saved in the ERP'],
 ['E-commerce','online stores.','Sample shopper, 7:20 PM','Hi, where’s my order? It’s number 5518.','5518','Two stops away. It should be with you by 7:45 tonight.','Saved on the order'],
 ['Transit','public transit.','Sample rider, 6:48 AM','Can I move my 9:00 ride to 10:30?','10:30','Done. Your driver will be there at 10:30.','Saved in the trip schedule']];
const FONT={0:'01110 10001 10001 10001 10001 10001 01110',1:'010 110 010 010 010 010 111',2:'01110 10001 00001 00110 01000 10000 11111',3:'11110 00001 00001 01110 00001 00001 11110',5:'11111 10000 11110 00001 00001 10001 01110',8:'01110 10001 10001 01110 10001 10001 01110',I:'111 010 010 010 010 010 111',L:'1000 1000 1000 1000 1000 1000 1111',U:'10001 10001 10001 10001 10001 10001 01110',S:'01111 10000 10000 01110 00001 00001 11110',':':'0 0 1 0 1 0 0','-':'000 000 000 111 000 000 000'};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,N=20,cv=$('#orb'),cx=cv.getContext('2d'),box=$('#call');
const css=getComputedStyle(document.documentElement),SOIL=css.getPropertyValue('--soil').trim(),BLUE=css.getPropertyValue('--blue').trim(),TONES=['#1d4685',BLUE,'#9fcdf2','#fff'];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},cl=v=>v<0?0:v>1?1:v,ease=v=>{v=cl(v);return v*v*(3-2*v)};
/* the word it understood, as a set of cells */
const cells=w=>{const g=[...w].map(c=>FONT[c].split(' ')),wide=g.reduce((n,r)=>n+r[0].length+1,-1),k=w.length===1?3:1,on=new Set;let x=0;
  g.forEach(r=>{r.forEach((row,y)=>[...row].forEach((b,n)=>{if(+b)for(let p=0;p<k;p++)for(let q=0;q<k;q++)on.add(((x+n)*k+p-Math.floor(wide*k/2))+','+(y*k+q-Math.floor(7*k/2)))}));x+=r[0].length+1});return on};
/* one word at a time, each with its own length and loudness */
const speak=(txt,at)=>{let t=at;return txt.split(' ').map((w,n)=>{const d=.13+Math.min(w.length,9)*.034,o={w,a:t,b:t+d,v:.65+.35*rnd(n,w.length)};t+=d+(/[.?,]$/.test(w)?.3:.05);return o})};
const loud=(ws,t)=>{for(const w of ws)if(t>=w.a&&t<=w.b+.04){const p=(t-w.a)/(w.b+.04-w.a);return w.v*Math.sin(Math.PI*p)**.5*(.72+.28*Math.sin(t*31))}return 0};
$('#ops').innerHTML=CALLS.map(c=>`<em>${c[1]}</em>`).join('');
$('#picks').innerHTML=CALLS.map((c,n)=>`<button data-i="${n}">${c[0]}</button>`).join('');
let at=-1,T=0,A,B,word,think,end,picked=false,seen=false,last=0,level=0,raf=0,W2,H2,G;
const spans=ws=>ws.map(w=>`<span>${w.w}</span>`).join(' ');
function ring(n){at=n;T=calm?1e3:0;const c=CALLS[n];A=speak(c[3],.7);think=A[A.length-1].b+.55;B=speak(c[5],think+2.35);end=B[B.length-1].b+.5;word=cells(c[4]);
  $$('#ops em').forEach((e,k)=>e.classList.toggle('on',k===n));$$('#picks button').forEach((b,k)=>b.setAttribute('aria-pressed',k===n));
  $('#heard').innerHTML=spans(A);$('#told').innerHTML=spans(B);$('#caller').textContent=c[2];$('#kept').innerHTML=ic('tick')+c[6];words();if(calm)draw()}
function words(){for(const [q,ws,early] of [['#heard',A,.45],['#told',B,0]])$$(q+' span').forEach((e,k)=>e.classList.toggle('on',T>=ws[k].a-early));$('#kept').classList.toggle('on',T>=end)}
function fit(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W2=r.width;H2=r.height;cv.width=W2*d;cv.height=H2*d;cx.setTransform(d,0,0,d,0,0);G=H2/(2*N+4);if(calm&&at>=0)draw()}
const sq=(x,y,z,c)=>{cx.fillStyle=c;const d=G*z;cx.fillRect(x-d/2,y-d/2,d,d)};
function draw(){cx.clearRect(0,0,W2,H2);const X=W2/2,Y=H2/2,t=T,cols=Math.ceil(X/G),D=cols-N,trip=.55;
  const show=ease((t-think)/.7)-ease((t-think-1.75)/.6);
  /* the voices: in from the left, out to the right */
  for(let k=N+1;k<=cols;k++){const d=(k-N)/D,edge=cl((k-N)/3);
    for(const [side,ws,lag,col] of [[-1,A,(1-d)*trip-trip,SOIL],[1,B,d*trip,BLUE]]){
      const v=loud(ws,t-lag)*(.45+.55*rnd(k*3,Math.floor((t-lag)*9)+side))*edge,n=Math.round(v*5.500);
      if(!n)sq(X+side*k*G,Y,.24,col);else for(let j=-n;j<=n;j++)sq(X+side*k*G,Y+j*G,.78,col)}}
  /* the orb */
  for(let i=-N-1;i<=N+1;i++)for(let j=-N-1;j<=N+1;j++){const x=i/N,y=j/N,r=Math.hypot(x,y),th=Math.atan2(y,x),rim=1+level*.075*Math.sin(th*5-t*6);
    if(r>=rim)continue;const q=r/rim,z=Math.sqrt(1-q*q),lon=Math.atan2(x,z+.001)+t*.32,lat=Math.asin(cl((y/rim+1)/2)*2-1);
    const lam=Math.max(0,-.46*x-.6*y+.65*z),land=Math.sin(lon*2.600+Math.sin(lat*3.200+t*.45)*1.300)*Math.cos(lat*2.400-t*.22),wave=Math.sin(Math.hypot(x+1,y)*11-t*9)*level;
    const v=lam*.82+.15*land+.3*wave+.02,tone=Math.floor(cl(v+BAYER[(i+40)%4+(j+40)%4*4]*.3)*3.999);
    let size=.5+.42*(1-q**8),col=TONES[tone];
    if(show>0){const m=ease(show*1.600-rnd(i,j)*.6),hit=word.has(i+','+j);size+=((hit?.94:.17)-size)*m;if(m>.5)col=hit?SOIL:BLUE}
    sq(X+i*G,Y+j*G,size,col)}}
function beat(now){raf=0;if(!seen)return;const dt=Math.min(.05,(now-last)/1e3||0);last=now;T+=dt;const v=Math.max(loud(A,T-.02),loud(B,T));level+=(v-level)*Math.min(1,dt*9);words();draw();
  if(T>end+3.400&&!picked&&at<CALLS.length-1)ring(at+1);raf=requestAnimationFrame(beat)}
$$('#picks button').forEach(b=>b.onclick=()=>{picked=true;ring(+b.dataset.i)});$('#again').onclick=()=>{picked=true;ring(at)};
new ResizeObserver(fit).observe(cv);fit();ring(0);
if(!calm)new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&!raf){last=performance.now();raf=requestAnimationFrame(beat)}},{threshold:.35}).observe(box);
})();

/* ---------- nav ---------- */
const nav=$('.nav'),bg=$('.burger'),menu=$('#menu');
const open=o=>{menu.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);nav.classList.toggle('stuck',o||scrollY>8)};
bg.onclick=()=>open(!menu.classList.contains('open'));menu.onclick=()=>open(false);addEventListener('keydown',e=>e.key=='Escape'&&open(false));
addEventListener('scroll',()=>nav.classList.toggle('stuck',scrollY>8||menu.classList.contains('open')),{passive:true});

let rw=0;function layout(){edges();flow();map()}
addEventListener('resize',()=>{if(innerWidth==rw)return;rw=innerWidth;layout()});rw=innerWidth;layout();show(0);raf=requestAnimationFrame(tick);
