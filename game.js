'use strict';
(() => {
const W=336,H=300,TAU=Math.PI*2,LAPS=3,tracks=window.RACER_TRACKS;
const $=id=>document.getElementById(id), canvas=$('game'), ctx=canvas.getContext('2d'), introCtx=$('introCanvas').getContext('2d');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), wrap=(v,l)=>((v%l)+l)%l, angleDiff=(a,b)=>wrap(a-b+Math.PI,TAU)-Math.PI, lerp=(a,b,t)=>a+(b-a)*t;
const colors=[{body:'#91e83a',light:'#e0ff8c',dark:'#42751d',name:'YOU'},{body:'#f64d9d',light:'#ffb6d8',dark:'#97304f',name:'CPU 1'},{body:'#f6ce36',light:'#fff5a2',dark:'#8e6519',name:'CPU 2'}];
const levels=[{name:'ROOKIE',mult:.83},{name:'AM',mult:1},{name:'PRO',mult:1.24}];
const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function spline(points){let out=[];for(let i=0;i<points.length;i++){let a=points[(i-1+points.length)%points.length],b=points[i],c=points[(i+1)%points.length],d=points[(i+2)%points.length];for(let j=0;j<16;j++){let t=j/16,t2=t*t,t3=t2*t;out.push({x:.5*((2*b[0])+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),y:.5*((2*b[1])+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)})}}return out}
// A rounded polyline keeps the downtown avenues truly straight and gives corners
// predictable, smooth city-block radii rather than the overshoot of a spline.
function roundedPath(points,radius){
 const corners=points.map((b,i)=>{const a=points[(i+points.length-1)%points.length],d=points[(i+1)%points.length],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(d[0]-b[0],d[1]-b[1]),u=[(b[0]-a[0])/l1,(b[1]-a[1])/l1],v=[(d[0]-b[0])/l2,(d[1]-b[1])/l2],cut=Math.abs(u[0]*v[1]-u[1]*v[0])<.01?0:Math.min(radius,l1*.35,l2*.35);return {b,start:[b[0]-u[0]*cut,b[1]-u[1]*cut],end:[b[0]+v[0]*cut,b[1]+v[1]*cut]}});
 const result=[];function add(x,y){let last=result[result.length-1];if(!last||Math.hypot(last.x-x,last.y-y)>.02)result.push({x,y})}
 for(let i=0;i<corners.length;i++){const q=corners[i],prev=corners[(i+corners.length-1)%corners.length];if(i!==0){let len=Math.hypot(q.start[0]-prev.end[0],q.start[1]-prev.end[1]),n=Math.max(1,Math.ceil(len/4));for(let j=1;j<n;j++)add(lerp(prev.end[0],q.start[0],j/n),lerp(prev.end[1],q.start[1],j/n))}
 for(let j=0;j<=8;j++){let t=j/8,u=1-t;add(u*u*q.start[0]+2*u*t*q.b[0]+t*t*q.end[0],u*u*q.start[1]+2*u*t*q.b[1]+t*t*q.end[1])}}
 const last=corners[corners.length-1].end,first=corners[0].start,n=Math.ceil(Math.hypot(first[0]-last[0],first[1]-last[1])/4);for(let j=1;j<n;j++)add(lerp(last[0],first[0],j/n),lerp(last[1],first[1],j/n));return result;
}
function buildTrack(def){const p=def.rounded?roundedPath(def.points,def.rounded):spline(def.points);let length=0;for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];a.s=length;a.len=Math.hypot(b.x-a.x,b.y-a.y);a.angle=Math.atan2(b.y-a.y,b.x-a.x);length+=a.len}
 const featureSpecs={tabletop:{span:17,height:10,count:1},large:{span:22,height:16,count:1},rollers:{span:22,height:5,count:3},double:{span:19,height:9,count:2}};
 const features=(def.features||[]).map(f=>({...featureSpecs[f.kind],...f,s:p[f.at*16].s}));
 return {...def,p,length,features,background:null,overS:def.crossing?p[def.crossing.overPoint*16].s:null,underS:def.crossing?p[def.crossing.underPoint*16].s:null};
}
const courses=tracks.map(buildTrack),circuitGroups=window.RACER_CIRCUITS;
function pointAt(t,s){s=wrap(s,t.length);let lo=0,hi=t.p.length-1;while(lo<hi){let mid=Math.ceil((lo+hi)/2);if(t.p[mid].s<=s)lo=mid;else hi=mid-1}let a=t.p[lo],b=t.p[(lo+1)%t.p.length],f=(s-a.s)/a.len;return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),angle:a.angle,s}}
function near(t,x,y,preferred=null){
 let best={d:Infinity,s:0,x:0,y:0,angle:0},p=t.p,N=p.length,start=0,count=N;
 if(preferred!==null){const center=wrap(preferred,t.length),from=wrap(center-67,t.length);let lo=0,hi=N-1;while(lo<hi){let m=Math.ceil((lo+hi)/2);if(p[m].s<=from)lo=m;else hi=m-1}start=lo;count=N}
 for(let j=0;j<count;j++){let i=(start+j)%N,a=p[i],b=p[(i+1)%N];if(preferred!==null){let delta=wrap(a.s-preferred+t.length/2,t.length)-t.length/2;if(delta>67)break;if(delta< -67&&j>0)continue}
 const dx=b.x-a.x,dy=b.y-a.y,f=clamp(((x-a.x)*dx+(y-a.y)*dy)/(a.len*a.len),0,1),px=a.x+dx*f,py=a.y+dy*f,d=(x-px)**2+(y-py)**2;if(d<best.d)best={d,s:a.s+a.len*f,x:px,y:py,angle:a.angle}}
 best.d=Math.sqrt(best.d);return best
}
function surface(t,s){let f=wrap(s,t.length)/t.length;return t.asphalt.some(([a,b])=>f>=a&&f<=b)?'asphalt':'dirt'}
function strokePath(c,p,width,col){c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(p[0].x,p[0].y);for(let i=1;i<p.length;i++)c.lineTo(p[i].x,p[i].y);c.closePath();c.stroke()}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function tree(c,x,y,shade){rect(c,x-7,y+4,14,4,'#15222388');rect(c,x-1,y+2,3,9,'#604934');rect(c,x-5,y-5,11,10,shade[0]);rect(c,x-3,y-9,7,14,shade[0]);rect(c,x-7,y-2,15,6,shade[1]);rect(c,x-4,y-7,6,6,shade[2]);rect(c,x+3,y+2,4,3,shade[1])}
function cactus(c,x,y){rect(c,x-5,y+5,12,3,'#563a2d77');rect(c,x-2,y-8,5,15,'#365b3b');rect(c,x-1,y-7,2,12,'#6d9550');rect(c,x-7,y-3,5,3,'#456d43');rect(c,x-7,y-6,3,5,'#456d43');rect(c,x+3,y-1,5,3,'#365b3b');rect(c,x+6,y-5,3,6,'#4c7948')}
function rock(c,x,y,r){rect(c,x-r,y+1,r*2+2,3,'#30292366');rect(c,x-r,y-2,r*2,4,'#826753');rect(c,x-r+2,y-3,r*2-4,3,'#b69b78');rect(c,x+r-2,y,2,2,'#58463a')}
function paintStart(c,t){
 const q=pointAt(t,0);c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(q.angle);
 for(let a=0;a<2;a++)for(let b=0;b<Math.ceil(t.width/4);b++)rect(c,-4+a*4,-t.width/2+b*4,4,4,(a+b)%2?'#151b20':'#f4f0df');c.restore()
}
function paintFeatures(c,t){
 for(const f of t.features){let q=pointAt(t,f.s);c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(q.angle);
 for(let k=0;k<f.count;k++){let width=2*f.span/f.count,center=-f.span+(k+.5)*width;rect(c,center-width*.46,-t.width/2+2,width*.92,t.width-4,'#7d4b30');rect(c,center-width*.40,-t.width/2+2,width*.31,t.width-4,'#ca8d52');rect(c,center-width*.09,-t.width/2+2,width*.26,t.width-4,'#e2ad71');rect(c,center+width*.17,-t.width/2+2,width*.18,t.width-4,'#a66a3d');for(let y=-t.width/2+5;y<t.width/2-4;y+=6)rect(c,center-1,y,2,3,'#fff0b180')}
 c.restore()}
}
function buildNeonBackground(t){
 const layer=makeCanvas(W,H),c=layer.getContext('2d'),r=rng(t.seed);c.imageSmoothingEnabled=false;rect(c,0,0,W,H,'#09091a');
 // Faint secondary avenues form the city's orthogonal block grid.
 for(let x=35;x<W;x+=66){rect(c,x-9,0,18,H,'#15152c');rect(c,x-8,0,1,H,'#46315f');for(let y=0;y<H;y+=15)rect(c,x,y,1,5,'#36324e')}
 for(let y=35;y<H;y+=65){rect(c,0,y-8,W,16,'#15152c');rect(c,0,y+7,W,1,'#352d52');for(let x=0;x<W;x+=15)rect(c,x,y,5,1,'#36324e')}
 const neon=['#fa44c8','#42dcff','#a584ff','#ffce69'];
 for(let y=6;y<H-12;y+=21)for(let x=6;x<W-12;x+=22){let bw=9+Math.floor(r()*10),bh=9+Math.floor(r()*9);if([[x,y],[x+bw,y],[x,y+bh],[x+bw,y+bh],[x+bw/2,y+bh/2]].some(([a,b])=>near(t,a,b).d<t.width/2+8))continue;
  let n=neon[Math.floor(r()*neon.length)];rect(c,x+3,y+4,bw,bh,'#03040d');rect(c,x,y,bw,bh,'#202041');rect(c,x+1,y+1,bw-2,bh-2,'#322a53');rect(c,x,y,bw,2,n);rect(c,x,y,1,bh,'#54517f');
  for(let yy=y+5;yy<y+bh-1;yy+=4)for(let xx=x+3;xx<x+bw-1;xx+=4)rect(c,xx,yy,2,2,r()>.37?n:'#191a32');
  if(bw>14&&bh>13){rect(c,x+4,y+4,5,4,'#131329');rect(c,x+4,y+4,5,1,'#685ea8')}
 }
 // Neon glow is made with discrete pixel palette bands — no external art.
 strokePath(c,t.p,t.width+12,'#201b4c');strokePath(c,t.p,t.width+8,'#692574');strokePath(c,t.p,t.width+4,'#352373');strokePath(c,t.p,t.width,'#2d2650');
 for(let s=0;s<t.length;s+=2){const q=pointAt(t,s),nx=-Math.sin(q.angle),ny=Math.cos(q.angle),pulse=Math.floor(s/44)%2;for(let side of [-1,1]){let d=(t.width/2-1)*side,x=q.x+nx*d,y=q.y+ny*d;rect(c,x-1,y-1,3,3,side===1?'#d635ad':'#4b9fda');if(Math.floor(s/14)%3!==1)rect(c,x,y,2,2,side===1?'#ff8ae9':'#8cf5ff');if(Math.floor(s/32)%2===0){let o=d+side*4;rect(c,q.x+nx*o,q.y+ny*o,2,2,pulse?'#742fb6':'#3474ab')}}
 if(Math.floor(s/10)%3===0)rect(c,q.x,q.y,2,2,'#d9abfa');
 if(r()>.68){let off=(r()-.5)*(t.width-7);rect(c,q.x+nx*off,q.y+ny*off,1,1,'#65518d')}
 }
 // A few high-visibility crosswalks and block markers beyond the racing stripe.
 for(let s=44;s<t.length;s+=92){let q=pointAt(t,s),next=pointAt(t,s+12);if(Math.abs(angleDiff(q.angle,next.angle))>.24)continue;c.save();c.translate(q.x,q.y);c.rotate(q.angle);for(let v of [-9,9])for(let u=-4;u<=4;u+=4)rect(c,u,v-1,2,3,'#af92cb');c.restore()}
 paintStart(c,t);rect(c,4,4,82,10,'#0b0b20');c.font='bold 6px monospace';c.fillStyle='#67f4ff';c.textAlign='left';c.fillText('NEON DISTRICT',7,11);
 return layer;
}
function buildBackground(t){if(t.theme==='neon')return buildNeonBackground(t);const layer=makeCanvas(W,H),c=layer.getContext('2d'),rand=rng(t.seed),street=t.type==='street',bike=t.type==='bike';c.imageSmoothingEnabled=false;rect(c,0,0,W,H,t.terrain);
 // Pixel ground palette and texture.
 for(let i=0;i<13000;i++){let x=rand()*W,y=rand()*H;let palette=street?['#1e2a30','#29353b','#354248','#0d2028']:bike?['#4e563e','#596248','#343c2f','#777657']:['#7d492a','#8f5530','#9a6035','#67391f','#ae6e3c'];rect(c,x,y,rand()<.85?1:3,rand()<.9?1:2,palette[Math.floor(rand()*palette.length)])}
 // Track foundation and shoulders.
 strokePath(c,t.p,t.width+13,street?'#10191d':bike?'#303728':'#51311f');
 strokePath(c,t.p,t.width+8,street?'#71797f':bike?'#8c855f':'#97552e');
 strokePath(c,t.p,t.width+2,t.edge);
 strokePath(c,t.p,t.width,t.road);
 // Asphalt segments, painted using short strokes in mixed track.
 if(t.asphalt.length){for(let [a,b] of t.asphalt){let start=a*t.length,end=b*t.length;c.lineJoin='round';c.lineCap='butt';c.strokeStyle='#565963';c.lineWidth=t.width-1;c.beginPath();let q=pointAt(t,start);c.moveTo(q.x,q.y);for(let s=start+2;s<end;s+=2){q=pointAt(t,s);c.lineTo(q.x,q.y)}q=pointAt(t,end===t.length?end-.01:end);c.lineTo(q.x,q.y);c.stroke()}}
 // Road grit, individual tire tracks, asphalt center paint.
 for(let s=0;s<t.length;s+=2){const q=pointAt(t,s),asphalt=surface(t,s)==='asphalt',nx=-Math.sin(q.angle),ny=Math.cos(q.angle);for(let k=0;k<3;k++){let off=(rand()-.5)*(t.width-4);rect(c,q.x+nx*off,q.y+ny*off,rand()<.85?1:2,1,asphalt?['#626771','#4e515a','#777981'][Math.floor(rand()*3)]:['#ce935b','#ae6e40','#9c6439','#e2aa70'][Math.floor(rand()*4)])}
 if(!asphalt && Math.floor(s/11)%4!==0){for(let offset of [-6,6])rect(c,q.x+nx*offset,q.y+ny*offset,2,2,'#78492b55')}
 if(!asphalt&&s%14===0){let off=(rand()-.5)*26;rect(c,q.x+nx*off,q.y+ny*off,2,1,'#f2c285')}
 if(asphalt && Math.floor(s/9)%3===0){rect(c,q.x,q.y,1,2,'#e7dd9d88')}
 }
 // Pixel curbing, shoulder guard rail, shadows.
 for(let s=0;s<t.length;s+=3.5){let q=pointAt(t,s),nx=-Math.sin(q.angle),ny=Math.cos(q.angle),asphalt=surface(t,s)==='asphalt';for(let side of [-1,1]){let d=(t.width/2+2)*side,x=q.x+nx*d,y=q.y+ny*d;let stripe=Math.floor(s/12)%2;rect(c,x-2,y-1,4,3,asphalt?(stripe?'#e2d9c8':'#bd4055'):(stripe?'#e2c194':'#8f3d29'));if(s%14<3.5){rect(c,x+nx*side*2-1,y+ny*side*2+2,3,2,'#201f20aa')}}}
 // Banked outer berms on the two technical dirt courses. A sequence of
 // stepped highlight/shadow pixels accentuates the raised outside edge.
 if(t.tight&&!street){for(let s=0;s<t.length;s+=3){const q=pointAt(t,s),bend=angleDiff(pointAt(t,s+9).angle,pointAt(t,s-9).angle);if(Math.abs(bend)<.22)continue;const side=bend>0?-1:1,nx=-Math.sin(q.angle),ny=Math.cos(q.angle);for(let band=0;band<4;band++){let off=side*(t.width/2-2-band*2.2);rect(c,q.x+nx*off-1,q.y+ny*off-1,3,3,['#88502d','#aa6a38','#c78b50','#dba96b'][band])}}}
 // Decoration only in safe terrain areas.
 for(let i=0;i<(street?450:650);i++){let x=10+rand()*(W-20),y=10+rand()*(H-20),n=near(t,x,y);if(n.d<t.width/2+13)continue;
  if(street){if(rand()<.11){rect(c,x-6,y-3,12,7,'#10161c');rect(c,x-6,y-7,11,8,'#455563');rect(c,x-5,y-6,9,2,'#66767f');rect(c,x-4,y-2,3,2,'#5ee6ec55');rect(c,x+2,y-2,2,2,'#ffa85599')}else if(rand()<.14){rect(c,x,y,2,9,'#121b22');rect(c,x-2,y-1,6,2,'#8defff');rect(c,x-3,y+1,8,2,'#75f4ff33')}else rect(c,x,y,2,1,'#526169')}
  else if(bike){if(rand()<.14)tree(c,x,y,['#263e25','#39603a','#6e8747']);else if(rand()<.2)rock(c,x,y,3);else rect(c,x,y,2,1,'#a6a35c')}
  else{if(rand()<.12)cactus(c,x,y);else if(rand()<.22)rock(c,x,y,2+Math.floor(rand()*3));else{rect(c,x,y,3,1,'#d09154');rect(c,x,y+1,2,1,'#563b2a')}}
 }
 // Infield pit box, where geometry allows.
 let q=pointAt(t,t.length*.02);const infield={x:street?118:bike?159:120,y:street?170:bike?143:142};if(near(t,infield.x,infield.y).d>40){let x=infield.x,y=infield.y;rect(c,x-25,y-13,50,28,street?'#1b2328':'#533d2c');rect(c,x-23,y-15,46,23,street?'#35444b':'#bc8552');rect(c,x-23,y-15,46,3,street?'#73a8b6':'#eac08d');rect(c,x-21,y-8,42,13,street?'#191f27':'#674732');c.fillStyle=street?'#7beaf5':'#f3cf9f';c.font='bold 8px monospace';c.textAlign='center';c.fillText(street?'DM GARAGE':'DM PIT',x,y+1);for(let j=0;j<6;j++)rect(c,x-21+j*7,y+8,4,3,j%2?'#ded9c5':'#422b22')}
 // Bump markers help indicate rough patches.
 for(let f of t.bumps){let a=pointAt(t,t.length*f);c.save();c.translate(Math.round(a.x),Math.round(a.y));c.rotate(a.angle);for(let off of [-6,0,6]){rect(c,off,-t.width/2+4,3,t.width-8,'#6c452b50');rect(c,off+1,-t.width/2+4,1,t.width-8,'#f3be7855')}c.restore()}
 // Tabletop ramps and rollers are actual jump features, not obstacles pasted over the road.
 paintFeatures(c,t);paintStart(c,t);
 // A separate raised crossing deck: the opposite lane passes underneath.
 if(t.crossing){const q=pointAt(t,t.overS),span=t.crossing.span;c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(q.angle);
  rect(c,-span,-t.width/2-3,span*2,t.width+9,'#41291d');rect(c,-span+3,-t.width/2,(span-3)*2,t.width,'#825136');
  for(let i=-span+4;i<span-4;i+=6){let shade=1-Math.abs(i)/(span-4);rect(c,i,-t.width/2+1,6,t.width-2,shade>.65?'#dbab69':shade>.32?'#c48b50':'#a76b3c')}
  for(let i=-span+3;i<span-3;i+=6){rect(c,i,-t.width/2-2,5,3,i%12===-1?'#fcdf92':'#f2be62');rect(c,i,t.width/2,5,3,'#765032')}
  for(let x of [-span+9,-span+16,span-16,span-9])for(let y of [-t.width/3,0,t.width/3]){rect(c,x,y-3,2,7,'#f8d994');rect(c,x+2,y-1,2,3,'#f8d994')}
  rect(c,-13,-t.width/2-3,26,3,'#f3cd81');rect(c,-13,t.width/2,26,3,'#f3cd81');c.restore();
  c.font='bold 7px monospace';c.fillStyle='#fff0b8';c.textAlign='center';c.fillText('JUMP',q.x,q.y-30);
 }
 // Dirt track: a simple infield of spectator blocks, tire barriers and banking.
 if(bike&&t.id==='iron-mile'){for(let i=0;i<10;i++){let x=102+i*13;rect(c,x,136,9,24,'#252f2b');rect(c,x,136,9,4,'#93a084');rect(c,x,141,9,3,'#7a513b');rect(c,x+1,148,7,2,'#c59c6c')}rect(c,123,169,90,13,'#262b26');c.font='bold 8px monospace';c.fillStyle='#e9d6a8';c.textAlign='center';c.fillText('FLAT TRACK',168,178)}
 // Night district: individual buildings with illuminated windows and signs.
 if(street){const city=rng(t.seed+91);for(let row=0;row<9;row++)for(let col=0;col<12;col++){let x=col*28+3,y=row*32+3,bw=17+Math.floor(city()*9),bh=14+Math.floor(city()*11);if([[x,y],[x+bw,y],[x,y+bh],[x+bw,y+bh]].some(([a,b])=>near(t,a,b).d<t.width/2+8))continue;rect(c,x+2,y+3,bw,bh,'#080b17');rect(c,x,y,bw,bh,'#242943');rect(c,x+2,y+2,bw-4,3,'#37425d');rect(c,x,y,bw,1,city()>.5?'#47cded':'#f95ea2');
 for(let yy=y+6;yy<y+bh-1;yy+=4)for(let xx=x+3;xx<x+bw-2;xx+=4)rect(c,xx,yy,2,2,city()>.38?(city()>.57?'#90f3ff':'#ffda86'):'#121b30');
 if(city()>.55){rect(c,x+2,y+bh-3,bw-4,2,'#f55bba');rect(c,x+2,y+bh-1,bw-4,1,'#652968')}
 }
 for(let s=8;s<t.length;s+=29){let q=pointAt(t,s),nx=-Math.sin(q.angle),ny=Math.cos(q.angle);for(let side of [-1,1]){let x=q.x+nx*(t.width/2+7)*side,y=q.y+ny*(t.width/2+7)*side;rect(c,x-4,y-3,9,7,'#6276a92e');rect(c,x-2,y-2,5,4,'#72cbe958');rect(c,x,y,1,5,'#b1e6e3');rect(c,x-1,y-2,3,2,'#f5ffff')}}
 }
 // Track label in corner, subtle inset.
 rect(c,4,4,street?88:70,10,'#10171ab5');c.font='bold 6px monospace';c.fillStyle=t.accent;c.textAlign='left';c.fillText(t.discipline,7,11);
 return layer
}
courses.forEach(t=>t.background=buildBackground(t));
function sprite(type,col,frame){const c=makeCanvas(32,24),g=c.getContext('2d'),R=(x,y,w,h,color)=>rect(g,x,y,w,h,color),wob=frame===1?1:frame===2?-1:0;
 const rubber='#11151a',rim='#869398',glass='#344c58',chrome='#b7c7c9';
 function wheel(x,y,w=7,h=5){R(x,y,w,h,rubber);R(x+1,y+1,w-2,h-2,'#454c4f');R(x+2,y+2,w-4,1,rim);R(x,y+1,1,h-2,'#07090c');}
 if(type==='jeep'){
  for(const y of [2,17]){wheel(4,y);wheel(21,y)}
  R(3,6+wob,25,12,col.dark);R(4,7+wob,23,10,col.body);R(4,8+wob,3,8,'#263931');
  // Open passenger compartment, no roof or door panels; roll hoop and windshield.
  R(8,8+wob,9,8,'#172426');R(7,8+wob,2,8,chrome);R(9,8+wob,4,3,'#525b4f');R(9,13+wob,4,3,'#525b4f');
  R(13,9+wob,3,2,'#d1c2a8');R(14,11+wob,2,3,'#475e39');R(17,6+wob,2,12,glass);R(17,7+wob,1,10,'#9bced4');
  R(19,7+wob,7,10,col.light);R(20,9+wob,6,6,col.body);R(23,9+wob,1,6,col.dark);
  R(27,6+wob,2,12,'#36454b');for(let i=0;i<4;i++)R(28,8+wob+i*2,1,1,chrome);
  R(27,6+wob,2,2,'#fff4b5');R(27,16+wob,2,2,'#fff4b5');R(29,6+wob,2,12,chrome);
  R(1,7+wob,2,10,'#727c7a');R(3,7+wob,2,2,'#f36d56');R(3,15+wob,2,2,'#f36d56');
 }else if(type==='bike'){
  const lean=wob;wheel(2,10,8,4);wheel(24,10+lean,7,4);
  R(8,10,6,4,'#949c9d');R(11,9,6,6,col.dark);R(12,10,4,4,chrome);R(16,9+lean,8,6,col.body);R(18,9+lean,5,2,col.light);
  // Saddle, rider bent over the tank, number plate and narrow flat-track bars.
  R(8,9,5,5,'#24282c');R(13,7+lean,6,10,col.dark);R(13,8+lean,6,7,col.body);
  R(18,8+lean,5,6,'#e7dfc9');R(21,10+lean,3,3,glass);R(18,8+lean,3,1,'#fff');
  R(19,6+lean,5,2,col.light);R(21,15+lean,4,2,col.dark);R(24,7+lean,2,9,chrome);
  R(25,10+lean,3,3,'#676f74');R(9,14,8,1,chrome);
 }else{
  for(const y of [3,17]){wheel(5,y);wheel(23,y)}
  // Coke-bottle fenders, short cabin, tapering long hood and tucked bumpers.
  R(2,6+wob,28,12,col.dark);R(3,5+wob,9,14,col.body);R(12,7+wob,9,10,col.body);R(20,5+wob,7,14,col.body);
  R(27,7+wob,3,10,col.body);R(5,6+wob,5,12,col.light);R(6,8+wob,6,8,glass);
  R(12,7+wob,4,10,'#202f3c');R(13,8+wob,2,8,'#8bb7c8');R(16,7+wob,2,10,col.dark);
  R(18,8+wob,11,8,col.light);R(18,10+wob,10,4,col.body);R(20,11+wob,8,2,col.dark);
  R(25,7+wob,4,2,'#f4e6b8');R(25,15+wob,4,2,'#f4e6b8');R(30,8+wob,1,8,chrome);
  R(2,7+wob,2,2,'#ff564c');R(2,15+wob,2,2,'#ff564c');
 }return c;
}
const sprites=Object.fromEntries(['jeep','bike','street'].map(type=>[type,colors.map(col=>[0,1,2].map(frame=>sprite(type,col,frame)))]));
let trackIndex=0,level=0,gravity=1,gripAdjust=1,track=courses[0],cars=[],boosts=[],particles=[],raceState='ready',timer=0,boostTimer=0,statusTime=0,lastFrame=performance.now(),introStart=lastFrame,introActive=true,modalOpen=false,previousState='ready';
let ballId=null,originX=0,originY=0,ballAngle=null,ballDragged=false,actionPointers=new Map(),keys=new Set(),lastAim=null;
let lastInteraction=performance.now(),attractMode=false,chosenTrack=0,demoRestart=0;
let audioUnlocked=false,muted=false,music=null,sounds={};
try{muted=localStorage.getItem('dm-racer-muted')==='true'}catch{}
if(typeof Audio==='function'){
 music=new Audio('audio/race-loop.mp3');music.loop=true;music.volume=.35;music.preload='none';
 for(const name of ['boost','brake','landing','finish']){const a=new Audio('audio/'+name+'.mp3');a.preload='auto';a.volume=.60;sounds[name]=a}
}
function updateAudioButton(){ $('audioButton').textContent=muted?'SOUND OFF':'SOUND ON';$('audioButton').setAttribute('aria-pressed',String(muted));$('audioButton').setAttribute('aria-label',muted?'Unmute audio':'Mute audio') }
function syncAudio(){if(!music)return;if(audioUnlocked&&!muted&&!document.hidden&&!introActive&&raceState==='running'&&!modalOpen){music.play().catch(()=>{})}else music.pause()}
function playSound(name){if(muted||!audioUnlocked||attractMode||!sounds[name])return;const a=sounds[name];try{a.currentTime=0;a.play().catch(()=>{})}catch{}}
function unlockAudio(){if(audioUnlocked)return;audioUnlocked=true;syncAudio()}
function touchActivity(){lastInteraction=performance.now();if(attractMode){attractMode=false;trackIndex=chosenTrack;resetRace()}unlockAudio()}
function idleForDemo(now){return !attractMode&&now-lastInteraction>=30000&&ballId===null&&keys.size===0&&actionPointers.size===0}
function startDemo(){chosenTrack=trackIndex;attractMode=true;resetRace();raceState='running';$('tutorial').classList.add('hidden');demoRestart=0;syncAudio()}
function nextDemo(now){if(!demoRestart)demoRestart=now+1800;if(now>=demoRestart){trackIndex=(trackIndex+1)%courses.length;resetRace();raceState='running';$('tutorial').classList.add('hidden');demoRestart=0;syncAudio()}}
function actionHeld(name){return [...actionPointers.values()].includes(name)||(name==='boost'?keys.has('Shift'):keys.has('b'))}
function triggerBoost(){if(!cars.length||raceState!=='running')return;const c=cars[0];c.boost=Math.max(c.boost,1.7);c.speed=Math.min(track.speed*levels[level].mult*1.42,c.speed+track.speed*.21);showStatus('BOOST!',.8);playSound('boost')}

