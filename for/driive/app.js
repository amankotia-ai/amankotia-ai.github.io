const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches,small=()=>innerWidth<=820
const ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2
const D=(p)=>p.map((q,i)=>(i?'L':'M')+q).join('')
// rounded street corners
const round=(p,r)=>{let d=`M${p[0]}`;for(let i=1;i<p.length-1;i++){const[a,b,c]=[p[i-1],p[i],p[i+1]],f=(m,n)=>{const L=Math.hypot(n[0]-m[0],n[1]-m[1])||1,k=Math.min(r,L/2)/L;return[m[0]+(n[0]-m[0])*k,m[1]+(n[1]-m[1])*k]};d+=`L${f(b,a)}Q${b} ${f(b,c)}`}return d+`L${p.at(-1)}`}

/* ---------- blocks: cut the driveways ---------- */
function cut(){for(const b of $$('.block[data-c]')){const f=$('.face',b),n=$('.drive',b),g=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gpx'))||20
  const W=f.offsetWidth,H=f.offsetHeight,r=parseFloat(getComputedStyle(f).borderTopLeftRadius),nw=n.offsetWidth+8,nh=n.offsetHeight,q=Math.min(r,nh/2),m=b.dataset.c==='tl'?x=>W-x:x=>x,s=b.dataset.c==='tl'?0:1,P=(x,y)=>`${m(x)} ${y}`,A=(R,sw,x,y)=>`A${R} ${R} 0 0 ${sw?s:1-s} ${P(x,y)}`
  f.style.clipPath=`path("M${P(r,0)}L${P(W-nw-q,0)}${A(q,1,W-nw,q)}L${P(W-nw,nh-q)}${A(q,0,W-nw+q,nh)}L${P(W-r,nh)}${A(r,1,W,nh+r)}L${P(W,H-r)}${A(r,1,W-r,H)}L${P(r,H)}${A(r,1,0,H-r)}L${P(0,r)}${A(r,1,r,0)}Z")`}}

/* ---------- town stages ---------- */
function fit(el,box,world,view,anchor){ // world:[x,y,w,h] of the picture, view: part that must show
  const W=box.clientWidth,H=box.clientHeight,u=view.w?W/view.w:Math.max(W/world[2],H/world[3]),w=world[2]*u,h=world[3]*u
  el.style.setProperty('--u',u+'px');el.style.width=w+'px';el.style.height=h+'px'
  const x=view.x!=null?-(view.x-world[0])*u:Math.min(0,(W-w)*anchor[0]),y=view.y!=null?-(view.y-world[1])*u:Math.min(0,(H-h)*anchor[1]);el.style.left=x+'px';el.style.top=y+'px';el._={u,x,y,world};return el._}
const put=(st,el,x,y)=>{const{u,world}=st._;el.style.left=(x-world[0])*u+'px';el.style.top=(y-world[1])*u+'px'}
const hero=$('#hero'),HS=$('#heroStage'),HW=[0,0,216,121.5],WW=[-60,-58,420,236.25]
const card=$('.hero .card'),van=$('.van',HS)
let pic=$('.heropic');if(!pic){pic=document.createElement('div');pic.className='heropic';HS.before(pic);pic.append(HS)}
function layHero(){
  if(small()){pic.style.cssText=`position:relative;overflow:hidden;height:${Math.min(innerHeight*.56,innerWidth*1.25)}px`;fit(HS,pic,HW,{w:76,x:98,y:12});HS.style.position='absolute';card.style.cssText=''}
  else{pic.style.cssText='position:absolute;inset:0;overflow:hidden';const s=fit(HS,pic,HW,{},[0,1]),u=s.u,over=160*u+s.x-innerWidth*.93;if(over>0){s.x-=over;HS.style.left=s.x+'px'}const cl=Math.max($('.nav').offsetLeft,6*u+s.x);card.style.cssText=`left:${cl}px;top:${49.5*u+s.y}px;width:${97.5*u+s.x-cl}px;height:${(over>0?69:66)*u}px;padding:${5.4*u}px ${5.200*u}px ${4.800*u}px`
    $('h1',card).style.fontSize=(over>0?11.2:12.1)*u+'px';$('p',card).style.fontSize=Math.max(16,2.75*u)+'px'}
  if(small())$$('h1,p',card).forEach(e=>e.style.fontSize='')
  if(!small())$$('.tag',HS).forEach(t=>t.style.fontSize=Math.max(14,2.2*HS._.u)+'px');put(HS,$('#tg1'),119.9,small()?67:77);put(HS,$('#tg2'),small()?147:144,64.500);put(HS,$('#tg3'),139,97)}
