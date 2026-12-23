/* The painting behind the page. Every grocery is a picture with three maps: the pencil drawing, the order the brush went, and its shadow.
   p is how much of it is painted, l how much of the pencil shows. Something missing is a place nobody has painted yet. */
const VS=`#version 300 es
in vec2 q;uniform vec2 R;uniform vec4 B;uniform vec2 C;uniform float a;out vec2 v;
void main(){v=q;vec2 p=B.xy+q*B.zw-C;float c=cos(a),s=sin(a);p=mat2(c,s,-s,c)*p+C;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,X;uniform float p,l,lp,f,sh,sd,tx,al,px,lw;uniform vec3 lc,fc;uniform vec4 mu;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),g=fract(q);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1,0)),g.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),g.x),g.y);}
void main(){vec2 F=gl_FragCoord.xy;float g=h(floor(F/px)+sd);vec4 c=texture(A,v);float od,ln,s;
 if(tx>.5){ln=0.;s=0.;vec2 w=v*mu.xy;od=clamp(.80*(v.x*.86+v.y*.14)+.16*n(vec2(w.x*.012,w.y*.16)+sd)+.10*n(vec2(w.x*.05,w.y*.5)),0.,1.);c=vec4(lc*c.a,c.a);}
 else{vec2 e_=min(v,1.-v);float w=smoothstep(.006,.018,min(e_.x,e_.y)),y=clamp(v.y,.01,.99);ln=texture(X,vec2(v.x,y/3.)).r;
  if(lw>0.){for(int i=0;i<12;i++){float t=float(i)*.5236,r=i%2==0?1.:.55;vec2 q=v+vec2(cos(t),sin(t))*r*lw/mu.xy;ln=max(ln,texture(X,vec2(q.x,clamp(q.y,.01,.99)/3.)).r);}ln=min(1.,ln*1.25)*(.86+.14*n(v*mu.xy*.35));}
  ln*=w;od=texture(X,vec2(v.x,(y+1.)/3.)).r;s=texture(X,vec2(v.x,(y+2.)/3.)).r*w;}
 float e=p*1.12-.06,k=smoothstep(od-.035,od+.035,e+(g-.5)*.05);
 float wet=(1.-smoothstep(0.,.10,e-od))*k*step(p,.999)*step(.001,p);
 vec4 pt=vec4(c.rgb*(1.-.16*wet),c.a)*k, pf=vec4(fc,1.)*c.a*f*(1.-k);vec4 b=pt+pf;
 float lk=l*ln*smoothstep(-.02,.05,lp*1.08-od)*(.80+.34*g);b=mix(b,vec4(lc,1.),clamp(lk,0.,1.)*(tx>.5?0.:1.));
 float S=s*sh*(.54+.17*g);S=S*(1.-b.a);b+=vec4(vec3(.13,.085,.05)*S,S);
 o=b*al;}`;
class Stage{
 constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:location.search.includes('still')});if(!gl)throw Error('no webgl2');
  const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=this.P=gl.createProgram();gl.attachShader(P,mk(gl.VERTEX_SHADER,VS));gl.attachShader(P,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  this.u={};for(const n of'R B C a A X p l lp f sh sd tx al px lw lc fc mu'.split(' '))this.u[n]=gl.getUniformLocation(P,n);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);const q=gl.getAttribLocation(P,'q');gl.enableVertexAttribArray(q);gl.vertexAttribPointer(q,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(this.u.A,0);gl.uniform1i(this.u.X,1);this.an=gl.getExtension('EXT_texture_filter_anisotropic');this.T={};this.blank=this.tex(new ImageData(1,1));this.size()}
 tex(im,mip){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);this.up(t,im,mip);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t}
 up(t,im,mip){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(this.an)gl.texParameterf(gl.TEXTURE_2D,this.an.TEXTURE_MAX_ANISOTROPY_EXT,4)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)}
 load(n,dir){return this.T[n]??=(async()=>{const g=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>i.decode().then(()=>r(i),()=>r(i));i.onerror=()=>j(Error(u));i.src=u}),[a,x]=await Promise.all([g(`${dir}/${n}.webp`),g(`${dir}/${n}_x.webp`)]);const c=document.createElement('canvas');c.width=60;c.height=Math.max(1,Math.round(60*a.height/a.width));const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(a,0,0,c.width,c.height);
   const t={a:this.tex(a,1),x:this.tex(x,1),hit:k.getImageData(0,0,c.width,c.height)};this.T[n]=t;return t})()}
 size(w=this.cv.clientWidth,h=this.cv.clientHeight,d=Math.min(2,devicePixelRatio||1)){this.w=w;this.h=h;this.d=d;this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d);this.gl.viewport(0,0,this.cv.width,this.cv.height)}
 begin(){const gl=this.gl;gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(this.u.R,this.w,this.h);gl.uniform1f(this.u.px,Math.max(1,this.d*.75))}
 /* s: tex, box [x,y,w,h] css px, turn point cx cy, a angle, p paint, l line, lp line drawn, f paper, sh shadow, lc fc colors 0..1 */
 draw(s){const gl=this.gl,u=this.u,t=s.tex;if(!t||t.then||s.al<=.002)return;const[x,y,w,h]=s.box;if(x>this.w+w||y>this.h+h||x+w<-w||y+h<-h)return;
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.a);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.x||this.blank);gl.uniform4f(u.B,x,y,w,h);gl.uniform2f(u.C,s.cx??x+w/2,s.cy??y+h/2);gl.uniform1f(u.a,s.a||0);
  gl.uniform1f(u.p,s.p??1);gl.uniform1f(u.l,s.l??0);gl.uniform1f(u.lp,s.lp??1);gl.uniform1f(u.f,s.f??0);gl.uniform1f(u.sh,s.sh??1);gl.uniform1f(u.sd,s.sd||0);gl.uniform1f(u.lw,s.lw||0);gl.uniform1f(u.tx,s.text?1:0);gl.uniform1f(u.al,s.al??1);gl.uniform3fv(u.lc,s.lc||[.09,.04,.02]);gl.uniform3fv(u.fc,s.fc||[.992,.984,.933]);gl.uniform4f(u.mu,w,h,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
}

