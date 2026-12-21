// node tools/fighter.mjs : sculpts the fighter from smooth shapes, turns it into a mesh, ties it to bones, writes web/fighter.js
// Metres. x forward, y up, z the fighter's right. The resting pose has bent elbows and knees, so no joint ever bends far from it.
import fs from 'fs';
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},perp=(v,a)=>nrm(add(v,a,-dot(v,a)));
const P=[0,.93,0],C=[0,1.39,0],N=[0,1.49,0],H=[.03,1.67,0];
const sh=[0,1.39,.18],dU=nrm([.28,-.55,.78]),el=add(sh,dU,.29),dF=nrm([.86,.42,-.12]),wr=add(el,dF,.29);
const hp=[0,.91,.1],dT=nrm([.32,-.93,.2]),kn=add(hp,dT,.44),dS=nrm([-.34,-.93,.06]),an=add(kn,dS,.44),to=add(an,[.148,-.02,.02]);
const bic=perp(dF,dU),knee=perp(dS,dT).map(v=>-v),calf=perp(dT,dS).map(v=>-v);
const HEM=.235,WAIST=1.035;
// shapes
const ell=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=Math.sqrt(x*x+y*y+z*z),a=x/r[0],b=y/r[1],d=z/r[2],g=Math.sqrt(a*a+b*b+d*d);return g<1e-9?-Math.min(...r):k*(k-1)/g};
const con=(p,a,b,r1,r2)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],t=Math.max(0,Math.min(1,(x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz))),X=x-bx*t,Y=y-by*t,Z=z-bz*t;return Math.sqrt(X*X+Y*Y+Z*Z)-(r1+(r2-r1)*t)};
const un=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},cut=(a,b,k)=>-un(-a,b,k); // cut: a without b
const at=(o,d,t,n,u=0)=>{const q=add(o,d,t);return n?add(q,n,u):q};
const side=perp([0,0,1],dF);
function skin(p){let d=ell(p,[-.005,1.22,0],[.112,.2,.15]);
 d=un(d,ell(p,[0,1.03,0],[.092,.16,.122]),.06);d=un(d,ell(p,[-.01,.92,0],[.108,.1,.145]),.05);
 d=un(d,con(p,[-.01,1.375,0],[-.005,1.385,.15],.068,.058),.05);
 d=un(d,con(p,[-.03,1.505,.025],[-.02,1.425,.15],.04,.036),.05);
 d=un(d,con(p,[-.02,1.42,0],[.012,1.585,0],.064,.056),.04);
 d=un(d,ell(p,[.07,1.3,.074],[.036,.066,.08]),.036);
 d=un(d,ell(p,[-.045,1.2,.118],[.062,.14,.046]),.035);d=un(d,ell(p,[-.082,1.3,.078],[.034,.085,.056]),.025);
 d=un(d,con(p,[-.075,1.18,.035],[-.075,.98,.03],.034,.032),.02);
 for(const y of[1.135,1.075,1.012])d=un(d,ell(p,[.077+(1.135-y)*.02,y,.032],[.02,.027,.027]),.014);
 d=un(d,ell(p,[.035,1.04,.098],[.055,.09,.03]),.03);
 // arm
 d=un(d,ell(p,add(sh,dU,.035),[.066,.072,.062]),.034);
 d=un(d,con(p,sh,el,.05,.037),.03);d=un(d,con(p,at(sh,dU,.12,bic,.02),at(sh,dU,.2,bic,.017),.034,.031),.02);d=un(d,con(p,at(sh,dU,.09,bic,-.02),at(sh,dU,.2,bic,-.014),.037,.029),.02);
 d=un(d,con(p,at(el,dF,.0),at(el,dF,.02),.036,.036),.02);d=un(d,con(p,at(el,dF,.045,side,.008),at(el,dF,.13,side,.003),.043,.038),.025);d=un(d,con(p,at(el,dF,.1),wr,.038,.028),.03);
 // leg
 d=un(d,con(p,add(hp,[0,.01,0]),kn,.096,.056),.04);d=un(d,con(p,at(hp,dT,.13,knee,.03),at(hp,dT,.34,knee,.016),.069,.048),.03);d=un(d,con(p,at(hp,dT,.12,knee,-.03),at(hp,dT,.33,knee,-.016),.058,.038),.03);
 d=un(d,ell(p,at(kn,knee,.018),[.04,.042,.038]),.025);
 d=un(d,con(p,kn,an,.049,.034),.03);d=un(d,con(p,at(kn,dS,.08,calf,.022),at(kn,dS,.17,calf,.02),.051,.044),.03);d=un(d,con(p,at(kn,dS,.04,calf,-.004),at(kn,dS,.3,calf,-.008),.036,.028),.02);
 return un(d,foot(p),.03)}
