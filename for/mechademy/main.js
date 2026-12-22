/* One canvas, one set of dabs. Scrolling moves the camera and tells the dabs what to be. */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sm=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)};
const cv=$('#gl'),gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
const phone=innerWidth<760,N=phone?130000:420000;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const {navy:n_,panel:p_,violet:v_,light:l_,lighter:e_,mint:m_,blue:b_,white:w_}={...C,white:'#ffffff'};
const RAMP={0:[n_,m_,m_,m_,m_,w_],1:[n_,p_,v_,l_,e_,w_],2:[n_,b_,b_,v_,l_,w_],3:[n_,p_,v_,v_,l_,w_],4:[p_,v_,l_,l_,w_,w_],5:[n_,b_,b_,b_,l_,w_],6:[n_,p_,v_,l_,w_,w_],7:[n_,p_,v_,l_,w_,w_],8:[n_,p_,b_,b_,b_,v_],9:[n_,n_,p_,p_,v_,v_],10:[p_,v_,v_,l_,l_,e_],11:[p_,v_,v_,l_,l_,w_],12:[n_,v_,v_,l_,l_,w_],13:[n_,p_,v_,l_,e_,w_],14:[n_,b_,b_,b_,v_,l_],15:[m_,m_,m_,m_,m_,w_],16:[n_,n_,n_,n_,n_,n_],17:[n_,n_,b_,b_,v_,w_],18:[n_,p_,b_,b_,v_,l_],19:[n_,v_,v_,l_,e_,w_],20:[n_,p_,v_,v_,l_,w_],21:[n_,b_,b_,b_,l_,w_],22:[l_,e_,e_,w_,w_,w_],23:[m_,m_,m_,m_,m_,m_],24:[n_,p_,b_,b_,v_,l_],25:[n_,p_,v_,v_,l_,w_],26:[v_,l_,l_,e_,w_,w_],27:[n_,n_,p_,b_,b_,v_],28:[b_,b_,v_,l_,e_,w_],29:[n_,p_,p_,b_,b_,v_],30:[n_,n_,p_,p_,p_,v_],31:[l_,l_,e_,e_,e_,w_]};const KEEP={train:1,shore:.8,flow:.55,chart:phone?1:.3,gears:.42,valve:.42,meter:.46};
/* type: 0 machine, 1 chart, 2 stream, 3 gears, 4 still, 5 meter */
const S=[
 {g:'train',ty:0,bg:e_,yaw:.7,pit:.6,f:.45,d:8.4,t:[.9,0,0],o:[.24,.12],m:[.92,.02,.3],from:{yaw:1.12,pit:.2,d:5.6}},
 {g:'train',ty:0,bg:n_,yaw:-.42,pit:.42,d:5.6,t:[1.25,-.1,0],o:[.3,-.04],dim:.996,w:1,m:[1.35,.0,.16]},
 {g:'train',ty:0,bg:v_,yaw:.3,pit:.24,d:25.5,t:[0,1.5,0],o:[.14,.2],w:1,ghost:1,m:[1.02,.06,.3],ph:{yaw:.92,pit:.4}},
 {g:'chart',ty:1,bg:e_,yaw:0,pit:0,d:17.2,t:[-.1,.45,0],o:[0,-.3],m:[1.92,0,-.66]},
 {g:'flow',ty:2,bg:m_,yaw:0,pit:0,d:14,t:[0,0,0],o:[0,0],m:[1.3,0,0]},
 {g:'train',ty:0,bg:w_,yaw:-.5,pit:.38,d:10,t:[1.3,.25,0],o:[.29,-.1],m:[1.66,.1,-.02],low:[1.12,-.12]},
 {g:'gears',ty:3,bg:l_,yaw:-.62,pit:.3,d:12.4,t:[0,.1,0],o:[.44,.04],m:[1.12,0,.26]},
 {g:'valve',ty:4,bg:v_,yaw:.55,pit:.24,d:14,t:[0,.75,0],o:[-.36,.08],w:1,m:[1.15,0,.26]},
 {g:'meter',ty:5,bg:b_,yaw:-.45,pit:.14,d:13.6,t:[0,1.2,0],o:[.34,.0],w:1,m:[1.35,0,.3]},
 {g:'shore',ty:4,bg:m_,yaw:.1,pit:.24,d:25,t:[-.6,1.2,1],o:[0,-.42],m:[1.05,0,-.62]},
 {g:'train',ty:0,bg:n_,yaw:-1.22,pit:.1,d:9.8,t:[-5.2,.1,0],o:[.56,.1],w:1,m:[1.45,.1,.46],low:[1.3,.56]}];
