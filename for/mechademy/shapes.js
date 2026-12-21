/* Every subject is built here from plain geometry, then covered evenly in dabs.
   A dab: position(3) normal(3) part, size, shade, spin. No models or images are loaded. */
const PI=Math.PI,P2=PI*2,V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
const PART={shaft:1,discA:2,discB:3,blade:4,imp:5,seal:6,seal2:7,shell:8,inner:9,skid:10,pipe:11,can:12,coup:13,exp:14,above:15,alarm:16,flow:17,gearA:18,gearB:19,body:20,wheel:21,dial:22,needle:23,ground:24,far:25,tank:26,tree:27,sea:28,ship:29};
let seed=11;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
class Shape{
 constructor(){this.p=[];this.f=p=>p}
 /* fn(u,v)->point; out(p)->rough outward direction, or 0 for a thin sheet seen from both sides */
 surf(fn,out,part,o={}){const n=o.n||6,A=[],T=this.f;let a=0;const l=fn,g=(u,v)=>T(fn(u,v));for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=g(i/n,j/n),q=g((i+1)/n,j/n),r=g(i/n,(j+1)/n);a+=V.len(V.cross(V.sub(q,p),V.sub(r,p)));A.push(a)}this.p.push({g,l,out,part,n,A,a,d:o.d||1,ao:o.ao||(()=>1),spin:o.spin||0,T});return this}
 /* band turned round the x axis */
 rev(x0,r0,x1,r1,part,o={}){const t0=o.t0??0,t1=o.t1??P2,s=o.in?-1:1,dx=x1-x0,dr=r1-r0,flat=Math.abs(dx)<1e-6;const f=(u,v)=>{const t=t0+u*(t1-t0),r=r0+dr*v;return[x0+dx*v,r*Math.cos(t),r*Math.sin(t)]};return this.surf(f,o.flat?()=>[o.flat,0,0]:(p,u,v)=>{const t=t0+u*(t1-t0),L=Math.hypot(dx,dr)||1,nr=Math.abs(dx)/L,nx=-dr*Math.sign(dx||1)/L;return[s*nx,s*nr*Math.cos(t),s*nr*Math.sin(t)]},part,{n:8,...o})}
 ring(x,r0,r1,dir,part,o={}){return this.rev(x,r0,x,r1,part,{...o,flat:dir})}
 drum(x0,x1,r,part,o={}){this.rev(x0,r,x1,r,part,o);this.ring(x0,o.r0||0,r,-1,part,o);return this.ring(x1,o.r0||0,r,1,part,o)}
 box(c,s,part,o={}){for(let a=0;a<3;a++)for(const g of[-1,1]){const b=(a+1)%3,d=(a+2)%3,n=[0,0,0];n[a]=g;this.surf((u,v)=>{const p=[...c];p[a]+=g*s[a];p[b]+=(u*2-1)*s[b];p[d]+=(v*2-1)*s[d];return p},()=>n,part,{n:1,...o})}return this}
 ball(c,r,part,o={}){return this.surf((u,v)=>{const t=u*P2,k=Math.acos(1-v*(o.half?1:2)),w=o.lump?1+.13*Math.sin(t*3+c[0]*9)*Math.sin(k*4+c[2]*7):1,q=r*w;return[c[0]+q*Math.sin(k)*Math.cos(t),c[1]+q*Math.cos(k)*(o.sq||1),c[2]+q*Math.sin(k)*Math.sin(t)]},p=>V.sub(p,c),part,{n:7,...o})}
 at(fn,build){const old=this.f;this.f=p=>old(fn(p));build(this);this.f=old;return this}
 fill(N){let tot=0;const cum=this.p.map(s=>tot+=s.a*s.d),D=new Float32Array(N*10),base=Math.sqrt(tot/N),ord=[];
  for(let i=0;i<N;i++){const t=(i+R())/N*tot;let lo=0,hi=cum.length-1;while(lo<hi){const m=lo+hi>>1;cum[m]<t?lo=m+1:hi=m}const s=this.p[lo],k=R()*s.a;let c=0;while(s.A[c]<k&&c<s.A.length-1)c++;const u=(Math.floor(c/s.n)+R())/s.n,v=(c%s.n+R())/s.n,p=s.g(u,v),e=1e-3,uu=u>.5?-e:e,vv=v>.5?-e:e;let n=V.cross(V.sub(s.g(u+uu,v),p),V.sub(s.g(u,v+vv),p)),L=V.len(n)||1;if(s.out){const q=s.out(s.l(u,v),u,v),o=s.T([0,0,0]),w=V.sub(s.T(q),o);if(V.dot(n,w)<0)L=-L}else if(R()<.5)L=-L;
   const w=1/Math.sqrt(s.d);ord.push([p[0]+(R()-.5)*1.4,[p[0],p[1],p[2],n[0]/L,n[1]/L,n[2]/L,s.part,base*w,s.ao(s.l(u,v),u,v),s.spin]])}
  ord.sort((a,b)=>a[0]-b[0]);ord.forEach((o,i)=>D.set(o[1],i*10));return D}
}
const mixn=(a,b,k)=>a+(b-a)*k,LOW=[PI*.5,PI*1.5]; // lower half of a casing