const HR=[[100,-8],[100,45],[160,45],[160,132]],hl=$('.r-line',HS);hl.setAttribute('d',round(HR,4));const HL=hl.getTotalLength();hl.style.strokeDasharray=HL
const at=x=>{let a=0,b=HL;for(let i=0;i<18;i++){const m=(a+b)/2,p=hl.getPointAtLength(m);(p.y<44.9&&p.x<104)||(p.x<x&&p.y<46)?a=m:b=m}return a}
const s1=at(123.4),s2=at(139),s3=HL-(132-104)
$('.r-dots',HS).innerHTML=[[123.4,50,'M123.4 45V50'],[139,50,'M139 45V50'],[154.500,104,'M160 104H154.500']].map(p=>`<path d="${p[2]}" stroke="#2eba79" stroke-width="1.5" style="opacity:0"/><circle cx="${p[0]}" cy="${p[1]}" r="0"/>`).join('')
const dots=$$('circle',HS),stubs=$$('.r-dots path',HS),T=['#tg1','#tg2','#tg3'].map(s=>$(s))
const setDot=(i,on)=>{dots[i].setAttribute('r',on?1.9:0);dots[i].style.r=on?'1.9px':'0px';stubs[i].style.opacity=on?1:0}
function face(v,line,len,L,k){const q=line.getPointAtLength(Math.max(0,len-k)),q2=line.getPointAtLength(Math.min(L,len+k)),n=(Math.round(Math.atan2(q2.y-q.y,q2.x-q.x)/(Math.PI/12))+24)%24;if(v._n!==n){v._n=n;v.style.backgroundPosition=`${n%6*20}% ${(n/6|0)*100/3}%`}}
function drive(st,v,line,len,L){line.style.strokeDashoffset=L-len;const p=line.getPointAtLength(len),{u,world}=st._,w=v.offsetWidth;face(v,line,len,L,2);v.style.transform=`translate3d(${(p.x-world[0])*u-w/2}px,${(p.y-world[1])*u-w/2}px,0)`}
// one job joins the route: [start, end, from, to]
const K=[[.3,2.700,0,s1],[4.900,6.300,s1,s2],[8,11.800,s2,s3],[13.200,14.800,s3,HL]]
let hT=0,vis=true
function heroAt(t){let l=0;for(const[a,b,x,y]of K)if(t>=a)l=x+(y-x)*ease(Math.min(1,(t-a)/(b-a)));drive(HS,van,hl,l,HL)
  T[0].classList.toggle('off',t<.2);setDot(0,t>2.500);T[1].classList.toggle('off',t<3.300);T[1].classList.toggle('ok',t>6.300);$('em',T[1]).textContent=t>6.300?'Booked on the way':'2 min away';setDot(1,t>6.200);T[2].classList.toggle('off',t<.2);setDot(2,t>11.700);van.style.opacity=Math.min(1,t*3)}
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hero)

