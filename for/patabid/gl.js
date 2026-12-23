// Draws the building two ways from one model: as ink, live, and as the dusk photographs pinned onto it. app.js says where the camera is and what has been counted.
(function () {
  const VS = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
  layout(location=2) in vec3 iA; layout(location=3) in vec3 iB; layout(location=4) in uint iId; layout(location=5) in uvec4 iK; layout(location=6) in uvec2 iG;
  uniform mat4 uVP; uniform float uFl[5]; uniform float uPx; uniform vec3 uPart[10]; uniform vec4 uPiv[10]; uniform vec4 uSys; uniform float uSite, uPartOn, uPorch; uniform vec3 uFwd, uEye;
  out vec3 vW; out vec2 vUV; flat out uint vId; flat out uvec4 vK; flat out uint vFace; flat out vec2 vFine; flat out uint vG; flat out uint vR;
  void main(){
    vec3 a=iA/400., b=iB/400., p=aP, n=aN; uint k=iK.x;
    if(k==1u){p=p.zxy;n=n.zxy;} else if(k==2u){p=p.yzx;n=n.yzx;}
    vW=mix(a,b,p); vec3 q=vW; uint s=iK.w; if(iK.y<5u) q.z+=uFl[iK.y]; if(s>=16u){ vec4 v=uPiv[s-16u]; q=v.xyz+(q-v.xyz)*v.w+uPart[s-16u]; }
    vec3 sz=b-a; float mn=min(sz.x,min(sz.y,sz.z)), mx=max(sz.x,max(sz.y,sz.z)), md=sz.x+sz.y+sz.z-mn-mx; gl_Position=uVP*vec4(q,1); if(uPorch>.5&&a.y<-2.&&a.y>-4.&&a.x>.5&&b.x<13.) gl_Position=vec4(3.,3.,3.,1.);   // the door canopy steps aside while the camera comes down past it
    if(all(greaterThan(uEye,a-.07))&&all(lessThan(uEye,b+.07))) gl_Position=vec4(3.,3.,3.,1.);   // a wall is not drawn in the instant the camera passes through it
    vFine=vec2(md,mx)/(max(dot(q-uEye,uFwd),.05)*uPx); vUV=aP.xy; vId=iId; vK=iK; vG=iG.x; vR=iG.y>0u&&dot(n,vec3(1))>.5?iG.y-1u:iK.z;
    vFace=k>0u?(abs(aN.z)>.5?(aN.z>0.?1u:0u):6u):(n.z>.5?1u:n.z<-.5?0u:n.x>.5?2u:n.x<-.5?3u:n.y>.5?4u:5u);
  }`;
  const FS = `#version 300 es
  precision highp float; precision highp int;
  in vec3 vW; in vec2 vUV; flat in uint vId; flat in uvec4 vK; flat in uint vFace; flat in vec2 vFine; flat in uint vG; flat in uint vR;
  uniform float uCut[5]; uniform vec4 uSys; uniform float uSite, uPartOn, uCount, uExit, uSolo, uSec, uLamp, uBase; uniform vec4 uRow; uniform vec4 uEmpty;
  layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){
    uint s=vK.w, f=vK.y; float dl=vW.z-float(f)*4.1; if(s<16u&&vW.y<uSec) discard; if(s==1u&&vW.x/60.>uLamp) discard; if(s==7u){ float r=float(vK.z); if(r==uEmpty.x||r==uEmpty.y||r==uEmpty.z) discard; } if(f<4u&&s<9u&&(dl<uBase||(vW.x+.3)/60.6>uRow[f])) discard;
    if(s==8u&&vFace==0u) discard; if(s==9u){ if((vW.x+31.)/132.>uSite) discard; }
    else if(s==0u||(s>5u&&s<9u)){ if(f<4u ? dl>uCut[f]||(s==7u&&uCut[f]<.7) : (vW.x+1.)/62.>uCut[4]) discard; }
    else if(s==2u){ if(vW.x/60.>uSys.x) discard; } else if(s==3u){ if((vW.z-float(f)*4.1)/4.1>uSys.y-.002) discard; } else if(s==4u){ if(1.-vW.x/60.>uSys.z) discard; }
    else if(s==5u){ if(uExit<.5) discard; } else if(s>=16u){ if(uPartOn<.5) discard; } else if(s==1u&&abs(float(vId)-uSolo)<.5) discard;
    bool cut=!gl_FrontFacing&&s!=1u&&s<16u; uint cls=cut?7u:vFace;
    float shade=vFace==1u?0.:vFace==0u?.55:vFace==5u?.18:vFace==4u?.3:vFace==6u?.2+.35*vUV.x:.42;
    float fine=clamp((vFine.x-.35)/2.2,0.,1.); if(s==1u) fine=max(fine,.55); 
    o0=vec4(float(vId>>8u)/255.,float(vId&255u)/255.,float(cls)/255.,float(vR)/255.); o1=vec4(fine,float(s)/255.,shade,float(f)/255.);
  }`;
  const QS = `#version 300 es
  void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); gl_Position=vec4(p*2.-1.,0,1); }`;
  const CS = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  uniform sampler2D g0,g1,gz,fA,fB,uRoom; uniform vec2 uG,uC; uniform float uNear,uFar,uMix,uPh,uTime,uCount,uTint,uShade,uFog,uFocus,uLit,uDpr; uniform vec3 uEye,uR,uU,uN,uPen; uniform vec4 uT; uniform vec4 uLens; uniform float uAny; uniform vec4 uClear; uniform float uCl,uBar,uGone; uniform vec4 uWin;
  uniform mat3 aM,bM; uniform vec3 aE,bE; uniform vec4 aT,bT; uniform vec4 uHi; out vec4 o;
  const vec3 PAPER=vec3(.906,.906,.89), INK=vec3(.075,.088,.11), LAMP=vec3(1.1,.965,.66), PEN=vec3(.925,.37,.07);
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float lz(float d){return uNear*uFar/(uFar-d*(uFar-uNear));}
  vec2 pin(vec3 w,mat3 M,vec3 e,vec4 t){ vec3 v=(w-e)*M; vec2 q=(v.xy/max(v.z,.001)-t.zw)/t.xy; return v.z<=0.?vec2(9.):vec2(.5+q.x*.5,.5-q.y*.5); }
  // was the building (or a unit on its roof) in the way when this photograph was taken?
  float box(vec3 e,vec3 d,vec3 a,vec3 b){ vec3 p=(a-e)/d,q=(b-e)/d,n=min(p,q),f=max(p,q); float t0=max(n.x,max(n.y,n.z)),t1=min(f.x,min(f.y,f.z)); return step(t0,t1)*step(0.,t1)*step(t0,.999); }
  float hid(vec3 w,vec3 e){ vec3 d=w-e+1e-5; return min(1.,box(e,d,vec3(-.3,-.32,-.1),vec3(60.35,17.3,17.24))+box(e,d,vec3(8.9,4.8,16),vec3(14.1,9.1,18.8))+box(e,d,vec3(20.9,4.8,16),vec3(24.5,9.1,18.8))+box(e,d,vec3(32.9,4.8,16),vec3(39.1,9.1,18.8))+box(e,d,vec3(46.9,4.8,16),vec3(51.1,9.1,18.8))); }
  // for a point indoors: did a window bar, a floor edge or a column cover it in this photograph?
  float per(float a,float b,float w,float c,float n){ return step(.5,floor((max(a,b)+w-c)/n)-floor((min(a,b)-w-c)/n)); }
  float bars(vec3 w,vec3 e){ if(w.y<.05||w.x<0.||w.x>60.) return 0.; vec3 d=w-e; float o=0.;
    if(e.y<-.17){ vec3 a=e+d*((-.17-e.y)/d.y),b=e+d*((.02-e.y)/d.y); o+=per(a.x,b.x,.047,0.,1.5)+per(a.x,b.x,.072,0.,6.)+per(a.z,b.z,.04,1.045,4.1)+per(a.z,b.z,.04,3.025,4.1)+per(a.z,b.z,.31,-.2,4.1); }
    if(e.y<.55&&w.y>1.01){ vec3 a=e+d*((.55-e.y)/d.y),b=e+d*((1.-e.y)/d.y); o+=per(a.x,b.x,.235,0.,6.); } return min(o,1.); }
  vec3 photo(vec2 ndc,float z,bool hit){
    vec3 ray=uN+uR*(uT.z+ndc.x*uT.x)+uU*(uT.w+ndc.y*uT.y); vec3 w=uEye+ray*z;
    if(!hit){ float t=(uEye.z+.1)/-ray.z; if(ray.z<0.&&t<900.) w=uEye+ray*t; else { w=uEye+ray*4000.; float q=(-1.-uEye.y)/ray.y; vec3 c=uEye+ray*q; if(q>0.&&c.z<13.&&((c.x>-30.&&c.x<-3.)||(c.x>62.&&c.x<100.))) w=c; } }
    vec2 a=pin(w,aM,aE,aT),b=pin(w,bM,bE,bT); vec2 lo=vec2(.001),hi=vec2(.999); float ia=step(abs(a.x-.5),.5)*step(abs(a.y-.5),.5), ib=step(abs(b.x-.5),.5)*step(abs(b.y-.5),.5); float m=uMix; if(!hit){ float ha=hid(w,aE),hb=hid(w,bE); if(ha>.5&&hb<.5)m=1.; if(hb>.5&&ha<.5)m=0.; } else { float ha=bars(w,aE),hb=bars(w,bE); if(ha*hb>.5){ vec3 v=w+vec3(0,0,.2); ha=bars(v,aE);hb=bars(v,bE); if(ha*hb>.5){v=w+vec3(.24,0,-.2);ha=bars(v,aE);hb=bars(v,bE);} w=v; a=pin(w,aM,aE,aT);b=pin(w,bM,bE,bT); } if(ha>.5&&hb<.5)m=1.; if(hb>.5&&ha<.5)m=0.; } if(ia<.5&&ib>.5)m=1.; if(ib<.5&&ia>.5)m=0.;
    vec3 A=texture(fA,clamp(a,lo,hi)).rgb,B=texture(fB,clamp(b,lo,hi)).rgb; return mix(A,B,m);
  }
  vec3 tone(float s){ return s<1.5?PEN:s<2.5?vec3(.27,.42,.66):s<3.5?vec3(.2,.5,.42):s<4.5?vec3(.78,.24,.2):vec3(.8,.16,.12); }
  vec3 ink(ivec2 c){
    vec2 cq=vec2(float(c.x),uG.y-float(c.y))/uG*uC/uDpr; vec2 cd=max(uClear.xy-cq,cq-uClear.zw)/vec2(26.,20.); float clr=uCl*(1.-smoothstep(0.,1.,length(max(cd,0.))));
    float bar=uBar>0.?1.-smoothstep(uBar*.72,uBar*1.7,cq.y):0.;   // the drawing thins out behind the menu
    vec4 a=texelFetch(g0,c,0),b=texelFetch(g1,c,0); float z=texelFetch(gz,c,0).r; bool hit=z<1.; float zc=lz(z);
    vec2 fc=vec2(c)/uDpr; float grain=(vn(fc*.7)-.5)*.018+(vn(fc*.09)-.5)*.012; vec3 col=PAPER*(1.+grain); if(cq.x<uWin.x||cq.y<uWin.y||cq.x>uWin.z||cq.y>uWin.w) return col;
    float s=floor(b.g*255.+.5), id=floor(a.r*255.+.5)*256.+floor(a.g*255.+.5), cls=floor(a.b*255.+.5), room=floor(a.a*255.+.5);
    float foc=uFocus>0.?exp(-pow(max(abs(zc-uFocus)-uFog*.12,0.)/uFog,2.)):1.; float dim=uFocus>0.?mix(.13*(1.-uGone),1.,foc):1.;
    if(hit){
      if(cls==7.) col=mix(col,INK,.86*dim*(1.-.9*bar)); else {
        float lit=room<250.?texelFetch(uRoom,ivec2(int(room),0),0).r:0.; if(s!=9.) col*=1.-b.b*uShade*dim;
        if(s==0.||(s>5.&&s<9.)) col=mix(col,col*LAMP,lit*uTint*(1.-.35*b.b)*(s==7.?.62:s==8.?1.15:1.));
        if(s==1.){ bool got=id-50000.<uCount; col=got?PEN:mix(col,PAPER*1.05,.6); }
        else if(s>1.&&s<6.) col=mix(mix(tone(s),PAPER,.12)*(1.-b.b*.42),PAPER,bar*.8);
        else if(s>=16.) col=PAPER*(1.07-b.b*.34)*(1.+grain);
        if(s==1.) col=mix(col,PAPER*mix(vec3(1.),LAMP,.35),max(clr*.97,bar*.93));   // no bright light behind a paragraph
        if(s>=uHi.x-.5&&s<=uHi.y+.5) col=mix(col,PEN*(1.08-b.b*.5),uHi.z);
      }
    }
    if(hit&&s!=9.&&s<16.) col=mix(PAPER*(1.+grain),col,mix((uFog<2.?.1:.22)*(1.-uGone),1.,foc));
    // the pen: a line wherever two different faces meet
    float e=0.; ivec2 D[4]=ivec2[4](ivec2(1,0),ivec2(0,-1),ivec2(-1,0),ivec2(0,1)); float zn=zc,fi=hit?b.r:0.,ss=s,jump=0.;
    for(int i=0;i<4;i++){ ivec2 q=clamp(c+D[i],ivec2(0),ivec2(uG)-1); vec4 a2=texelFetch(g0,q,0); bool d=any(greaterThan(abs(a2.rgb-a.rgb),vec3(.0019))); if(!d) continue; float z2=lz(texelFetch(gz,q,0).r); vec4 b2=texelFetch(g1,q,0);
      float w=i<2?1.:.5; bool other=z2<zn; if(other){zn=z2;fi=b2.r;ss=floor(b2.g*255.+.5);} else if(abs(z2-zc)<.02*zc) fi=max(fi,b2.r); jump=max(jump,abs(z2-zc)/max(min(z2,zc),.1)); e=max(e,w); }
    if(e>0.){ float foc2=uFocus>0.?exp(-pow(max(abs(zn-uFocus)-uFog*.12,0.)/uFog,2.)):1.; float k=mix(.1*(1.-uGone),1.,foc2)*mix(.12,1.,fi)*(.62+.38*smoothstep(.01,.08,jump)); if(ss==9.)k*=.5; vec3 lc=INK; if(ss>1.5&&ss<5.5) lc=tone(ss)*.45; col=mix(col,lc,clamp(e*k*.9,0.,1.)*(1.-.97*clr)*(1.-.9*bar)); }
    return mix(col,PAPER*(1.+grain),clr*(hit&&ss>1.5&&ss<5.5?.96:0.));
  }
  void main(){
    vec2 px=gl_FragCoord.xy, ndc=px/uC*2.-1.; vec2 s=uG/uC; vec2 cp=vec2(px.x,uC.y-px.y)/uDpr; float dl=length(cp-uLens.xy)-uLens.z; float m=uPh>=1.?0.:uPh<=0.?1.:0.; if(uAny>.5) m=1.-smoothstep(-.6,.6,dl);
    vec3 P=vec3(0),K=vec3(0);
    if(m<1.){ ivec2 c=ivec2(px*s); float z=texelFetch(gz,c,0).r; P=photo(ndc,lz(z),z<1.); float l=dot(P,vec3(.33)); if(uBar>0.){ P*=1.-.74*smoothstep(.16,.62,l)*(1.-smoothstep(uBar*.6,uBar*2.1,cp.y)); l=dot(P,vec3(.33)); }   // bright ceilings dim behind the menu, the sky is left alone
      P+=(h(px+fract(uTime)*91.7)-.5)*(.035+.055*l*(1.-l)*2.); }
    if(m>0.){ if(s.x>1.4){ ivec2 c=ivec2(floor(px-.5)*s); K=(ink(c)+ink(c+ivec2(1,0))+ink(c+ivec2(0,1))+ink(c+ivec2(1,1)))*.25; } else K=ink(ivec2(px*s)); }
    vec3 col=mix(P,K,m); if(uAny>.5&&uLens.w>0.) col=mix(col,vec3(1),(1.-smoothstep(.6,1.6,abs(dl)))*uLens.w); o=vec4(col,1);
  }`;
  const TV = `#version 300 es
  precision highp float; precision highp int; layout(location=0) in vec3 aP; layout(location=1) in vec4 aI; uniform mat4 uVP; uniform vec3 uOff; uniform vec4 uPv; flat out vec4 v; void main(){ v=aI; gl_Position=uVP*vec4(uPv.xyz+(aP-uPv.xyz)*uPv.w+uOff,1); }`;
  const TF = `#version 300 es
  precision highp float; precision highp int; flat in vec4 v; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; void main(){ uint id=uint(v.x+.5); o0=vec4(float(id>>8u)/255.,float(id&255u)/255.,v.y/255.,1.); o1=vec4(.8,v.z/255.,v.w,0.); }`;
  window.Engine = function (cv, bin, extra) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s.replace(/^\s+/, '')); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, nm); } return { p, u }; };
    const G = prog(VS, FS), C = prog(QS, CS), T = prog(TV, TF);
    // unit box and unit round bar
    const bx = [], cy = [], face = (o, q, n) => [0, 1, 2, 0, 2, 3].forEach(i => o.push(...q[i], ...n));
    face(bx, [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]], [0, 0, -1]); face(bx, [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [0, 0, 1]); face(bx, [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [1, 0, 0]); face(bx, [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]], [-1, 0, 0]); face(bx, [[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1]], [0, 1, 0]); face(bx, [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [0, -1, 0]);
    const NS = 14, cp = (i, z) => { const a = i / NS * 6.283185; return [.5 + .5 * Math.cos(a), .5 + .5 * Math.sin(a), z]; };
    for (let i = 0; i < NS; i++) { const a = cp(i, 0), b = cp(i + 1, 0), c = cp(i + 1, 1), d = cp(i, 1), m = (i + .5) / NS * 6.283185; face(cy, [a, b, c, d], [Math.cos(m), Math.sin(m), 0]); cy.push(...cp(i, 1), 0, 0, 1, ...cp(i + 1, 1), 0, 0, 1, .5, .5, 1, 0, 0, 1, ...cp(i + 1, 0), 0, 0, -1, ...cp(i, 0), 0, 0, -1, .5, .5, 0, 0, 0, -1); }
    const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
    const ST = 20, n = bin.byteLength / ST, src = new Uint8Array(bin), dv = new DataView(bin), B = [], Y = []; for (let i = 0; i < n; i++) (dv.getUint8(i * ST + 14) ? Y : B).push(i);
    const pack = l => { const o = new Uint8Array(l.length * ST); l.forEach((i, j) => o.set(src.subarray(i * ST, i * ST + ST), j * ST)); return o; };
    const vao = (mesh, l) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(new Float32Array(mesh)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      buf(pack(l)); [[2, 0], [3, 6]].forEach(([a, o]) => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.SHORT, false, ST, o); gl.vertexAttribDivisor(a, 1); }); gl.enableVertexAttribArray(4); gl.vertexAttribIPointer(4, 1, gl.UNSIGNED_SHORT, ST, 12); gl.vertexAttribDivisor(4, 1); gl.enableVertexAttribArray(5); gl.vertexAttribIPointer(5, 4, gl.UNSIGNED_BYTE, ST, 14); gl.vertexAttribDivisor(5, 1); gl.enableVertexAttribArray(6); gl.vertexAttribIPointer(6, 2, gl.UNSIGNED_BYTE, ST, 18); gl.vertexAttribDivisor(6, 1); return { v, n: l.length, m: mesh.length / 6 }; };
    const vb = vao(bx, B), vc = vao(cy, Y); let vt = null;
    if (extra) { const v = gl.createVertexArray(); gl.bindVertexArray(v); buf(new Float32Array(extra)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); vt = { v, m: extra.length / 7 }; }
    const empty = gl.createVertexArray(), tex = (f = gl.NEAREST) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    const t0 = tex(), t1 = tex(), tz = tex(), room = tex(), fb = gl.createFramebuffer(); let gw = 0, gh = 0;
    gl.bindTexture(gl.TEXTURE_2D, room); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(64)); const rb = new Uint8Array(64);
    const blank = tex(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 40, 80, 255]));
    function target(w, h) { if (w === gw && h === gh) return; gw = w; gh = h; for (const t of [t0, t1]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); } gl.bindTexture(gl.TEXTURE_2D, tz); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT32F, w, h, 0, gl.DEPTH_COMPONENT, gl.FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t0, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, t1, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tz, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); }
    const m3 = c => [...c.R, ...c.U, ...c.N];
    const api = { gl, tex: bmp => { const t = tex(gl.LINEAR); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bmp); return t; }, free: t => gl.deleteTexture(t),
      draw(c, st, scale) {
        const W = cv.width, H = cv.height; target(Math.round(W * scale), Math.round(H * scale));
        const near = Math.max(.05, c.dist - 130), far = c.dist + 900, vp = mvp(c, near, far); api.vp = vp;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, gw, gh); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 1]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]);
        const u = G.u; gl.useProgram(G.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform1fv(u.uFl, st.floors); gl.uniform1fv(u.uCut, st.cut); gl.uniform1f(u.uPx, 2 * c.ty / gh); gl.uniform3fv(u.uPart, st.parts); gl.uniform4fv(u.uPiv, st.piv); gl.uniform1f(u.uSec, st.sec); gl.uniform1f(u.uLamp, st.lamp); gl.uniform1f(u.uBase, st.base); gl.uniform4fv(u.uRow, st.row); gl.uniform4fv(u.uEmpty, st.empty); gl.uniform4fv(u.uSys, st.sys); gl.uniform1f(u.uSite, st.site); gl.uniform1f(u.uPorch, st.porch); gl.uniform1f(u.uPartOn, st.partOn); gl.uniform1f(u.uExit, st.exit); gl.uniform1f(u.uSolo, st.solo); gl.uniform1f(u.uCount, st.count); gl.uniform3fv(u.uFwd, c.N); gl.uniform3fv(u.uEye, c.eye);
        for (const v of [vb, vc]) { gl.bindVertexArray(v.v); gl.drawArraysInstanced(gl.TRIANGLES, 0, v.m, v.n); }
        if (vt && st.partOn) { gl.useProgram(T.p); gl.uniformMatrix4fv(T.u.uVP, false, vp); gl.uniform3fv(T.u.uOff, st.whip); gl.uniform4fv(T.u.uPv, st.wpiv); gl.bindVertexArray(vt.v); gl.drawArrays(gl.TRIANGLES, 0, vt.m); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); const q = C.u; gl.useProgram(C.p); gl.bindVertexArray(empty);
        for (let i = 0; i < 64; i++) rb[i] = Math.round((st.rooms[i] || 0) * 255); gl.bindTexture(gl.TEXTURE_2D, room); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 64, 1, gl.RED, gl.UNSIGNED_BYTE, rb);
        [t0, t1, tz, st.A ? st.A.tex : blank, st.B ? st.B.tex : blank, room].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); ['g0', 'g1', 'gz', 'fA', 'fB', 'uRoom'].forEach((k, i) => gl.uniform1i(q[k], i)); gl.activeTexture(gl.TEXTURE0);
        const A = st.A ? st.A.cam : c, B2 = st.B ? st.B.cam : c; gl.uniform2f(q.uG, gw, gh); gl.uniform2f(q.uC, W, H); gl.uniform1f(q.uNear, near); gl.uniform1f(q.uFar, far); gl.uniform1f(q.uMix, st.mix); gl.uniform1f(q.uPh, st.ph); gl.uniform1f(q.uTime, st.time); gl.uniform1f(q.uCount, st.count); gl.uniform1f(q.uTint, st.tint); gl.uniform1f(q.uShade, st.shade); gl.uniform1f(q.uFocus, st.focus); gl.uniform1f(q.uFog, st.fog || 1); gl.uniform1f(q.uDpr, st.dpr);
        gl.uniform3fv(q.uEye, c.eye); gl.uniform3fv(q.uR, c.R); gl.uniform3fv(q.uU, c.U); gl.uniform3fv(q.uN, c.N); gl.uniform4f(q.uT, c.tx, c.ty, c.cx, c.cy); gl.uniform4fv(q.uLens, st.lens); gl.uniform1f(q.uAny, st.any); gl.uniform4fv(q.uClear, st.clear); gl.uniform1f(q.uCl, st.clr); gl.uniform4fv(q.uWin, st.win); gl.uniform1f(q.uBar, st.bar || 0); gl.uniform1f(q.uGone, st.gone || 0); gl.uniform4fv(q.uHi, st.hi);
        for (const [k, f] of [['a', A], ['b', B2]]) { gl.uniformMatrix3fv(q[k + 'M'], false, m3(f)); gl.uniform3fv(q[k + 'E'], f.eye); gl.uniform4f(q[k + 'T'], f.tx, f.ty, f.cx, f.cy); }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } };
    function mvp(c, n, f) { const { R, U, N, eye: e, tx, ty, cx, cy } = c, d = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]), Z = N.map(v => -v), V = [R[0], U[0], Z[0], 0, R[1], U[1], Z[1], 0, R[2], U[2], Z[2], 0, d(R), d(U), d(Z), 1], P = [1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, cx / tx, cy / ty, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0], o = [];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += P[k * 4 + j] * V[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    api.mvp = mvp; return api;
  };
})();