/* 1. A gas turbine driving a centrifugal compressor, top casing off */
function train(){const s=new Shape(),K=PART,S={spin:1};
 s.rev(-6.3,.2,-.6,.2,K.shaft,{...S,ao:()=>.75});s.rev(-.6,.2,1.9,.2,K.shaft,{...S,d:5,ao:()=>.75});s.rev(1.9,.2,6,.2,K.shaft,{...S,ao:()=>.75});s.ring(6,0,.2,1,K.shaft,S);
 // nose and ten rows of compressor blades
 s.surf((u,v)=>{const t=u*P2,k=v*PI/2;return[-5.75-.62*Math.cos(k),.5*Math.sin(k)*Math.cos(t),.5*Math.sin(k)*Math.sin(t)]},p=>[p[0]+5.7,p[1],p[2]],K.discA,{...S,n:7});
 const row=(x,r0,r1,n,part,chord,twist,disc)=>{s.rev(x-chord*.55,r0,x+chord*.55,r0,disc,{...S,ao:()=>.5});s.ring(x-chord*.55,.2,r0,-1,disc,{...S,ao:()=>.7});s.ring(x+chord*.55,.2,r0,1,disc,{...S,ao:()=>.7});
  for(let i=0;i<n;i++){const a=i/n*P2;s.surf((u,v)=>{const r=mixn(r0,r1,v),b=twist*(1+.5*v),c=(u-.5)*chord,cam=.035*Math.sin(u*PI);const t=a+(c*Math.sin(b)+cam)/r;return[x+c*Math.cos(b),r*Math.cos(t),r*Math.sin(t)]},0,part,{...S,n:3,ao:(p,u,v)=>.42+.58*v})}};
 for(let i=0;i<10;i++)row(-5.5+i*.235,.5+i*.028,1.3-i*.045,26+i*2,i%3===1?K.imp:K.blade,.17,.75,i%2?K.discA:K.discB);
 // ten combustor cans
 s.rev(-3.1,.62,-2,.55,K.shaft,{ao:()=>.45});
 for(let i=0;i<10;i++){const t=(i+.5)/10*P2,cy=.86*Math.cos(t),cz=.86*Math.sin(t);s.at(p=>[p[0]+(0),p[1]+cy,p[2]+cz],q=>{q.rev(-3.02,.23,-2.25,.23,K.can);q.rev(-2.25,.23,-1.98,.13,K.can);q.ring(-3.02,0,.23,-1,K.can);q.rev(-3.14,.09,-3.02,.09,K.shaft);for(const x of[-2.85,-2.5])q.rev(x-.03,.25,x+.03,.25,K.discB)})}
 for(let i=0;i<3;i++)row(-1.66+i*.36,.66,1.2+i*.16,38-i*4,i%2?K.imp:K.blade,.25,-.85,K.discB);
 // coupling between the two machines
 for(const x of[-.42,.42]){s.drum(x-.06,x+.06,.44,K.coup,{...S,r0:.2,d:4});for(let i=0;i<8;i++){const t=i/8*P2;s.at(p=>[p[0],p[1]+.34*Math.cos(t),p[2]+.34*Math.sin(t)],q=>q.drum(x-.12,x+.12,.045,K.coup,S))}}
 s.rev(-.36,.3,.36,.3,K.coup,{...S,d:4});
 // dry gas seals, one each end
 for(const[x,part,d]of[[1.12,K.seal,9],[5.02,K.seal2,3]]){for(let q=0;q<5;q++)s.drum(x-.27+q*.12,x-.2+q*.12,q%2?.42:.52,part,{...S,d,r0:.2});s.rev(x-.27,.36,x+.29,.36,part,{...S,d,ao:()=>.55});for(let i=0;i<12;i++){const t=i/12*P2;s.at(p=>[p[0],p[1]+.45*Math.cos(t),p[2]+.45*Math.sin(t)],q=>q.drum(x-.31,x-.26,.028,K.discB,{...S,d}))}}
 // five impellers
 for(let i=0;i<5;i++){const x=1.95+i*.6,Rr=1.02-.035*i,part=i%2?K.discB:K.discA;s.ring(x+.16,.2,Rr,1,part,{...S,ao:p=>.4+.6*Math.hypot(p[1],p[2])/Rr});s.rev(x+.1,Rr,x+.16,Rr,part,S);
  const prof=v=>x+.12-.36*Math.pow(1-v,1.8);s.surf((u,v)=>{const t=u*P2,r=mixn(.27,Rr,v);return[prof(v),r*Math.cos(t),r*Math.sin(t)]},()=>[-1,0,0],part,{...S,n:8,ao:(p,u,v)=>.35+.5*v});
  for(let b=0;b<15;b++){const a=b/15*P2;s.surf((u,v)=>{const r=mixn(.28,Rr,v),t=a-1.05*v,h=mixn(.24,.1,v);return[prof(v)-u*h,r*Math.cos(t),r*Math.sin(t)]},0,K.imp,{...S,n:4,ao:(p,u,v)=>.5+.5*u})}}
 // lower casings: inside, outside, and the bolted split line
 const half=(pts,th)=>{const[t0,t1]=LOW;for(let i=0;i<pts.length-1;i++){const[a,ra]=pts[i],[b,rb]=pts[i+1];s.rev(a,ra+th,b,rb+th,K.shell,{t0,t1});s.rev(a,ra,b,rb,K.inner,{t0,t1,in:1,ao:()=>.5});for(const g of[-1,1])s.surf((u,v)=>{const x=mixn(a,b,u),r=mixn(ra,rb,u);return[x,0,g*(r+v*(th+.2))]},()=>[0,1,0],K.shell,{n:2})}
  const[x0,r0]=pts[0],[x1,r1]=pts[pts.length-1];s.ring(x0,r0,r0+th,-1,K.shell,{t0,t1});s.ring(x1,r1,r1+th,1,K.shell,{t0,t1});
  for(let i=0;i<pts.length-1;i++){const[a,ra]=pts[i],[b,rb]=pts[i+1],n=Math.max(1,Math.round((b-a)/.3));for(let k=0;k<n;k++)for(const g of[-1,1]){const u=(k+.5)/n;s.at(p=>[mixn(a,b,u)+p[1],p[0]+.05,g*(mixn(ra,rb,u)+th+.1)+p[2]],q=>q.drum(-.05,.05,.045,K.discB))}}};
 half([[-6.45,1.62],[-6,1.38],[-3.3,.98],[-3.15,1.22],[-1.95,1.22],[-1.8,1.28],[-.85,1.68]],.1);
 half([[1.45,1.2],[4.75,1.12]],.16);
 for(const[x,g,rr]of[[1.45,-1,1.36],[4.75,1,1.28]]){s.ring(x+g*.0,.56,rr,g,K.shell,{t0:LOW[0],t1:LOW[1]});s.ring(x-g*.14,.56,rr,-g,K.inner,{t0:LOW[0],t1:LOW[1],ao:()=>.5})}
 for(const x of[.78,5.5]){s.box([x,-.72,0],[.16,.62,.42],K.skid);s.rev(x-.16,.36,x+.16,.36,K.shell,{t0:LOW[0],t1:LOW[1]})}
 // gas pipes down, frame below
 for(const x of[2.05,4.15])s.at(p=>[x+p[1],p[0],p[2]],q=>{q.rev(-2.6,.4,-1.15,.4,K.pipe);for(const y of[-1.72,-1.6])q.drum(y-.045,y+.045,.58,K.pipe,{r0:.4});for(let i=0;i<10;i++){const t=i/10*P2;q.at(p=>[p[0],p[1]+.5*Math.cos(t),p[2]+.5*Math.sin(t)],w=>w.drum(-1.8,-1.52,.04,K.discB))}});
 for(const z of[-1.35,1.35]){s.box([-.2,-1.95,z],[6.2,.05,.2],K.skid);s.box([-.2,-2.08,z],[6.2,.1,.05],K.skid,{ao:()=>.6})}
 for(const x of[-6.2,-4.4,-1.2,.8,3.1,5.7])s.box([x,-2.03,0],[.09,.07,1.32],K.skid);
 for(const x of[-5.8,-1.35])for(const z of[-1,1])s.box([x,-1.5,z],[.12,.44,.1],K.skid);
 return s}

