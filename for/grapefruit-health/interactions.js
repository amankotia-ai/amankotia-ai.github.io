const $ = s => document.querySelector(s)
const all = s => Array.from(document.querySelectorAll(s))
const menu = $('.menu')
// Use the same decoded panorama for both portrait windows and the main image.
const panorama = $('.skyline img')
$('.skyline').style.setProperty('--neighborhood','url("'+panorama.src+'")')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded',String(open))
  $('header').classList.toggle('open',open)
}
menu.onclick = e => {
  const opened=menu.getAttribute('aria-expanded') !== 'true'
  toggleMenu(opened)
  if(opened && e.detail===0)$('#links a').focus()
}
document.addEventListener('click',e => {if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e => {
  if(e.key === 'Escape' && $('header').classList.contains('open')) {toggleMenu(false);menu.focus()}
})
$('header').addEventListener('focusout',e => {if(e.relatedTarget && !$('header').contains(e.relatedTarget))toggleMenu(false)})
const tabs = all('.tabs [role=tab]'),panels=all('.paper [role=tabpanel]'),select=$('#select')
let current=0
function setService(n,focus=false,showBack=false) {
  clearTurn()
  const previous=current
  current=(n+tabs.length)%tabs.length
  tabs.forEach((tab,i)=>{
    tab.setAttribute('aria-selected',String(i===current))
    tab.tabIndex=i===current?0:-1
    panels[i].hidden=i!==current
  })
  $('#count').textContent = '0'+(current+1)+' / 06'
  select.selectedIndex=current
  setFace(showBack)
  $('#turnCard').setAttribute('aria-controls',panels[current].id)
  switchCard(previous,current)
  if(focus)tabs[current].focus({preventScroll:true})
}
tabs.forEach((tab,i) => tab.onclick = () => setService(i))
$('.tabs').addEventListener('keydown',e=>{
  const target={ArrowRight:current+1,ArrowDown:current+1,ArrowLeft:current-1,ArrowUp:current-1,Home:0,End:5}[e.key]
  if(target!==undefined){e.preventDefault();setService(target,true)}
})
select.onchange=()=>setService(select.selectedIndex)
all('.flip button:not(#turnCard)').forEach((button,i)=>button.onclick=()=>setService(current+(i?1:-1)))
let origin
$('.paper').addEventListener('touchcancel',()=>{origin=null})
$('.paper').addEventListener('touchstart',e=>origin=e.changedTouches[0],{passive:true})
$('.paper').addEventListener('touchend',e=>{
  if(!origin)return
  const end=e.changedTouches[0],dx=origin.pageX-end.pageX,dy=origin.pageY-end.pageY
  if(Math.abs(dx)>50 && Math.abs(dx)>2*Math.abs(dy))setService(current+Math.sign(dx))
  origin=null
},{passive:true})
const dialog=$('dialog')
$('#openCredits').onclick=()=>dialog.showModal()
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}


