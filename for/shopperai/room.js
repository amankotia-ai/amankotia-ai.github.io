/* The store, seen from further back. Three pictures of the same view: painted, drawn, and how far away everything is.
   From the distances we know where every point is in the room, so the ceiling camera can hang anywhere and its scan still bends over the crates.
   Units are those of the frame the picture was composed in: 1440 by 800 wide, 390 by 844 tall. */
const RF=`#version 300 es
precision highp float;out vec4 o_;uniform sampler2D A,L,D;uniform vec2 R,B,T;uniform vec3 F,E,C;uniform vec4 X;uniform mat3 M;uniform float K,W,lead,reach,lit,p,al,d;uniform vec2 el;uniform vec3 sky;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),g=fract(q);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1,0)),g.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),g.x),g.y);}
vec3 ray(vec2 u){return M*vec3((u-B*.5)/(B.x*.5)*vec2(K,-K),-1.);}
/* the rough picture says which fold we are in, the fine one says where in it */
float far(vec2 u,vec3 r){vec2 v=(u-X.xy)/(X.zw-X.xy);if(v.x<0.||v.y<0.||v.x>1.||v.y>1.)return min(r.z<-1e-4?-E.z/r.z:1e6,(W-E.y)/max(r.y,1e-4));
 float y=clamp(v.y,.002,.998)*.5,a=texture(D,vec2(v.x,y)).r,f=texture(D,vec2(v.x,y+.5)).r,i=floor(a*16.),b=a,m=9.;
 for(float j=-1.;j<2.;j++){float q=i+j,c=(q+(mod(q,2.)<.5?f:1.-f))/16.,e=abs(c-a);if(e<m){m=e;b=c;}}return mix(T.x,T.y,b);}
float az(vec2 u){vec3 r=ray(u),P=E+r*far(u,r)-C;return degrees(atan(P.x,P.y));}
void main(){vec2 s=vec2(gl_FragCoord.x,R.y*d-gl_FragCoord.y)/d,u=(s-F.xy)/F.z,v=(u-X.xy)/(X.zw-X.xy);bool in_=v.x>0.&&v.y>0.&&v.x<1.&&v.y<1.;float g=h(floor(gl_FragCoord.xy/max(1.,d*.75)));
 vec3 paper=vec3(.9922,.9843,.9333),r=ray(u);float t=far(u,r),e=1./F.z;vec3 P=E+r*t,q=P-C;
 vec2 m_=min(v,1.-v)*(X.zw-X.xy);float w_=in_?smoothstep(1.,7.,min(m_.x,m_.y)):0.;vec3 a=mix(paper,texture(A,v).rgb,w_),b=mix(paper,texture(L,v).rgb,w_),c=a;
 if(lead>-179.){float z=degrees(atan(q.x,q.y)),x0=az(u-vec2(e,0)),x1=az(u+vec2(e,0)),y0=az(u-vec2(0,e)),y1=az(u+vec2(0,e));vec2 G=vec2(x1-x0,y1-y0)*.5;float j=max(max(abs(x1-z),abs(x0-z)),max(abs(y1-z),abs(y0-z))),w=max(length(G),.004),k=(lead-z)/w;
  c=mix(a,b,clamp(k+.5,0.,1.));
  if(reach>0.){float a_=radians(lead);vec2 nn=vec2(cos(a_),-sin(a_)),fw=vec2(sin(a_),cos(a_));
   /* the light itself: where our line of sight goes through the sheet before it lands on something */
   float den=dot(r.xy,nn),tp=dot(C.xy-E.xy,nn)/(abs(den)<1e-5?1e-5:den);vec3 Q=E+r*tp-C;float f=dot(Q.xy,fw),v_=-Q.z/max(f,1e-4),dv=max(fwidth(v_),1e-5),lim=reach;bool ok=f>.008&&dv<.35;
   float vis=step(0.,tp)*step(tp,t+.004)*step(.0001,f)*step(f,lim)*step(0.,Q.z+C.z);
   float I=dv<.35?clamp((v_-el.x)/dv+.5,0.,1.)*clamp((el.y-v_)/dv+.5,0.,1.):step(el.x,v_)*step(v_,el.y);c*=mix(vec3(1.),sky,.5*vis*I*lit);
   float ed=min(abs(v_-el.x),abs(v_-el.y))/dv;float ln=ok?vis*(1.-smoothstep(.8*d,.8*d+1.,ed)):0.;
   float f2=dot(q.xy,fw),v2=-q.z/max(f2,1e-4);ln=max(ln,(1.-smoothstep(.6,1.4,abs(k)))*step(j,1.1)*step(.0001,f2)*step(f2,lim)*step(el.x,v2)*step(v2,el.y));
   c=mix(c,vec3(.09,.04,.024),ln*lit);}}
 /* brushed on: far things first, in long dry strokes */
 float m=1.;if(p<1.){float od=.60*(1.-(t-T.x)/(T.y-T.x))+.24*n(u*vec2(.005,.035))+.11*n(u*vec2(.03,.16))+.05*n(u*.02);m=smoothstep(od-.03,od+.03,p*1.1-.06+(g-.5)*.05);}
 o_=vec4(c,1.)*m*al;}`;