function foot(p){const f=nrm(sub(to,an)),q=[0,0,0];let d=con(p,add(an,[-.03,-.028,0]),add(an,[-.018,.0,0]),.036,.034);d=un(d,con(p,add(an,[.02,-.012,.002]),add(an,[.1,-.04,.008]),.036,.026),.03);
 d=un(d,ell(p,add(an,[.105,-.047,.008]),[.055,.022,.044]),.025);for(let i=0;i<5;i++)d=un(d,con(p,add(an,[.13-i*.007+(i?.004:0),-.052,-.02+i*.0145]),add(an,[.163-i*.011,-.055,-.024+i*.016]),i?.0095:.0135,i?.0085:.0125),.008);return Math.max(d,-(p[1]-(an[1]-.069)))}
function glove(p){const g=(t,u=0,s=0)=>add(add(at(wr,dF,t),bic2,u),side,s);let d=con(p,g(-.075),g(.0),.046,.044);d=un(d,con(p,g(.03),g(.05),.05,.054),.03);d=un(d,ell2(p,g(.088,.004),.078,.057,.054),.03);
 d=un(d,con(p,g(.115,.028),g(.075,.05),.034,.03),.025);d=un(d,con(p,g(.035,.02,-.046),g(.1,.034,-.05),.021,.02),.012);return d}
const bic2=perp(bic,dF),ell2=(p,c,a,b,s)=>{const q=sub(p,c);return ell([dot(q,dF),dot(q,bic2),dot(q,side)],[0,0,0],[a,b,s])};
function shorts(p){let d=ell(p,[-.002,.935,0],[.128,.135,.162]);d=un(d,ell(p,[-.06,.9,.07],[.075,.08,.075]),.04);
 const t=(p[0]-hp[0])*dT[0]+(p[1]-hp[1])*dT[1]+(p[2]-hp[2])*dT[2];let l=con(p,add(hp,[0,.0,0]),at(hp,dT,.27),.112,.128);
 const q=sub(p,at(hp,dT,t)),a=Math.atan2(dot(q,knee),q[2]);l+=Math.sin(a*7+t*9)*.0045*Math.max(0,t/.2);l=Math.max(l,t-HEM);d=un(d,l,.04);
 d+=Math.sin(p[1]*70+p[2]*30)*.0016;d=Math.max(d,p[1]-WAIST);
 return Math.min(d,Math.max(ell(p,[0,1.0,0],[.113,.2,.143]),Math.abs(p[1]-WAIST+.018)-.02))}
function head(p){let d=ell(p,[.0,1.712,0],[.098,.098,.077]);d=un(d,ell(p,[.045,1.655,0],[.058,.075,.058]),.03);d=un(d,con(p,[.035,1.605,.03],[.082,1.592,.008],.026,.022),.03);
 d=un(d,con(p,[.0,1.63,.052],[.035,1.605,.036],.02,.02),.02);d=un(d,con(p,[.09,1.717,.012],[.08,1.72,.042],.012,.01),.012);d=un(d,ell(p,[.075,1.672,.043],[.022,.016,.018]),.014);
 d=cut(d,ell(p,[.112,1.697,.031],[.016,.011,.016]),.012);d=un(d,ell(p,[.092,1.696,.03],[.012,.008,.013]),.004);
 d=un(d,con(p,[.1,1.702,0],[.117,1.664,0],.0075,.0115),.01);d=un(d,ell(p,[.106,1.659,.011],[.01,.008,.008]),.006);
 d=un(d,ell(p,[.097,1.632,0],[.013,.0055,.024]),.005);d=un(d,ell(p,[.095,1.62,0],[.013,.0065,.02]),.004);
 let e=ell(p,[-.008,1.672,.079],[.02,.031,.011]);e=cut(e,ell(p,[-.003,1.674,.09],[.01,.018,.008]),.006);d=un(d,e,.008);
 return d}
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const hairline=p=>p[1]-(1.632+.068*ss(-.075,-.02,p[0])+.052*ss(.01,.05,p[0])); // the same line is in gl.js
function all(q){const p=[q[0],q[1],Math.abs(q[2])];let d=1;
 if(p[1]>1.4){let h=head(p);if(p[1]>1.6){const k=Math.max(0,Math.min(1,hairline(p)/.012));h-=.004*k}d=h}
 if(p[1]<1.66)d=un(d,skin(p),.03);if(p[1]>.55&&p[1]<1.1)d=Math.min(d,shorts(p));if(p[0]>.12&&p[1]>1.0&&p[1]<1.6)d=un(d,glove(p),.012);
 return d}
