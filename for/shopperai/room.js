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
   float I=clamp((v_-el.x)/dv+.5,0.,1.)*clamp((el.y-v_)/dv+.5,0.,1.);c*=mix(vec3(1.),sky,.5*vis*I*lit);
   float ed=min(abs(v_-el.x),abs(v_-el.y))/dv;float ln=ok?vis*(1.-smoothstep(.8*d,.8*d+1.,ed)):0.;
   float f2=dot(q.xy,fw),v2=-q.z/max(f2,1e-4);ln=max(ln,(1.-smoothstep(.6,1.4,abs(k)))*step(j,1.1)*step(.0001,f2)*step(f2,lim)*step(el.x,v2)*step(v2,el.y));
   c=mix(c,vec3(.09,.04,.024),ln*lit);}}
 /* brushed on: far things first, in long dry strokes */
 float m=1.;if(p<1.){float od=.60*(1.-(t-T.x)/(T.y-T.x))+.24*n(u*vec2(.005,.035))+.11*n(u*vec2(.03,.16))+.05*n(u*.02);m=smoothstep(od-.03,od+.03,p*1.1-.06+(g-.5)*.05);}
 o_=vec4(c,1.)*m*al;}`;
class Room{
 constructor(S){this.S=S;this.v=null;this.T={};if(S.flat)return;const gl=S.gl,mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=this.P=gl.createProgram();
  gl.attachShader(P,mk(gl.VERTEX_SHADER,`#version 300 es
in vec2 q;void main(){gl_Position=vec4(q*2.-1.,0,1);}`));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,RF));gl.bindAttribLocation(P,gl.getAttribLocation(S.P,'q'),'q');gl.linkProgram(P);this.u={};for(const n of'A L D R B T F E C X M K W lead reach lit p al d el sky'.split(' '))this.u[n]=gl.getUniformLocation(P,n);gl.useProgram(P);gl.uniform1i(this.u.A,0);gl.uniform1i(this.u.L,1);gl.uniform1i(this.u.D,2);gl.useProgram(S.P)}
 /* v: wide or tall */
 load(v,dir){return this.T[v]??=(async()=>{const g=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>i.decode().then(()=>r(i),()=>r(i));i.onerror=()=>j(Error(u));i.src=u}),I=await Promise.all(['','_l','_d'].map(k=>g(`${dir}/${v}${k}.webp`))),S=this.S,t=S.flat?{im:I}:{a:S.tex(I[0],1),l:S.tex(I[1],1),d:S.tex(I[2])};t.at=performance.now();return this.T[v]=t})()}
 /* a point of the frame, dist ahead of us */
 world(m,x,y,dist){const e=m.eye,[w,h]=m.base,a=(x-w/2)/(w/2)*m.K,b=-(y-h/2)/(w/2)*m.K;return[0,1,2].map(i=>e[i][3]+(e[i][0]*a+e[i][1]*b-e[i][2])*dist)}
 /* f: [left, top, scale] of the frame on screen, C: the lens in the room */
 draw(v,m,{f,C,lead=-180,reach=0,lit=1,p=1,al=1,el=[.25,1.55]}){const S=this.S,t=this.T[v];if(!t||t.then||al<=.002||p<=.001)return;if(S.flat)return this.flat(t,m,f,lead,p*al,C);const gl=S.gl,u=this.u,e=m.eye;gl.useProgram(this.P);[t.a,t.l,t.d].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)});
  gl.uniform2f(u.R,S.w,S.cv.height/S.d);gl.uniform1f(u.d,S.d);gl.uniform2fv(u.B,m.base);gl.uniform2fv(u.T,m.t);gl.uniform3fv(u.F,f);gl.uniform3f(u.E,e[0][3],e[1][3],e[2][3]);gl.uniform3fv(u.C,C);gl.uniform4f(u.X,m.ex[0],m.ex[2],m.ex[1],m.ex[3]);gl.uniformMatrix3fv(u.M,false,[0,1,2].flatMap(c=>[0,1,2].map(r=>e[r][c])));
  gl.uniform1f(u.K,m.K);gl.uniform1f(u.W,m.wall);gl.uniform1f(u.lead,lead);gl.uniform1f(u.reach,reach);gl.uniform1f(u.lit,lit);gl.uniform1f(u.p,p);gl.uniform1f(u.al,al);gl.uniform2fv(u.el,el);gl.uniform3f(u.sky,.725,.839,.918);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.useProgram(S.P)}
 /* without WebGL the scan is a straight edge */
 flat(t,m,f,lead,a,C){const c=this.S.c,x=f[0]+m.ex[0]*f[2],y=f[1]+m.ex[2]*f[2],w=(m.ex[1]-m.ex[0])*f[2],h=(m.ex[3]-m.ex[2])*f[2];c.globalAlpha=a;c.drawImage(t.im[0],x,y,w,h);if(lead>-179){const k=Math.min(1,Math.max(0,(lead+75)/140));c.save();c.beginPath();c.rect(0,0,k*this.S.w,this.S.h);c.clip();c.drawImage(t.im[1],x,y,w,h);c.restore()}c.globalAlpha=1}
}