// A reader controls all three moments. The page stays at the same scroll position.
const vista=$('.vista'), call=$('#call'), chapters=all('#moments article')
const intro=$('.words'), start=$('#startCall'), advance=$('#advance')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ease='cubic-bezier(.19,.78,.22,1)'
function move(el,frames,time=320,delay=0) {
  if(reduced.matches || !el.animate) return
  el.animate(frames,{duration:time,delay,easing:ease,fill:'backwards'})
}
let chapter=0
function turnTo(n) {
  const dir=n>=chapter ? 1 : -1
  chapter=n
  vista.dataset.step=n
  all('.call-progress b').forEach((b,i)=>b.classList.toggle('reached',i<=n))
  chapters.forEach((el,i)=>{el.hidden=n!==i;el.inert=n!==i})
  $('#callCount').textContent=(n+1)+' of '+chapters.length
  $('#advance span').textContent=n===2?'See the call note':n===0?'Hear the answer':'The next step'
  $('#advance svg').classList.toggle('down',n===2)
  $('#prior').setAttribute('aria-label',n===0?'Return to introduction':'Previous step')
  const frame=chapters[n]
  move(frame,[{opacity:0,transform:'translateX('+dir*14+'px)'},{opacity:1,transform:'none'}],310)
  move(frame.firstElementChild,[{transform:'translateY(5px) scale(.91) rotate('+dir*4+'deg)'},{transform:'none'}],410)
  advance.setAttribute('aria-describedby','callCount '+frame.id)
}
function leaveCall(focus=true){
  if(call.hidden)return
  call.hidden=true
  vista.classList.remove('reading')
  intro.inert=false
  if(focus)start.focus({preventScroll:true})
  if(focus)move(intro,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}])
}
start.onclick=()=>{
  intro.inert=true
  vista.classList.add('reading')
  call.hidden=false
  turnTo(0)
  advance.focus({preventScroll:true})
}
$('.end-call').onclick=()=>leaveCall()
function priorStep(){chapter===0 ? leaveCall() : turnTo(chapter-1)}
function nextStep(){
  if(chapter<2) return turnTo(chapter+1)
  // Keep the last illustration visible until the reader has scrolled past it.
  const resetWhenGone=()=>{
    if(vista.getBoundingClientRect().bottom>0)return
    leaveCall(false)
    removeEventListener('scroll',resetWhenGone)
  }
  addEventListener('scroll',resetWhenGone,{passive:true})
  readNote(0)
}
function readNote(n){
  setService(n,false,true)
  if(location.hash!=='#services')history.pushState(null,'','#services')
  panels[n].focus({preventScroll:true})
  const panel = $('#services'), deck = $('.deck')
  const compact = innerWidth<=760 && panel.clientHeight>innerHeight+44
  if(compact){
    const start=$('.mobile-select').getBoundingClientRect().top
    const end=deck.getBoundingClientRect().bottom
    const middle=end-start+20<innerHeight ? (start+end)/2 : end-deck.offsetHeight/2
    const upward=start<0
    const free=innerHeight-(end-start)
    const roomForMast=upward && free>mast.offsetHeight
    scrollBy({top:middle-innerHeight/2-(roomForMast?mast.offsetHeight/2:0)})
  }else{
    const reserveTop=panel.getBoundingClientRect().top<0 && innerWidth<=760 ? mast.offsetHeight/2 : 0
    const margin=Math.min(innerWidth<=760 ? 0 : 36,(innerHeight-panel.clientHeight)/2)
    scrollBy({top:panel.getBoundingClientRect().top-margin-reserveTop})
  }
}
$('#prior').onclick=priorStep
advance.onclick=nextStep
document.addEventListener('keydown',e=>{
  if(call.hidden||dialog.open)return
  if(e.key==='Escape'){leaveCall(call.contains(document.activeElement));return}
  if(!call.contains(e.target))return
  if(e.key==='ArrowRight'){e.preventDefault();nextStep()}
  if(e.key==='ArrowLeft'){e.preventDefault();priorStep()}
})
all('a[href="#top"]').forEach(el=>el.addEventListener('click',()=>leaveCall(false)))
let callX
call.addEventListener('touchstart',e=>callX=e.touches[0],{passive:true})
call.addEventListener('touchend',e=>{
  if(!callX)return
  const end=e.changedTouches[0], x=end.pageX-callX.pageX, y=end.pageY-callX.pageY
  if(Math.abs(x)>50 && Math.abs(x)>2*Math.abs(y)) x>0?priorStep():nextStep()
  callX=null
},{passive:true})

// Motion is event-based. Nothing changes a reader's selected example on a timer.
function switchCard(from,to) {
  if(from===to || reduced.matches) return
  const deck=$('.deck')
  const dir=to===0&&from===5?1:to===5&&from===0?-1:Math.sign(to-from)
  $('#services').style.setProperty('--pool',['#98caff','#a7e6e9','#b1b9f4','#fff1cf','#bfe3ff','#c2fcda'][to])
  deck.style.setProperty('--turn',dir)
  deck.classList.remove('changing')
  void deck.offsetWidth
  deck.classList.add('changing')
  ;[$('.paper'),panels[to],panels[to].querySelector(notesVisible?'.note-art':'.scene')].forEach(el=>el.getAnimations().forEach(a=>a.cancel()))
  move($('.paper'),[{transform:'translateX('+dir*3.4+'%) rotate('+dir*2.8+'deg)'},{transform:'translateY(-2px) rotate('+dir*-.55+'deg)',offset:.7},{transform:'none'}],420)
  move(panels[to],[{opacity:.05,transform:'translateX('+dir*12+'px)'},{opacity:1,transform:'none'}],270)
  move(panels[to].querySelector(notesVisible?'.note-art':'.scene'),[{transform:'translateY(6px) rotate('+dir*3+'deg) scale(.96)'},{transform:'none'}],440)
}
// Every panel reserves room for both sides. Only the side being read is interactive.
let notesVisible=false, outgoing=null
const paper=$('.paper'), turnCard=$('#turnCard')
function setFace(back){
  notesVisible=back
  panels.forEach((panel,i)=>{
    panel.inert=i!==current
    panel.querySelector('.case-face').inert=back
    panel.querySelector('.call-note').inert=!back
  })
  $('#sideLabel').textContent=back?'Illustrative call note':'Illustrative scenario'
  turnCard.querySelector('span').textContent=back?'Back to call':'See call note'
  turnCard.classList.toggle('turned',back)
  const active=panels[current].querySelector(back?'.call-note':'.case-face')
  $('#status').textContent=[tabs[current].textContent,$('#sideLabel').textContent,
    ...[...active.querySelectorAll('h3,p,dt,dd')].map(t=>t.textContent)].join(' ')
}
function clearTurn(){
  if(outgoing){outgoing.remove();outgoing=null}
  paper.getAnimations().forEach(a=>a.cancel())
}
function turnPage(){
  clearTurn()
  if(reduced.matches || !paper.animate){setFace(!notesVisible);return}
  // A transient, non-interactive copy gives the paper a front during the first half.
  const old=paper.cloneNode(true)
  old.inert=true
  old.setAttribute('aria-hidden','true')
  old.removeAttribute('role')

  old.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
  old.classList.add('leaving')
  paper.after(old)
  outgoing=old
  const sign=notesVisible?-1:1
  setFace(!notesVisible)
  const flat='perspective(1450px) rotateY(0deg) rotateZ(0deg) scale(1)'
  const edge=d=>'perspective(1450px) rotateY('+(d*90)+'deg) rotateZ('+(d*3.2)+'deg) scale(.93)'
  const depart=old.animate([{transform:flat},{transform:edge(sign)}],
    {duration:185,easing:'cubic-bezier(.52,0,.85,.55)',fill:'forwards'})
  const remove=()=>{old.remove();if(outgoing===old)outgoing=null}
  depart.onfinish=depart.oncancel=remove
  paper.animate([{transform:edge(-sign)},{transform:flat}],
    {duration:335,delay:184,easing:'cubic-bezier(.14,.69,.16,1.065)',fill:'backwards'})
  const picture=panels[current].querySelector(notesVisible?'.note-art':'.scene')
  move(picture,[{transform:'translateY(6px) scale(.93)'},{transform:'none'}],335,227)
}
turnCard.onclick=turnPage
paper.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='Escape' && notesVisible){turnPage();turnCard.focus({preventScroll:true})}
  if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return
  e.preventDefault()
  const focusPanel=panels[current].contains(e.target)
  setService(current+(e.key==='ArrowLeft'?-1:1))
  if(focusPanel)panels[current].focus({preventScroll:true})
})
setFace(false)