/* ---------- which slot ---------- */
const SS=$('#slotStage'),sl=$('.r-line',SS),su=$('.r-under',SS),sv=$('.van',SS),J=[139,50]
const S=[{f:'Mike, 9:00 job',p:[[123.4,50],[123.4,45],[139,45],J],a:[116,34]},{f:'Dana, 12:30 job',p:[[262,115],[262,120],[218,120],[218,45],[139,45],J],a:[262,101]},{f:'Mike, 1:30 job',p:[[320,40],[320,45],[344,45],[344,120],[281,120],[281,-30],[160,-30],[160,45],[139,45],J],a:[320,25]}]
let sN=0,sT=0,sLen=0
function slot(i){sN=i;$$('.slots button').forEach((b,k)=>b.setAttribute('aria-checked',k===i));const s=S[i],d=round(s.p,4);sl.setAttribute('d',d);su.setAttribute('d',d);sLen=sl.getTotalLength();sl.style.strokeDasharray=su.style.strokeDasharray=sLen;$('.r-from',SS).setAttribute('cx',s.p[0][0]);$('.r-from',SS).setAttribute('cy',s.p[0][1]);$('#tgFrom').textContent=s.f;$('.r-to',SS).setAttribute('cx',J[0]);$('.r-to',SS).setAttribute('cy',J[1]);laySlot(!vc);sT=performance.now()}
const VW=[{w:232,x:-14,y:-18},{w:335,x:-38,y:-20},{w:420,x:-60,y:-58}],VM=[{w:104,x:84,y:6},{w:176,x:106,y:-6},{w:252,x:108,y:-58}];let vc=null
function laySlot(jump=true){const f=$('#slots .face'),t=(small()?VM:VW)[sN];if(small()){let w=$('.slotpic');if(!w){w=document.createElement('div');w.className='slotpic';SS.before(w);w.append(SS)}w.style.cssText=`position:relative;overflow:hidden;height:${f.clientWidth*.92}px`}
  if(jump||!vc)vc={...t};view()}
function view(){const m=small()&&$('.slotpic'),f=m||$('#slots .face'),v={...vc}
  if(!m){const h=f.clientHeight/(f.clientWidth/v.w);if(h>236.25)v.w*=236.25/h;v.y=Math.max(-58,Math.min(178.25-f.clientHeight/(f.clientWidth/v.w),v.y))}
  fit(SS,f,WW,v);put(SS,$('#tgJob'),sN||m?139:146,66);put(SS,$('#tgFrom'),...S[sN].a)}
function glide(dt){const t=(small()?VM:VW)[sN];if(!vc||Math.abs(vc.w-t.w)+Math.abs(vc.x-t.x)+Math.abs(vc.y-t.y)<.05)return;const k=still?1:1-Math.exp(-dt/260);for(const q in vc)vc[q]+=(t[q]-vc[q])*k;view()}
$$('.slots button').forEach((b,i)=>b.onclick=()=>slot(i))

