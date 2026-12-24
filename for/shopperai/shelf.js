/* The same scan as in the store (room.js), on the page's own two shelves. Each food has a small map of how far back every point of it is, art/d,
   so the edge of the light bends over a jar or a peach the way it does over the crates. Everything is seen flat, from 24 degrees above, as the foods were drawn.
   Lengths are css pixels: x across, y back from the edge of the shelf, z up. */
const SF=`#version 300 es
precision highp float;in vec2 v;out vec4 o_;uniform sampler2D A,X,D;uniform vec4 B,K,P,H;uniform vec3 Y,lc,fc,sky;uniform vec2 el,fade;uniform float mode,known,f,l,sh,lw,sd,reach,lit,al,d;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),g=fract(q);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1,0)),g.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),g.x),g.y);}
/* how far back the thing we see at s is: the shelf, the wall behind it, or the food */
float edge;float back(vec2 s){return min(max(edge-s.y,0.)/H.z,P.z);}
float one(vec2 s){return texture(D,((s-B.xy)/B.zw-K.xy)/(K.zw-K.xy)).r;}
float deep(float q){return Y.y+(q*1.6-.3)*Y.z;}
/* how far the light is past the thing we see at s */
float past(vec2 s,float y){return P.x+(P.w-P.x)*(y-P.y)/(P.z-P.y)-s.x;}
void main(){vec2 s=B.xy+v*B.zw;edge=s.y<=H.x?H.x:s.y<=H.y?H.y:1e5;float g=h(floor(gl_FragCoord.xy/max(1.,d*.75))+sd),y,F,F0,x0,x1,y0,y1;vec2 ex=vec2(1,0),ey=vec2(0,1);bool food=mode>.5&&mode<1.5;
 if(known>=0.){y=P.z*9.;F=F0=x0=x1=y0=y1=known>.5?99.:-99.;}
 else if(food){float q=one(s);vec2 e=1.2*(K.zw-K.xy)*B.zw/vec2(textureSize(D,0));float m=(q*2.+one(s+ex*e)+one(s-ex*e)+one(s+ey*e)+one(s-ey*e))/6.;y=deep(m);F=past(s,y);F0=past(s,deep(q));x0=past(s-ex,deep(one(s-ex)));x1=past(s+ex,deep(one(s+ex)));y0=past(s-ey,deep(one(s-ey)));y1=past(s+ey,deep(one(s+ey)));}
 else{y=back(s);F=F0=past(s,y);x0=F+1.;x1=F-1.;y0=past(s-ey,back(s-ey));y1=past(s+ey,back(s+ey));}
 float w=max(length(vec2(x1-x0,y1-y0)*.5),.35),k=F/w,j=max(max(abs(x1-F0),abs(x0-F0)),max(abs(y1-F0),abs(y0-F0))),r=clamp(k+.5,0.,1.);vec4 b=vec4(0);
 if(mode>.5){vec4 c=texture(A,v);vec2 e_=min(v,1.-v);float m=smoothstep(.006,.018,min(e_.x,e_.y)),q=clamp(v.y,.01,.99),ln=texture(X,vec2(v.x,q/3.)).r;
  if(lw>0.){for(int i=0;i<12;i++){float t=float(i)*.5236,z=i%2==0?1.:.55;vec2 p=v+vec2(cos(t),sin(t))*z*lw/B.zw;ln=max(ln,texture(X,vec2(p.x,clamp(p.y,.01,.99)/3.)).r);}ln=min(1.,ln*1.25)*(.86+.14*n(v*B.zw*.35));}
  vec4 dr=mix(vec4(fc,1.)*c.a*f,vec4(lc,1.),clamp(l*ln*m*(.80+.34*g),0.,1.));b=mode>1.5?dr*r:mix(c,dr,r);
  float S=texture(X,vec2(v.x,(q+2.)/3.)).r*m*sh*(.54+.17*g)*mix(1.,.35,r)*(1.-b.a);b+=vec4(vec3(.13,.085,.05)*S,S);}
 /* the sheet of light itself, where our line of sight goes through it before it lands on something */
 float den=P.w-P.x;den=abs(den)<.5?.5:den;float ys=P.y+(s.x-P.x)*(P.z-P.y)/den,zs=(-s.y-ys*H.z)/H.w,fr=length(vec2(s.x-P.x,ys-P.y)),V=(Y.x-zs)/max(fr,1e-3),dv=max(fwidth(V),1e-5);
 float vis=step(P.y,ys)*step(ys,y+.5)*step(fr,reach),I=dv<.35?clamp((V-el.x)/dv+.5,0.,1.)*clamp((el.y-V)/dv+.5,0.,1.):step(el.x,V)*step(V,el.y),T=vis*I*lit*.5;
 float ed=min(abs(V-el.x),abs(V-el.y))/dv,ln=fr>4.&&dv<.35?vis*(1.-smoothstep(.8*d,.8*d+1.,ed)):0.;
 float f2=length(vec2(s.x-P.x,y-P.y)),v2=(Y.x-(-s.y-y*H.z)/H.w)/f2;ln=max(ln,(1.-smoothstep(.6,1.4,abs(k)))*step(j,9.)*step(f2,reach)*step(el.x,v2)*step(v2,el.y));ln*=lit*smoothstep(fade.x,fade.y,s.y);
 vec3 ink=vec3(.09,.04,.024);
 if(mode<.5){b=vec4(vec3(.9922,.9843,.9333)*sky,1.)*T;b=mix(b,vec4(ink,1.),ln);}
 else if(mode<1.5){float a=smoothstep(.5,.95,b.a);b.rgb*=mix(vec3(1.),sky,T*a);b.rgb=mix(b.rgb,ink*b.a,ln*a);}
 else b.rgb*=mix(vec3(1.),sky,T);
 o_=b*al;}`;