/* 2. The same dabs, stood up as six months of one reading */
const WK=30,chartH=w=>1.55+.14*Math.sin(w*1.3)+.1*Math.sin(w*.47+1),chartO=w=>w<4||w>26?0:.16+.62*Math.pow((w-3)/23,.8)+.05*Math.sin(w*2.1);
function chart(){const s=new Shape(),n=()=>[0,0,1];for(let w=0;w<WK;w++){const x=-6+w*.4,b=-1.6,h=chartH(w),o=chartO(w),q=(y0,y1,part,d)=>s.surf((u,v)=>[x+u*.31,mixn(y0,y1,v),0],n,part,{n:1,d,ao:(p,u,v)=>.35+.6*v});q(b,b+h,PART.exp,1);if(o)q(b+h+.05,b+h+.05+o,PART.above,2.2)}
 for(let i=0;i<60;i++)s.surf((u,v)=>[-6+i*.2+u*.12,2.62+v*.035,0],n,PART.alarm,{n:1,d:3});return s}

/* 3. A stream of readings; its path is worked out as it is drawn */
function flow(N){const D=new Float32Array(N*10);for(let i=0;i<N;i++){const a=R(),b=R();D.set([i/N,(a+b+R())/1.5-1,Math.floor(R()*3),0,0,1,PART.flow,.034+.02*R(),R(),0],i*10)}return D}

