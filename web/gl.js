/* Draws the sculpted fighter (fighter.js) on the graphics chip. One hidden picture is shared by every canvas on the page.
   GL.draw(canvas, joints, {az, south, bag, zoom, cx}) gives false if this device can't, and figure.js falls back to flat drawing. */
const GL=(()=>{
const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// a frame is three directions; a turn is nine numbers, row by row
const frame=(a,s)=>{a=nrm(a);s=nrm(add(s,a,-dot(s,a)));return[a,s,cross(a,s)]};
const turn=(F,G)=>{const m=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)m.push(F[0][r]*G[0][c]+F[1][r]*G[1][c]+F[2][r]*G[2][c]);return m};
const ap=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const mul=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[c+3]+a[r*3+2]*b[c+6]);return o};
const arc=(a,b)=>{const v=cross(a,b),c=dot(a,b),k=1/(1+Math.max(c,-.95));return[c+v[0]*v[0]*k,v[0]*v[1]*k-v[2],v[0]*v[2]*k+v[1],v[0]*v[1]*k+v[2],c+v[1]*v[1]*k,v[1]*v[2]*k-v[0],v[0]*v[2]*k-v[1],v[1]*v[2]*k+v[0],c+v[2]*v[2]*k]};
let J0;
function rest(){const j=FIGHTER.j,L=v=>[v[0],v[1],-v[2]];J0={P:j.P,C:j.C,N:j.N,H:j.H,F:add(j.H,[1,0,0])};for(const[k,n]of[['s','sh'],['e','el'],['w','wr'],['h','hp'],['k','kn'],['a','an'],['t','to']]){J0[k+'l']=L(j[n]);J0[k+'r']=j[n]}}
function frames(J){const up=sub(J.C,J.P),F={hip:frame(up,sub(J.hr,J.hl)),chest:frame(up,sub(J.sr,J.sl)),head:frame(sub(J.F,J.H),add(nrm(up),[0,1.2,0]))};
 for(const s of['l','r']){const u=sub(J['e'+s],J['s'+s]),f=sub(J['w'+s],J['e'+s]),h=cross(u,f),t=sub(J['k'+s],J['h'+s]),c=sub(J['a'+s],J['k'+s]),g=cross(t,c);F[s]={u:frame(u,h),f:frame(f,h),t:frame(t,g),c:frame(c,g),x:frame(sub(J['t'+s],J['a'+s]),sub(J['k'+s],J['a'+s])),ud:nrm(u),td:nrm(t)}}return F}
let F0;
const half=(R,a,from,to)=>{const s=ap(R,from),c=dot(s,to),n=dot(cross(s,to),a),f=Math.atan2(n,c)/2,C=Math.cos(f),S=Math.sin(f),k=1-C,[x,y,z]=a;return mul([C+x*x*k,x*y*k-z*S,x*z*k+y*S,x*y*k+z*S,C+y*y*k,y*z*k-x*S,x*z*k-y*S,y*z*k+x*S,C+z*z*k],R)};
function bones(J){const F=frames(J),out=new Float32Array(17*12);const put=(i,m,from,to)=>{const q=ap(m,from);for(let r=0;r<3;r++){out.set(m.slice(r*3,r*3+3),i*12+r*4);out[i*12+r*4+3]=to[r]-q[r]}};
 const mh=turn(F.hip,F0.hip),mc=turn(F.chest,F0.chest);put(0,mh,J0.P,J.P);put(1,mc,J0.C,J.C);put(2,turn(F.head,F0.head),J0.H,J.H);
 ['l','r'].forEach((s,i)=>{const o=3+i*7,a=F[s],b=F0[s];put(o,half(mul(arc(ap(mc,b.ud),a.ud),mc),a.ud,b.u[1],a.u[1]),J0['s'+s],J['s'+s]);put(o+1,turn(a.u,b.u),J0['s'+s],J['s'+s]);put(o+2,turn(a.f,b.f),J0['e'+s],J['e'+s]);
  put(o+3,half(mul(arc(ap(mh,b.td),a.td),mh),a.td,b.t[1],a.t[1]),J0['h'+s],J['h'+s]);put(o+4,turn(a.t,b.t),J0['h'+s],J['h'+s]);put(o+5,turn(a.c,b.c),J0['k'+s],J['k'+s]);put(o+6,turn(a.x,b.x),J0['a'+s],J['a'+s])});return out}