const vs=`#version 300 es
precision highp float;precision highp int;
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aM;layout(location=3) in vec3 bP;layout(location=4) in vec3 bN;layout(location=5) in vec4 bM;
uniform mat4 uVP;uniform vec3 uEye;uniform vec2 uOff,uPtr,uRes;uniform float uT,uSpin,uMix,uPx,uDim,uFault,uFp,uEx,uGrow,uLift,uNeedle,uPush,uVert,uLit,uIn,uKa,uKb,uPale,uScan,uTall,uTop;uniform vec2 uWin;uniform int uA,uB,uGhost;uniform vec2 uPort[3];uniform sampler2D uPal;
flat out vec3 vC;flat out vec2 vR;flat out float vS;
vec4 h4(uint n){uvec4 q=uvec4(n,n^0x9E3779B9u,n*31u+7u,n+77u);q=q*1664525u+1013904223u;q.x+=q.y*q.w;q.y+=q.z*q.x;q.z+=q.x*q.y;q.w+=q.y*q.z;q^=q>>16u;q.x+=q.y*q.w;q.y+=q.z*q.x;q.z+=q.x*q.y;q.w+=q.y*q.z;return vec4(q)*(1./4294967295.);}
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void place(int ty,inout vec3 p,inout vec3 n,vec4 M,vec4 h,out float k){k=1.;
 if(ty==0){float r=length(p.yz);if(M.w>.5){mat2 m=r2(uSpin);p.yz=m*p.yz;n.yz=m*n.yz;}
  if(uEx>0.){if(abs(p.x)<.56&&r<.5)p.y+=1.75*uEx;else if(M.x==6.||(p.x>.78&&p.x<1.45&&r<.5&&r>.21&&M.x==3.)){p.x-=uEx*1.05;}}}
 else if(ty==1){p.y=(p.y+1.6)*uTall-1.6;if(uTall>1.)k=1.3;if(M.x==15.&&p.x>uGrow)k=0.;}
 else if(ty==2){float s=fract(p.x+uT*(.02+.012*h.x)),e=smoothstep(uVert<.5?.5:.12,.95,s);int c=int(p.z+.5);vec2 q=uPort[c];float l=p.y;
  if(uVert<.5)p=vec3(mix(-9.,q.x,s),mix(-1.75+l*2.1+sin(s*9.+l*3.+uT*.3)*.22,q.y+l*.17,e),(h.y-.5)*2.*(1.-e));else p=vec3(mix(l*3.4+sin(s*9.+l*3.+uT*.3)*.2,q.x+l*.35,e),mix(8.,q.y,s),(h.y-.5)*(1.-e));n=vec3(0,0,1);k=mix(1.35,.8,e);if(uVert>.5)k*=1.-smoothstep(uTop-.9,uTop+.1,p.y+(h.w-.5)*.5);}
 else if(ty==3){if(M.w>.5){vec2 c=M.w<1.5?vec2(-.95,-.5):vec2(1.32,.86);mat2 m=r2(M.w<1.5?uSpin*.6:-uSpin*.6*26./14.);p.xy=m*(p.xy-c)+c;n.xy=m*n.xy;}}
 else if(ty==5){if(M.w>2.5){vec2 c=vec2(0.,2.05);p.xy=r2(uNeedle)*(p.xy-c)+c;}}}
void main(){vec4 h=h4(uint(gl_VertexID)),h2=h4(uint(gl_VertexID)+900001u);float m=smoothstep(0.,1.,clamp(uMix*1.65-h.x*.65,0.,1.)),ka,kb;
 vec3 pa=aP,na=aN,pb=bP,nb=bN;place(uA,pa,na,aM,h,ka);place(uB,pb,nb,bM,h,kb);
 bool sm=uA==uB;if(sm)m=0.;float mid=sin(m*3.14159);
 vec3 p=mix(pa,pb,m),n=normalize(mix(na,nb,m)+1e-5);vec4 M=(h.y<m)?bM:aM;ka*=h2.z<uKa?1./sqrt(uKa)*(uKa<.5?1.22:1.):0.;kb*=h2.z<uKb?1./sqrt(uKb)*(uKb<.5?1.22:1.):0.;float size=mix(aM.y*ka,bM.y*kb,m);
 vec3 w=p*.55+h2.xyz*.7;p+=mid*1.5*vec3(sin(w.y*2.1+uT*.4)+cos(w.z*1.7),sin(w.z*1.9)+cos(w.x*2.3+uT*.3),sin(w.x*1.6)+cos(w.y*2.))*.55;
 if(uGhost==1){p.y+=uLift;}
 float gr=1.;if(uA==0&&uIn<1.){int k=int(aM.x+.5);float dl=k==10?0.:k==11?.08:(k==8||k==9)?.16:k==1?.32:k==12?.40:k==13?.56:(k==6||k==7)?.62:k==5?.50:.44;
  gr=clamp((uIn-dl-.12*(aP.x+6.5)/13.-.05*h.y)/.2,0.,1.);gr=1.-pow(1.-gr,3.);p.y+=(1.-gr)*(k==10||k==11?-.7:k==8||k==9?-.5:1.1);p+=(h2.xyz-.5)*(1.-gr)*.5;}
 float sc=0.;if(uScan>0.&&uGhost==0&&M.x!=6.){float q=abs(p.x-1.12)-uScan;sc=exp(-q*q*9.);p+=n*sc*.13;}
 vec3 e=normalize(uEye-p);float f=dot(n,e);
 vec4 c=uVP*vec4(p,1.);vec2 s=(c.xy/c.w+uOff)*vec2(uRes.x/uRes.y,1.)-uPtr;float d=exp(-dot(s,s)*26.)*uPush;
 if(uGhost==0&&d>.004){p+=n*d*(.10+.5*h.z)*min(1.,c.w*.07);c=uVP*vec4(p,1.);}
 c.xy+=uOff*c.w;gl_Position=vec4(c.x,c.y*uWin.x+uWin.y*c.w,c.z,c.w);
 float px=size*2.15*uPx/c.w*(.72+.56*h.w);if(uGhost==1){px*=.62;if(h2.y>.42||M.x==10.||M.x==11.)px=0.;}
 px*=gr;if(f<-.02&&(m<.02||m>.98))px=0.;if(px<=0.||c.w<.2){gl_Position=vec4(2,2,2,1);gl_PointSize=1.;return;}
 px=clamp(px,1.6*uRes.y/900.,uRes.y*.03);gl_PointSize=px+2.;vS=px;
 float l=max(dot(n,normalize(vec3(-.42,.72,.55))),0.)*.74+(n.y*.5+.5)*.2+.1;int ty=m>.5?uB:uA;
 if(ty==1||ty==2)l=.12+.8*M.z;else l*=.3+.7*M.z;l=l*uLit+(h.z-.5)*.36+sin(uT*1.3+h.x*40.)*.05;
 int row=int(M.x+.5);bool bad=(row==6||float(row)==uFp);if(!bad&&h2.x<uDim)row=30;if(!bad&&h2.x<uPale&&M.x!=1.&&M.x!=13.&&M.x!=3.&&(M.x!=17.||uVert>.5))row=31;float th=M.x==6.?abs(atan(aP.z,aP.y))/3.1416*.72+.27*h2.x:h2.x;if(bad&&th<uFault)row=0;
 int ix=int(clamp(l*6.3,0.,5.99));vec3 col=texelFetch(uPal,ivec2(ix,row),0).rgb;
 if(h2.w>.975&&row<30&&row!=16)col=texelFetch(uPal,ivec2(5,1),0).rgb;
 if(sc>.25+.6*h.z)col=vec3(1.);if(uGhost==1)col=vec3(1.);vC=col;
 vec4 q=uVP*vec4(p+n*.05,1.);vec2 g=(q.xy/q.w+uOff-c.xy/c.w)*vec2(uRes.x/uRes.y,1.);float a=(length(g)>1e-4?atan(g.x,-g.y):0.)+(fract(h2.z*17.)-.5)*1.5;if(ty==1||ty==2)a=fract(h2.z*17.)*6.28;vR=vec2(cos(a),sin(a));}`;