/* 4. Gears, valve, meter */
function gears(){const s=new Shape();const g=(cx,cy,Rr,n,ph,spin,part,part2)=>{const tooth=t=>Math.max(-1,Math.min(1,Math.cos(t*n)*2.3))*.085,w=.34;s.at(p=>[p[0]+cx,p[1]+cy,p[2]],q=>{
  q.surf((u,v)=>{const z=(v*2-1)*w,t=u*P2,r=Rr+tooth(t+ph+z*.28);return[r*Math.cos(t),r*Math.sin(t),z]},p=>[p[0],p[1],0],part,{n:n*6,spin,ao:p=>.45+.55*(Math.hypot(p[0],p[1])>Rr?1:.2)});
  for(const d of[-1,1]){const f=(r0,r1,z,pt,ao)=>q.surf((u,v)=>{const t=u*P2,e=r1>Rr*.95?Rr+tooth(t+ph+z*.28):r1,r=Math.sqrt(mixn(r0*r0,e*e,v));return[r*Math.cos(t),r*Math.sin(t),z]},()=>[0,0,d],pt,{n:r1>Rr*.95?n*4:9,spin,ao:()=>ao});f(Rr*.76,Rr,d*w,part,1);f(Rr*.3,Rr*.76,d*w*.45,part2,.62);f(0,Rr*.3,d*w*1.5,part,1)}
  const cy2=(r,z0,z1,inn,pt)=>q.surf((u,v)=>{const t=u*P2;return[r*Math.cos(t),r*Math.sin(t),mixn(z0,z1,v)]},p=>inn?[-p[0],-p[1],0]:[p[0],p[1],0],pt,{n:9,spin,ao:()=>inn?.4:.8});cy2(Rr*.76,-w,w,1,part2);cy2(Rr*.3,-w*1.5,w*1.5,0,part);cy2(Rr*.15,-w*3.2,w*3.2,0,PART.shaft);
  for(let i=0;i<6;i++){const a=i/6*P2;q.surf((u,v)=>{const t=u*P2,x=Rr*.53+Rr*.12*Math.cos(t),y=Rr*.12*Math.sin(t),z=w*.45+v*.05;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z]},()=>[0,0,1],PART.shaft,{n:5,spin,d:2,ao:()=>.2})}})};
 g(-.95,-.5,1.72,26,0,1,PART.gearA,PART.gearB);g(1.32,.86,.93,14,.12,2,PART.gearB,PART.gearA);return s}