/* ---------- the day on a city map ---------- */
const city=$('#city'),A=[60,180,300,420,540,660,780,900],B=[-160,-50,60,170,280,390,500,610]
let c='<g stroke="#fff" stroke-width="5" opacity=".75">';for(let x=0;x<=900;x+=30)c+=`<path d="M${x} -180V660"/>`;for(let y=-160;y<=660;y+=27.5)c+=`<path d="M0 ${y}H900"/>`;c+='</g>'
c+='<path d="M-20 520C120 470 180 560 300 500S470 380 560 420 760 330 920 250" fill="none" stroke="#a9d8e6" stroke-width="22"/>'
c+='<g fill="#a7d8b4"><rect x="312" y="182" width="96" height="86" rx="6"/><rect x="672" y="512" width="96" height="86" rx="6"/><rect x="72" y="402" width="96" height="86" rx="6"/></g>'
c+='<g stroke="#fff" stroke-width="17">'+A.map(x=>`<path d="M${x} -180V660"/>`).join('')+B.map(y=>`<path d="M0 ${y}H900"/>`).join('')+'</g><g stroke="#b9d9c1" stroke-width="2" stroke-dasharray="11 11">'+A.map(x=>`<path d="M${x} -180V660"/>`).join('')+B.map(y=>`<path d="M0 ${y}H900"/>`).join('')+'</g><path d="M-10 720L460 250 720 -10" stroke="#fff" stroke-width="17" fill="none"/>'
c+='<path id="cr" fill="none" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><g id="cs"></g>'
city.innerHTML=c
const cityBox=()=>city.setAttribute('viewBox',small()?'0 -150 900 810':'0 0 900 660')
const DAY=[{mi:47,min:62,n:4,col:'#3d0f2b',p:[[180,390],[180,170],[420,170],[420,60],[780,60],[780,500],[300,500],[300,280],[660,280],[660,610],[60,610],[60,280]],s:[[180,280,'8:00','l'],[780,280,'10:30','l'],[300,390,'1:00','r'],[60,445,'3:15','r']],l:[[8,1,'Shutoff valve'],[10.500,1,'Water heater'],[13,1,'AC repair'],[15.250,1,'Toilet install']]},
 {mi:12,min:18,n:6,col:'#0b6b43',p:[[300,390],[300,280],[420,280],[420,170],[540,170],[540,280],[540,390],[420,390]],s:[[300,390,'8:00','l'],[360,280,'9:00','b'],[420,225,'10:15','l'],[480,170,'11:30','t'],[540,280,'1:00','r'],[480,390,'2:00','b']],l:[[8,.8,'Shutoff valve'],[9,1,'Water heater'],[10.250,1,'Kitchen sink',1],[11.500,1,'Disposal'],[13,.85,'Faucet'],[14,1,'Furnace']]}]
const lane=$('#lane'),h0=7.800,hw=8.700;lane.innerHTML='<div></div><u></u>'.repeat(6);$('#hrs').innerHTML=[8,9,10,11,12,1,2,3,4].map((h,i)=>`<span style="left:${(8+i-h0)/hw*100}%">${h} ${i<4?'AM':'PM'}</span>`).join('')
let dT=0,dF=[47,62],dN=1
function day(i){const d=DAY[i],o=DAY[1-i];dN=i;$('#day').classList.toggle('bad',!i);$$('.sw button').forEach(b=>b.setAttribute('aria-checked',+b.dataset.d===i));$('#jobs').textContent=d.n;$('.bar i').style.width=d.mi/47*100+'%';dF=[o.mi,o.min];dT=performance.now()
  const r=$('#cr');r.setAttribute('d',round(d.p,16));r.style.stroke=d.col;r._=r.getTotalLength();r.style.strokeDasharray=r._
  $('#cs').innerHTML=d.s.map(([x,y,t,o])=>`<g transform="translate(${x} ${y}) scale(${small()?1.75:1})"><circle r="13" fill="${d.col}"/><circle r="5" fill="#fff"/><g transform="translate(${{r:"22 -17",l:"-88 -17",t:"-33 -56",b:"-33 22"}[o]})"><rect width="66" height="34" rx="9" fill="${t==='10:15'?'#2eba79':'#fbfbf8'}"/><text x="33" y="24" text-anchor="middle" font-size="18" font-weight="600" fill="#0d1d19">${t}</text></g></g>`).join('')
  const b=$$('div',lane),u=$$('u',lane);b.forEach((e,k)=>{const j=d.l[k];e.classList.toggle('x',!j);if(j){e.style.left=(j[0]-h0)/hw*100+'%';e.style.width=j[1]/hw*100+'%';e.textContent=j[2];e.dataset.h=d.s[k][2];e.classList.toggle('hot',!!j[3])}const n=d.l[k+1];u[k].style.opacity=j&&n?1:0;if(j&&n){const a=j[0]+j[1],w=n[0]-a;u[k].style.left=`calc(${(a-h0)/hw*100}% + 6px)`;u[k].style.width=`calc(${w/hw*100}% - 12px)`}})}
let picked=false;$$('.sw button').forEach(b=>b.onclick=()=>{picked=true;day(+b.dataset.d)})