// Context stays on the device. Booking and contact links pass no extra parameters.
const enquiry=$('.enquiry')
const generalHeading=$('.enquiry h2').cloneNode(true)
const generalBody=$('.enquiry>p:not(.kicker)').cloneNode(true)
let chosenService=-1
function subject(i){
  chosenService=i
  const chosen=i>=0
  const tmpl=chosen?$('#topic-'+i).content:null
  $('.enquiry>.kicker').hidden=chosen
  $('.subject').hidden=!chosen
  $('#clearSubject span').textContent=chosen?tabs[i].textContent:''
  $('.enquiry h2').replaceWith((chosen?tmpl.querySelector('h2'):generalHeading).cloneNode(true))
  $('.enquiry>p:not(.kicker)').replaceWith((chosen?tmpl.querySelector('p'):generalBody).cloneNode(true))
}
all('.discuss').forEach((a,i)=>a.addEventListener('click',()=>subject(i)))
$('.mast .contact').addEventListener('click',()=>subject(-1))
$('#clearSubject').onclick=()=>{
  subject(-1)
  const heading=$('.enquiry h2')
  heading.tabIndex=-1
  heading.focus({preventScroll:true})
  move(enquiry,[{opacity:.42,transform:'translateY(4px)'},{opacity:1,transform:'none'}])
}