const fs=`#version 300 es
precision highp float;flat in vec3 vC;flat in vec2 vR;flat in float vS;out vec4 o;
void main(){vec2 q=(gl_PointCoord-.5)*(vS+2.);q.y=-q.y;q=vec2(q.x*vR.x+q.y*vR.y,-q.x*vR.y+q.y*vR.x);float r=vS*.5,d=length(q*vec2(1.,1.62))-r;float a=clamp(.5-d,0.,1.);if(a<.04)discard;o=vec4(vC,a);}`;
if(!gl)document.documentElement.className='nogl';else start();
function start(){

const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
const U=new Proxy({},{get:(o,k)=>k in o?o[k]:o[k]=gl.getUniformLocation(pr,k)});
{const d=new Uint8Array(6*32*4);for(const r in RAMP)RAMP[r].forEach((c,i)=>{const h=hex(c),j=(r*6+i)*4;d.set([h[0]*255+.5,h[1]*255+.5,h[2]*255+.5,255],j)});gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,6,32,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)}
const B={},_m={train:()=>train().fill(N),chart:()=>chart().fill(N),flow:()=>flow(N),gears:()=>gears().fill(N),valve:()=>valve().fill(N),meter:()=>meter().fill(N),shore:()=>shore().fill(N)};
const Q=[],put=(k,d)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);B[k]=b};
{const src=`importScripts('${new URL('/for/mechademy/shapes.js',location.href)}');const N=${N};for(const k of ['train','chart','flow','valve','meter','shore','gears']){const d=k==='flow'?flow(N):self[k]().fill(N);postMessage([k,d],[d.buffer])}`;try{const w=new Worker(URL.createObjectURL(new Blob([src])));w.onmessage=e=>e.data[0]==='train'?put(...e.data):Q.push(e.data);w.onerror=()=>Object.keys(_m).forEach(k=>B[k]||put(k,_m[k]()))}catch(e){Object.keys(_m).forEach(k=>put(k,_m[k]()))}}
const load=k=>B[k];
const vaos={},vao=(a,b)=>{const k=a+b;if(vaos[k])return vaos[k];const v=gl.createVertexArray();gl.bindVertexArray(v);[a,b].forEach((q,j)=>{gl.bindBuffer(gl.ARRAY_BUFFER,load(q));[[3,0],[3,12],[4,24]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(j*3+i);gl.vertexAttribPointer(j*3+i,n,gl.FLOAT,false,40,o)})});return vaos[k]=v};
gl.enable(gl.DEPTH_TEST);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
const secs=$$('section'),tags=$$('.tag').map(e=>({e,s:+e.dataset.s,p:e.dataset.p.split(',').map(Number),d:e.dataset.d.split(',').map(Number),md:e.dataset.m&&e.dataset.m.split(',').map(Number),at:+e.dataset.at||0,lift:e.dataset.lift,path:$('#lines').appendChild(document.createElementNS(NS,'path')),dot:el('circle',{r:4.5},$('#lines'))})),cards=$$('#stack .c'),texts=secs.map(s=>[...s.querySelectorAll('.t,.stack')]),head=$('header');
tags.forEach(g=>g.path.setAttribute('pathLength',1));
let y=0,W,H,CH,dpr,rw=0,tall=1,tops=[],hs=[],slow=0,ground='';
/* Phones and tablets: the page itself stays still and an unseen layer on top does the scrolling. That keeps each scene's words in place,
   and lets the picture be ordinary content, the only kind Safari draws behind its status bar and toolbar. */
