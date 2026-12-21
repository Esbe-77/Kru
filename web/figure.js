/* A jointed figure that shows each move on the bag. Metres. x = towards the bag, y = up, z = the fighter's right (orthodox; mirrored for southpaw).
   A pose is the guard plus changes. Elbows and knees are solved from hands and feet. */
const Fig=(()=>{
const BAG={x:.97,r:.17,lo:.5,hi:1.85};
const G={grip:0,px:0,py:.9,pz:0,hy:-.55,sy:-.6,ln:.1,sd:0,rt:0,or:0,lh:[.36,1.52,-.13],rh:[.2,1.5,.07],lf:[.24,.07,-.14],rf:[-.24,.09,.17],le:[.1,-1,-.35],re:[.1,-1,.4],lk:[1,0,-.35],rk:[1,0,.45],lt:.0,rt2:.0};
// closer range, for elbows, knees and hooks
const IN={px:.24,lf:[.46,.07,-.14],rf:[-.02,.09,.17],lh:[.56,1.52,-.13],rh:[.42,1.5,.07]};
const M={
j:[[.5,{px:.07,sy:-1.1,hy:-.75,lh:[.79,1.5,-.02],le:[0,-1,-.5]}],[1]],
c:[[.5,{px:.12,sy:.62,hy:.4,ln:.14,rh:[.79,1.5,.02],lh:[.24,1.54,-.1],re:[0,-1,.5],rf:[-.2,.12,.17],rk:[1,0,-.1]}],[1]],
h:[[.28,{...IN,sy:-.1,hy:-.25,lh:[.46,1.48,-.3],le:[-.3,-.3,-1]}],[.58,{...IN,px:.3,sy:-1.35,hy:-1.05,lh:[.84,1.5,-.15],le:[-.2,.05,-1],lk:[1,0,.4]}],[1]],
b:[[.3,{...IN,py:.78,sy:-.1,hy:-.2,ln:.2,lh:[.42,1.1,-.34],le:[-.4,-.5,-1]}],[.6,{...IN,px:.3,py:.78,ln:.22,sy:-1.25,hy:-1,lh:[.85,1.12,-.16],le:[-.4,0,-1]}],[1]],
u:[[.3,{...IN,py:.82,sy:-.3,ln:.16,lh:[.5,1.18,-.18],le:[-.5,-1,-.2]}],[.6,{...IN,px:.28,sy:-1.1,hy:-.9,lh:[.78,1.5,-.04],le:[-.2,-1,-.1]}],[1]],
U:[[.3,{...IN,py:.82,sy:-.7,ln:.16,rh:[.36,1.16,.16],re:[-.5,-1,.2]}],[.6,{...IN,px:.28,sy:.6,hy:.4,rh:[.78,1.5,.03],re:[-.2,-1,.1]}],[1]],
M:[[.3,{px:.1,py:.92,rf:[.22,.55,.14],rk:[1,.4,.3],ln:.0}],[.6,{px:.26,py:1.0,sy:.7,hy:.2,ln:.3,rh:[.8,1.52,.02],lh:[.42,1.54,-.1],lf:[.3,.17,-.1],rf:[-.45,.42,.2],rk:[.6,-1,.2],re:[0,-1,.5]}],[1]],
e:[[.3,{...IN,px:.3,sy:-.1,hy:-.2,lh:[.5,1.48,-.2],le:[-.2,.1,-1]}],[.6,{...IN,px:.42,sy:-1.35,hy:-1,lh:[.58,1.46,.14],le:[1,.5,-.3]}],[1]],
E:[[.3,{...IN,px:.3,sy:-.7,rh:[.42,1.48,.2],re:[-.2,.1,1]}],[.6,{...IN,px:.42,sy:.95,hy:.6,rh:[.58,1.46,-.14],re:[1,.5,.3],rk:[1,0,-.1]}],[1]],
V:[[.3,{...IN,px:.32,py:.8,sy:-.5,rh:[.46,1.4,.1],re:[.3,-1,.3]}],[.6,{...IN,px:.42,py:.94,sy:.75,hy:.5,rh:[.5,1.68,.12],re:[1,.75,0]}],[1]],
S:[[.25,{...IN,lf:[.48,.07,.12],rt:-1.2,sy:-.8}],[.62,{...IN,px:.42,lf:[.48,.07,.05],rf:[.2,.08,.24],rt:-4.25,sy:-.5,hy:-.45,rh:[.5,1.46,.18],re:[.2,.1,1]}],[1,{...IN,rt:-6.2832}]],
K:[[.3,{px:.1,hy:-.1,sy:-.5,sd:-.1,lf:[.28,.1,-.24],lt:.7,rf:[.02,.62,.5],rk:[.9,.5,.9],rh:[.2,1.4,.2]}],[.52,{px:.24,py:.95,pz:-.06,hy:1.15,sy:.35,ln:-.3,sd:-.28,lf:[.28,.13,-.24],lt:1.9,rf:[1.08,1.2,.2],rk:[.3,1,.5],rh:[-.12,1.05,.34],lh:[.28,1.5,-.16],re:[-.4,-.3,1],le:[.2,-1,-.4]}],[.75,{px:.1,rf:[.1,.5,.45],rk:[1,.3,.7],lf:[.26,.09,-.2],lt:.6}],[1]],
k:[[.2,{px:-.02,hy:.5,sy:.4,lf:[-.2,.1,-.2],rf:[.22,.08,.14]}],[.38,{px:.06,hy:.3,sy:.4,lf:[.02,.62,-.5],lk:[.9,.5,-.9],rf:[.24,.1,.2],rt2:.7}],[.58,{px:.22,py:.95,pz:.06,hy:-1.25,sy:-.4,ln:-.3,sd:.28,rf:[.26,.13,.22],rt2:1.9,lf:[1.08,1.2,-.2],lk:[.3,1,-.5],lh:[-.12,1.05,-.34],rh:[.3,1.5,.12],le:[-.4,-.3,-1]}],[.8,{px:.05,lf:[.1,.45,-.42],lk:[1,.3,-.7],rf:[.1,.09,.2]}],[1]],
L:[[.3,{px:.12,hy:-.1,sy:-.4,lf:[.28,.09,-.24],lt:.7,rf:[.0,.5,.5],rk:[.9,.4,.9]}],[.55,{px:.24,py:.9,pz:-.04,hy:1.1,sy:.4,ln:.1,sd:-.14,lf:[.28,.11,-.24],lt:1.6,rf:[1.02,.6,.2],rk:[.4,1,.5],rh:[.1,1.2,.34],lh:[.34,1.52,-.14]}],[.78,{px:.1,rf:[.05,.35,.4],rk:[1,.3,.6]}],[1]],
l:[[.35,{px:-.02,hy:-.5,lf:[.3,.45,-.3],lk:[1,.5,-.6]}],[.55,{px:.08,py:.92,hy:-1.1,ln:-.08,lf:[.88,.56,-.16],lk:[.5,1,-.5],rf:[-.14,.1,.17],rt2:.5}],[1]],
H:[[.3,{px:.1,hy:-.1,sy:-.5,sd:-.1,lf:[.28,.1,-.24],lt:.7,rf:[.06,.75,.5],rk:[.9,.7,.8],rh:[.2,1.4,.2]}],[.52,{px:.28,py:.97,pz:-.1,hy:1.3,sy:.4,ln:-.5,sd:-.45,lf:[.28,.14,-.24],lt:2.1,rf:[1.0,1.62,.18],rk:[.1,1,.4],rh:[-.2,1.05,.34],lh:[.2,1.42,-.26],re:[-.4,-.3,1]}],[.75,{px:.1,rf:[.1,.5,.45],rk:[1,.3,.7],lf:[.26,.09,-.2],lt:.6}],[1]],
t:[[.35,{px:-.04,ln:-.04,lf:[.3,.78,-.08],lk:[.6,1,-.1]}],[.58,{px:.06,py:.95,ln:-.36,hy:-.9,lf:[.82,1.14,-.02],lk:[0,1,-.1],lh:[.1,1.3,-.28],rh:[.1,1.5,.06],rf:[-.16,.12,.14],rt2:.7}],[.78,{lf:[.3,.6,-.1],lk:[.8,1,-.1]}],[1]],
T:[[.35,{px:.08,ln:-.02,hy:.1,rf:[.34,.8,.06],rk:[.6,1,.1],lf:[.2,.08,-.12]}],[.58,{px:.16,py:.95,ln:-.36,hy:.75,sy:.1,rf:[.83,1.14,.02],rk:[0,1,.1],rh:[.0,1.25,.28],lh:[.22,1.5,-.08],lf:[.2,.12,-.12],lt:.7}],[.78,{px:.06,rf:[.2,.6,.12],rk:[.8,1,.1]}],[1]],
N:[[.3,{px:.2,lf:[.42,.08,-.14],rf:[.0,.4,.2]}],[.56,{px:.42,py:.99,ln:-.2,hy:.75,sy:.1,lf:[.42,.14,-.12],rf:[.48,.64,.1],rk:[1,.45,0],lh:[.7,1.55,-.12],rh:[.2,1.3,.3]}],[1]],
n:[[.22,{px:.08,hy:.4,lf:[-.1,.1,-.2],rf:[.36,.08,.14]}],[.58,{px:.42,py:.99,ln:-.2,hy:-1.15,sy:-.5,rf:[.4,.14,.12],lf:[.48,.64,-.1],lk:[1,.45,0],rh:[.62,1.55,.12],lh:[.2,1.3,-.3]}],[1]],
g:[[.35,{...IN,grip:1,lh:[.72,1.55,-.27],rh:[.7,1.55,.27]}],[.6,{...IN,grip:1,px:.36,hy:-.2,sy:-.1,ln:.04,lh:[.88,1.53,-.235],rh:[.88,1.53,.235],le:[.1,-1,-.5],re:[.1,-1,.5]}],[.85,{...IN,grip:1,px:.38,hy:-.2,sy:-.1,ln:.0,lh:[.88,1.53,-.235],rh:[.88,1.53,.235],le:[.1,-1,-.5],re:[.1,-1,.5]}],[1]],
C:[[.45,{px:-.06,py:.95,ln:-.02,lf:[.24,.7,-.3],lk:[.7,1,-.7],rf:[-.18,.1,.15],lh:[.3,1.5,-.18],rh:[.16,1.52,.07]}],[.62,{px:-.06,py:.95,ln:-.02,lf:[.24,.7,-.3],lk:[.7,1,-.7],rf:[-.18,.1,.15],lh:[.3,1.5,-.18],rh:[.16,1.52,.07]}],[1]],
X:[[.45,{px:.1,py:.95,hy:.0,sy:-.3,rf:[.24,.7,.36],rk:[.7,1,.7],lf:[.2,.1,-.12],rh:[.26,1.48,.2]}],[.62,{px:.1,py:.95,hy:.0,sy:-.3,rf:[.24,.7,.36],rk:[.7,1,.7],lf:[.2,.1,-.12],rh:[.26,1.48,.2]}],[1]],
G:[[.35,{py:.85,ln:.14,sy:-.3,lh:[.26,1.64,-.09],rh:[.25,1.64,.08],le:[.6,-1,-.1],re:[.6,-1,.1]}],[.7,{py:.85,ln:.14,sy:-.3,lh:[.26,1.64,-.09],rh:[.25,1.64,.08],le:[.6,-1,-.1],re:[.6,-1,.1]}],[1]],
F:[[.4,{px:.12,sy:-1.05,hy:-.7,lh:[.79,1.56,-.02],le:[0,-.7,-.6],rh:[.36,1.56,-.14],re:[1,.1,.4]}],[.7,{px:.12,sy:-1.05,hy:-.7,lh:[.79,1.56,-.02],le:[0,-.7,-.6],rh:[.36,1.56,-.14],re:[1,.1,.4]}],[1]],
B:[[.45,{px:-.16,py:.86,ln:-.42,lh:[.2,1.46,-.14],rh:[.0,1.44,.06]}],[.62,{px:-.16,py:.86,ln:-.42,lh:[.2,1.46,-.14],rh:[.0,1.44,.06]}],[1]],
P:[[.45,{sy:-.35,rh:[.47,1.42,-.08],re:[0,-1,.5]}],[1]],
O:[[.4,{px:-.16,lf:[.08,.07,-.14],rf:[-.4,.09,.17],lh:[.3,.98,-.16],le:[-.3,-.2,-1]}],[.65,{px:-.16,lf:[.08,.07,-.14],rf:[-.4,.09,.17],sy:-.1,lh:[.22,1.0,.2],le:[.3,-.4,-1],rh:[-.02,1.52,.1]}],[1]],
R:[[.35,{px:-.18,rf:[-.56,.12,.17]}],[.65,{px:-.34,lf:[-.1,.09,-.14],rf:[-.58,.09,.17],lh:[.02,1.52,-.13],rh:[-.14,1.5,.07]}],[.85,{px:-.34,lf:[-.1,.07,-.14],rf:[-.58,.09,.17],lh:[.02,1.52,-.13],rh:[-.14,1.5,.07]}],[1]],
v:[[.3,{px:.06,pz:-.08,lf:[.3,.07,-.3],or:.1}],[.7,{px:.04,rf:[-.2,.16,.1],or:.85}],[1,{or:.95}]],
a:[[.35,{px:.06,pz:.1,rf:[-.1,.12,.42],or:-.1}],[.75,{px:.04,lf:[.28,.14,-.1],or:-.65}],[1,{or:-.75}]],
f:[[.4,{px:.06,sy:-.95,lh:[.55,1.5,-.08],py:.88}],[.6,{px:.04,sy:-.8,lh:[.5,1.5,-.09],py:.87}],[1]]
};
const mix=(a,b,t)=>{const o={};for(const k in a){const x=a[k],y=b[k];o[k]=Array.isArray(x)?x.map((v,i)=>v+(y[i]-v)*t):x+(y-x)*t}return o};
const ease=t=>t*t*(3-2*t);
// when each strike lands: which of its poses is the hit, how hard it moves the bag, and what lands
const HIT={j:[0,.35],c:[0,.7],h:[1,.6],b:[1,.5],u:[1,.3],U:[1,.4],M:[1,.9],e:[1,.4],E:[1,.5],V:[1,.3],S:[1,.6],K:[1,1.5],k:[2,1.4],L:[1,.8],l:[1,.45],H:[1,1.1],t:[1,1.2],T:[1,1.5],N:[1,1],n:[1,1]};
// a whole combo as one list of timed poses
function track(moves,slow=1.35,lead=500){const k=[[0,{...G},-1]],hits=[];let t=lead,or=0,rt=0;moves.forEach((id,i)=>{const d=MOVES[id].ms*slow,h=HIT[id];M[id].forEach(([f,p={}],n)=>{const q={...G,...p};q.or=or+(p.or||0);q.rt=rt+(p.rt||0);const hit=h&&h[0]===n;k.push([t+d*f,q,i,hit]);if(hit)hits.push([t+d*f,h[1]])});const l=M[id].at(-1)[1]||{};or+=l.or||0;rt+=l.rt||0;t+=d*.94});const e=k.at(-1)[1];k.push([t+700,{...e},-1]);if(or)k.push([t+1700,{...G,rt},-1]);const beat=1000/.57;return{k,hits,len:Math.ceil((or?t+1900:t+1300)/beat)*beat}}
// a strike speeds up all the way into the bag, then springs back; everything else eases
function pose(T,ms){const k=T.k;let i=0;while(i<k.length-1&&k[i+1][0]<=ms)i++;if(i===k.length-1)return[k[i][1],k[i][2]];const a=k[i],b=k[i+1],t=Math.max(0,Math.min(1,(ms-a[0])/(b[0]-a[0]||1)));return[mix(a[1],b[1],b[3]?t*t*(1.6-.6*t):a[3]?1-Math.pow(1-t,2.2)*(1+.6*t):ease(t)),b[2]]}
// hips start first, then shoulders, then hands: the chain that puts weight in a punch
const LEAD={hy:55,px:40,py:40,pz:40,ln:35,sd:35,rt2:55,lt:55,sy:28};
function at(T,ms){const[q,i]=pose(T,ms),p={...q};for(const d of[55,40,35,28]){const[z]=pose(T,ms+d);for(const n in LEAD)if(LEAD[n]===d)p[n]=z[n]}
 // breathing and a light bounce, so the guard is alive
 const b=Math.sin(ms/1000*Math.PI*2*1.14),c=Math.sin(ms/1000*Math.PI*2*.57);p.py+=b*.006;p.px+=c*.012;p.lh=[p.lh[0]+c*.012,p.lh[1]+b*.005,p.lh[2]];p.rh=[p.rh[0]+c*.012,p.rh[1]-b*.004,p.rh[2]];
 let w=0;for(const[t,f]of T.hits){const s=(ms-t)/1000;if(s>0)w+=f*.075*Math.exp(-s*1.7)*Math.sin(s*3.6)}p.bag=w;return[p,i]}
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return a.map(v=>v/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function ik(a,b,l1,l2,pole){let d=sub(b,a),L=len(d);const n=nrm(d);if(L>(l1+l2)*.995){L=(l1+l2)*.995;b=add(a,n,L)}const c=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-c*c));let p=add(pole,n,-dot(pole,n));p=nrm(p);return[add(add(a,n,c),p,h),b]}
function joints(p){const up=[Math.sin(p.ln),Math.cos(p.ln)*Math.cos(p.sd),Math.sin(p.sd)],P=[p.px,p.py,p.pz],r=y=>[Math.sin(y),0,Math.cos(y)],C=add(P,up,.46),N=add(P,up,.56),H=add(add(P,up,.74),[.03,0,0]);
 const J={P,C,N,H,F:add(H,[1,-.06,0]),hl:add(add(P,r(p.hy),-.1),[0,-.02,0]),hr:add(add(P,r(p.hy),.1),[0,-.02,0]),sl:add(C,r(p.sy),-.18),sr:add(C,r(p.sy),.18)};
 J.sl=add(J.sl,nrm(sub(p.lh,J.sl)),.028);J.sr=add(J.sr,nrm(sub(p.rh,J.sr)),.028);
 const top=BAG.x+(p.bag||0)*1.6,stop=(q,r,from)=>{const c=Math.cos(p.or||0);if(p.rt)return q;const x=q[0]-top,z=q[2],R=BAG.r+r;if(x*x+z*z>=R*R||q[1]>BAG.hi)return q;const lx=top-Math.sqrt(Math.max(0,R*R-z*z));return[Math.min(q[0],lx),q[1],z]};if(!p.grip){p={...p,lh:stop(p.lh,.105),rh:stop(p.rh,.105)}}
 [J.el,J.wl]=ik(J.sl,p.lh,.29,.29,p.le);[J.er,J.wr]=ik(J.sr,p.rh,.29,.29,p.re);[J.kl,J.al]=ik(J.hl,p.lf,.44,.44,p.lk);[J.kr,J.ar]=ik(J.hr,p.rf,.44,.44,p.rk);
 const toe=(k,a,s,t)=>{const d=sub(a,k),n=nrm(d);if(a[1]<.25){const y=s*(.35+t*.9);return add(a,[Math.cos(y)*.15,-Math.max(0,a[1]-.05),Math.sin(y)*.15])}return add(a,nrm(add([.35,.2,0],n,.55)),.13)};J.tl=toe(J.kl,J.al,-1,p.lt);J.tr=toe(J.kr,J.ar,1,p.rt2);
 if(p.rt)for(const k in J){const q=J[k],x=q[0]-p.px,z=q[2]-p.pz,c=Math.cos(p.rt),s=Math.sin(p.rt);J[k]=[p.px+x*c+z*s,q[1],p.pz-x*s+z*c]}
 if(p.or)for(const k in J){const q=J[k],x=q[0]-BAG.x,z=q[2],c=Math.cos(p.or),s=Math.sin(p.or);J[k]=[BAG.x+x*c-z*s,q[1],x*s+z*c]}
 return J}
const COL={skin:'#b9774e',skinD:'#8f5636',lead:'#3f8cff',rear:'#ef4136',short:'#f2b632',hair:'#1b1512'};
function shade(h,k){const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,v*k|0));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function draw(cv,p,o={}){if(typeof GL!=='undefined'&&GL.draw(cv,joints(p),{...o,bag:p.bag||0}))return;const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);const az=o.az??.75,el=.16,m=o.south?-1:1,cx=.42,cy=.93,D=4.6,f=Math.min(H/2.3,W/1.95)*D*(o.zoom||1);
 const pr=q=>{const x=q[0]-cx,y=q[1]-cy,z=q[2]*m,c=Math.cos(az),s=Math.sin(az),X=x*c+z*s*m,Z0=-x*s+z*c*m;const Y=y*Math.cos(el)-Z0*Math.sin(el),Z=Z0*Math.cos(el)+y*Math.sin(el),k=f/(D-Z);return[W/2+X*k*(m),H*.5-Y*k,Z,k]};
 const J=joints(p),S=[];
 const cap=(a,b,r1,r2,col,bias=0)=>{const A=pr(a),B=pr(b);S.push([(A[2]+B[2])/2+bias,()=>{const R1=r1*A[3],R2=r2*B[3],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1,t=Math.atan2(dy,dx),u=Math.acos(Math.max(-1,Math.min(1,(R1-R2)/L)));const path=k=>{g.beginPath();if(L<=Math.abs(R1-R2)){g.arc(...(R1>R2?[A[0],A[1],R1*k]:[B[0],B[1],R2*k]),0,7)}else{g.arc(A[0],A[1],R1*k,t+u,t-u+Math.PI*2);g.arc(B[0],B[1],R2*k,t-u,t+u);g.closePath()}};path(1);const G=g.createLinearGradient(0,Math.min(A[1]-R1,B[1]-R2),0,Math.max(A[1]+R1,B[1]+R2)),d=1+((A[2]+B[2])/2)*.35;G.addColorStop(0,shade(col,1.12*d));G.addColorStop(1,shade(col,.74*d));g.fillStyle=G;g.fill();g.lineWidth=Math.max(1,f*.0016);g.strokeStyle='rgba(8,10,14,.55)';g.stroke()}])};
 const sk=COL.skin;
 // floor
 const fl=pr([.4,0,0]);g.save();g.translate(fl[0],fl[1]);g.scale(1,.26);const fg=g.createRadialGradient(0,0,0,0,0,fl[3]*1.05);fg.addColorStop(0,'rgba(0,0,0,.5)');fg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fg;g.beginPath();g.arc(0,0,fl[3]*1.05,0,7);g.fill();g.restore();
 // bag
 const b=pr([BAG.x,1.2,0]);S.push([b[2],()=>{const a=pr([BAG.x,BAG.hi,0]),c=pr([BAG.x,BAG.lo,0]),r=BAG.r*b[3],q=pr([BAG.x,3,0]);g.strokeStyle='#6d7681';g.lineWidth=r*.1;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(q[0],q[1]);g.stroke();const G=g.createLinearGradient(a[0]-r,0,a[0]+r,0);G.addColorStop(0,'#20252c');G.addColorStop(.4,'#48515d');G.addColorStop(1,'#181c22');g.fillStyle=G;g.beginPath();g.ellipse(a[0],a[1],r,r*.28,0,Math.PI,0);g.lineTo(c[0]+r,c[1]);g.ellipse(c[0],c[1],r,r*.28,0,0,Math.PI);g.closePath();g.fill();g.fillStyle='#59636f';g.beginPath();g.ellipse(a[0],a[1],r,r*.28,0,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.13)';g.lineWidth=r*.06;for(const y of[.85,1.2,1.55]){const k=pr([BAG.x,y,0]);g.beginPath();g.ellipse(k[0],k[1],r,r*.2,0,0,Math.PI);g.stroke()}}]);
 // one smooth shape round several balls: the trunk, so the shoulders don't look bolted on
 const hull=(balls,col,bias=0)=>{const B=balls.map(([q,r])=>{const a=pr(q);return[a[0],a[1],r*a[3],a[2]]}),Z=B.reduce((t,b)=>t+b[3],0)/B.length,pt=[];
  for(const b of B)for(let i=0;i<20;i++){const t=i*Math.PI/10;pt.push([b[0]+Math.cos(t)*b[2],b[1]+Math.sin(t)*b[2]])}pt.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=P=>{const h=[];for(const q of P){while(h.length>1&&cr(h[h.length-2],h[h.length-1],q)<=0)h.pop();h.push(q)}h.pop();return h};
  const Q=[...half(pt),...half([...pt].reverse())],ys=Q.map(q=>q[1]),a=Math.min(...ys),b=Math.max(...ys),d=1+Z*.35;
  S.push([Z+bias,()=>{g.beginPath();Q.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();const G=g.createLinearGradient(0,a,0,b);G.addColorStop(0,shade(col,1.12*d));G.addColorStop(1,shade(col,.78*d));g.fillStyle=G;g.fill();g.lineWidth=Math.max(1,f*.0016);g.strokeStyle='rgba(8,10,14,.55)';g.stroke()}])};
 const mid=(a,b,t)=>add(a,sub(b,a),t);
 const wl=mid(J.hl,J.sl,.32),wr=mid(J.hr,J.sr,.32);hull([[J.sl,.07],[J.sr,.07],[mid(J.C,J.N,.4),.07],[wl,.075],[wr,.075],[J.P,.11]],sk);hull([[J.hl,.1],[J.hr,.1],[wl,.078],[wr,.078]],COL.short,.015);cap(J.N,J.H,.055,.055,COL.skinD);cap(J.H,add(J.H,[.015,-.05,0]),.1,.078,sk,.02);cap(add(J.H,[-.035,.035,0]),add(J.H,[-.02,.045,0]),.085,.08,COL.hair,.019);
 for(const[s,c]of[['l',COL.lead],['r',COL.rear]]){const K=J['k'+s],h=J['h'+s],a=J['a'+s],t=J['t'+s],E=J['e'+s],w=J['w'+s],sh=J['s'+s];cap(h,mid(h,K,.62),.1,.092,COL.short,.012);cap(mid(h,K,.5),K,.082,.06,sk);cap(K,a,.058,.038,sk);cap(mid(K,a,.72),a,.046,.044,c,.004);cap(a,t,.042,.03,sk);cap(sh,E,.058,.044,sk);cap(E,w,.044,.034,sk);const d=nrm(sub(w,E));cap(add(w,d,-.06),w,.046,.05,c,.01);cap(w,add(w,d,.075),.066,.06,c,.015)}
 S.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]())}
// the side that shows each move best
const view=m=>m==='v'?.55:m==='S'?.35:-.5;
return{G,M,track,at,draw,joints,view}})();
