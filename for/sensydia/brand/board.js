/* brand board: the rings that leave the logo, the color scale you can read, and the switch that drives the sample card */
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,still=/[?&]still/.test(location.search);

// cover. Every ring starts at the center the logo's own cuts share (979.5,160 in a 1911 x 323 file)
const cv=$('#cover'),mk=$('#mark');let seen=true,raf=0,last=0;
function rings(t){const d=Math.min(devicePixelRatio||1,1.5),r=mk.getBoundingClientRect(),c=cv.getBoundingClientRect(),k=r.width/1911;
  Heat.draw(cv,'logo',t,{bg:'#f4f4f3',q:[(r.left-c.left+979.5*k)*d,(r.top-c.top+160*k)*d,k*d,innerWidth<760?1500:1250]})}
function loop(ms){raf=0;if(ms-last>30){last=ms;rings(ms/1000)}if(seen)raf=requestAnimationFrame(loop)}
const start=()=>{if(calm||still)rings(2.2);else if(!raf)raf=requestAnimationFrame(loop)};
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)start()}).observe(cv);
addEventListener('resize',()=>{if(calm||still)rings(2.2)});mk.complete?start():mk.onload=start;

// color scale: point anywhere to read it
const S=[[0,'19a9f2','Quiet'],[.17,'a9c4ff','Low'],[.32,'f3a6f0','Present'],[.5,'ff69c0','Rising'],[.68,'ff5a45','Raised'],[.86,'ffa133','High'],[1,'ffd95a','Loudest']];
const pin=$('#pin'),ramp=$('#ramp');
function read(f){f=Math.min(.995,Math.max(.005,f));const n=S.reduce((a,b)=>Math.abs(b[0]-f)<Math.abs(a[0]-f)?b:a);pin.style.left=f*100+'%';pin.style.setProperty('--at','#'+n[1]);pin.classList.toggle('l',f>(innerWidth<760?.5:.8));pin.lastElementChild.textContent=`${n[2]}, #${n[1].toUpperCase()}`}
ramp.addEventListener('pointermove',e=>{const r=ramp.getBoundingClientRect();read((e.clientX-r.left)/r.width)});read(.68);

// sample chart: a day for wherever you point
const pt=$('#ptr'),[,ln,lb]=pt.children,D=Heat.DATA.line;
pt.addEventListener('pointermove',e=>{const r=pt.getBoundingClientRect(),f=Math.min(.999,Math.max(0,(e.clientX-r.left)/r.width)),n=13-Math.round(f*13),i=f*13|0,v=D[i]+(D[i+1]-D[i])*(f*13-i);
  ln.style.left=f*100+'%';if(f>.45){lb.style.left='auto';lb.style.right=`calc(${(1-f)*100}% + 12px)`}else{lb.style.right='auto';lb.style.left=`calc(${f*100}% + 12px)`}
  lb.textContent=(n?n+(n>1?' days ago':' day ago'):'Today')+(v>.6?', high':v>.45?', raised':', normal')});

// switch and sample card
const rc=$('#rc');let at=.72,to=.72;
const step=()=>{at+=(to-at)*.14;if(Math.abs(to-at)<.002)at=to;rc.dataset.q=at;if(calm||still)Heat.draw(rc,'swell',1.2,{q:[at]});if(at!==to)requestAnimationFrame(step)};
document.querySelectorAll('.q2 button').forEach((b,i,a)=>{b.tabIndex=b.getAttribute('aria-checked')==='true'?0:-1;
  b.onclick=()=>{a.forEach(x=>{x.setAttribute('aria-checked',x===b);x.tabIndex=x===b?0:-1});$('#rv').textContent=b.textContent;to=b.dataset.p==='1'?.72:.24;if(calm)at=to;step()};
  b.onkeydown=e=>{if(/Arrow/.test(e.key)){e.preventDefault();const o=a[1-i];o.focus();o.click()}}});

document.fonts.ready.then(()=>{if(still)rings(2.2);window.__at=()=>{Heat.scan();rings(2.2)};window.__ready=true});