class Room{
 constructor(S,FR=RF,un='A L D R B T F E C X M K W lead reach lit p al d el sky'){this.S=S;this.v=null;this.T={};if(S.flat)return;const gl=S.gl,mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=this.P=gl.createProgram();
  gl.attachShader(P,mk(gl.VERTEX_SHADER,`#version 300 es
in vec2 q;void main(){gl_Position=vec4(q*2.-1.,0,1);}`));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,FR));gl.bindAttribLocation(P,gl.getAttribLocation(S.P,'q'),'q');gl.linkProgram(P);this.u={};for(const n of un.split(' '))this.u[n]=gl.getUniformLocation(P,n);gl.useProgram(P);gl.uniform1i(this.u.A,0);gl.uniform1i(this.u.L,1);gl.uniform1i(this.u.D,2);gl.useProgram(S.P)}
 /* v: wide or tall */
 load(v,dir){return this.T[v]??=(async()=>{const g=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>i.decode().then(()=>r(i),()=>r(i));i.onerror=()=>j(Error(u));i.src=u}),I=await Promise.all(['','_l','_d'].map(k=>g(`${dir}/${v}${k}.webp`))),S=this.S,t=S.flat?{im:I}:{a:S.tex(I[0],1),l:S.tex(I[1],1),d:S.tex(I[2])};this.also?.(t,I);t.at=performance.now();return this.T[v]=t})()}
 /* a point of the frame, dist ahead of us */
 world(m,x,y,dist){const e=m.eye,[w,h]=m.base,a=(x-w/2)/(w/2)*m.K,b=-(y-h/2)/(w/2)*m.K;return[0,1,2].map(i=>e[i][3]+(e[i][0]*a+e[i][1]*b-e[i][2])*dist)}
 /* f: [left, top, scale] of the frame on screen, C: the lens in the room */
 draw(v,m,{f,C,lead=-180,reach=0,lit=1,p=1,al=1,el=[.25,1.55]}){const S=this.S,t=this.T[v];if(!t||t.then||al<=.002||p<=.001)return;if(S.flat)return this.flat(t,m,f,lead,p*al,C);const gl=S.gl,u=this.u,e=m.eye;gl.useProgram(this.P);[t.a,t.l,t.d].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});
  gl.uniform2f(u.R,S.w,S.cv.height/S.d);gl.uniform1f(u.d,S.d);gl.uniform2fv(u.B,m.base);gl.uniform2fv(u.T,m.t);gl.uniform3fv(u.F,f);gl.uniform3f(u.E,e[0][3],e[1][3],e[2][3]);gl.uniform3fv(u.C,C);gl.uniform4f(u.X,m.ex[0],m.ex[2],m.ex[1],m.ex[3]);gl.uniformMatrix3fv(u.M,false,[0,1,2].flatMap(c=>[0,1,2].map(r=>e[r][c])));
  gl.uniform1f(u.K,m.K);gl.uniform1f(u.W,m.wall);gl.uniform1f(u.lead,lead);gl.uniform1f(u.reach,reach);gl.uniform1f(u.lit,lit);gl.uniform1f(u.p,p);gl.uniform1f(u.al,al);gl.uniform2fv(u.el,el);gl.uniform3f(u.sky,.725,.839,.918);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.useProgram(S.P)}
 /* without WebGL the scan is a straight edge */
 flat(t,m,f,lead,a,C){const c=this.S.c,x=f[0]+m.ex[0]*f[2],y=f[1]+m.ex[2]*f[2],w=(m.ex[1]-m.ex[0])*f[2],h=(m.ex[3]-m.ex[2])*f[2];c.globalAlpha=a;c.drawImage(t.im[0],x,y,w,h);if(lead>-179){const k=Math.min(1,Math.max(0,(lead+75)/140));c.save();c.beginPath();c.rect(0,0,k*this.S.w,this.S.h);c.clip();c.drawImage(t.im[1],x,y,w,h);c.restore()}c.globalAlpha=1}
}
/* The market floor, from the ceiling. The same three pictures, but the light rolls away from us over the crates, the headline lies on the floor between them, and what a visitor finds is read on the spot. */
const AF=`#version 300 es
precision highp float;out vec4 o_;uniform sampler2D A,L,D,H1,H2;uniform vec2 R,T;uniform vec3 F,sky;uniform vec4 X,hb,pool[3];uniform float amt[3],lead,wd,lit,p,al,d,tp;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),g=fract(q);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1,0)),g.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),g.x),g.y);}
float far(vec2 v){float y=clamp(v.y,.003,.997),a=texture(D,vec2(v.x,y/3.)).r,f=texture(D,vec2(v.x,(y+1.)/3.)).r,i=floor(a*16.),b=a,m=9.;
 for(float j=-1.;j<2.;j++){float q=i+j,c=(q+(mod(q,2.)<.5?f:1.-f))/16.,e=abs(c-a);if(e<m){m=e;b=c;}}return mix(T.x,T.y,b);}
void main(){vec2 s=vec2(gl_FragCoord.x,R.y*d-gl_FragCoord.y)/d,u=(s-F.xy)/F.z,v=(u-X.xy)/(X.zw-X.xy);float g=h(floor(gl_FragCoord.xy/max(1.,d*.75)));vec3 paper=vec3(.9922,.9843,.9333),ink=vec3(.09,.04,.024);
 vec2 m_=min(v,1.-v)*(X.zw-X.xy),e=.5/F.z/(X.zw-X.xy);float w_=smoothstep(1.,9.,min(m_.x,m_.y));vec3 a=mix(paper,texture(A,v).rgb,w_),b=mix(paper,texture(L,v).rgb,w_),c;
 float z=far(v),gx=far(v+vec2(e.x,0))-far(v-vec2(e.x,0)),gy=far(v+vec2(0,e.y))-far(v-vec2(0,e.y)),j=max(abs(gx),abs(gy)),w=clamp(length(vec2(gx,gy)),.0012,.03),rd=clamp((lead-z)/w+.5,0.,1.),k=rd;
 /* found by hand: the paint runs out from around it in dry, uneven strokes */
 for(int i=0;i<3;i++)if(amt[i]>0.){float l=length((u-pool[i].xy)/pool[i].zw),o=l+.34*n(u*vec2(.012,.05)+float(i)*7.)+.16*n(u*vec2(.05,.19))+(g-.5)*.05;k=max(k,1.-smoothstep(-.02,.02,o-amt[i]*1.32));}
 c=mix(a,b,k);
 /* the headline is on the floor, so whatever stands there stands in front of it. The light turns one into the other */
 float st=smoothstep(.36,.64,texture(D,vec2(v.x,(clamp(v.y,.003,.997)+2.)/3.)).r)*w_;vec2 q=(u-hb.xy)/hb.zw,q0=clamp(q,0.,1.);float h1=texture(H1,q0).a,h2=texture(H2,q0).a;
 if(q0==q){vec2 y=q*hb.zw;float od=.80*(q.x*.86+q.y*.14)+.16*n(vec2(y.x*.012,y.y*.16))+.10*n(vec2(y.x*.05,y.y*.5));float t=mix(h1*smoothstep(od-.035,od+.035,tp*1.12-.06+(g-.5)*.05),h2,rd);c=mix(c,ink,t*(1.-st));}
 /* on paper it is a blue wash, on things a pale film that lifts them. A face turned square to us would fill with ink all at once, so its edge is let go */
 if(lit>0.){float I=clamp((z-lead)/w+.5,0.,1.)*clamp((lead+wd-z)/w+.5,0.,1.)*lit*w_;c=mix(mix(c,c*sky,I),mix(c,sky*1.02,.42*I),st);
  float q_=min(abs(z-lead),abs(z-lead-wd))/w;c=mix(c,ink,(1.-smoothstep(.5*d,.5*d+.9,q_))*step(j,.013)*smoothstep(.0003,.0007,length(vec2(gx,gy))*F.z)*w_*lit);}
 float m=1.;if(p<1.){float od=.60*(1.-clamp((z-T.x)/(T.y-T.x)*1.25,0.,1.))+.24*n(u*vec2(.005,.035))+.11*n(u*vec2(.03,.16))+.05*n(u*.02);m=smoothstep(od-.03,od+.03,p*1.1-.06+(g-.5)*.05);}
 o_=vec4(c,1.)*m*al;}`;
