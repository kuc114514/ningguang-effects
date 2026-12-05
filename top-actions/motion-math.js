/* Original math implementation from documented equations; no vendor code/assets. */
(function(g){'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function parameters(bounce,response){
 if(!Number.isFinite(bounce)||bounce>1||!Number.isFinite(response))throw RangeError('invalid spring');
 const w=2*Math.PI/(response===0?1:Math.abs(response));return {w,z:1-bounce,k:w*w,c:2*(1-bounce)*w};
}
// Exact homogeneous solution. dt is seconds, v is value units/second.
function solve(x,v,target,dt,w,z){
 if(!(dt>=0)||!Number.isFinite(dt))throw RangeError('invalid dt');
 const y=x-target,a=z*w;let q,u;
 if(Math.abs(z-1)<1e-8){const b=v+w*y,e=Math.exp(-w*dt);q=(y+b*dt)*e;u=(v-w*b*dt)*e;}
 else if(z<1){const d=w*Math.sqrt(1-z*z),b=(v+a*y)/d,e=Math.exp(-a*dt),c=Math.cos(d*dt),s=Math.sin(d*dt);q=e*(y*c+b*s);u=e*((-a*y+d*b)*c+(-a*b-d*y)*s);}
 else{const d=w*Math.sqrt(z*z-1),r1=-a+d,r2=-a-d,A=(v-r2*y)/(r1-r2),B=y-A;q=A*Math.exp(r1*dt)+B*Math.exp(r2*dt);u=r1*A*Math.exp(r1*dt)+r2*B*Math.exp(r2*dt);}
 return {x:target+q,v:u};
}
class Spring{
 constructor(x=0,bounce=0,response=.3,minVisible=.001){this.x=x;this.v=0;this.target=x;this.minVisible=minVisible;this.configure(bounce,response);}
 configure(b,r){Object.assign(this,parameters(b,r));return this;}
 to(target,b,r){this.target=target;if(b!==undefined)this.configure(b,r);return this;}
 reset(x){this.x=this.target=x;this.v=0;return this;}
 get resting(){return Math.abs(this.x-this.target)<this.minVisible*.75&&Math.abs(this.v)<this.minVisible*.75*62.5;}
 step(dt){Object.assign(this,solve(this.x,this.v,this.target,dt,this.w,this.z));if(this.resting){this.x=this.target;this.v=0;}return this.x;}
}
function controlT(a=.35,b=.65){a=clamp(a,.05,.95);b=clamp(b,.05,.95);if(a>b)[a,b]=[b,a];if(b-a<.08){const m=clamp((a+b)/2,.09,.91);a=m-.04;b=m+.04;}return [a,b];}
// Coordinates/config MUST share original physical-pixel units; convert only at render.
function gravityPath(A,B={x:0,y:0},cfg={}){
 const {min=30,max=400,arc=130,p1=.35,p2=.65}=cfg,dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy);
 if(d<1)return [A,A,B,B].map(p=>({...p}));
 const [a,b]=controlT(p1,p2),weight=max-min>1e-4?clamp((d-min)/(max-min),0,1):(d>min?1:0);
 const gravity=arc*weight*Math.min(Math.abs(dx),Math.abs(dy))/(Math.max(Math.abs(dx),Math.abs(dy))+1e-4);
 let nx=-dy/d,ny=dx/d;if(ny<0){nx=-nx;ny=-ny;}if(Math.abs(ny)<.001){nx=0;ny=1;}
 return [A,{x:A.x+a*dx+nx*gravity,y:A.y+a*dy+ny*gravity},{x:A.x+b*dx+nx*gravity,y:A.y+b*dy+ny*gravity},B];
}
function point(path,t){const u=1-t,weights=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];return {x:path.reduce((s,p,i)=>s+p.x*weights[i],0),y:path.reduce((s,p,i)=>s+p.y*weights[i],0)};}
const menuParams={open:[[.13,.29],[.2,.4],[0,.27]],close:[[0,.26],[0,.21],[0,.23]]};
class MenuMotion{
 constructor(anchor={x:0,y:0},cfg){this.path=gravityPath(anchor,undefined,cfg);this.channels=[new Spring(),new Spring(),new Spring()];this.target=0;}
 set(on){const target=on?1:0;if(target===this.target)return;const reset=on&&this.scale>=.6&&this.alpha<=.15;this.target=target;this.channels.forEach((s,i)=>{if(reset)s.reset(0);s.to(target,...menuParams[on?'open':'close'][i]);});}
 step(dt){this.channels.forEach(s=>s.step(dt));return this;}
 get t(){return this.channels[0].x;}get scale(){return Math.max(0,this.channels[1].x);}get alpha(){return clamp(this.channels[2].x,0,1);}get offset(){return point(this.path,this.t);}get resting(){return this.channels.every(s=>s.resting);}
}
function rubber(distance,ratio,max){return max>0?Math.sign(distance)*max*(1-1/(1+Math.abs(distance)*ratio/max)):0;}
function areaScale(dx,dy,{maxScale,ratio,maxDistance}){
 const x=Math.abs(dx),y=Math.abs(dy),sum=x+y;if(!sum||maxDistance<=0)return {x:1,y:1};
 const sx=1+(maxScale-1)*rubber(x,ratio,maxDistance)/maxDistance,sy=1+(maxScale-1)*rubber(y,ratio,maxDistance)/maxDistance;
 const log=Math.log(sx)*x/sum-Math.log(sy)*y/sum;return {x:Math.exp(log),y:Math.exp(-log)};
}
function releaseVelocity(velocity,totalDistance,scaleDelta,maxVelocity){return totalDistance>0?clamp(velocity/totalDistance*Math.abs(scaleDelta),-maxVelocity,maxVelocity):0;}
function rubberRelease(velocity,translation,profile,sourcePxPerUnit){
 // Clamp in original physical-pixel space BEFORE converting the output velocity.
 const v=releaseVelocity(velocity*.0003*sourcePxPerUnit,profile.totalDistance*sourcePxPerUnit,translation*sourcePxPerUnit,profile.maxVelocity);
 return {velocity:v/sourcePxPerUnit,bounce:releaseBounce(v,profile.maxVelocity,profile.bounce)};
}
function inDeadZone(dx,dy,threshold){return Math.abs(dx)<threshold&&Math.abs(dy)<threshold;}
function releaseBounce(v,maxVelocity,base,gain=1){return Math.min(1,Math.max(maxVelocity>0?Math.min(Math.abs(v)/maxVelocity,1)*gain:0,Math.abs(clamp(base*gain,-1,1))));}
// APK Olivelink singleton values. Density is Android source density, NOT browser DPR.
const touchTier=Object.freeze({stretchDp:28,rubberRatio:.05,deformDp:150,deformRatio:.55,dragBounce:.15,dragResponse:.15,bounce:.65,response:.42,largeBounce:.65,largeResponse:.45,maxVelocity:1000,smallDp:56,largeDp:100,bezier:[.5502645373344421,.8915343880653381,.18783068656921387],areaEnabled:true});
function cubicArea(x,key=touchTier.bezier){
 x=clamp(x,0,1);if(x===0||x===1)return x;
 const [a,b,c]=key,curve=(t,p,q)=>3*(1-t)*(1-t)*t*p+3*(1-t)*t*t*q+t*t*t;
 let lo=0,hi=1;for(let i=0;i<48;i++){const t=(lo+hi)/2;if(curve(t,a,b)<x)lo=t;else hi=t;}
 return curve((lo+hi)/2,0,c);
}
function handUpArea(widthPx,heightPx,density,tier=touchTier){
 if(!(density>0))throw RangeError('source density required');
 const area=widthPx*heightPx,small=(tier.smallDp*density)**2,large=(tier.largeDp*density)**2;
 let mix=0;if(tier.areaEnabled&&widthPx>0&&heightPx>0&&area>0)mix=large<=small?1:cubicArea((area-small)/(large-small),tier.bezier);
 return {bounce:tier.bounce+(tier.largeBounce-tier.bounce)*mix,response:tier.response+(tier.largeResponse-tier.response)*mix,mix,area};
}
function scaleWithK(widthPx,heightPx,maxScale=1.2,k1=350000,k2=15){
 const area=Math.trunc(widthPx*heightPx),small=Math.min(widthPx,heightPx);if(area<=38416||small===0)return maxScale;
 const attenuation=Math.min(k1/1e6*Math.log(area/38416)+k2/1000*(Math.max(widthPx,heightPx)/small-1),1);
 return Math.max(1.03,1.03+(maxScale-1.03)*(1-attenuation));
}
// Java Math.rint ties-to-even; dp2px uses rint whereas deform dp2pxF does not.
function roundEven(x){const f=Math.floor(x),d=x-f;return d<.5?f:d>.5?f+1:f%2===0?f:f+1;}
function pressProfile(widthPx,heightPx,density){
 if(!(density>0))throw RangeError('source density required');
 if(!(widthPx*heightPx>0))return {scale:1,areaScale:1,aspectScale:1,aspectActive:false,down:[0,.25],up:[.6,.5]};
 const small=roundEven(20*density)**2,large=roundEven(150*density)**2;
 const areaMix=cubicArea((widthPx*heightPx-small)/(large-small),[0,0,1]);
 const areaScale=.85+.12*areaMix,ar=Math.max(widthPx/heightPx,heightPx/widthPx),aspectActive=ar>2;
 const aspectScale=aspectActive?.85+.15*cubicArea((ar-2)/13,[0,0,1]):areaScale;
 return {scale:clamp(aspectActive?(areaScale+aspectScale)/2:areaScale,.4,1),areaScale,aspectScale,aspectActive,down:aspectActive?[0,.3]:[0,.25],up:aspectActive?[.5,.5]:[.6,.5]};
}
function sourceTouchProfile(width,height,{sourcePxPerUnit=1,sourceDensity=2.05}={}){
 if(!(sourcePxPerUnit>0&&sourceDensity>0))throw RangeError('positive source unit and density required');
 const release=handUpArea(width*sourcePxPerUnit,height*sourcePxPerUnit,sourceDensity);
 return {maxScale:scaleWithK(width*sourcePxPerUnit,height*sourcePxPerUnit),ratio:touchTier.deformRatio,maxDistance:touchTier.deformDp*sourceDensity/sourcePxPerUnit,totalDistance:Math.max(1,touchTier.stretchDp*sourceDensity)/sourcePxPerUnit,maxVelocity:touchTier.maxVelocity,bounce:release.bounce,response:release.response,dragBounce:touchTier.dragBounce,dragResponse:touchTier.dragResponse,minVisible:.0005,areaMix:release.mix,rubberRatio:touchTier.rubberRatio,rubberDistance:roundEven(touchTier.stretchDp*sourceDensity)/sourcePxPerUnit,rubberMinVisible:.5/sourcePxPerUnit,deadZone:5/sourcePxPerUnit};
}
// Shared dynamics for both specialized adapters and arbitrary wrapped DOM surfaces.
function stepTranslation(body,profile,down,dt){for(const axis of ['x','y']){const p=parameters(down?profile.dragBounce:(body['bounce'+axis]??profile.bounce),down?profile.dragResponse:profile.response),next=solve(body[axis],body['v'+axis],body['t'+axis],dt,p.w,p.z),threshold=profile.rubberMinVisible*.75;body[axis]=next.x;body['v'+axis]=next.v;if(Math.abs(next.x-body['t'+axis])<threshold&&Math.abs(next.v)<threshold*62.5){body[axis]=body['t'+axis];body['v'+axis]=0;}}}
function releaseMotion(body,pair,profile,velocity,unit){for(const axis of ['x','y']){const v=velocity[axis]||0,r=rubberRelease(v,body[axis],profile,unit);body['v'+axis]=r.velocity;body['bounce'+axis]=r.bounce;const s=pair[axis];s.v=releaseVelocity(v*.0003,profile.totalDistance,s.x-1,profile.maxVelocity);s.to(1,releaseBounce(s.v,profile.maxVelocity,profile.bounce),profile.response);}body.tx=body.ty=0;}
const api={stepTranslation,releaseMotion,clamp,parameters,solve,Spring,controlT,gravityPath,point,MenuMotion,menuParams,rubber,areaScale,releaseVelocity,rubberRelease,inDeadZone,releaseBounce,touchTier,cubicArea,handUpArea,scaleWithK,sourceTouchProfile,roundEven,pressProfile};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.NingguangMotionMath=api;
})(typeof globalThis!=='undefined'?globalThis:this);