/* ---------- the call ---------- */
const talk=$('#talk'),turns=$$('.turn',talk);let tm=[]
const hit=(k,on)=>{$$(`mark[data-k=${k}]`).forEach(e=>e.classList.toggle('on',on));$(`#rules div[data-k=${k}]`).classList.toggle('on',on)}
function call(){tm.forEach(clearTimeout);tm=[];const ks=['job','when','own','area','slot'];if(still){talk.classList.remove('play');ks.forEach(k=>hit(k,true));return}
  talk.classList.add('play');turns.forEach(t=>t.classList.remove('in'));ks.forEach(k=>hit(k,false));const a=(f,ms)=>tm.push(setTimeout(f,ms));[200,2900,5000,7500].forEach((ms,i)=>a(()=>turns[i].classList.add('in'),ms));[['job',1100],['when',1900],['own',5700],['area',6400],['slot',8400]].forEach(([k,ms])=>a(()=>hit(k,true),ms))}
$('#again').onclick=call

/* ---------- levels ---------- */
const LV=[['Your office books. Driive shows them the slot that fits the route.',['Your office','Your office','Driive','Driive']],['Customers book themselves. They only see slots that work for you.',['Booking page','Customer','Driive','Driive']],['Dot answers, books and sends the reminders. Your team does the work.',['Dot','Dot','Driive','Dot']]]
function level(i){$('.kn').style.translate=i*100+'% 0';$$('.lane3 button').forEach((b,k)=>b.setAttribute('aria-checked',k===i));$('#lead').textContent=LV[i][0];$$('#who4 li').forEach((l,k)=>{const w=LV[i][1][k];$('b',l).textContent=w;l.className=/Your/.test(w)?'':w==='Customer'?'c':'d'})}
$$('.lane3 button').forEach((b,i)=>b.onclick=()=>level(i))
$$('[role=radiogroup]').forEach(g=>g.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const b=$$('button',g),n=b[(b.indexOf(document.activeElement)+d+b.length)%b.length];n.focus();n.click()}))

/* ---------- streets: one bend from the block above to the driveway below ---------- */
const arc=(p,r)=>{let d=`M${p[0]}`;for(let i=1;i<p.length-1;i++){const[a,b,c]=[p[i-1],p[i],p[i+1]],L=Math.min(r,Math.hypot(b[0]-a[0],b[1]-a[1])/(i>1?2:1),Math.hypot(c[0]-b[0],c[1]-b[1])/(i<p.length-2?2:1)),s=(m,n)=>{const k=L/(Math.hypot(n[0]-m[0],n[1]-m[1])||1);return[m[0]+(n[0]-m[0])*k,m[1]+(n[1]-m[1])*k]},A=s(b,a),C=s(b,c),t=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])>0?1:0;d+=`L${A}A${L} ${L} 0 0 ${t} ${C}`}return d+`L${p.at(-1)}`}
const ST=$$('.street').map(el=>{el.innerHTML='<svg><path class="track"/><path class="go"/></svg><i class="van"></i>';const b=el.nextElementSibling,k=b.matches('[data-c]')?b:$('[data-c]',b);return{el,k,d:$('.drive',k),i:$('.drive i',k),tr:$('.track',el),go:$('.go',el),v:$('.van',el),p:0}})
function layRoad(){const W=document.documentElement.clientWidth,s=HS._,u=s.u,lw=Math.min(13,1.5*u)
  ST.forEach((o,n)=>{const R=o.el.getBoundingClientRect(),q=o.i.getBoundingClientRect(),H=R.height,x2=o.i.offsetLeft+o.d.offsetLeft+o.k.getBoundingClientRect().left+o.i.offsetWidth/2,y2=o.k.getBoundingClientRect().top-R.top+o.d.offsetHeight/2,left=o.k.dataset.c==='tl',hx=160*u+s.x
    let x1=left?W*.86:W*.14;if(!n&&!small())x1=Math.min(hx,W*.93)
    const mid=H*.4,r=Math.min(H*.32,72),d=arc([[x1,-H],[x1,mid],[x2,mid],[x2,y2]],r);o.el.style.setProperty('--vw',Math.min(230,24*u)+'px')
    for(const e of[o.tr,o.go]){e.setAttribute('d',d);e.style.strokeWidth=lw}
    o.L=o.go.getTotalLength();o.go.style.strokeDasharray=o.L;o.a=H*.72;o.b=o.L-o.v.offsetWidth*.37-24;o.y=R.top+scrollY;o.h=H+y2-H;o.drawn=-1})}