const HEAD='#version 300 es\nprecision highp float;precision highp int;\n';
const SKIN=`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 bi;layout(location=3)in vec4 bw;layout(location=4)in float ao;uniform vec4 B[51];uniform mat4 VP;uniform mat4 LM;uniform float south;uniform vec4 lo;
void move(out vec3 P,out vec3 N,out vec3 q){q=lo.xyz+p*lo.w;vec4 a=vec4(0.),b=a,c=a;for(int i=0;i<4;i++){int k=int(bi[i]+.5)*3;a+=B[k]*bw[i];b+=B[k+1]*bw[i];c+=B[k+2]*bw[i];}vec4 h=vec4(q,1.);P=vec3(dot(a,h),dot(b,h),dot(c,h));N=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));P.z*=south;N.z*=south;}`;
const LIGHT=`uniform highp sampler2D sm;uniform vec3 L;uniform vec3 eye;in vec4 lp;
float shade(float bias){vec3 s=lp.xyz*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99)return 1.;float r=0.;vec2 t=1./vec2(textureSize(sm,0));for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++)r+=step(s.z-bias,texture(sm,s.xy+(vec2(x,y)-.5)*t*1.3).r);return r/16.;}
vec3 tone(vec3 c){c*=1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 lit(vec3 base,vec3 N,vec3 V,float sh,float ao,float gloss,float spec,float soft){float d=dot(N,L);float k=mix(clamp(d,0.,1.),smoothstep(-.35,1.,d),soft)*sh;vec3 c=base*k*vec3(2.5,2.3,2.05);
 c+=base*vec3(.5,.16,.08)*soft*smoothstep(-.3,.1,d)*smoothstep(.5,.0,d)*.35*sh;
 float u=N.y*.5+.5;c+=base*mix(vec3(.13,.11,.11),vec3(.3,.37,.5),u)*ao;
 vec3 H=normalize(L+V);c+=vec3(1.,.96,.9)*pow(max(dot(N,H),0.),gloss)*spec*sh*step(0.,d);
 float f=pow(1.-max(dot(N,V),0.),3.);vec3 rl=normalize(vec3(-L.x,.35,-L.z));c+=vec3(.55,.75,1.)*f*(.25+1.1*max(dot(N,rl),0.))*ao*(.35+base*1.3);return c;}`;