const root=document.documentElement,sh=root.classList.contains('sh'),sc=sh&&document.body.appendChild(Object.assign(document.createElement('div'),{id:'sc'})),sy=()=>sh?cl(sc.scrollTop,0,sc.scrollHeight-sc.clientHeight):scrollY;
if(sh){sc.append(document.createElement('div'));
 const home=()=>{if(Math.abs(scrollY-rw)>.5)scrollTo(0,rw)};let t;addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(home,140)},{passive:true});addEventListener('load',()=>setTimeout(home,60));addEventListener('pageshow',()=>setTimeout(home,60));history.scrollRestoration='manual';
 sc.addEventListener('click',e=>{const n=$$('header a,main a,main button').find(n=>{const r=n.getBoundingClientRect(),b=n.closest('.t,.stack');return r.width&&(!b||+b.style.opacity>.5)&&e.clientX>r.left-6&&e.clientX<r.right+6&&e.clientY>r.top-6&&e.clientY<r.bottom+6});n&&n.click()});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#s"]');if(!a)return;e.preventDefault();sc.scrollTo({top:tops[+a.hash.slice(2)],behavior:calm?'auto':'smooth'})});
 if(innerWidth<760||innerHeight<480)cards.forEach(c=>{c.classList.remove('open');c.querySelector('button').setAttribute('aria-expanded',false)})}