class Shelf{
 constructor(S,dir){this.S=S;this.dir=dir;this.D={};const gl=S.gl,mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=this.P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,VS));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,SF));gl.bindAttribLocation(P,gl.getAttribLocation(S.P,'q'),'q');gl.linkProgram(P);
  this.u={};for(const n of'R B C a A X D K P H Y lc fc sky el fade mode known f l sh lw sd reach lit al d'.split(' '))this.u[n]=gl.getUniformLocation(P,n);gl.useProgram(P);gl.uniform1i(this.u.A,0);gl.uniform1i(this.u.X,1);gl.uniform1i(this.u.D,2);gl.uniform3f(this.u.sky,.725,.839,.918);gl.useProgram(S.P)}
 load(n){return this.D[n]??=new Promise(r=>{const i=new Image;i.onload=()=>r(this.D[n]=this.S.tex(i));i.onerror=()=>r(this.D[n]=null);i.src=`${this.dir}/${n}.webp`})}
 has(n){const t=this.D[n];return t&&!t.then}
 /* the light for this frame. x: the lens across, y: how far in front of the shelf it hangs, back: how deep the shelf is, wall: where the light meets the back wall, top: the lens above the top of the screen, rows: the edges of the two shelves, el: the lower edge of the light, as a slope */
 set(L){this.L=L;const s=Math.sin(24*Math.PI/180),c=Math.cos(24*Math.PI/180);this.s=s;this.c=c;L.z=(L.top-L.y*s)/c;const x0=this.at(0,L.rest)-L.x;L.el=[-1,(L.z+L.foot/c)/Math.hypot(x0,L.y)]}
 at(y,w=this.L.wall){const L=this.L;return L.x+(w-L.x)*(y-L.y)/(L.back-L.y)}
 go(m,o,known=-1){const S=this.S,gl=S.gl,u=this.u,L=this.L;gl.useProgram(this.P);gl.uniform2f(u.R,S.w,S.h);gl.uniform1f(u.d,S.d);gl.uniform4f(u.P,L.x,L.y,L.back,L.wall);gl.uniform4f(u.H,...L.rows,this.s,this.c);gl.uniform2fv(u.el,L.el);gl.uniform2fv(u.fade,L.fade);gl.uniform1f(u.reach,L.reach);gl.uniform1f(u.lit,L.lit);gl.uniform1f(u.mode,m);gl.uniform1f(u.known,known);
  const[x,y,w,h]=o.box;gl.uniform4f(u.B,x,y,w,h);gl.uniform2f(u.C,x+w/2,y+h/2);gl.uniform1f(u.a,0);gl.uniform1f(u.al,o.al??1);gl.uniform1f(u.sd,o.sd||0);gl.uniform3f(u.Y,L.z,o.front||0,o.w||1);
  if(m){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.tex.a);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.tex.x);if(m<2){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.D[o.n])}gl.uniform4fv(u.K,o.K);gl.uniform1f(u.f,o.f);gl.uniform1f(u.l,o.l);gl.uniform1f(u.sh,o.sh);gl.uniform1f(u.lw,o.lw||0);gl.uniform3fv(u.lc,o.lc);gl.uniform3fv(u.fc,o.fc)}
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.useProgram(S.P)}
 /* the strip of the screen the light is in, from the lens to where it lands on anything between y0 and y1 */
 strip(y0,y1){const a=this.at(y0),b=this.at(y1),lo=Math.min(a,b)-3,hi=Math.max(a,b)+3;return{lo,hi,l:Math.min(lo,this.L.x-3),r:Math.max(hi,this.L.x+3)}}
 wall(){const L=this.L;if(L.lit<=.002||L.reach<=1)return;const s=this.strip(0,L.back),l=Math.max(0,s.l),r=Math.min(this.S.w,s.r);if(r>l)this.go(0,{box:[l,0,r-l,this.S.h]})}
 /* only a food the edge of the light runs over needs its map. One further along is all read or all untouched, and out of the light the usual brush will do: then this says no */
 food(o){const[x,,w]=o.box;if(x>this.S.w||x+w<0)return true;const s=o.drawn?this.strip(0,this.L.back):this.strip(o.front-.3*o.w,o.front+1.3*o.w),k=x+w<s.lo?1:x>s.hi?0:-1;if(k>=0&&(x+w<s.l||x>s.r||this.L.lit<=.002))return false;if(o.al>.002)this.go(o.drawn?2:1,o,k);return true}
}