const V1=HEAD+SKIN+`out vec3 P,N,q;out float a;out vec4 lp;void main(){move(P,N,q);a=ao;gl_Position=VP*vec4(P,1.);lp=LM*vec4(P+N*.009,1.);}`;
const F1=HEAD+LIGHT+`in vec3 P,N,q;in float a;out vec4 o;uniform vec3 wr,dF,hp,dT,kn,dS;uniform vec2 cutp;uniform float still;
float ed(float d){float w=max(fwidth(d),.0004);return smoothstep(-w,w,d);}
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 s=vec3(q.xy,abs(q.z)),n=normalize(N),V=normalize(eye-P);
 vec3 side=q.z<0.?vec3(.13,.42,1.):vec3(.93,.13,.1);
 vec3 col=vec3(.63,.415,.295);col*=.93+.09*noise(q*26.)+.05*noise(q*150.);col=mix(col,vec3(.70,.42,.34),.35*smoothstep(1.66,1.6,s.y)*step(1.6,s.y));float gloss=22.,spec=.085+.1*noise(q*9.),soft=1.;
 // face and hair
 if(q.y>1.55){float hl=q.y-(1.632+.068*smoothstep(-.075,-.02,q.x)+.052*smoothstep(.01,.05,q.x));float hair=smoothstep(-.004,mix(.034,.008,smoothstep(.02,.05,q.x)),hl+(noise(q*420.)-.5)*.012)*(1.-smoothstep(.0755,.078,s.z)*step(q.y,1.706)*step(-.03,q.x)*step(q.x,.014));col=mix(col,vec3(.075,.06,.055)*(.8+.5*noise(q*vec3(300.,160.,300.))),hair);spec=mix(spec,.1,hair);soft=mix(soft,.2,hair);
  if(q.x>.05){vec2 e=vec2((s.z-.031)/.0125,(q.y-1.6955-(s.z-.03)*.12)/.0048);float r=length(e);col=mix(col,vec3(.8,.78,.74),1.-smoothstep(.85,1.,r));col=mix(col,vec3(.05,.03,.025),(1.-smoothstep(.36,.42,length(vec2(s.z-.031,q.y-1.696)/.0125)))*step(r,1.));col=mix(col,vec3(.09,.05,.04),smoothstep(.8,.95,r)*(1.-smoothstep(1.05,1.35,r))*step(1.692,q.y));
   float br=length(vec2((s.z-.032)/.021,(q.y-1.7165+(s.z-.03)*(s.z-.03)*12.)/.0048));col=mix(col,vec3(.08,.06,.05),(1.-smoothstep(.7,1.1,br))*.9);
   float m=length(vec2(q.z/.026,(q.y-1.6265)/.0115));col=mix(col,vec3(.62,.27,.23),(1.-smoothstep(.6,1.05,m))*.75);col*=1.-.6*(1.-smoothstep(.0008,.0022,abs(q.y-1.6265)))*step(s.z,.022);}}
 // shorts: gold with a dark band and side stripe in the corner colour
 float t=dot(s-hp,dT),sho=ed(cutp.y+.004-q.y)*ed(cutp.x+.009-t)*step(q.y,1.1);if(sho>0.){vec3 c=vec3(.93,.6,.08);float band=ed(q.y-(cutp.y-.041));c=mix(c,vec3(.055,.06,.075),band);float hem=ed(t-cutp.x+.02);c=mix(c,vec3(.055,.06,.075),hem);float st=ed(s.z-(.118+.07*clamp(t/.2,0.,1.)))*(1.-smoothstep(.02,.03,abs(q.x-.03-t*.3)));c=mix(c,side,st*(1.-band)*(1.-hem));c*=1.-.75*ed(t-cutp.x+.0015);col=mix(col,c,sho);gloss=mix(gloss,18.,sho);spec=mix(spec,.3,sho);soft=mix(soft,.15,sho);}
 // gloves
 float g=dot(s-wr,dF),gl=ed(g+.074)*step(.14,q.x)*step(1.,q.y)*step(q.y,1.6);if(gl>0.){vec3 c=side;float cuff=1.-ed(g+.004);c=mix(c,mix(vec3(.9,.88,.84),side*.35,step(abs(g+.04),.012)),cuff);c*=1.-.45*(1.-smoothstep(.0008,.0028,abs(g-.018)));col=mix(col,c,gl);gloss=mix(gloss,55.,gl);spec=mix(spec,.6,gl);soft=mix(soft,.1,gl);}
 // ankle supports
 float k=dot(s-kn,dS),an=ed(k-.27)*(1.-ed(q.x-kn.x+.1))*step(q.y,.5);an*=step(k,.485);if(an>0.){vec3 c=side*(.9+.12*sin(k*900.));c=mix(c,vec3(.92),(1.-smoothstep(.003,.0045,abs(k-.285))));col=mix(col,c,an);spec=mix(spec,.04,an);soft=mix(soft,.1,an);}
 float sh=shade(.004+.009*(1.-max(dot(n,L),0.)));o=vec4(tone(lit(lin(col),n,V,sh,a*a,gloss,spec,soft)),1.);}`;