const scrolled=all('.deck,.team h2,.story-inner,.study-art,.questions,footer')
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  observer.unobserve(target)
  if(reduced.matches)return
  target.classList.add('entered')
  if(target.matches('.team h2')){
    all('.team h2 > span').forEach((line,i)=>{
      move(line,[{opacity:.35,transform:'translateY(12px)'},{opacity:1,transform:'none'}],470,i*125)
      move(line.querySelector('.sketch'),[{transform:'translateY(7px) rotate(-8deg) scale(.76)'},{transform:'scale(1.05) rotate(2deg)',offset:.72},{transform:'none'}],520,125*i+70)
    })
  } else if(target.matches('.study-art')) {
    move(target,[{opacity:.36,transform:'translateY(17px)'},{opacity:1,transform:'none'}],650)
  } else if(target.matches('.questions')){
    move(target,[{opacity:.5,transform:'translateY(12px)'},{opacity:1,transform:'none'}],480)
  }
 }),{rootMargin:'0px 0px -7% 0px',threshold:.14})
 scrolled.forEach(el=>observer.observe(el))
}
const skies=$('.sunlight'), flares=all('.sunlight img')
let raf=0
function alignSun(){
 raf=0
 if(reduced.matches)return
 const rect=skies.getBoundingClientRect()
 if(rect.top>innerHeight||rect.bottom<0)return
 const ratio=(rect.top+rect.height/2-innerHeight*.5)/(innerHeight+rect.height)
 flares[0].style.transform='rotate('+(-ratio*27)+'deg)'
 flares[1].style.transform='rotate('+(ratio*29)+'deg)'
}
function requestSun(){if(!raf && !reduced.matches)raf=requestAnimationFrame(alignSun)}
addEventListener('scroll',requestSun,{passive:true})
addEventListener('resize',requestSun,{passive:true})
reduced.addEventListener('change',()=>{
 if(reduced.matches){document.getAnimations().forEach(a=>a.cancel());flares.forEach(el=>el.style.removeProperty('transform'))}
 else requestSun()
})
all('.questions details').forEach(el=>el.addEventListener('toggle',()=>{
 if(el.open)move(el.querySelector('p'),[{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],225)
}))
requestSun()

// Optional student guide, with a native focus trap and Escape support.
const shiftGuide=$('#shift')
$('#openShift').onclick=()=>{
  showGuide(0,false)
  shiftGuide.showModal()
  shiftGuide.scrollTop=0
  move(shiftGuide,[{transform:'translateY(14px) scale(.979)',opacity:0},{transform:'none',opacity:1}],330)
  move($('.two-ends .sketch'),[{transform:'rotate(-8deg) scale(.62)'},{transform:'none'}],430,90)
}
$('.exit-shift').onclick=()=>shiftGuide.close()
shiftGuide.addEventListener('click',e=>{if(e.target===shiftGuide)shiftGuide.close()})

// Students can compare the work and terms without leaving the guide.
const guideTabs=all('.guide-toggle button')
const guideLink=$('#guideLink'), studentsURL=guideLink.href
function showGuide(n,animate=true){
  const page=document.getElementById(guideTabs[n].getAttribute('aria-controls'))
  guideTabs.forEach((b,i)=>{
    b.setAttribute('aria-selected',String(i===n))
    b.tabIndex=i===n?0:-1
    document.getElementById(b.getAttribute('aria-controls')).hidden=i!==n
  })
  guideLink.href=n?$('.study .btn').href:studentsURL
  $('#guideLink span').textContent=n?'Full role details':'Student guide'
  if(animate){
    move(page,[{opacity:0,transform:'translateY(4px)'},{transform:'none',opacity:1}],240)
    if(page.getBoundingClientRect().bottom>shiftGuide.getBoundingClientRect().bottom)
      $('.guide-toggle').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
  }
}
guideTabs.forEach((b,i)=>{
  b.onclick=()=>{if(b.getAttribute('aria-selected')==='false')showGuide(i)}
  b.onkeydown=e=>{
    const n={Home:0,End:1,ArrowRight:1-i,ArrowLeft:1-i}[e.key]
    if(n===undefined)return
    e.preventDefault()
    showGuide(n)
    guideTabs[n].focus({preventScroll:true})
  }
})

// The masthead moves out of the way on a downward read. A deliberate upward
// scroll brings it back. Keyboard users can always tab to it.
const mast=$('header')
const stops = [
  [$('#services'),$('#links a[href="#services"]')],
  [$('#clients'),$('#links a[href="#clients"]')],
  [$('#contact'),$('.mast .contact')],
  [$('#students'),$('#links a[href="#students"]')]
]
let lastY=0, drift=0, navFrame=0, selectedLink=null
function locate(){
  navFrame=0
  const y=Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight))
  const delta=y-lastY
  lastY=y
  if(delta*drift<0)drift=0
  drift+=delta
  if(y<=8 || drift < -28)mast.classList.remove('folded')
  else if(drift>20 && y>32 && !mast.classList.contains('open'))mast.classList.add('folded')
  mast.classList.toggle('over-page',y>10)
  const active=stops.filter(([section])=>section.getBoundingClientRect().top<innerHeight*.41).at(-1)?.[1]
  if(active!==selectedLink){
    selectedLink?.removeAttribute('aria-current')
    selectedLink=active
    selectedLink?.setAttribute('aria-current','location')
  }
}
function trackNav(){if(!navFrame)navFrame=requestAnimationFrame(locate)}
addEventListener('scroll',trackNav,{passive:true})
addEventListener('resize',trackNav,{passive:true})
mast.addEventListener('focusin',()=>mast.classList.remove('folded'))
mast.addEventListener('keydown',e=>{if(e.key==='Escape')mast.classList.remove('folded')})
document.addEventListener('focusin',e=>{
  if(mast.contains(e.target)||e.target.closest('dialog')||!e.target.matches(':focus-visible'))return
  if(e.target.getBoundingClientRect().top<mast.offsetHeight && lastY>32)mast.classList.add('folded')
})
locate()

$('#viewSample').onclick=e=>{
  e.preventDefault()
  readNote(chosenService>=0?chosenService:current)
}