let rush=false
function streets(dt){const y0=scrollY,V=innerHeight
  for(const o of ST){const wait=o===ST[0]&&vis&&!small()&&hT<14.6&&!still,near=(y0+V*.9-o.y)/(V*.28+o.h*.62);if(o===ST[0])rush=wait&&near>0;const g=wait?0:still?1:Math.max(0,Math.min(1,near));if(g<=o.p&&o.drawn===o.p)continue
    if(o.y+o.h<y0-40)o.p=1;else if(g>o.p){o.p+=(g-o.p)*Math.min(1,dt/170);if(g-o.p<.0015)o.p=g}
    if(o.drawn===o.p)continue;o.drawn=o.p;const l=o.a+(o.b-o.a)*o.p,p=o.go.getPointAtLength(l),w=o.v.offsetWidth;face(o.v,o.go,l,o.L,14);o.v.style.transform=`translate3d(${p.x-w/2}px,${p.y-w/2}px,0)`
    const on=o.p>.985;o.go.style.strokeDashoffset=on?0:o.L-l;o.d.classList.toggle('on',on)}}

/* ---------- run ---------- */
function lay(){cityBox();layHero();slotLay();cut();layRoad()}
function slotLay(){sLen?laySlot():slot(0)}
day(1);level(2);lay();document.fonts.ready.then(lay);addEventListener('load',lay)
let rw=innerWidth;addEventListener('resize',()=>{if(small()&&innerWidth===rw)return;rw=innerWidth;lay()});new ResizeObserver(()=>{cut();layRoad()}).observe($('main'))
const seen=(s,f,th=.35)=>new IntersectionObserver((e,o)=>e[0].isIntersecting&&(o.disconnect(),f()),{threshold:th}).observe($(s))
if(still)call();else{talk.classList.add('play');seen('#talk',call,.2)}
seen('#slots',()=>sT=performance.now());if(!still){day(0);seen('#dayMap',()=>{dT=performance.now();setTimeout(()=>picked||day(1),2600)},.5)}
$('#close .card').addEventListener('pointerenter',()=>$('#close').classList.add('dawn'));$('#close .card').addEventListener('pointerleave',()=>$('#close').classList.remove('dawn'))
function nightLay(){fit($('#nightStage'),$('#close .face'),WW,{},[.5,.5])}nightLay();addEventListener('resize',nightLay)
let last=0
function tick(n){const dt=Math.min(60,n-last);last=n
  if(vis&&hT<16){hT+=dt/1000*(rush?14:1);heroAt(still?16:hT)}else if(!vis&&hT>=16&&scrollY>innerHeight*3)hT=0
  glide(dt);const st=still?1:Math.min(1,(n-sT)/(sN===0?1300:2600)),sl_=sLen*ease(Math.max(0,st));drive(SS,sv,sl,sl_,sLen);su.style.strokeDashoffset=sLen-sl_;$('.r-to',SS).style.opacity=st>=.98?1:0
  const k=still?1:Math.min(1,(n-dT)/1200),e=ease(k),d=DAY[dN];$('#mi').textContent=Math.round(dF[0]+(d.mi-dF[0])*e);$('#mins').textContent=Math.round(dF[1]+(d.min-dF[1])*e);const r=$('#cr');r.style.strokeDashoffset=r._*(1-e)
  streets(dt)
  requestAnimationFrame(tick)}
requestAnimationFrame(tick)