const grad=(p,e=.0015)=>nrm([all([p[0]+e,p[1],p[2]])-all([p[0]-e,p[1],p[2]]),all([p[0],p[1]+e,p[2]])-all([p[0],p[1]-e,p[2]]),all([p[0],p[1],p[2]+e])-all([p[0],p[1],p[2]-e])]);

// surface nets on a box
const V=[],T=[];
function net(lo,hi,s){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/s)+1),I=(x,y,z)=>x+n[0]*(y+n[1]*z),F=new Float32Array(n[0]*n[1]*n[2]),id=new Int32Array(F.length).fill(-1);
 for(let z=0;z<n[2];z++)for(let y=0;y<n[1];y++)for(let x=0;x<n[0];x++)F[I(x,y,z)]=all([lo[0]+x*s,lo[1]+y*s,lo[2]+z*s]);
 for(let z=0;z<n[2]-1;z++)for(let y=0;y<n[1]-1;y++)for(let x=0;x<n[0]-1;x++){let c=0,a=[0,0,0];const e=(x1,y1,z1,x2,y2,z2)=>{const f=F[I(x+x1,y+y1,z+z1)],g=F[I(x+x2,y+y2,z+z2)];if((f<0)!==(g<0)){const t=f/(f-g);a[0]+=x1+(x2-x1)*t;a[1]+=y1+(y2-y1)*t;a[2]+=z1+(z2-z1)*t;c++}};
  for(const[i,j]of[[0,0],[0,1],[1,0],[1,1]]){e(0,i,j,1,i,j);e(i,0,j,i,1,j);e(i,j,0,i,j,1)}if(!c)continue;
  let p=[lo[0]+(x+a[0]/c)*s,lo[1]+(y+a[1]/c)*s,lo[2]+(z+a[2]/c)*s];for(let k=0;k<2;k++){const g=grad(p);p=add(p,g,-Math.max(-s*.3,Math.min(s*.3,all(p)))*.7)}
  id[I(x,y,z)]=V.length;V.push(p)}
 const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?T.push(a,b,c,a,c,d):T.push(a,c,b,a,d,c)};
 for(let z=1;z<n[2]-1;z++)for(let y=1;y<n[1]-1;y++)for(let x=1;x<n[0]-1;x++){const f=F[I(x,y,z)]<0;
  if(f!==F[I(x+1,y,z)]<0)quad(id[I(x,y-1,z-1)],id[I(x,y,z-1)],id[I(x,y,z)],id[I(x,y-1,z)],f);
  if(f!==F[I(x,y+1,z)]<0)quad(id[I(x-1,y,z-1)],id[I(x-1,y,z)],id[I(x,y,z)],id[I(x,y,z-1)],f);
  if(f!==F[I(x,y,z+1)]<0)quad(id[I(x-1,y-1,z)],id[I(x,y-1,z)],id[I(x,y,z)],id[I(x-1,y,z)],f)}}
const Z=wr[2]+.2,q=+process.env.Q||.0105;net([-.22,-.02,-Z],[.52,1.52,Z],q);const body=V.length;net([-.13,1.505,-.11],[.15,1.84,.11],.0052);