function flange(s,x,r0,r1,part){s.drum(x-.09,x+.09,r1,part,{r0});for(let i=0;i<8;i++){const t=(i+.5)/8*P2;s.at(p=>[p[0],p[1]+(r0+r1)/2*Math.cos(t),p[2]+(r0+r1)/2*Math.sin(t)],q=>q.drum(x-.17,x+.17,.065,PART.shaft))}}
const up=(y0)=>p=>[p[1],p[0]+y0,p[2]];
function valve(){const s=new Shape(),K=PART;for(const g of[-1,1]){s.rev(g>0?1.1:-3.4,.52,g>0?3.4:-1.1,.52,K.pipe);flange(s,g*1.12,.52,.88,K.gearA);flange(s,g*1.33,.52,.88,K.gearA)}s.rev(-1.05,.6,1.05,.6,K.body);s.ball([0,0,0],.92,K.body,{n:9});
 s.at(up(0),q=>{q.rev(.6,.55,1.05,.55,K.body);flange(q,1.12,.4,.8,K.gearA);flange(q,1.32,.4,.72,K.gearA);q.rev(1.4,.3,1.95,.22,K.body);q.rev(1.95,.09,2.75,.09,K.shaft);
  q.surf((u,v)=>{const t=u*P2,k=v*P2;return[2.55+.1*Math.sin(k),(.95+.1*Math.cos(k))*Math.cos(t),(.95+.1*Math.cos(k))*Math.sin(t)]},p=>{const r=Math.hypot(p[1],p[2])||1;return[p[0]-2.55,p[1]*(1-.95/r),p[2]*(1-.95/r)]},K.wheel,{n:10});for(let i=0;i<6;i++){const a=i/6*P2;q.surf((u,v)=>{const k=v*P2,r=u*.9;return[2.55+.05*Math.sin(k),r*Math.cos(a)-.05*Math.cos(k)*Math.sin(a),r*Math.sin(a)+.05*Math.cos(k)*Math.cos(a)]},p=>[Math.sign(p[0]-2.55)||1,0,0],K.wheel,{n:3})}q.ball([2.55,0,0],.17,K.wheel)});return s}
function meter(){const s=new Shape(),K=PART;s.rev(-3.4,.48,3.4,.48,K.pipe);s.rev(-.6,.68,.6,.68,K.body);for(const x of[-1.12,-.91,.91,1.12])flange(s,x,.48,.84,K.gearA);
 s.at(up(0),q=>{q.rev(.6,.24,1.2,.24,K.body)});s.at(p=>[p[1],p[2]+2.05,p[0]],q=>{q.rev(-.34,1.3,.3,1.3,K.gearB);q.ring(-.34,0,1.3,-1,K.gearB);q.ring(.3,1.1,1.3,1,K.gearB);q.rev(.2,1.1,.3,1.1,K.gearB,{in:1,ao:()=>.4});q.ring(.2,0,1.1,1,K.dial,{d:1.3});for(let i=0;i<11;i++){const a=(-2.35+i*.47);q.surf((u,v)=>{const r=.8+v*.2,o=(u-.5)*.055;return[.225,r*Math.sin(a)+o*Math.cos(a),r*Math.cos(a)-o*Math.sin(a)]},()=>[1,0,0],K.shaft,{n:1,d:4,ao:()=>.05})}
  q.surf((u,v)=>[.26,(u-.5)*.09*(1.3-v),v*.86],()=>[1,0,0],K.needle,{n:1,d:7,spin:3});q.surf((u,v)=>{const t=u*P2;return[.29,v*.13*Math.cos(t),v*.13*Math.sin(t)]},()=>[1,0,0],K.shaft,{n:4,d:4,ao:()=>.1})});return s}

