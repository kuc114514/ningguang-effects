// Original normalized damped spring. Targets change without replacing x or v.
export class Spring {
  constructor(paint, reduced = () => false) { this.paint=paint; this.reduced=reduced; this.x=0; this.v=0; this.target=0; this.raf=0; this.last=0; }
  to(target) { this.target=target; if(this.reduced()) return this.snap(); if(!this.raf){this.last=performance.now();this.raf=requestAnimationFrame(t=>this.frame(t));} }
  step(dt) { const n=Math.max(1,Math.ceil(dt/.004)), h=dt/n, w=2*Math.PI/.38; for(let i=0;i<n;i++){this.v+=(-w*w*(this.x-this.target)-2*.78*w*this.v)*h;this.x+=this.v*h;} }
  frame(t) { this.raf=0; this.step(Math.min(Math.max((t-this.last)/1000,0),.032));this.last=t; const resting=Math.abs(this.v)<.0001&&Math.abs(this.x-this.target)<.0001; if(resting){this.x=this.target;this.v=0;} this.paint(this.x,resting);if(!resting)this.raf=requestAnimationFrame(t=>this.frame(t)); }
  snap(){this.stop();this.x=this.target;this.v=0;this.paint(this.x,true);}
  stop(){cancelAnimationFrame(this.raf);this.raf=0;}
}
