/* a circle drawn round something with a red pencil, in one go: the way you would mark it on paper.
   lay([centre x, centre y, across, down, tilt, the angle it starts from, how square (1 is round, .5 nearly a box)] in screen px, how thick, pixel density, and where the parent starts). go(k) draws it as far as k, 0 to 1 */
class Ring{
 constructor(el,seed,red){this.c=document.createElement('canvas');this.c.className='ring';this.c.setAttribute('aria-hidden','true');el.prepend(this.c);this.seed=seed;this.red=red;this.k=0}
 /* paper tooth: the pencil only catches the high spots */
 static tooth(red,cover,seed){
  const n=192,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),I=x.createImageData(n,n),[r,g,b]=red;
  const h=(i,j)=>{const v=Math.sin(((i+n)%n)*127.1+((j+n)%n)*311.7+seed)*43758.5453;return v-Math.floor(v)};
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let v=0;for(let a=-1;a<2;a++)for(let e=-1;e<2;e++)v+=h(i+a,j+e)*(a||e?.075:.4);
   const q=(j*n+i)*4;I.data[q]=r;I.data[q+1]=g;I.data[q+2]=b;I.data[q+3]=255*Math.min(1,Math.max(0,(v-(1-cover))/.1+.5))}
  x.putImageData(I,0,0);return c}
 static at(a,sq=1){const x=Math.cos(a),y=Math.sin(a);return[Math.sign(x)*Math.abs(x)**sq,Math.sign(y)*Math.abs(y)**sq]}
 lay([cx,cy,rx,ry,tilt=0,from=-60,sq=1],w,d,left,top){
  const M=w*3+8,s=this.seed,W=Math.ceil(rx*1.16+M)*2,H=Math.ceil(ry*1.16+M)*2,c=this.c;c.width=W*d;c.height=H*d;c.style.cssText=`width:${W}px;height:${H}px;left:${cx-W/2-left}px;top:${cy-H/2-top}px`;
  /* it runs anticlockwise, comes round outside its own start and flicks away */
  const a0=from*Math.PI/180,n=Math.ceil((rx+ry)*2.5),C=Math.cos(tilt),S=Math.sin(tilt),P=[];
  for(let i=0;i<=n;i++){const t=i/n,a=a0-t*1.13*6.2832;
   const wob=1+.020*Math.sin(a*2+s)+.012*Math.sin(a*3+s*2.3)+.005*Math.sin(a*7+s*4),out=.945+.085*t+.09*Math.max(0,(t-.9)/.1)**2-.05*Math.max(0,(.05-t)/.05)**2;
   const[ex,ey]=Ring.at(a,sq),x=ex*rx*wob*out,y=ey*ry*wob*out,press=.72+.34*Math.sin(a+s*1.7+.6)**2+.1*Math.sin(t*41+s);
   P.push([W/2+x*C-y*S,H/2+x*S+y*C,press*Math.min(1,.45+t*14)*Math.min(1,.3+(1-t)*9)])}
  const x=this.x=c.getContext('2d');x.scale(d,d);x.lineCap='round';
  const tile=(cover,q)=>{const p=x.createPattern(Ring.tooth(this.red,cover,q),'repeat');p.setTransform(new DOMMatrix([1/d,0,0,1/d,0,0]));return p};
  /* a crumbly edge and a firm middle */
  this.ink=[[1,tile(.60,s)],[.62,tile(.74,s+3)]];this.P=P;this.w=w;this.i=0;this.len=(rx+ry)*3.6;const k=this.k;this.k=0;this.go(k)}
 go(k){
  if(k<this.k){this.i=0;this.x.clearRect(0,0,this.c.width,this.c.height)}
  this.k=k;const P=this.P,e=Math.round((P.length-1)*k),x=this.x;if(e<=this.i)return;
  for(const[m,s]of this.ink){x.strokeStyle=s;for(let i=this.i;i<e;i++){const a=P[i],b=P[i+1];x.lineWidth=this.w*m*a[2];x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}}
  this.i=e}
}