/* The same stage on a plain canvas, for a browser that has no WebGL. Paint fades in here instead of being brushed on. */
class Flat{
 constructor(cv){this.c=cv.getContext('2d');if(!this.c){const n=cv.cloneNode();cv.replaceWith(n);cv=n;this.c=cv.getContext('2d')}this.cv=cv;this.T={};this.flat=true;this.size()}
 tex(im){return{im,tint:{}}} up(t,im){t.im=im;t.tint={}}
 size(w=this.cv.clientWidth,h=this.cv.clientHeight,d=Math.min(1.5,devicePixelRatio||1)){this.w=w;this.h=h;this.d=d;this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d)}
 begin(){this.c.setTransform(this.d,0,0,this.d,0,0);this.c.clearRect(0,0,this.w,this.h)}
 load(n,dir){return this.T[n]??=(async()=>{const g=async u=>{const i=new Image;i.src=u;await i.decode();return i},[a,x]=await Promise.all([g(`${dir}/${n}.webp`),g(`${dir}/${n}_x.webp`)]),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=Math.max(1,h);return[c,c.getContext('2d',{willReadFrequently:true})]};
   const third=k=>{const h=Math.round(x.height/3),[c,q]=mk(x.width,h);q.drawImage(x,0,k*h,x.width,h,0,0,x.width,h);const d=q.getImageData(0,0,x.width,h),p=d.data;for(let i=0;i<p.length;i+=4){const y=i/4/x.width;p[i+3]=y<2||y>h-3?0:p[i];p[i]=p[i+1]=p[i+2]=0}q.putImageData(d,0,0);return c};
   const[hc,hq]=mk(60,Math.round(60*a.height/a.width));hq.drawImage(a,0,0,hc.width,hc.height);return this.T[n]={a:{im:a},ln:third(0),sh:third(2),hit:hq.getImageData(0,0,hc.width,hc.height),tint:{}}})()}
 dye(t,k,im,col){const g=k==='t'?1:17,v=col.map(q=>Math.round(q*255/g)*g),key=k+v;return t.tint[key]??=(()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const q=c.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='source-in';q.fillStyle=`rgb(${v})`;q.fillRect(0,0,c.width,c.height);return c})()}
 draw(s){const c=this.c,t=s.tex,al=s.al??1;if(!t||t.then||al<=.002)return;const[x,y,w,h]=s.box;if(x>this.w+w||y>this.h+h||x+w<-w||y+h<-h)return;const put=(im,a)=>{if(a>.004){c.globalAlpha=Math.min(1,a);c.drawImage(im,x-s_.x,y-s_.y,w,h)}},s_={x:s.cx??x+w/2,y:s.cy??y+h/2},p=s.p??1;
  c.save();c.translate(s_.x,s_.y);c.rotate(s.a||0);if(s.text)put(this.dye(t.a,'t',t.a.im,s.lc||[.09,.04,.02]),al*p);else{put(t.sh,al*(s.sh??1)*.6);if(p<1&&s.f)put(this.dye(t,'f',t.a.im,s.fc||[.992,.984,.933]),al*s.f);put(t.a.im,al*p);if(s.l>.01)put(this.dye(t,'l',t.ln,s.lc||[.09,.04,.02]),al*s.l*(s.lp??1)*(s.lw?1:.85))}c.restore();c.globalAlpha=1}
}
const stage=cv=>{try{return new Stage(cv)}catch(e){return new Flat(cv)}};