const difficultyNames=levels.map(l=>l.name);
function resetRace(){if(music)try{music.currentTime=0}catch{}track=courses[trackIndex];timer=0;boostTimer=0;boosts=[];particles=[];cars=[];raceState='ready';statusTime=0;clearControls();syncAudio();$('status').classList.add('hidden');$('pausePanel').classList.add('hidden');$('tutorial').classList.remove('hidden');$('trackNum').textContent=String(track.courseNumber).padStart(2,'0');$('trackName').textContent=track.name;$('circuitName').textContent=track.circuitName+' · COURSE '+track.courseNumber+'/3';$('difficultyText').textContent=levels[level].name;setPauseIcon(false);
 for(let i=0;i<3;i++){let s=track.tight?-8-i*14:-7-(i===0?0:3),q=pointAt(track,s),off=[0,-1,1][i]*Math.min(13,track.width*.30),a=q.angle;cars.push({id:i,x:q.x-Math.sin(a)*off,y:q.y+Math.cos(a)*off,angle:a,vx:0,vy:0,speed:0,lastS:wrap(s,track.length),progress:s,boost:0,z:0,vz:0,bumpIndex:-1,finish:null,lane:off,frame:0})}
 for(let i=0;i<3;i++)spawnBoost((i+.6)/3*track.length+Math.random()*42);updateHud();
}
function clearControls(){if(ballId!==null){try{$('trackball').releasePointerCapture(ballId)}catch{}}ballId=null;ballAngle=null;ballDragged=false;lastAim=null;actionPointers.clear();keys.clear();document.querySelectorAll('.arcade-button').forEach(b=>b.classList.remove('pressed'));document.querySelector('.ball-area').classList.remove('active');$('ballIndicator').style.transform=''}
function start(){if(raceState==='ready'&&!modalOpen&&!introActive){raceState='running';$('tutorial').classList.add('hidden');showStatus('GO!',.8);syncAudio()}}
function spawnBoost(s){let q=pointAt(track,s??Math.random()*track.length),off=(Math.random()-.5)*(track.width*.45);boosts.push({s:q.s,x:q.x-Math.sin(q.angle)*off,y:q.y+Math.cos(q.angle)*off,life:18+Math.random()*12,phase:Math.random()*TAU})}
function showStatus(msg,time=1.1){$('status').textContent=msg;$('status').classList.remove('hidden');statusTime=time}
function control(){let x=0,y=0;if(keys.has('ArrowLeft')||keys.has('a'))x--;if(keys.has('ArrowRight')||keys.has('d'))x++;if(keys.has('ArrowUp')||keys.has('w'))y--;if(keys.has('ArrowDown')||keys.has('s'))y++;let angle=x||y?Math.atan2(y,x):ballId!==null?ballAngle:null;if(angle!==null)lastAim=angle;return {go:ballId!==null||!!(x||y)||keys.has(' '),angle,boost:actionHeld('boost'),brake:actionHeld('brake')}}
function setPauseIcon(paused){$('pauseIcon').setAttribute('data-state',paused?'play':'pause');$('pauseButton').setAttribute('aria-label',paused?'Resume race':'Pause race');$('pauseLabel').textContent=paused?'PLAY':'PAUSE'}
function pause(){if(introActive||modalOpen||raceState==='finished')return;if(raceState==='paused'){raceState=previousState==='ready'?'ready':'running';$('pausePanel').classList.add('hidden');setPauseIcon(false);syncAudio();return}previousState=raceState;raceState='paused';clearControls();$('pauseTitle').textContent='PAUSED';$('pauseMessage').textContent='Take a pit stop.';$('resumeButton').textContent='RESUME';$('pausePanel').classList.remove('hidden');setPauseIcon(true);syncAudio()}
function finish(){raceState='finished';clearControls();syncAudio();if(attractMode)return;playSound('finish');const rank=rankOf(cars[0]);let recordKey='dm-racer-best-'+track.id+'-'+level,best=null;try{best=Number(localStorage.getItem(recordKey))||null;if(!best||timer<best){localStorage.setItem(recordKey,String(timer));best=timer}}catch{}$('pauseTitle').textContent=rank===1?'YOU WIN!':'RACE COMPLETE';$('pauseMessage').textContent=ordinal(rank)+' PLACE · '+formatTime(timer)+(best?' · BEST '+formatTime(best):'');$('resumeButton').textContent='RACE AGAIN';$('pausePanel').classList.remove('hidden');setPauseIcon(true)}
function rankOf(car){return [...cars].sort((a,b)=>a.finish!==null&&b.finish!==null?a.finish-b.finish:a.finish!==null?-1:b.finish!==null?1:b.progress-a.progress||a.id-b.id).indexOf(car)+1}
function ordinal(n){return n===1?'1ST':n===2?'2ND':'3RD'}
function formatTime(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')}
function updateHud(){if(!cars.length)return;let c=cars[0],r=rankOf(c),lap=clamp(Math.floor(Math.max(0,c.progress)/track.length)+1,1,LAPS);$('position').innerHTML=r+'<span class="ordinal">'+ordinal(r).slice(1)+'</span>';$('laps').innerHTML=lap+'<span class="muted">/3</span>';$('timer').textContent=formatTime(timer);$('speed').textContent=String(Math.round(c.speed*1.25)).padStart(3,'0');document.querySelectorAll('#boostLabel i').forEach((i,j)=>i.classList.toggle('on',c.boost>j*.55))}
function update(dt){if(raceState!=='running')return;timer+=dt;boostTimer+=dt;if(statusTime>0){statusTime-=dt;if(statusTime<=0)$('status').classList.add('hidden')}if(boostTimer>3.4){boostTimer=0;if(boosts.length<4)spawnBoost()}
 for(let b of boosts)b.life-=dt;boosts=boosts.filter(b=>b.life>0);
 let playerControl=control(),speedScale=levels[level].mult;
 for(let c of cars){if(c.finish!==null){c.speed=0;continue}let n=near(track,c.x,c.y,c.lastS),asphalt=surface(track,n.s)==='asphalt',baseGrip=(asphalt?(track.type==='bike'?.85:track.type==='street'?.88:.92):track.grip)*gripAdjust,grip=clamp(baseGrip*Math.sqrt(gravity),.36,1.38);if(track.tight&&!asphalt&&Math.abs(angleDiff(pointAt(track,n.s+9).angle,pointAt(track,n.s-9).angle))>.22)grip*=1.07;if(c.z>1)grip*=.55;let throttle,targetAngle,maxSpeed=track.speed*speedScale*(asphalt?1.07:1)*(n.d>track.width*.46?.68:1);
 const human=c.id===0&&!attractMode,drifting=human&&playerControl.brake;
 if(human){throttle=playerControl.go;targetAngle=playerControl.angle??c.angle;
 if(playerControl.boost){c.boost=Math.max(c.boost,1.8)}
 if(drifting){let aim=pointAt(track,n.s+25+c.speed*.22);const bend=angleDiff(aim.angle,c.angle);targetAngle=playerControl.angle??(c.angle+clamp(bend*1.9,-1.4,1.4));grip*=.30;maxSpeed*=.77}
 }
 else{let look=track.tight?10+c.speed*.11:15+c.speed*.16,aim=pointAt(track,n.s+look),lane=c.lane*.55+Math.sin(timer*.45+c.id)*(track.tight?1.8:3.5);targetAngle=Math.atan2(aim.y+Math.cos(aim.angle)*lane-c.y,aim.x-Math.sin(aim.angle)*lane-c.x);throttle=true;let bend=Math.abs(angleDiff(targetAngle,c.angle));maxSpeed*= (c.id===1?.89:c.id===2?.93:1)*(bend>.6?.77:1);if(track.tight){const turnAhead=Math.abs(angleDiff(pointAt(track,n.s+28).angle,n.angle));maxSpeed*=clamp(1-turnAhead*.38,.49,1)}}
 if(c.boost>0){c.boost=Math.max(0,c.boost-dt);maxSpeed*=1.42}
 let delta=angleDiff(targetAngle,c.angle),turn=track.turn*(.85+grip*.3)*(c.speed>maxSpeed*.78?.85:1)*(drifting?1.75:1);c.angle+=clamp(delta,-turn*dt,turn*dt);if(throttle){c.speed=Math.min(maxSpeed,c.speed+track.accel*speedScale*dt*(c.boost>0?1.6:1));if(drifting)c.speed=Math.max(0,c.speed-15*dt)}else c.speed=Math.max(0,c.speed-(25+c.speed*track.coast)*dt);
 // Deliberately arcade-friendly directional steering, but lateral inertia and traction vary by surface.
 let wantedX=Math.cos(c.angle)*c.speed,wantedY=Math.sin(c.angle)*c.speed,blend=1-Math.exp(-dt*(drifting?1.8+grip*2:track.type==='bike'?3.4+grip*4:5.8+grip*4.1));c.vx=lerp(c.vx,wantedX,blend);c.vy=lerp(c.vy,wantedY,blend);c.x+=c.vx*dt;c.y+=c.vy*dt;
 let next=near(track,c.x,c.y,c.lastS),limit=track.width*.5-3;if(next.d>limit){let nx=(c.x-next.x)/next.d,ny=(c.y-next.y)/next.d;c.x=next.x+nx*limit;c.y=next.y+ny*limit;let outward=c.vx*nx+c.vy*ny;if(outward>0){c.vx-=nx*outward*1.12;c.vy-=ny*outward*1.12;c.speed*=.975}if(!human)c.angle+=clamp(angleDiff(next.angle,c.angle),-dt*1.8,dt*1.8)}
 // Gravity affects the suspension's arc and airborne traction over rough patches.
 let oldZ=c.z,overDist=track.crossing?wrap(next.s-track.overS+track.length/2,track.length)-track.length/2:Infinity;
 if(track.crossing&&Math.abs(overDist)<track.crossing.span){
   // The raised crossover is a guaranteed jump, not a route-switch. Gravity scales clearance.
   const air=(overDist+track.crossing.span)/(2*track.crossing.span);c.z=Math.sin(Math.PI*air)*24/Math.sqrt(gravity);c.vz=0;
 }else if(track.crossing&&Math.abs(wrap(next.s-track.underS+track.length/2,track.length)-track.length/2)<37){c.z=0;c.vz=0;
 }else{
   const feature=track.features.find(f=>Math.abs(wrap(next.s-f.s+track.length/2,track.length)-track.length/2)<f.span);
   if(feature){let u=(wrap(next.s-feature.s+track.length/2,track.length)-track.length/2+feature.span)/(2*feature.span),wave=Math.abs(Math.sin(u*Math.PI*feature.count));c.z=wave*feature.height*clamp(c.speed/45,0,1.2)/Math.sqrt(gravity);c.vz=0;}
   else{
   let bump=track.bumps.findIndex(f=>Math.abs(angleDiff(next.s/track.length*TAU,f*TAU))<.035);
   if(bump>=0&&bump!==c.bumpIndex&&c.speed>25&&c.z<=0){c.vz=track.type==='jeep'?29+c.speed*.18:19+c.speed*.12;c.z=.1;c.bumpIndex=bump}
   if(bump<0)c.bumpIndex=-1;if(c.z>0||c.vz>0){c.vz-=100*gravity*dt;c.z+=c.vz*dt;if(c.z<=0){c.z=0;c.vz=0}}
   }
 }
 if(human&&oldZ>0&&c.z===0)playSound('landing');
 // Progress uses signed distance, so driving backwards cannot earn laps.
 let ds=wrap(next.s-c.lastS+track.length/2,track.length)-track.length/2;if(Math.abs(ds)<35)c.progress+=ds;c.lastS=next.s;
 if(c.progress>=track.length*LAPS)c.finish=timer;
 // Dust / tire smoke, short-lived pixel particles.
 if(c.speed>20&&Math.random()<dt*(drifting?60:asphalt?6:25)){particles.push({x:c.x-Math.cos(c.angle)*8,y:c.y-Math.sin(c.angle)*8,vx:-c.vx*.1+(Math.random()-.5)*12,vy:-c.vy*.1+(Math.random()-.5)*12,life:.32+Math.random()*.3,asphalt,size:Math.random()<.7?2:3})}
 c.frame=c.speed>8?Math.floor(timer*(asphalt?11:17)+c.id)%3:0;
 for(let i=boosts.length-1;i>=0;i--)if(Math.hypot(c.x-boosts[i].x,c.y-boosts[i].y)<10&&Math.abs(wrap(c.lastS-boosts[i].s+track.length/2,track.length)-track.length/2)<22){c.boost=2.2;boosts.splice(i,1);if(human){showStatus('SPEED BOOST!',1.15);playSound('boost')}}
 }
 // Gentle car-to-car bump, avoids racers stacking.
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){let a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=track.type==='bike'?11:14;if(d>0&&d<min&&Math.abs(a.z-b.z)<6&&Math.abs(wrap(a.lastS-b.lastS+track.length/2,track.length)-track.length/2)<70){let f=(min-d)*.26,px=dx/d*f,py=dy/d*f;a.x-=px;a.y-=py;b.x+=px;b.y+=py;}}
 for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}particles=particles.filter(p=>p.life>0).slice(-150);
 if(cars[0].finish!==null)finish();updateHud();
}
function draw(now){ctx.imageSmoothingEnabled=false;ctx.drawImage(track.background,0,0);
 for(let p of particles){ctx.globalAlpha=clamp(p.life*1.7,0,1);rect(ctx,p.x,p.y,p.size,p.size,p.asphalt?'#a9adb0':'#f1bb76');ctx.globalAlpha=1}
 for(let b of boosts){let x=Math.round(b.x),y=Math.round(b.y),pulse=Math.floor(now/130+b.phase)%2;rect(ctx,x-7,y-7,14,14,'#123346');rect(ctx,x-6,y-6,12,12,pulse?'#24d9ef':'#388dcc');rect(ctx,x-4,y-4,8,8,'#164f6e');rect(ctx,x+0,y-5,4,3,'#e8fdff');rect(ctx,x-3,y-2,6,3,'#e8fdff');rect(ctx,x-3,y+1,3,4,'#e8fdff');rect(ctx,x-8,y-1,2,2,'#d4ffff');rect(ctx,x+6,y-1,2,2,'#d4ffff')}
 for(let c of [...cars].sort((a,b)=>(a.z>6)-(b.z>6)||a.y-b.y)){let x=Math.round(c.x),y=Math.round(c.y),a=c.angle;ctx.save();ctx.translate(x+1,y+3);ctx.rotate(a);rect(ctx,-10,-5,20,10,'#16191b88');ctx.restore();if(c.boost>0){for(let i=0;i<3;i++){let off=(Math.random()-.5)*7,dx=-Math.cos(a)*(10+i*3),dy=-Math.sin(a)*(10+i*3);rect(ctx,x+dx-Math.sin(a)*off,y+dy+Math.cos(a)*off,3,2,i===0?'#d5ffff':'#40dafd')}}
 ctx.save();ctx.translate(x,y-Math.round(c.z));ctx.rotate(Math.round(a/(TAU/32))*(TAU/32));let img=sprites[track.type][c.id][c.frame];const scale=(track.type==='bike'?.71:.8)*(track.tight?.87:1);ctx.drawImage(img,-16*scale,-12*scale,32*scale,24*scale);ctx.restore();
 if(c.id===0){let yy=y-14-Math.round(c.z);rect(ctx,x-4,yy,9,2,'#121a16');rect(ctx,x-3,yy-1,7,2,'#b4ff42');rect(ctx,x-2,yy+1,5,2,'#b4ff42');rect(ctx,x,yy+3,1,2,'#b4ff42')}
 }
 const bannerY=track.tight&&track.points[0][1]<60?H-16:13;
 if(attractMode){rect(ctx,53,bannerY,230,16,'#101719ed');ctx.textAlign='center';ctx.font='bold 9px monospace';ctx.fillStyle='#b4ff42';ctx.fillText('DEMO MODE · TOUCH TO PLAY',168,bannerY+11)}else if(raceState==='ready'){ctx.fillStyle='#111719dc';ctx.fillRect(79,bannerY,178,16);ctx.textAlign='center';ctx.font='bold 9px monospace';ctx.fillStyle='#f6f0da';ctx.fillText('3 LAPS  ·  HOLD DRIVE',168,bannerY+11)}
}
// Three-scene original pixel-art driving cinematic: desert, mixed oval, midnight city.
const INTRO_DURATION=6.6;
function drawIntro(now){let elapsed=(now-introStart)/1000,p=clamp(elapsed/INTRO_DURATION,0,1),part=Math.min(2,Math.floor(p*3)),u=p*3-part,c=introCtx,IW=270,IH=480,hy=157, palettes=[
 {sky:'#b76d49',far:'#67444c',near:'#975d41',ground:'#92572f',road:'#bd824c',stripe:'#a46337',shoulder:'#e2a764',sun:'#ffcc77',mode:'OFF ROAD'},
 {sky:'#536b72',far:'#354a4a',near:'#667350',ground:'#4d5938',road:'#827f6a',stripe:'#a89d72',shoulder:'#b6b38d',sun:'#e5dcaa',mode:'MOTORCYCLES'},
 {sky:'#11172e',far:'#282848',near:'#212f49',ground:'#18272e',road:'#434a59',stripe:'#616877',shoulder:'#b24768',sun:'#a7e1fa',mode:'STREET RACING'}
 ],pal=palettes[part];c.imageSmoothingEnabled=false;rect(c,0,0,IW,IH,pal.sky);
 // Pixel sky bands.
 for(let j=0;j<8;j++)rect(c,0,hy-15-j*10,IW,6,part===2?'#262e4820':'#ffcf9221');
 rect(c,108,56,53,46,pal.sun);rect(c,103,63,63,32,pal.sun);rect(c,113,50,43,58,pal.sun);
 let r=rng(220+part),groundTop=hy;
 if(part!==2){for(let i=0;i<18;i++){let x=i*18-10,h=10+r()*39,w=30+r()*25;rect(c,x,hy-h,w,h,pal.far);rect(c,x+5,hy-h-7,w-10,8,pal.far);rect(c,x+11,hy-h-15,w-23,9,pal.far)}for(let i=0;i<10;i++){let x=i*30-10,h=6+r()*15;rect(c,x,hy-h,32,h,pal.near)}}
 else{for(let i=0;i<19;i++){let x=i*16-5,h=20+r()*75,w=9+r()*11;rect(c,x,hy-h,w,h,pal.far);rect(c,x+2,hy-h+3,w-4,h-3,pal.near);for(let j=0;j<h/7;j++)for(let k=0;k<w/5;k++)if(r()>.53)rect(c,x+2+k*5,hy-h+5+j*7,2,3,r()>.6?'#6ed1e4':'#e28f6d');if(i%3===0)rect(c,x+3,hy-h-6,2,6,'#a74b80')}}
 let curve=Math.sin(elapsed*1.25)*42;const roadCenter=y=>IW/2+curve*Math.pow((y-hy)/(IH-hy),1.6);
 // Perspective slices create the motion using alternating world-depth bands.
 for(let y=hy;y<IH;y+=3){let depth=(y-hy)/(IH-hy),z=1/(depth+.055),band=Math.floor(z*12+elapsed*(part===2?21:16))%2,half=4+depth*171,cx=roadCenter(y);rect(c,0,y,IW,3,band?pal.ground:pal.near);rect(c,cx-half-7*depth,y,2*half+14*depth,3,band?pal.shoulder:'#e4e1c5');rect(c,cx-half,y,2*half,3,band?pal.road:pal.stripe);if(part===2){if(band)rect(c,cx-1-depth,y,2+depth*3,3,'#f2d78d')}else{rect(c,cx-half*.4,y,1+depth*3,3,'#6e483d50');rect(c,cx+half*.4,y,1+depth*3,3,'#6e483d50')}}
 // Roadside fixtures travel outward and downward.
 for(let i=0;i<11;i++){let depth=wrap(i/11+elapsed*.67,1),d=depth*depth,y=hy+d*(IH-hy),half=5+d*171,cx=roadCenter(y),scale=d+.1;for(let side of [-1,1]){let x=cx+(half+18*scale)*side;if(part===0){rect(c,x-2*scale,y-17*scale,5*scale,19*scale,'#38543b');rect(c,x-7*scale,y-11*scale,15*scale,4*scale,'#5d8051')}else{rect(c,x,y-29*scale,3*scale,29*scale,'#263238');rect(c,x-4*scale,y-31*scale,11*scale,4*scale,part===2?'#9cf9ff':'#fff4c5');rect(c,x-4*scale,y-27*scale,11*scale,2*scale,'#e3d6ae55')}}}
 // A low bumper silhouette implies the driver's POV.
 rect(c,28,456,214,24,'#121920');rect(c,40,450,190,7,'#3a4047');rect(c,56,445,158,5,'#69717b');for(let x=67;x<205;x+=14)rect(c,x,460,7,20,'#07090e');
 let transition=Math.min(u,1-u);if(transition<.055){c.globalAlpha=(.055-transition)/.055*.42;rect(c,0,0,IW,IH,'#0c0d10');c.globalAlpha=1}
 $('introMode').textContent=pal.mode;$('introProgress').style.width=(p*100)+'%';if(p>=1)endIntro()
}
function endIntro(){if(!introActive)return;introActive=false;$('intro').classList.add('hidden');lastFrame=performance.now();lastInteraction=lastFrame;syncAudio()}
$('skipIntro').addEventListener('click',endIntro);
const ball=$('trackball'),ballArea=document.querySelector('.ball-area');
ball.addEventListener('pointerdown',e=>{if(introActive||modalOpen||raceState==='finished'||raceState==='paused'||ballId!==null)return;e.preventDefault();ballId=e.pointerId;ball.setPointerCapture(e.pointerId);originX=e.clientX;originY=e.clientY;ballAngle=null;ballDragged=false;ballArea.classList.add('active');start()});
ball.addEventListener('pointermove',e=>{if(e.pointerId!==ballId)return;lastInteraction=performance.now();e.preventDefault();let dx=e.clientX-originX,dy=e.clientY-originY,r=ball.getBoundingClientRect().width*.35,len=Math.hypot(dx,dy);if(len>Math.max(4,r*.09)){ballDragged=true;ballAngle=Math.atan2(dy,dx)}else if(ballDragged)ballAngle=null;let f=len>r?r/len:1;$('ballIndicator').style.transform='translate('+dx*f+'px,'+dy*f+'px)'});
function releaseBall(e){if(e.pointerId===ballId){lastInteraction=performance.now();ballId=null;ballAngle=null;ballDragged=false;ballArea.classList.remove('active');$('ballIndicator').style.transform=''}}
['pointerup','pointercancel','lostpointercapture'].forEach(n=>ball.addEventListener(n,releaseBall));
// Capture wakes attract mode before the underlying control handles the same gesture.
document.addEventListener('pointerdown',touchActivity,true);
document.addEventListener('keydown',e=>{if(!e.repeat)touchActivity()},true);
for(const [id,name] of [['boostButton','boost'],['brakeButton','brake']]){const button=$(id);
 button.addEventListener('pointerdown',e=>{if(introActive||modalOpen||raceState==='paused'||raceState==='finished')return;e.preventDefault();button.setPointerCapture(e.pointerId);actionPointers.set(e.pointerId,name);button.classList.add('pressed');if(name==='boost'){if(raceState==='running')triggerBoost()}else if(raceState==='running')playSound('brake')});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>{actionPointers.delete(e.pointerId);if(!actionHeld(name))button.classList.remove('pressed');lastInteraction=performance.now()});
}
const gameKeys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d',' ','Shift','b'];
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea,button')&&e.key===' ')return;let k=e.key.length===1?e.key.toLowerCase():e.key;if(k==='p'||k==='Escape'){e.preventDefault();if(!e.repeat){if(modalOpen)closeSettings();else if(introActive)endIntro();else pause()}return}if(gameKeys.includes(k)&&!modalOpen&&!introActive&&raceState!=='paused'&&raceState!=='finished'){e.preventDefault();keys.add(k);if(k==='Shift'){if(!e.repeat)triggerBoost();$('boostButton').classList.add('pressed')}else if(k==='b'){if(!e.repeat&&raceState==='running')playSound('brake');$('brakeButton').classList.add('pressed')}else start();if(k===' ')ballArea.classList.add('active')}});
document.addEventListener('keyup',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;keys.delete(k);lastInteraction=performance.now();if(k==='Shift'&&!actionHeld('boost'))$('boostButton').classList.remove('pressed');if(k==='b'&&!actionHeld('brake'))$('brakeButton').classList.remove('pressed');if(e.key===' '&&ballId===null)ballArea.classList.remove('active')});
$('audioButton').addEventListener('click',()=>{muted=!muted;try{localStorage.setItem('dm-racer-muted',String(muted))}catch{}if(muted)for(const a of Object.values(sounds))a.pause();updateAudioButton();syncAudio()});
updateAudioButton();
window.addEventListener('blur',()=>{clearControls();if(raceState==='running'&&!modalOpen&&!attractMode)pause();syncAudio()});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearControls();if(raceState==='running'&&!modalOpen&&!attractMode)pause()}else lastInteraction=performance.now();syncAudio()});
$('pauseButton').addEventListener('click',pause);
$('resumeButton').addEventListener('click',()=>raceState==='finished'?resetRace():pause());$('restartButton').addEventListener('click',resetRace);
let pendingTrack=0,pendingLevel=0,pendingCircuit=courses[0].circuitId;
const circuitButtons=[],courseButtons=[];
function selectOptions(){
 for(const [i,b] of courseButtons.entries()){const visible=courses[i].circuitId===pendingCircuit;b.classList.toggle('hidden',!visible);b.classList.toggle('selected',i===pendingTrack);b.setAttribute('aria-pressed',String(i===pendingTrack))}
 for(const [i,b] of circuitButtons.entries()){let selected=circuitGroups[i].id===pendingCircuit;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))}
 document.querySelectorAll('.difficulty-options button').forEach((b,i)=>{b.classList.toggle('selected',i===pendingLevel);b.setAttribute('aria-pressed',String(i===pendingLevel))});
}
for(const group of circuitGroups){
 const b=document.createElement('button');b.type='button';b.className='circuit-option';b.textContent=group.name;b.addEventListener('click',()=>{if(pendingCircuit!==group.id){pendingCircuit=group.id;pendingTrack=courses.findIndex(t=>t.circuitId===group.id)}selectOptions()});$('circuitOptions').append(b);circuitButtons.push(b);
}
for(const [i,t] of courses.entries()){
 const b=document.createElement('button');b.type='button';b.className='track-option';
 const thumb=makeCanvas(112,100),g=thumb.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(t.background,0,0,112,100);
 const desc=document.createElement('div');desc.innerHTML='<span class="discipline">COURSE '+String(t.courseNumber).padStart(2,'0')+'</span><strong>'+t.name+'</strong><small>'+t.description+'</small>';
 b.append(thumb,desc);b.addEventListener('click',()=>{pendingTrack=i;pendingCircuit=t.circuitId;selectOptions()});$('trackOptions').append(b);courseButtons.push(b)
}
document.querySelectorAll('.difficulty-options button').forEach((b,i)=>b.addEventListener('click',()=>{pendingLevel=i;selectOptions()}));
function openSettings(){if(introActive||modalOpen)return;modalOpen=true;clearControls();syncAudio();pendingTrack=trackIndex;pendingCircuit=track.circuitId;pendingLevel=level;selectOptions();$('gravity').value=gravity;$('grip').value=gripAdjust;refreshSettings();$('settings').classList.remove('hidden');$('closeSettings').focus()}
function closeSettings(){modalOpen=false;lastInteraction=performance.now();syncAudio();$('settings').classList.add('hidden');$('menuButton').focus()}
function refreshSettings(){$('gravityOut').textContent=Number($('gravity').value).toFixed(2)+' g';$('gripOut').textContent=Math.round(Number($('grip').value)*100)+'%'}
$('gravity').addEventListener('input',refreshSettings);$('grip').addEventListener('input',refreshSettings);$('resetPhysics').addEventListener('click',()=>{$('gravity').value=1;$('grip').value=1;refreshSettings()});
$('menuButton').addEventListener('click',openSettings);$('trackButton').addEventListener('click',openSettings);$('closeSettings').addEventListener('click',closeSettings);$('startRace').addEventListener('click',()=>{trackIndex=pendingTrack;level=pendingLevel;gravity=Number($('gravity').value);gripAdjust=Number($('grip').value);closeSettings();resetRace()});
document.addEventListener('contextmenu',e=>{if(e.target.closest('#cabinet'))e.preventDefault()});
// Hand-drawn 7×9 pixel alphabet. Row-wise stepped italics retain a retro
// arcade silhouette without relying on a browser font or text-clip behavior.
const pixelLetters={
 A:['0011100','0111110','1100011','1100011','1111111','1111111','1100011','1100011','1100011'],
 C:['0011110','0111111','1100011','1100000','1100000','1100000','1100011','0111111','0011110'],
 D:['1111100','1111110','1100011','1100011','1100011','1100011','1100011','1111110','1111100'],
 E:['1111111','1111111','1100000','1100000','1111110','1111110','1100000','1111111','1111111'],
 K:['1100011','1100110','1101100','1111000','1110000','1111000','1101100','1100110','1100011'],
 M:['1100011','1110111','1111111','1101011','1101011','1100011','1100011','1100011','1100011'],
 O:['0011100','0111110','1100011','1100011','1100011','1100011','1100011','0111110','0011100'],
 R:['1111100','1111110','1100011','1100011','1111110','1111100','1101100','1100110','1100011']
};
function pixelWordMask(w,h,text,cx,y,width,height){
 const out=makeCanvas(w,h),g=out.getContext('2d'),slant=Math.round(height*.24),cols=text.length*8-1,step=(width-slant)/cols;
 g.fillStyle='#fff';
 for(let i=0;i<text.length;i++){const letter=pixelLetters[text[i]];for(let row=0;row<9;row++){
  const shift=Math.round(slant*(8-row)/8),yy=Math.round(y+row*height/9),bottom=Math.round(y+(row+1)*height/9);
  for(let col=0;col<7;col++)if(letter[row][col]==='1'){let xx=Math.round(cx-width/2+(i*8+col)*step+shift),right=Math.round(cx-width/2+(i*8+col+1)*step+shift);g.fillRect(xx,yy,right-xx,bottom-yy)}
 }}return out
}
function tintMask(mask,w,h,color){let out=makeCanvas(w,h),g=out.getContext('2d');g.drawImage(mask,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';return out}
// Three enlarged cabinet-only sprites. They share the track vehicles' palette
// and silhouettes, but have extra pixel details in the wheels, body and glass.
function heroVehicle(type){
 const c=makeCanvas(76,28),g=c.getContext('2d'),R=(x,y,w,h,color)=>rect(g,x,y,w,h,color);
 const col=type==='jeep'?['#86d848','#c3f58b','#4c8d2d','#304c23']:type==='bike'?['#e94b98','#ffacd1','#9d2e65','#602745']:['#f7d348','#fff795','#ad8230','#705124'];
 const [body,light,dark,deep]=col;
 const outline='#12151a',rubber='#171b21',rubberHi='#3d434a',hub='#848f97',hubHi='#cad6d8',glass='#304c5b',glassHi='#83bbce';
 // Small squared road shadow and motion trails, not a photographic illustration.
 R(8,25,61,2,'#05080c');R(13,24,50,1,'#22272c');
 function tire(x,y,size=13){
  R(x+2,y,size-4,1,outline);R(x+1,y+1,size-2,size-2,outline);R(x,y+3,size,size-6,outline);R(x+2,y+2,size-4,size-4,rubber);
  R(x+3,y+2,size-6,1,rubberHi);R(x+2,y+4,1,size-8,rubberHi);R(x+size-3,y+4,1,size-8,'#292e34');
  const m=Math.floor(size/2);R(x+m-3,y+m-3,6,6,hub);R(x+m-2,y+m-2,4,4,hubHi);R(x+m-1,y+m-1,2,2,'#46525b');
 }
 if(type==='jeep'){
  // Open roll cage, windshield, chunky fenders and square grille.
  R(26,2,3,12,outline);R(27,2,1,11,'#9aaba5');R(22,3,7,2,outline);R(21,5,2,9,outline);
  R(22,4,5,1,'#767c7c');R(30,9,6,5,'#363b37');R(32,7,3,5,'#5e6860');
  R(38,5,3,9,'#171d23');R(41,6,3,8,'#616d72');R(42,7,1,5,glassHi);
  R(9,11,53,11,outline);R(11,10,27,10,dark);R(38,12,25,8,deep);
  R(12,12,12,6,body);R(12,11,12,1,light);R(24,15,13,4,body);R(24,12,13,3,'#152223');R(40,11,22,2,light);R(40,13,22,5,body);
  R(15,12,9,3,'#2c3d34');R(25,13,2,2,deep);R(28,16,8,1,light);R(30,14,4,1,'#41582e');
  R(45,13,14,2,light);R(47,16,14,2,dark);R(62,12,3,9,'#41514f');R(62,13,2,2,'#fff6b8');R(62,17,2,2,'#313c3d');
  R(64,18,5,3,'#a8adb0');R(7,18,6,3,'#93999b');R(10,12,2,2,'#f87465');
  R(12,18,16,3,deep);R(47,18,16,3,deep);tire(14,15,13);tire(48,15,13);
 } else if(type==='bike'){
  // Side-on flat-track bike, fairing, chrome fork, bent rider and helmet.
  tire(12,15,13);tire(51,15,13);
  R(20,14,13,2,'#98a3aa');R(24,15,18,3,outline);R(29,14,12,6,'#76838b');R(31,15,8,4,'#adb3b5');R(33,17,4,2,'#474c52');
  R(24,11,15,3,body);R(25,10,9,2,light);R(38,11,10,4,dark);R(40,10,8,3,body);R(44,13,9,2,light);
  R(26,18,18,2,'#464f56');R(24,20,14,2,'#b8c2c4');R(22,20,4,1,'#75858e');
  R(48,9,2,6,'#d4d9d9');R(50,15,2,4,'#d4d9d9');R(52,18,2,4,'#9baab2');R(48,8,7,2,'#b3bec3');R(53,10,7,5,'#f0e5c5');R(55,11,3,3,'#443842');R(55,15,7,1,body);
  R(37,2,10,2,outline);R(35,4,14,6,outline);R(37,3,10,5,'#e7eeee');R(38,4,7,2,'#fff');R(43,6,6,3,glass);R(46,7,3,1,glassHi);
  R(31,7,10,5,outline);R(33,7,7,4,body);R(31,11,10,3,dark);R(35,12,8,3,'#41474b');R(42,14,5,3,'#343c42');R(40,16,5,4,'#454b52');R(40,20,6,2,'#252b32');R(46,16,5,2,outline);
  R(42,9,7,2,body);R(48,9,4,1,light);
 } else {
  // Long-nose 1970s sports coupe: low pointed nose, high fenders, tucked cabin.
  R(9,13,16,8,outline);R(12,10,9,3,dark);R(13,8,7,2,outline);
  R(20,7,8,2,outline);R(25,5,16,3,outline);R(39,7,5,3,outline);R(42,9,5,3,outline);
  R(25,6,15,2,light);R(21,9,7,3,glass);R(29,8,10,4,glass);R(39,9,5,3,glassHi);
  R(9,12,58,10,outline);R(11,12,15,7,body);R(25,12,19,8,body);R(44,11,20,6,body);R(63,14,6,4,body);
  R(11,11,9,2,light);R(24,12,14,1,light);R(42,10,18,2,light);R(60,12,5,2,light);
  R(26,14,1,6,dark);R(31,14,6,1,deep);R(44,16,15,1,dark);R(46,13,11,1,light);
  R(11,19,54,2,deep);R(64,16,4,2,'#e6f7ff');R(10,14,4,2,'#f56754');R(9,20,8,2,'#929b9f');R(62,19,7,2,'#929b9f');
  tire(16,17,11);tire(53,17,11);
 }
 return c
}
function buildMarquee(target,w,h,cinematic){
 const base=makeCanvas(w,h),b=base.getContext('2d'),chromeBase=makeCanvas(w,h),cb=chromeBase.getContext('2d'),shine=makeCanvas(w,h),sc=shine.getContext('2d'),g=target.getContext('2d');
 g.imageSmoothingEnabled=false;b.imageSmoothingEnabled=false;cb.imageSmoothingEnabled=false;sc.imageSmoothingEnabled=false;
 let topY=cinematic?7:5,topH=cinematic?16:13,racerY=cinematic?27:21,racerH=cinematic?32:27,vehY=cinematic?66:50,wordW=cinematic?290:274;
 if(!cinematic){
  rect(b,0,0,w,h,'#121a29');
  // Original pixel sunset-to-night racing landscape — three worlds in one panel.
  for(let y=0;y<52;y+=4)rect(b,0,y,w,4,['#111c31','#19243b','#233047','#30334b','#45364a','#573b46','#5b4147','#4d414b','#343748','#292c3e','#222c3e','#1b2939','#172331'][y/4]);
  rect(b,28,13,23,25,'#9b6c49');rect(b,25,18,29,15,'#9b6c49');for(let i=0;i<4;i++)rect(b,25,25+i*4,29,1,'#473d46');
  const rand=rng(731);for(let i=0;i<20;i++){let x=i*8-5,hh=6+Math.floor(rand()*17);rect(b,x,49-hh,11,hh,'#272a39');rect(b,x+2,46-hh,7,3,'#272a39')}
  for(let i=0;i<15;i++){let x=192+i*9,hh=5+Math.floor(rand()*28);rect(b,x,49-hh,8,hh,'#182738');rect(b,x,48-hh,8,1,'#52688a');for(let y=54-hh;y<47;y+=5)if(rand()>.25)rect(b,x+2,y,2,2,rand()>.6?'#80acc3':'#bd8a62')}
  rect(b,0,50,w,30,'#121b24');for(let i=0;i<20;i++)rect(b,i*17,51,10,1,'#617b8a');
  for(let i=0;i<40;i++){let y=73+Math.floor(i/16)*3,x=i*8%w;rect(b,x,y,4,3,i%2?'#354655':'#526c77')}
 }
 const top=pixelWordMask(w,h,'DARKMODE',w/2,topY,cinematic?208:194,topH),race=pixelWordMask(w,h,'RACER',w/2,racerY,wordW,racerH);
 const topShadow=tintMask(top,w,h,'#06080b'),raceShadow=tintMask(race,w,h,'#05070a');
 for(let dx=-1;dx<=1;dx++)for(let dy=0;dy<=2;dy++){b.drawImage(topShadow,dx,dy);b.drawImage(raceShadow,dx,dy)}
 b.drawImage(tintMask(top,w,h,'#f3f8f8'),0,0);
 // Distinct silver bands, masked by the complete pixel alphabet including final R.
 // Paint all bands first, then apply the whole glyph mask in one operation.
 const bands=['#f4fcff','#c3d6e0','#a0bac8','#7a929f','#4c6070','#eaf8fb','#c2d5dd','#95aab6','#e6f3f7'];
 for(let row=0;row<bands.length;row++){let y=Math.round(racerY+row*racerH/bands.length),end=Math.round(racerY+(row+1)*racerH/bands.length);rect(cb,0,y,w,end-y,bands[row])}cb.globalCompositeOperation='destination-in';cb.drawImage(race,0,0);cb.globalCompositeOperation='source-over';
 // Short checkered trim and speed lines anchor each original hero sprite.
 const vehicleTypes=['jeep','bike','street'],tones=['#578e39','#a34d76','#ad863b'];
 for(let i=0;i<3;i++){const cx=Math.round(w*(i+.5)/3),tone=tones[i];rect(b,cx-45,vehY+15,90,1,tone);rect(b,cx-42,vehY+20,84,1,'#333942');for(let j=0;j<4;j++){rect(b,cx-45+j*4,vehY+12+(j%2)*3,3,1,tone);rect(b,cx+32+j*3,vehY+11+(j%2)*3,3,1,tone)}b.drawImage(heroVehicle(vehicleTypes[i]),cx-38,vehY)}
 return {target,g,base,chromeBase,shine,sc,w,h,racerY,racerH};
}
const cabinetMarquee=buildMarquee($('marqueeArt'),320,80,false),cinematicMarquee=buildMarquee($('introArt'),320,98,true);
const reduceMarqueeMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function paintMarquee(art,now){
 const {g,base,chromeBase,shine,sc,w,h,racerY,racerH}=art;
 g.clearRect(0,0,w,h);g.drawImage(base,0,0);
 sc.clearRect(0,0,w,h);sc.drawImage(chromeBase,0,0);
 if(!reduceMarqueeMotion){const p=((now%3100)+3100)%3100/3100,x=w*1.15-p*w*1.3;
  sc.globalCompositeOperation='source-atop';
  const sweep=sc.createLinearGradient(x-36,racerY,x+36,racerY+racerH);sweep.addColorStop(0,'rgba(255,255,255,0)');sweep.addColorStop(.37,'rgba(255,255,255,0.06)');sweep.addColorStop(.5,'rgba(255,255,255,0.7)');sweep.addColorStop(.63,'rgba(255,255,255,0.06)');sweep.addColorStop(1,'rgba(255,255,255,0)');sc.fillStyle=sweep;sc.fillRect(0,racerY,w,racerH);sc.globalCompositeOperation='source-over';
 }
 g.drawImage(shine,0,0);
}
resetRace();
let hudTick=0;
function loop(now){let dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;if(introActive){drawIntro(now);paintMarquee(cinematicMarquee,now)}else{paintMarquee(cabinetMarquee,now);if(!modalOpen&&!document.hidden){if(idleForDemo(now))startDemo();if(attractMode&&raceState==='finished')nextDemo(now);update(dt)}draw(now)}requestAnimationFrame(loop)}
requestAnimationFrame(loop);
})();