class Aisle extends Room{
 constructor(S){super(S,AF,'A L D H1 H2 R T F sky X hb pool amt lead wd lit p al d tp');if(S.flat)return;const gl=S.gl;gl.useProgram(this.P);gl.uniform1i(this.u.H1,3);gl.uniform1i(this.u.H2,4);gl.useProgram(S.P)}
 /* a small copy of what stands where, to tell a crate from the floor under a finger */
 also(t,I){const im=I[2],c=document.createElement('canvas'),w=c.width=Math.round(im.width/8),h=c.height=Math.round(im.height/24),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,im.height*2/3,im.width,im.height/3,0,0,w,h);t.hit=x.getImageData(0,0,w,h)}
 stands(v,m,x,y){const q=this.T[v]?.hit;if(!q)return false;const i=Math.floor((x-m.ex[0])/(m.ex[1]-m.ex[0])*q.width),j=Math.floor((y-m.ex[2])/(m.ex[3]-m.ex[2])*q.height);return i>=0&&j>=0&&i<q.width&&j<q.height&&q.data[(j*q.width+i)*4]>128}
 /* the distance along the floor that shows at a height of the frame */
 along(m,y){const e=m.eye,b=-(y-m.base[1]/2)/(m.base[0]/2)*m.K;return(e[1][1]*b-e[1][2])*-e[2][3]/Math.min(e[2][1]*b-e[2][2],-1e-4)}
 /* the two headlines as pictures: lines of text, left and top of the first line's box, size. Frame units, drawn at the screen's own sharpness */
 words(L,x,y,fs,k){if(this.S.flat)return;const S=this.S,q=k*S.d,ls=-.052*fs,lh=.84*fs;let W=0;const P=L.map(l=>l.map(s=>{const c=(this.mc??=document.createElement('canvas').getContext('2d'));c.font=`700 ${fs*q}px H`;let w=0;const X=[...s].map((g,i)=>{const o=w;w+=(i<s.length-1?c.measureText(g+s[i+1]).width-c.measureText(s[i+1]).width:c.measureText(g).width)+ls*q;return o});W=Math.max(W,w);const f=c.measureText('x');return{s,X,b:(lh*q+f.fontBoundingBoxAscent-f.fontBoundingBoxDescent)/2}})),pad=.08*fs,h=lh*2+.3*fs;
  this.hb=[x-pad,y-pad,W/q+2*pad,h+pad];this.H=P.map((l,i)=>{const c=document.createElement('canvas');c.width=Math.ceil(this.hb[2]*q);c.height=Math.ceil(this.hb[3]*q);const o=c.getContext('2d');o.font=`700 ${fs*q}px H`;o.fillStyle='#fff';l.forEach((r,j)=>[...r.s].forEach((g,n)=>o.fillText(g,r.X[n]+pad*q,pad*q+lh*q*j+r.b)));const t=this.H?.[i];if(t){S.up(t,c,1);return t}return S.tex(c,1)})}
 /* pool: three of [x, y, across, down], amt: how far each has run, tp: how much of the first headline is written, cut: nothing is painted below this line of the screen */
 draw(v,m,{f,lead=0,wd=.13,lit=0,p=1,al=1,pool,amt,tp=1,cut=1e5}){const S=this.S,t=this.T[v];if(!t||t.then||al<=.002||p<=.001||cut<=0)return;if(S.flat)return this.plain(t,m,f,lead,p*al,pool,amt,cut);const gl=S.gl,u=this.u,H=S.cv.height;gl.useProgram(this.P);[t.a,t.l,t.d,...this.H].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});
  gl.uniform2f(u.R,S.w,H/S.d);gl.uniform1f(u.d,S.d);gl.uniform2fv(u.T,m.t);gl.uniform3fv(u.F,f);gl.uniform4f(u.X,m.ex[0],m.ex[2],m.ex[1],m.ex[3]);gl.uniform4fv(u.hb,this.hb);gl.uniform4fv(u.pool,pool.flat());gl.uniform1fv(u.amt,amt);
  gl.uniform1f(u.lead,lead);gl.uniform1f(u.wd,wd);gl.uniform1f(u.lit,lit);gl.uniform1f(u.p,p);gl.uniform1f(u.al,al);gl.uniform1f(u.tp,tp);gl.uniform3f(u.sky,.725,.839,.918);
  const c=Math.min(H,Math.round(cut*S.d));gl.enable(gl.SCISSOR_TEST);gl.scissor(0,H-c,S.cv.width,c);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.SCISSOR_TEST);gl.activeTexture(gl.TEXTURE0);gl.useProgram(S.P)}
 /* without WebGL the pencil fades in, all over with the light or in a ring round what was found */
 plain(t,m,f,lead,a,pool,amt,cut){const c=this.S.c,B=[f[0]+m.ex[0]*f[2],f[1]+m.ex[2]*f[2],(m.ex[1]-m.ex[0])*f[2],(m.ex[3]-m.ex[2])*f[2]],k=Math.min(1,Math.max(0,(lead-m.t[0])/(m.t[1]-m.t[0])*1.4));c.save();c.beginPath();c.rect(0,0,this.S.w,Math.min(cut,this.S.h));c.clip();c.globalAlpha=a;c.drawImage(t.im[0],...B);if(k>0){c.globalAlpha=a*k;c.drawImage(t.im[1],...B)}
  pool.forEach(([x,y,rx,ry],i)=>{if(amt[i]<=0||k>=1)return;c.save();c.beginPath();c.ellipse(f[0]+x*f[2],f[1]+y*f[2],rx*f[2]*amt[i],ry*f[2]*amt[i],0,0,6.284);c.clip();c.globalAlpha=a;c.drawImage(t.im[1],...B);c.restore()});c.restore();c.globalAlpha=1}
}