// bones: 0 hips 1 chest 2 head, then 7 a side (z<0 first): upper arm loose, upper arm, forearm, thigh loose, thigh, shin, foot
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function weigh(v){const w=new Float64Array(17),p=[v[0],v[1],Math.abs(v[2])],o=v[2]<0?3:10,put=(b,k)=>{w[b]+=k};
 const plane=(j,d1,d2,r)=>sm(-r,r,dot(sub(p,j),nrm(add(d1,d2))));
 if(p[1]>.99||p[0]>.2&&p[1]>.9){ // trunk, head, arms
  const dA=Math.min(con(p,add(sh,dU,.02),el,.045,.035),con(p,el,add(wr,dF,.12),.035,.05)),dB=Math.min(ell(p,[0,1.2,0],[.11,.24,.155]),con(p,[0,1.38,0],[0,1.39,.13],.06,.05));
  const arm=sm(.075,.15,p[2]+Math.max(0,p[0]-.1)*.6)*sm(-.045,.06,dB-dA),hd=sm(1.5,1.6,p[1]),ch=sm(1.0,1.2,p[1]);put(2,(1-arm)*hd);put(1,(1-arm)*(1-hd)*ch);put(0,(1-arm)*(1-hd)*(1-ch));
  const f=plane(el,dU,dF,.045),t=sm(.03,.2,dot(sub(p,sh),dU));put(o+2,arm*f);put(o+1,arm*(1-f)*t);put(o,arm*(1-f)*(1-t))}
 else{const s=v[2],lead=sm(-.022,.022,-s),leg=sm(-.03,.13,dot(sub(p,hp),dT)-Math.max(0,.05-p[2])*.4),k=plane(kn,dT,dS,.055),f=plane(an,dS,nrm(sub(to,an)),.026),t=sm(.02,.26,dot(sub(p,hp),dT));
  const ch=sm(1.0,1.2,p[1]);put(0,1-leg);for(const[b,m]of[[3,lead],[10,1-lead]]){const l=leg*m;put(b+6,l*k*f);put(b+5,l*k*(1-f));put(b+4,l*(1-k)*t);put(b+3,l*(1-k)*(1-t))}}
 return[...w].map((x,i)=>[i,x]).sort((a,b)=>b[1]-a[1]).slice(0,4)}
// how closed-in each spot is, for soft shading
const occ=(p,n)=>{let o=0;for(const h of[.012,.03,.06])o+=Math.max(0,h-all(add(p,n,h)))/h*(h<.02?.25:.4);return Math.max(0,1-o)};
const lo=[-.3,-.1,-.8],R=2.1,n=V.length,B=Buffer.alloc(n*20);
V.forEach((p,i)=>{const g=grad(p),w=weigh(p),o=i*20,t=w.reduce((a,b)=>a+b[1],0);for(let k=0;k<3;k++)B.writeUInt16LE(Math.round((p[k]-lo[k])/R*65535),o+k*2);B.writeUInt8(Math.round(occ(p,g)*255),o+6);for(let k=0;k<3;k++)B.writeInt8(Math.round(g[k]*127),o+8+k);let left=255;for(let k=3;k>=0;k--){const u=k?Math.round(w[k][1]/t*255):left;left-=k?u:0;B.writeUInt8(w[k][0],o+12+k);B.writeUInt8(u,o+16+k)}});
if(n>65535)throw Error('too many points '+n);const X=Buffer.from(new Uint16Array(T).buffer);
const r4=a=>a.map(v=>+v.toFixed(4));
fs.writeFileSync('web/fighter.js','// made by tools/fighter.mjs\nconst FIGHTER='+JSON.stringify({n,lo,R,j:{P,C,N,H,sh:r4(sh),el:r4(el),wr:r4(wr),hp,kn:r4(kn),an:r4(an),to:r4(to)},dU:r4(dU),dF:r4(dF),dT:r4(dT),dS:r4(dS),HEM,WAIST,v:B.toString('base64'),t:X.toString('base64')})+';\n');
console.log(body,'body +',n-body,'head points,',T.length/3,'triangles,',Math.round(fs.statSync('web/fighter.js').size/1024),'KB');