/* 5. An LNG terminal on a wooded shore */
function shore(){const s=new Shape(),K=PART,h=(x,z)=>.12+.3*Math.sin(x*.4+.8)*Math.cos(z*.3)+Math.max(0,-z-2)*.17*(1+.55*Math.sin(x*.42+2.2))+(z>1?-(z-1)*.3:0)-.4*Math.exp(-((x-1.5)**2+(z+.8)**2)/12);
 s.surf((u,v)=>{const x=-13+u*26,z=-10+v*12;return[x,h(x,z),z]},()=>[0,1,0],K.ground,{n:22,ao:p=>p[2]<-5?1:.8});
 s.surf((u,v)=>{const x=-15+u*30,z=1+v*13;return[x,-.12+.03*Math.sin(x*3+z*5),z]},()=>[0,1,0],K.sea,{n:10,d:1.2});
 for(const[x,z]of[[-1.1,-1.2],[2.1,-1.7],[5,-1.1]]){s.at(p=>[p[1]+x,p[0],p[2]+z],q=>{q.rev(-.6,1.2,1.35,1.2,K.tank,{d:1.4});q.rev(1.3,1.24,1.4,1.24,K.shaft)});s.surf((u,v)=>{const t=u*P2,r=1.2*v;return[x+r*Math.cos(t),1.38+.55*(1-v*v),z+r*Math.sin(t)]},()=>[0,1,0],K.tank,{n:8,d:1.4});for(let i=0;i<14;i++){const t=.6+i/14*1.9;s.box([x+1.25*Math.cos(t),.15+i*.09,z+1.25*Math.sin(t)],[.07,.02,.07],K.shaft)}}
 const T=[];let tries=0;while(T.length<72&&tries++<4000){const x=-12+R()*24,z=-8+R()*9;if([[-1.1,-1.2],[2.1,-1.7],[5,-1.1]].some(([a,b])=>Math.hypot(x-a,z-b)<1.85||(Math.abs(x-a)<1.5&&z>b&&z<b+3))||T.some(t=>Math.hypot(x-t[0],z-t[1])<.72))continue;T.push([x,z]);const r=.34+R()*.36,y=h(x,z);s.at(p=>[p[1]+x,p[0]+y,p[2]+z],q=>q.rev(0,.05,r*1.3,.04,K.shaft));for(let k=0;k<3;k++)s.ball([x+(R()-.5)*r*1.1,y+r*(1.45+k*.42),z+(R()-.5)*r*.9],r*(1-.18*k),T.length%4===0?K.far:K.tree,{lump:1,sq:.72,n:5})}
 // ship at the pier
 s.box([-4.6,.12,3.1],[2.9,.03,.07],K.shaft);for(let i=0;i<9;i++)s.box([-7.3+i*.68,-.05,3.1],[.03,.16,.03],K.shaft);
 s.surf((u,v)=>{const x=-9.2+u*5.4,w=.52*Math.pow(Math.sin(Math.min(1,u*1.06+.03)*PI*.93+.05),.35);return[x,.0+v*.5,4.05+w*(.75+.25*v)]},()=>[0,0,1],K.ship,{n:8,d:1.4});s.surf((u,v)=>{const w=.52*Math.pow(Math.sin(Math.min(1,u*1.06+.03)*PI*.93+.05),.35);return[-9.2+u*5.4,.5,4.05+(v*2-1)*w]},()=>[0,1,0],K.sea,{n:8});
 for(let i=0;i<4;i++)s.ball([-7.7+i*.98,.52,4.05],.43,K.tank,{half:1,n:6,d:1.6});s.box([-8.6,.85,4.05],[.2,.36,.36],K.tank);return s}

Object.assign(globalThis,{train,chart,flow,gears,valve,meter,shore});