const VS=HEAD+SKIN+`void main(){vec3 P,N,q;move(P,N,q);gl_Position=LM*vec4(P,1.);}`,FS=HEAD+'out vec4 o;void main(){o=vec4(1.);}';
const V2=HEAD+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;uniform mat4 VP;uniform mat4 LM;uniform vec4 tilt;uniform float south;out vec3 P,N;out vec2 u;out vec4 lp;
void main(){P=p;N=n;u=uv;if(tilt.w>0.){float c=cos(tilt.x),s=sin(tilt.x);P.y-=3.;P.xy=vec2(P.x*c-P.y*s,P.x*s+P.y*c);N.xy=vec2(N.x*c-N.y*s,N.x*s+N.y*c);P.y+=3.;P.x+=tilt.z;}gl_Position=VP*vec4(P,1.);lp=LM*vec4(P,1.);}`;
const F2=HEAD+LIGHT+`in vec3 P,N;in vec2 u;out vec4 o;uniform sampler2D art;uniform float kind;uniform float south;
void main(){vec3 n=normalize(N),V=normalize(eye-P);if(kind>1.5){float r=length(P.xz-vec2(.45,0.));float sh=shade(.004);float pool=smoothstep(1.75,.1,r);float al=pool*(.28+.6*(1.-sh));vec3 c=mix(vec3(0.),vec3(.34,.37,.42)*.9,sh);o=vec4(c*al,al);return;}
 float sh=shade(.006);if(kind>.5){o=vec4(tone(lit(vec3(.3,.32,.35),n,V,sh,1.,40.,.7,0.)),1.);return;}
 vec4 t=texture(art,vec2((south<0.?u.x:-u.x)+.22,u.y));vec3 c=lin(t.rgb);o=vec4(tone(lit(c,n,V,sh,1.,30.,.32,0.)),1.);}`;
let gl,cv,ok,pr={},va={},shadow,box=[0,0],art;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function solid(P,X){const a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(P),gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,2,24]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,32,o)});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(X),gl.STATIC_DRAW);return{a,n:X.length}}
function bag(){const P=[],X=[],R=.17,S=56,prof=[[0,.5,0,-1],[.12,.5,0,-1],[.152,.507,.5,-.86],[.168,.528,.95,-.3],[R,.56,1,0],[R,1.79,1,0],[.168,1.822,.95,.3],[.152,1.843,.5,.86],[.12,1.85,0,1],[0,1.85,0,1]];
 prof.forEach(([r,y,nr,ny])=>{for(let i=0;i<=S;i++){const a=i/S*2*Math.PI;P.push(Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(a)*nr,ny,Math.sin(a)*nr,i/S*2,1-(y-.5)/1.35)}});for(let k=0;k<prof.length-1;k++)for(let i=0;i<S;i++){const a=k*(S+1)+i,b=a+S+1;X.push(a,b,a+1,b,b+1,a+1)}return[P,X]}
function rods(){const P=[],X=[],rod=(a,b,r)=>{const d=nrm(sub(b,a)),u=nrm(cross(d,[.3,.1,.9])),v=cross(d,u),o=P.length/8;for(const e of[a,b])for(let i=0;i<8;i++){const t=i*Math.PI/4,n=add([u[0]*Math.cos(t),u[1]*Math.cos(t),u[2]*Math.cos(t)],v,Math.sin(t));P.push(...add(e,n,r),...n,0,0)}for(let i=0;i<8;i++){const j=(i+1)%8;X.push(o+i,o+8+i,o+j,o+8+i,o+8+j,o+j)}};
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.6;rod([Math.cos(a)*.15,1.83,Math.sin(a)*.15],[0,2.12,0],.007)}for(let i=0;i<22;i++)rod([i%2?.008:0,2.1+i*.045,i%2?0:.008],[i%2?-.008:0,2.15+i*.045,i%2?0:-.008],.0065);return[P,X]}
function paint(){const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');g.fillStyle='#3b4048';g.fillRect(0,0,512,1024);for(let i=0;i<5200;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'190,200,215'},${Math.random()*.06})`;const w=2+Math.random()*7;g.fillRect(Math.random()*512,Math.random()*1024,w,w*.6)}
 const sc=g.createRadialGradient(256,430,20,256,430,330);sc.addColorStop(0,'rgba(190,195,200,.16)');sc.addColorStop(1,'rgba(190,195,200,0)');g.fillStyle=sc;g.fillRect(0,0,512,1024);
 for(const y of[52,972]){g.fillStyle='#22262c';g.fillRect(0,y-26,512,52);g.strokeStyle='#8d949c';g.setLineDash([9,6]);g.lineWidth=2;for(const d of[-21,21]){g.beginPath();g.moveTo(0,y+d);g.lineTo(512,y+d);g.stroke()}}
 g.setLineDash([]);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,0,5,1024);g.setLineDash([9,6]);g.beginPath();g.moveTo(14,80);g.lineTo(14,945);g.stroke();
 g.save();g.translate(256,520);g.rotate(-Math.PI/2);g.fillStyle='#e9e4d8';g.font='700 210px "Roboto Condensed","sans-serif-condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('KRU',0,12);g.restore();
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t}
const SIZE=1024;
function start(){rest();F0=frames(J0);pr={body:prog(V1,F1),dark:prog(VS,FS),thing:prog(V2,F2),tdark:prog(V2,FS)};
 const b=bytes(FIGHTER.v),x=new Uint16Array(bytes(FIGHTER.t).buffer),a=gl.createVertexArray();gl.bindVertexArray(a);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);
 [[0,3,gl.UNSIGNED_SHORT,true,0],[1,3,gl.BYTE,true,8],[2,4,gl.UNSIGNED_BYTE,false,12],[3,4,gl.UNSIGNED_BYTE,true,16],[4,1,gl.UNSIGNED_BYTE,true,6]].forEach(([i,n,t,z,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,20,o)});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,x,gl.STATIC_DRAW);
 va={body:{a,n:x.length},bag:solid(...bag()),rods:solid(...rods()),floor:solid([-2,0,-2.5,0,1,0,0,0,3,0,-2.5,0,1,0,0,0,3,0,2.5,0,1,0,0,0,-2,0,2.5,0,1,0,0,0],[0,2,1,0,3,2])};art=paint();
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SIZE,SIZE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);shadow={t,f};gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.DEPTH_TEST)}
function init(){ok=false;try{cv=document.createElement('canvas');cv.width=cv.height=16;gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl||typeof FIGHTER==='undefined')return;start();ok=true;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false});cv.addEventListener('webglcontextrestored',()=>{try{start();ok=true}catch{ok=false}})}catch(e){console.error('3D figure: '+e.message);ok=false}}
const mat=(x,y,z,o)=>[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,o),-dot(y,o),-dot(z,o),1];
const m4=(a,b)=>{const o=[];for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o.push(s)}return o};
function draw(c2,J,o={}){if(ok===undefined)init();if(!ok||gl.isContextLost())return false;const W=c2.width,H=c2.height;if(!W||!H)return true;
 if(cv.width<W||cv.height<H){cv.width=Math.max(cv.width,W);cv.height=Math.max(cv.height,H)}
 const az=o.az??-.5,el=o.el??.13,m=o.south?-1:1,cx=o.cx??.42,cy=o.cy??.91,D=4.4;
 // the camera walks round the middle of the scene; southpaw is the mirror image
 const back=nrm([-Math.sin(az),Math.tan(el),Math.cos(az)*1]);back[2]*=m;const T=[cx,cy,0],eye=add(T,back,D),z=back,x=nrm(cross([0,1,0],z)),y=cross(z,x),f=Math.min(1/1.04,(W/H)/.86)*D*(o.zoom||1),n=1,F=9;
 const PJ=[f*H/W,0,0,0,0,f,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0],VP=m4(PJ,mat(x,y,z,eye));
 const L=nrm(add(add(add([0,0,0],x,-.62*m),y,.85),z,.62)),lz=L,lx=nrm(cross([0,1,0],lz)),ly=cross(lz,lx),lo=add([.4,.95,0],L,3),s=1/1.35,LM=m4([s,0,0,0,0,s,0,0,0,0,-2/6,0,0,0,-1,1],mat(lx,ly,lz,lo));
 const B=bones(J),tilt=[o.bag||0,0,.97,1];
 const body=p=>{gl.useProgram(p.p);const u=p.u;gl.uniform4fv(u.B,B);gl.uniformMatrix4fv(u.LM,false,LM);gl.uniform1f(u.south,m);gl.uniform4f(u.lo,...FIGHTER.lo,FIGHTER.R);if(u.VP){gl.uniformMatrix4fv(u.VP,false,VP);gl.uniform3fv(u.L,L);gl.uniform3fv(u.eye,eye);gl.uniform1i(u.sm,0);const j=FIGHTER.j;gl.uniform3fv(u.wr,j.wr);gl.uniform3fv(u.dF,FIGHTER.dF);gl.uniform3fv(u.hp,j.hp);gl.uniform3fv(u.dT,FIGHTER.dT);gl.uniform3fv(u.kn,j.kn);gl.uniform3fv(u.dS,FIGHTER.dS);gl.uniform2f(u.cutp,FIGHTER.HEM,FIGHTER.WAIST)}gl.bindVertexArray(va.body.a);gl.drawElements(gl.TRIANGLES,va.body.n,gl.UNSIGNED_SHORT,0)};
 const thing=(p,k,t,kind)=>{gl.useProgram(p.p);const u=p.u;gl.uniformMatrix4fv(u.VP,false,p===pr.tdark?LM:VP);if(u.LM)gl.uniformMatrix4fv(u.LM,false,LM);gl.uniform4fv(u.tilt,t);if(u.L){gl.uniform3fv(u.L,L);gl.uniform3fv(u.eye,eye);gl.uniform1i(u.sm,0);gl.uniform1i(u.art,1);gl.uniform1f(u.kind,kind);gl.uniform1f(u.south,m)}gl.bindVertexArray(va[k].a);gl.drawElements(gl.TRIANGLES,va[k].n,gl.UNSIGNED_SHORT,0)};
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,shadow.f);gl.viewport(0,0,SIZE,SIZE);gl.clear(gl.DEPTH_BUFFER_BIT);body(pr.dark);thing(pr.tdark,'bag',tilt,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,cv.height-H,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,shadow.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,art);gl.activeTexture(gl.TEXTURE0);
 body(pr.body);thing(pr.thing,'bag',tilt,0);thing(pr.thing,'rods',tilt,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);thing(pr.thing,'floor',[0,0,0,0],2);
 const g=c2.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(cv,0,0,W,H,0,0,W,H);return true}
return{draw,get ok(){if(ok===undefined)init();return ok}}})();