const size=()=>{W=innerWidth;H=(sh?$('main').clientHeight:cv.clientHeight)||innerHeight;CH=sh?cv.clientHeight:H;dpr=Math.min(slow?1:2,devicePixelRatio||1);cv.width=W*dpr;cv.height=CH*dpr;tall=W/H<.85?cl(Math.min(H*.53,H-300)/(4.22*W/13.45),1,3.4):1;
 if(sh){const at=y/(hs[0]||1);rw=$('main').offsetTop;hs=secs.map(s=>H*(s.classList.contains('tall')?2.6:s.classList.contains('last')?1:2));tops=hs.map((_,i)=>hs.slice(0,i).reduce((a,b)=>a+b,0));sc.firstChild.style.height=hs.reduce((a,b)=>a+b)+'px';if(at){sc.scrollTop=at*hs[0];y=sy()}if(scrollY!==rw)scrollTo(0,rw)}else{tops=secs.map(s=>s.offsetTop);hs=secs.map(s=>s.offsetHeight)}};size();y=sy();addEventListener('resize',size);document.fonts.ready.then(size);
const ptr={x:9,y:9,tx:9,ty:9,k:0,on:0};addEventListener('pointermove',e=>{ptr.tx=(e.clientX/W*2-1)*W/H;ptr.ty=1-e.clientY/H*2;if(!ptr.on){ptr.x=ptr.tx;ptr.y=ptr.ty}ptr.on=e.pointerType==='mouse'?1:0},{passive:true});document.addEventListener('pointerleave',()=>ptr.on=0);
cards.forEach(c=>c.querySelector('button').onclick=()=>cards.forEach(o=>{const on=o===c&&!c.classList.contains('open');o.classList.toggle('open',on);o.querySelector('button').setAttribute('aria-expanded',on)}));
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const norm=a=>{const l=V.len(a);return a.map(x=>x/l)};
let last=0,spin=0,avg=16,frames=0;
let ht=calm?99:0;const T0={fault:2.6,words:3.4};
function cam(i){let s=S[i];if(s.from&&ht<3.8){const k=sm(ht/3.8);s={...s,yaw:lerp(s.from.yaw,s.yaw,k),pit:lerp(s.from.pit,s.pit,k),d:lerp(s.from.d,s.d,k)}}const por=W/H<.85;if(por&&s.ph)s={...s,...s.ph};if(por&&s.low&&H<660)s={...s,d:s.d*s.low[0],m:[s.m[0],s.m[1],s.low[1]]};const wide=cl((W/H)/1.6,.6,1);return{f:s.f||.2443,yaw:s.yaw,pit:s.pit,d:s.d*(por?s.m[0]*1.45*Math.max(1,.5/(W/H)):1/wide),t:s.t,o:por?[s.m[1],s.m[2]]:s.o,dim:s.dim||0,bg:hex(s.bg)}}
function draw(now){requestAnimationFrame(draw);const dt=Math.min(50,now-last);last=now;
 if(frames++>40){avg=lerp(avg,dt,.03);if(avg>30&&!slow&&frames>150){slow=1;size()}}
 const Y=sy();y=calm?Y:lerp(y,Y,1-Math.pow(.001,dt/420));if(Math.abs(y-Y)<.3)y=Y;
 if(Q.length&&(ht>6.4||Y>40))put(...Q.shift());
 if(B.train&&ht<99){ht+=dt/1000*(Y>40?5:1);if(ht>T0.words)document.documentElement.classList.remove('pre')}
 let i=0;while(i<S.length-1&&y>=tops[i+1])i++;const vh=sh?H:innerHeight,hold=1-vh/hs[i],pr_=cl((y-tops[i])/hs[i]),k=i<S.length-1?cl((pr_-hold)/(1-hold)):0,u=i+k,q=hold>0?cl(pr_/hold):1; // q: 0 to 1 while a scene is held
 const a=S[i],b=S[Math.min(i+1,S.length-1)],ca=cam(i),cb=cam(Math.min(i+1,S.length-1)),e=sm(k),same=a.g===b.g,mx=(x,z)=>lerp(x,z,e);
 if(!calm)spin+=dt*.00075*sm((ht-1.1)/1.5);const T=calm?3:now/1000;
 const at=n=>1-cl(Math.abs(u-n)); // closeness to a scene
 let lift=0,fault=1,ex=0,ghost=0,fp=-1;
 if(i===0)fault=k>.3?1:sm((ht-T0.fault)/1.4);if(i===2||(i===1&&k>.5)){const z=i===2?sm(q/.75):0;lift=3.8*(1-z);fault=i===2?z:lerp(1,0,cl(k*2-1));ghost=i===2?1:0}if(i===1)fault=1-cl(k*3-1.5);
 if(i===2&&k>0)lift=0,fault=1;
 if(i===5){ex=1-sm((q-.18)/.5);fault=1-sm((q-.3)/.35)}if(i===4)ex=1;if(i>5)fault=i===9||i===10?0:1;if(i===5&&k>0)fault=0;
 if(i===6)fp=-1;if(i===7||(i===6&&k>.0))fp=20;
 const yaw=mx(ca.yaw,cb.yaw)+(calm?0:Math.sin(T*.16)*.035)+(ptr.on?ptr.x*.03:0),pit=mx(ca.pit,cb.pit),dd=mx(ca.d,cb.d)*(1+(same?.22:0)*Math.sin(e*PI)),t=[0,1,2].map(j=>mx(ca.t[j],cb.t[j])),o=[0,1].map(j=>mx(ca.o[j],cb.o[j])),bgk=sm(cl(k*1.6-.3)),bg=ca.bg.map((v,j)=>lerp(v,cb.bg[j],bgk));
 const z=[Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)],eye=t.map((v,j)=>v+z[j]*dd),x=norm(V.cross([0,1,0],z)),yy=V.cross(z,x),view=[x[0],yy[0],z[0],0,x[1],yy[1],z[1],0,x[2],yy[2],z[2],0,-V.dot(x,eye),-V.dot(yy,eye),-V.dot(z,eye),1],fl=1/Math.tan(mx(ca.f,cb.f)),nr=.4,fr=80,proj=[fl*H/W,0,0,0,0,fl,0,0,0,0,(fr+nr)/(nr-fr),-1,0,0,2*fr*nr/(nr-fr),0],vp=mul(proj,view);
 const project=p=>{const w=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];return[((vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12])/w+o[0])*.5*W+W/2,H/2-((vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13])/w+o[1])*.5*H]};
 {const g='rgb('+bg.map(v=>Math.round(v*255))+')';if(g!==ground){ground=g;root.style.backgroundColor=document.body.style.backgroundColor=g}}
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniformMatrix4fv(U.uVP,false,vp);gl.uniform3fv(U.uEye,eye);gl.uniform2fv(U.uOff,o);gl.uniform2f(U.uRes,W*dpr,H*dpr);gl.uniform2f(U.uWin,H/CH,1-(2*rw+H)/CH);gl.uniform1f(U.uTall,tall);ptr.x=lerp(ptr.x,ptr.tx,.14);ptr.y=lerp(ptr.y,ptr.ty,.14);ptr.k=lerp(ptr.k,ptr.on&&!calm?1:0,.08);gl.uniform2f(U.uPtr,ptr.x,ptr.y);
 // where the stream lands: the left edge of each card
 if(i===3||i===4){const c=cam(4),un=2*c.d*Math.tan(.2443)/H,P=[];const up_=W<760,sec0=secs[4].firstElementChild.getBoundingClientRect().top;cards.forEach((n,j)=>{const r=n.getBoundingClientRect(),sec=secs[4].firstElementChild.getBoundingClientRect(),cy=r.top-sec.top+(up_?0:42),cx=up_?W*(.25+.25*j):r.left+30;P.push((cx-W/2)*un-c.o[0]*W/2*un,-((up_?cards[0].getBoundingClientRect().top-sec.top+20:cy)-H/2)*un-c.o[1]*H/2*un)});gl.uniform2fv(U.uPort,P);gl.uniform1f(U.uVert,up_?1:0);gl.uniform1f(U.uTop,-(secs[4].querySelector('h2').getBoundingClientRect().bottom+14-sec0-H/2)*un)}
 const f=(n,v)=>gl.uniform1f(U[n],v);f('uT',T);f('uSpin',i===5&&ex>.02?.6:spin);f('uMix',same?0:e);f('uPx',H*dpr*fl*.5);f('uDim',mx(ca.dim,cb.dim));f('uFault',fault);f('uFp',fp);f('uEx',i===4||i===5?ex:0);f('uGrow',i<3?-9:i>3||calm?9:-4.9+q*1.25*9.8);f('uLift',lift);f('uNeedle',lerp(.75,-.55,i<8?0:i>8?1:sm(q))+Math.sin(T*2.2)*.012);f('uPush',ptr.k);f('uLit',1);f('uKa',KEEP[a.g]);f('uKb',KEEP[b.g]);f('uPale',i===4?1:i===5?1-sm((q-.62)/.3):0);gl.uniform1i(U.uA,a.ty);gl.uniform1i(U.uB,b.ty);
 const ready=B[a.g]&&B[b.g];if(ready){if(!draw.t0)draw.t0=now;gl.uniform1i(U.uGhost,0);{const w=(ht-T0.fault-.7)/1.5;gl.uniform1f(U.uScan,i===0&&w>0&&w<1?.2+w*9:-1)}gl.uniform1f(U.uIn,cl(ht/2.3));gl.bindVertexArray(vao(a.g,b.g));gl.drawArrays(gl.POINTS,0,N)}
 if(ready&&ghost&&k<.02&&lift>.02){gl.uniform1i(U.uGhost,1);gl.drawArrays(gl.POINTS,0,N)}
 // words, tags and leader lines
 const near=Math.round(u-.05);texts.forEach((l,j)=>{const v=j===i?1-cl(k*2.6):j===i+1?cl(sh?k*3.2-1.8:k*2.4-1.4):0;l.forEach(n=>{n.style.opacity=v;n.style.visibility=v?'visible':'hidden'})});head.classList.toggle('w',!!S[k>.5?Math.min(i+1,S.length-1):i].w);
 tags.forEach(g=>{let v=g.s===i?1-cl(k*4):g.s===i+1?cl(k*5-4):0;if(g.s===2&&g.lift)v*=cl(lift*2-.3);if(g.s===3)v*=i===3?(g.p[0]>4?cl(q*5-3.4):1):0;let pop=1,ln=1;if(g.at){ln=sm((ht-g.at)/.5);pop=sm((ht-g.at-.28)/.6);g.e.classList.toggle('on',ht>g.at+.42)}if(getComputedStyle(g.e).display==='none')v=0;g.e.style.opacity=v*cl(pop*1.5);g.path.style.opacity=ln>0?v:0;g.dot.style.opacity=v*cl(ln*6);g.path.style.strokeDashoffset=1-ln;g.dot.setAttribute('r',4.5*cl(ln*3));if(!v)return;const p=g.s===3?[g.p[0],(g.p[1]+1.6)*tall-1.6,g.p[2]]:g.lift?[g.p[0],g.p[1]-3.8+lift,g.p[2]]:g.p,[sx,sy]=project(p),r=g.w||(g.w=[g.e.offsetWidth,g.e.offsetHeight]);const ph=W<760,X=cl(sx+(ph?(g.md?g.md[0]:-r[0]/2):g.d[0]),12,W-r[0]-12),Y=Math.max(ph?88:84,sy+(ph?(g.md?g.md[1]:[-120,-120,-60,-50][g.s]):g.d[1])-r[1]*.5);g.e.style.transform=`translate(${X.toFixed(1)}px,${(Y+(1-pop)*18).toFixed(1)}px)`;const lx=cl(sx,X+16,X+r[0]-16),ly=Y+r[1],ink=S[g.s].w?'#fff':C.navy;g.path.setAttribute('d',Y>sy?`M${sx} ${sy}L${lx} ${Y}`:`M${sx} ${sy}L${lx} ${Math.min(sy,ly+Math.abs(sx-lx)*.0+22)}L${lx} ${ly}`);g.path.style.stroke=ink;g.dot.setAttribute('cx',sx);g.dot.setAttribute('cy',sy);g.dot.style.fill=ink});
 if(i===5||i===4){const day=q<.12||i<5?0:q<.3?1:q<.72?2:q<.9?3:4;if(day!==draw.day){draw.day=day;[...$('#days').children].forEach((n,j)=>n.className=j<day?'done':j===day?'on':'');$('#jobst').textContent=['Planned stop','Planned stop','In progress','Done','Done'][day];$('#jobt').textContent=day>2?'Compressor is back on line':'Replace the drive end seal';$('#jobm').textContent=['New seal is on the bench','Crew walks the job','Old seal out, new seal in','Running as expected','Running as expected'][day]}}
}
requestAnimationFrame(draw);}
