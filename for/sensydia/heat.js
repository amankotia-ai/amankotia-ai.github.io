/* Heat charts. One WebGL context draws every chart and copies it into plain canvases.
   <canvas data-heat="name"></canvas>  Each chart is a small function: position in, (value, cover) out. Value picks the color, cover lets the ground show. */
(()=>{
const STOPS=[[0,'19a9f2'],[.17,'a9c4ff'],[.32,'f3a6f0'],[.5,'ff69c0'],[.68,'ff5a45'],[.86,'ffa133'],[1,'ffd95a']];
const v3=h=>`vec3(${[0,2,4].map(i=>(parseInt(h.substr(i,2),16)/255).toFixed(3))})`;
const HEAD=`#version 300 es
precision highp float;uniform vec2 R;uniform float t,d,k;uniform vec3 bg;uniform float q[16];out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float g(float x,float w){return exp(-x*x/(w*w));}
vec3 ramp(float v){vec3 c=${v3(STOPS[0][1])};${STOPS.slice(1).map((s,i)=>`c=mix(c,${v3(s[1])},smoothstep(${STOPS[i][0].toFixed(2)},${s[0].toFixed(2)},v));`).join('')}return c;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float beat(float p,float hi){return g(p-.17,.05)*.8+g(p-.545,.024)*.72+g(p-.625+hi*-.02,.026)*(.5+hi*.5)+g(p-.30,.1)*.16;}  // one heartbeat: first sound, then the two valves of the second
float qs(float x){x=clamp(x,0.,.9999)*13.;int i=int(x);float f=fract(x);f=f*f*(3.-2.*f);return mix(q[i],q[i+1],f);}
const float PI=3.14159265;
`;
const CRISP='logo people wave bars swell tubes dots stitch orb mirror spiral'.split(' ');
const TAIL=`
void main(){vec2 px=vec2(gl_FragCoord.x,gl_FragCoord.y);vec2 u=px/R.y;float W=R.x/R.y;float row=floor(px.y/(2.5*d));
 u.x+=J*((h(vec2(row,floor(t*7.)))-.5)*.004+(n(vec2(3.,u.y*26.))-.5)*.012);
 vec2 z=f(u,W);float a=clamp(z.y,0.,1.);vec3 c=ramp(clamp(z.x,0.,1.))+(h(px+.5)-.5)*.11;o=vec4(mix(bg,c,a),1.);}`;
const F={
 /* 1 bars that glow at the top and give off heat */
 bars:`vec2 f(vec2 u,float W){float x=u.x/W*5.,i=floor(x),e=abs(fract(x)-.5);float D=q[int(clamp(i,0.,4.))]*(.985+.015*sin(t*2.+i));float w=e+(n(vec2(u.y*30.,i+t*.3))-.5)*.03*ss(.0,D,u.y);
  float in_=ss(.43,.40,w),y=u.y;float v=mix(.02,D,pow(clamp(y/D,0.,1.),1.5));float up=max(y-D,0.);float plume=exp(-up/(.05+.10*D))*ss(.55,.25,e+up*.5);
  return y<D?vec2(v,in_):vec2(D*exp(-up/.16),in_*plume*.95);}`,
 /* 2 a line that sheds its heat downwards */
 line:`vec2 f(vec2 u,float W){float L=qs(u.x/W),y=L-u.y;float v=.98*exp(-max(y,0.)*(5.2-2.8*L))*(.55+.6*L)+.05*n(vec2(u.x*40.,u.y*3.));
  float a=y>0.?1.:exp(y*34.);v=y>0.?v:(.55+.6*L)*exp(y*7.);return vec2(v,a);}`,
 /* 3 one beat around a clock */
 clock:`vec2 f(vec2 u,float W){vec2 c=u-vec2(W*.5,.5);c*=.80;float r=length(c),p=fract(atan(c.x,c.y)/(2.*PI)+1.);float b=beat(p,1.);float hand=fract(t/3.);float near=exp(-fract(hand-p+1.)*3.2);
  float L=.20+.27*b;float rn=n(vec2(p*150.,1.));L+=rn*.025;float v=(1.-clamp((r-.15)/(L-.14),0.,1.))*(.28+.85*b)+.10;v*=.72+.42*near;return vec2(v,ss(.148,.153,r)*ss(L+.012,L-.012,r));}`,
 /* 4 forty beats, one under the other: the second sound pulls apart */
 stack:`vec2 f(vec2 u,float W){float N=38.,y=1.-u.y,i=floor(y*N),s=i/N;float x=u.x/W+(h(vec2(i,2.))-.5)*.018;float late=.02+.085*s*s;
  float v=g(x-.17,.05)*(.75+.2*h(vec2(i,5.)))+g(x-.52,.024)*.7+g(x-.52-late,.026+.01*s)*(.35+.75*s)+g(x-.30,.09)*.16;v+=.10*n(vec2(x*50.,i*3.));return vec2(v*1.02+.03,ss(.0,.10,fract(y*N))*ss(1.,.90,fract(y*N)));}`,
 /* 5 pressure drawn the way weather is */
 bars2:`float P(vec2 u,float W){vec2 a=vec2(W*.60+.05*sin(t*.23),.56+.03*cos(t*.3)),b=vec2(W*.24,.28+.03*sin(t*.2)),c=vec2(W*.88,.14);return .98*exp(-dot((u-a)*vec2(.8,1.15),(u-a)*vec2(.8,1.15))/.085)+.55*exp(-dot(u-b,u-b)/.05)+.36*exp(-dot(u-c,u-c)/.04)+.10*n(u*3.+t*.05);}
  vec2 f(vec2 u,float W){float v=P(u,W),b=v*9.;float s=(floor(b)+.5)/9.;float w=fwidth(b);float l=1.-ss(0.,1.6*w,min(fract(b),1.-fract(b)));return vec2(mix(s,v,.35)+.02,1.-l*.92);}`,
 /* 6 three columns that rise with the beat */
 tubes:`vec2 f(vec2 u,float W){float x=u.x/W*3.,i=floor(x);vec2 c=vec2((fract(x)-.5)*W/3.,u.y);float r=min(W/3.*.36,.16);float s=length(vec2(c.x,max(max(r+.03-c.y,c.y-(.97-r)),0.)))-r;
  float ph=fract(t/1.52);float D=q[int(clamp(i,0.,2.))]+(.055-.018*i)*exp(-pow((ph-.3)/.13,2.));float y=u.y+sin(c.x*18.+t*2.)*.004;float v=y<D?mix(.05,min(1.,D*1.12),pow(y/D,1.25)):D*exp(-(y-D)/.045);
  float a=ss(.004,-.004,s)*(y<D?1.:max(exp(-(y-D)/.05),.0));return vec2(v,a);}`,
 /* 7 a week of nights, hot spots grow */
 dots:`vec2 f(vec2 u,float W){float N=q[0];float M=floor(W*N);vec2 c=vec2(u.x/W*M,u.y*N),i=floor(c);vec2 p=(i+.5)/vec2(M,N);float v=.16+.80*g(length((p-vec2(.70,.62))*vec2(1.15,1.)),.30)+.42*g(length(p-vec2(.22,.30)),.20)+.16*(h(i)-.5);v+=.05*sin(t*1.4+h(i+3.)*6.3);
  float r=length(fract(c)-.5);float w=1.2*N/R.y;return vec2(v,ss(.0+w,-w,r-(.10+.42*clamp(v,0.,1.))));}`,
 /* 8 loudness as stitches: dot, dash, cross, mesh */
 stitch:`vec2 f(vec2 u,float W){float N=34.;float M=3.*floor(W*N/3.);vec2 c=vec2(u.x/W*M,u.y*N),i=floor(c),q0=abs(fract(c)-.5);vec2 p=vec2((i.x+.5)/M*W,(i.y+.5)/N);float ph=fract(p.x/W*3.);float e=.05+.36*beat(ph,1.);float v=1.05*exp(-pow(abs(p.y-.5)/e,2.2))*(.35+.75*beat(ph,1.)+.25*(1.-abs(p.y-.5)*2.))+(h(i+floor(t*1.5))-.5)*.10;
  float w=.085,s=ss(w+.04,w-.02,q0.y),m=0.;if(v<.12)m=ss(.10,.06,max(q0.x,q0.y));else if(v<.34)m=s*ss(.34,.30,q0.x);else if(v<.56)m=max(s*ss(.36,.32,q0.x),ss(w+.04,w-.02,q0.x)*ss(.36,.32,q0.y));
  else{vec2 q1=abs(q0-.24);m=max(ss(w+.03,w-.02,q1.x),ss(w+.03,w-.02,q1.y));}return vec2(.24+v*.8,m);}`,
 /* 9 the chamber: full, then squeezed */
 chamber:`float E(vec2 p,float s){p/=s;p.y+=.02;return pow(abs(p.x)/(.255*(1.+.95*p.y)),2.)+pow(abs(p.y-.05)/.42,2.2);}
  vec2 f(vec2 u,float W){vec2 c=u-vec2(W*.5,.5);float a=.22;c=mat2(cos(a),-sin(a),sin(a),cos(a))*c;float ph=fract(t/2.6);float sq=ss(.05,.32,ph)*ss(.95,.55,ph);float A=E(c,1.),B=E(c,mix(1.,.656,sq));
  float v=B<1.?.62+.42*pow(1.-B,.8):.10+.50*exp(-(B-1.)/.22);return vec2(v,ss(1.05,.96,A));}`,
 /* 10 output as streams that leave the heart */
 stream:`vec2 f(vec2 u,float W){float x=u.x/W,v=0.;for(int i=0;i<6;i++){float j=float(i)-2.5;float y=.5+j*(.155*ss(.05,.85,x))+.03*sin(x*7.+j*2.)*x;float pl=g(fract(x*1.1-t*.22+.04*j)-.5,.20);float w=mix(.085,.026,ss(.0,.7,x))*(.75+.6*pl)*(1.+.25*sin(j*4.));v+=g(u.y-y,w)*(.42+.62*pl)*(1.-.25*x);}
  v=min(v,1.05-.25*x);return vec2(v,ss(.04,.42,v));}`,
 /* 11 two valves, two sources, one pattern */
 rings:`vec2 f(vec2 u,float W){vec2 c=vec2(W*.5,.5);float s=.13+.10*k;float a=length(u-c-vec2(s,s*.45)),b=length(u-c+vec2(s,s*.45));float w=t*1.6;float v=.5+.5*(sin(a*52.-w)*exp(-a*.9)+sin(b*52.-w)*exp(-b*.9))*.62;v=mix(v,1.,.35*(exp(-a*a/.012)+exp(-b*b/.012)));v*=1.06-.42*min(a,b);return vec2(v,1.);}`,
 /* 12 a scale that swells where the reading is */
 swell:`vec2 f(vec2 u,float W){float x=u.x/W,b=.012*exp(-fract(t/1.52)*4.);float H=.085+(.33+b*2.)*g(x-q[0],.075+b)+.05*g(x-q[0],.2);float y=abs(u.y-.5);return vec2(x*1.02+.05*(n(vec2(u.x*30.,u.y*4.))-.5),ss(H+.006,H-.006,y));}`,
 /* 13 one minute, 79 beats, one turn */
 orb:`vec2 f(vec2 u,float W){vec2 c=u-vec2(W*.5,.5);float r=length(c),p=exp(-fract(t/1.52)*3.5);float v=1.02*exp(-pow(r/(.215+.012*p),2.6))+.03*p;float a=ss(.335,.10,r);float A=fract(atan(c.x,c.y)/(2.*PI)+1.),i=floor(A*79.);float th=(i+.5)/79.*2.*PI;float on=ss(0.,1.,(fract(t/20.)*79.-i));float br=.415+.012*(1.-on);float w=1.5/R.y;float m=ss(.0095+w,.0095-w,length(c-br*vec2(sin(th),cos(th))));
  return m>.01?vec2(on>.0?.70:.13,m):vec2(v,a);}`,
 /* 14 normal above, high below */
 mirror:`vec2 f(vec2 u,float W){float N=2.*floor(W*17.);float i=floor(u.x/W*N),x=(i+.5)/N;float p=fract(x*2.);float up=step(.5,u.y);float e=.035+.45*(up>.5?beat(p,0.)*vec2(.62).x:beat(p,1.));e*=.93+.14*h(vec2(i,up+1.));float y=abs(u.y-.5)-.006;float c=abs(fract(u.x/W*N)-.5)*W/N;float r=.36*W/N;float s=length(vec2(c,max(max(y-(e-r),r-y),0.)))-r;float w=1.2/R.y;
  return vec2(mix(.10,min(1.,e*2.25),1.-y/max(e,.01)*.75),ss(w,-w,s));}`,
 /* 15 pressure against volume: the area is the work of one beat */
 loop:`vec2 L(float s){s*=2.*PI;vec2 p=vec2(cos(s),sin(s));p=sign(p)*pow(abs(p),vec2(.55,.62));p.y+=.10*p.x*step(0.,p.y)*-1.+.10*step(0.,p.y);p.x*=1.-.05*p.y;return p*vec2(.40,.33);}
  vec2 f(vec2 u,float W){vec2 c=u-vec2(W*.5,.48);c.x/=min(W*.95,1.35);float D=9.,s0=0.;float in_=-1.;vec2 a=L(0.);for(int i=1;i<=56;i++){float s=float(i)/56.;vec2 b=L(s),e=b-a,w=c-a;float m=clamp(dot(w,e)/dot(e,e),0.,1.);float q1=length(w-e*m);if(q1<D){D=q1;s0=s;}if((a.y>c.y)!=(b.y>c.y)&&c.x<(b.x-a.x)*(c.y-a.y)/(b.y-a.y)+a.x)in_=-in_;a=b;}
  float run=exp(-fract(fract(t/3.)-s0+1.)*4.);float v=in_>0.?.10+.62*exp(-D/.09)+.35*run*exp(-D/.05):(.72+.3*run)*exp(-D/.05);float al=in_>0.?1.:exp(-D/.022);return vec2(v,al);}`,
 /* 16 a minute wound up: every spot is a beat */
 spiral:`vec2 f(vec2 u,float W){vec2 c=u-vec2(W*.5,.5);float r=length(c),A=fract(atan(c.x,c.y)/(2.*PI)+1.),a=.10,b=.078;float N=floor((r-a)/b-A+.5),T=N+A;if(T<0.||T>4.7)return vec2(0.);float rr=a+b*T;float s=(rr*rr-a*a)/(pow(a+b*4.7,2.)-a*a)*79.;float i=floor(s),p=fract(s);float J=.8+.3*h(vec2(i,9.));float pulse=exp(-fract(t/20.*79.-s/1.+79.)*.0);float now=exp(-mod(fract(t/20.)*79.-i+79.,79.)*.16);
  float dr=abs(r-rr);float v=(g(p-.5,.24)*.62*J+.20+.35*now*g(p-.5,.3));float w=.016+.013*g(p-.5,.24)*J;return vec2(v*(1.-.25*dr/w)+.05,ss(w+.003,w-.003,dr));}`,
 /* one glow for each person. 91 x 25 is 2,275, and every study fills whole columns: 9, 2, 40, 40. Warm for people so far, cool for those still planned.
    q: 0 columns, 1 rows, 2 how far it has filled, 3 the study picked (-1 none). Counts along the long side */
 people:`vec2 f(vec2 u,float W){vec2 G=vec2(q[0],q[1]),c=vec2(u.x/W,1.-u.y)*G;bool wide=G.x>G.y;vec2 i=floor(c),e=fract(c)-.5;float L=wide?i.x:i.y,A=wide?c.x:c.y;
  float b=L<9.?0.:L<11.?1.:L<51.?2.:3.;float s=h(i+7.),pu=exp(-fract(t/1.9+s)*3.2);vec2 m=wide?c*vec2(.075,.12):c*vec2(.12,.075);
  float sw=n(m+vec2(-t*.16,t*.05))*.65+n(m*2.3+vec2(t*.11,3.))*.35;float r2=dot(e*vec2(1.12,1.),e*vec2(1.12,1.));float core=exp(-r2/(.058+.030*sw+.012*pu));
  float v,a;if(b<3.){float lift=b<1.?.24:b<2.?.10:0.;v=mix(.19+.32*sw+lift*.9,.50+.52*sw+lift+.10*pu,core);a=1.;}else{float near=exp(-(A-51.)*.55);v=mix(.02+.13*sw+.32*near,.02+.10*sw+.12*near,core);a=mix(.24+.16*sw+.55*near,.95,core);}
  float on=ss(0.,1.,(q[2]*99.-A)/8.);if(q[3]>-.5&&abs(q[3]-b)>.5)a*=.14;return vec2(v,a*on);}`,
 /* the logo's own rings, carried on past its letters. Measured from the logo file (1911 x 323): every cut shares one center at 979.5,160 and ring n sits at 86 + 34n + 2.5n^2.
    q: 0,1 that center in px from top left. 2 px per logo unit. 3 how far the heat reaches, in logo units */
 logo:`vec2 f(vec2 u,float W){vec2 p=vec2(u.x*R.y,R.y-u.y*R.y);float r=length(p-vec2(q[0],q[1]))/q[2];float m=(-34.+sqrt(max(1156.+10.*(r-86.),0.)))/5.;float fr=fract(m),i=floor(m);if(r<86.){fr=.5;i=-1.;}
  float far=exp(-r/q[3]);float go=pow(.5+.5*sin(m*.62-t*1.15),2.);float v=far*(.50+.62*go)+.05+.16*(fr-.5)*far+.12*(n0(u*3.+t*.06)-.5);
  float gap=r<82.?1.:ss(.0,.09,fr)*ss(1.,.91,fr);return vec2(v,mix(.0,1.,gap));}`.replace('n0(','n('),
 /* the scale itself, left to right */
 ramp:`vec2 f(vec2 u,float W){float x=u.x/W;return vec2(x+.030*(n(vec2(u.x*26.,u.y*2.2-t*.12))-.5)+.035*(n(vec2(u.x*5.,u.y*3.+t*.1))-.5),1.);}`,
 /* sound leaving a sensor. Rings on the table (u=0) flatten into plane waves and then stand up as a chart (u=1), the way a wavefront flattens with distance.
    q: 0,1 source in px from top left. 2 px per cm. 3 tilt of the table. 4 u. 5 flow. 6 high pressure 0..1. 7 reach in cm. 8 beat length in cm */
 wave:`vec2 f(vec2 u,float W){vec2 p=vec2(u.x*R.y,R.y-u.y*R.y);vec2 c=(p-vec2(q[0],q[1]))/q[2];c.y/=max(q[3],.1);float m=q[4],K=m*m*60./(1.002-m);float r=length(vec2(c.x+K,c.y))-K;float side=mix(1.,ss(.2,2.4,c.x),ss(.0,.3,m));
  float ph=fract((r-2.6)/q[8]+q[5]),L=beat(ph,q[6]);float fall=exp(-max(r-1.8,0.)/q[7]);
  float P0=g(ph-.17,.11)+.75*g(ph-.585,.095);float v1=.16+.36*P0+.66*L*(.45+.55*fall),a1=side*fall*(.04+.55*P0+.75*L)*ss(1.2,2.2,r)*mix(ss(q[10],q[11],p.x)*ss(q[12],q[13],p.y)*ss(q[15],q[14],p.y),1.,ss(.0,.5,m));
  float H=q[9]*(.09+2.5*L),y=abs(c.y)/H;float w=1.6/q[2]/H;float v2=.10+1.12*L*(1.-.50*y*y)+.10*(1.-y),a2=side*ss(1.+w,1.-w,y)*ss(1.9,2.3,r);
  float k=ss(.55,1.,m);return vec2(mix(v1,v2,k),mix(a1*(1.-.0*k),a2,k));}`,
};
function engine(glc,copy){
const gl=glc.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true})
,PR={};
function prog(name){if(PR[name])return PR[name];const p=gl.createProgram();for(const[y,s]of[[gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,HEAD+F[name]+TAIL.replace('J*',CRISP.includes(name)?'0.*':'')]]){const s0=gl.createShader(y);gl.shaderSource(s0,s);gl.compileShader(s0);if(!gl.getShaderParameter(s0,gl.COMPILE_STATUS))console.error(name,gl.getShaderInfoLog(s0));gl.attachShader(p,s0)}
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u=n=>gl.getUniformLocation(p,n);return PR[name]={p,R:u('R'),t:u('t'),d:u('d'),k:u('k'),bg:u('bg'),q:u('q[0]')}}
if(gl){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
return function draw(c,name,t,o={}){if(!gl)return;const d=Math.min(devicePixelRatio||1,o.dpr||1.5),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(!w||!h)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 if(copy){if(glc.width<w)glc.width=w;if(glc.height<h)glc.height=h}const P=prog(name);gl.useProgram(P.p);gl.viewport(0,0,w,h);gl.uniform2f(P.R,w,h);gl.uniform1f(P.t,t);gl.uniform1f(P.d,d);gl.uniform1f(P.k,o.k||0);gl.uniform3fv(P.bg,hex(o.bg||'#ffffff'));const q=new Float32Array(16);(o.q||[]).forEach((v,i)=>q[i]=v);if(P.q)gl.uniform1fv(P.q,q);gl.drawArrays(gl.TRIANGLES,0,3);
 if(copy)(c._x||(c._x=c.getContext('2d'))).drawImage(glc,0,glc.height-h,w,h,0,0,w,h)}}
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,still=/[?&]still/.test(location.search);
/* o: {q:[numbers], k, bg:'#hex', dpr} */
const draw=engine(document.createElement('canvas'),true);
const DATA={bars:[.40,.44,.55,.70,.82],line:[.34,.36,.33,.38,.42,.40,.47,.55,.52,.62,.71,.69,.80,.86,.86],tubes:[.86,.62,.44],dots:[13],people:[91,25,1,-1],swell:[.72]};
const on=new Set();let raf,last=0;
function tick(ms){raf=0;if(ms-last>30||still){last=ms;on.forEach(c=>draw(c,c.dataset.heat,calm||still?1.2:ms/1000,opt(c)))}if(on.size&&!calm&&!still)raf=requestAnimationFrame(tick)}
const opt=c=>({q:c.dataset.q?c.dataset.q.split(' ').map(Number):DATA[c.dataset.heat],k:+(c.dataset.k||0),bg:c.dataset.bg||'#ffffff'});
const wake=()=>{raf||(raf=requestAnimationFrame(tick))};
const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?on.add(e.target):on.delete(e.target));wake()},{rootMargin:'80px'});
window.Heat={draw,direct:c=>engine(c,false),wake,DATA,scan(r=document){r.querySelectorAll('canvas[data-heat]').forEach(c=>{if(still)draw(c,c.dataset.heat,1.2,opt(c));else io.observe(c)})}};Heat.scan();addEventListener('resize',wake);if(still)window.__at=()=>Heat.scan();
})();
