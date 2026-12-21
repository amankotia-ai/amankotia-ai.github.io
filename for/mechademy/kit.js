const C={navy:'#010527',panel:'#1E254C',violet:'#4E4C7C',light:'#C6CBD6',lighter:'#E8ECF6',mint:'#0BE6B3',blue:'#1F31FF',white:'#fff'};
const NS='http://www.w3.org/2000/svg',$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
const ease=x=>{x=Math.min(1,Math.max(0,x));return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="mark" viewBox="0 0 519 264"><path d="M189.766 71.3498H189.476L189.332 71.6018L80.2184 262.578L0.847873 262.334L0.864301 262.305L0.865359 262.303L149.586 0.687317H214.075L253.68 71.3071L253.704 71.3498H253.675H189.766ZM406.006 206.087L374.255 262.687H310.975L270.745 190.96H334.683H334.977L335.12 190.702L374.811 118.997H437.555L518.146 262.687H437.287L406.882 206.095L406.451 205.293L406.006 206.087ZM164.48 262.687L124.25 190.961H188.188H188.483L188.626 190.703L254.112 72.0915L254.116 72.0846L254.132 72.0559L254.552 71.3071L294.161 0.698954H371.189L411.431 72.4253H333.745H333.451L333.308 72.6825L227.759 262.687H164.48Z"/></symbol>
<!-- Machine symbols follow the ones engineers use on plant drawings -->
<symbol id="turbine" viewBox="0 0 24 24"><path d="M4 9v6l14 6V3zM18 12h5M1 12h3"/></symbol>
<symbol id="compressor" viewBox="0 0 24 24"><path d="M6 3v18l14-6V9zM1 12h5M20 12h3"/></symbol>
<symbol id="recip" viewBox="0 0 24 24"><path d="M2 6h12v12H2zM8 6v12M8 12h9"/><circle cx="19.5" cy="12" r="2.5"/></symbol>
<symbol id="gearbox" viewBox="0 0 24 24"><path d="M4 4h16v16H4zM4 4l16 16M20 4L4 20M0 12h4M20 12h4"/></symbol>
<symbol id="engine" viewBox="0 0 24 24"><path d="M3 10h18v10H3zM6 10V4h3v6M15 10V4h3v6M10.5 10V4h3v6"/></symbol>
<symbol id="pump" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3l9 9-9 9"/></symbol>
<symbol id="meter" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 12l5-5M12 3v3M3 12h3M18 12h3"/></symbol>
<symbol id="valve" viewBox="0 0 24 24"><path d="M2 7v12l20-12v12zM12 13V4M7 4h10"/></symbol>
</svg>`);
const sym=n=>`<svg class="sym" viewBox="0 0 24 24"><use href="#${n}"/></svg>`;
$$('[data-sym]').forEach(e=>e.innerHTML=sym(e.dataset.sym));
$$('.logo').forEach(e=>e.innerHTML='<svg viewBox="0 0 519 264"><use href="#mark"/></svg><span>ECHADEMY</span>');
