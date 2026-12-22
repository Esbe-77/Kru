/* Plan writes a session as a padholder would call it. Core plays it; Core.java on the phone follows the same rules, so change both together. */
const Plan=(()=>{
const rnd=n=>Math.random()*n|0,pick=a=>a[rnd(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sides=(t,south)=>t.replace(/\{L\}/g,south?'right':'left').replace(/\{R\}/g,south?'left':'right'),cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
// spoken in pairs, "Jab cross, hook low kick", so it has a beat instead of sounding like a shopping list
function call(m,south){const w=[];for(let i=0;i<m.length;i++){if(m[i]==='j'&&m[i+1]==='j'){w.push('double jab');i++}else w.push(MOVES[m[i]][0])}let o='';w.forEach((x,i)=>o+=(i?(i%2?' ':', '):'')+x);return cap(sides(o,south))}
const speak=s=>s?300+s.length*58:0; // about how long the voice takes, ms
// counted from when the voice stops, like a padholder who waits for you: hear it, throw it all, get your hands back.
// A kick, knee or teep leaves you on one leg, so finishing on one takes longer to reset
const LEG='KkLlHtTNnS',room=m=>[...m].reduce((t,x)=>t+MOVES[x][1],0)*1.05+420+(LEG.includes(m.at(-1))?300:120);
const RESTS=['Rest','Good. Rest','Rest. Deep breaths'];
const words=t=>t.split(' '),upto=(a,lv)=>a.slice(Math.max(0,lv-2),lv).flatMap(words);
function round(S,n,N,used){const lv=S.level,mix=S.topic==='mix',it=[],x0=n===0?1.1:n>=N-1&&n?.88:n>=N/2?.94:1,len=()=>it.reduce((t,x)=>t+x.gap+speak(x.s),0);
 const all=Object.values(TOPICS),T=()=>mix?pick(all):TOPICS[S.topic];
 if(n&&n===N-1)it.push({s:'Last round',gap:500,c:'',show:''});
 const say=(text,gap,o={})=>it.push({s:cap(sides(text,S.south)),gap:Math.round(gap*x0),c:o.c||'',show:o.c?'1':'',feed:o.d});
 const hit=(m,text)=>{text=text||call(m,S.south);say(text,room(m),{c:'x'})};
 const fresh=(f,o,k)=>{let v,i=0;do v=f();while(JSON.stringify(v)===o[k]&&i++<8);o[k]=JSON.stringify(v);return v},was={};
 // something comes at you, you answer straight away
 const guard=()=>{const t=T(),[g,m]=fresh(()=>[pick([...t.g[lv-1]].filter(x=>x!==' ')),pick(upto(t.a,lv))],was,'g');say(call(g,S.south),260,{c:'x',d:1});hit(m)};
 const move=cue=>{const m=fresh(()=>pick(MOVE.filter(m=>m[0]<=lv)),was,'m');say(m[1]+(cue?'. '+pick(CUES):''),m[2]*(lv===3?.85:1),{d:1})};
 const singles=()=>{for(const m of fresh(()=>pick(upto(T().s,lv)),was,'s'))hit(m)};
 // two phrases a round, new ones each round, near the top of your level once you're warm
 const want=n===0?Math.max(1,lv-1):lv,pool=[];for(const[k,t]of Object.entries(TOPICS))if(mix||k===S.topic)t.d.forEach((d,l)=>{if(l+1===want||l+2===want)d.forEach(p=>{const q={k,p,l:l+1};pool.push(q);if(l+1===want)pool.push(q)})});
 let left=pool.filter(q=>!used.has(q.p));if(new Set(left.map(q=>q.p)).size<2){pool.forEach(q=>used.delete(q.p));left=pool}
 const one=pick(left),other=left.filter(q=>q.p!==one.p),two=[one,pick(mix&&other.some(q=>q.k!==one.k)?other.filter(q=>q.k!==one.k):other)].map(q=>{used.add(q.p);return words(q.p)});
 const full=two.map(d=>d.at(-1)),topic=mix?{}:TOPICS[S.topic];
 // each phrase: small, again, bigger, again, then with something coming back at you
 two.forEach((d,k)=>{d.forEach((m,i)=>{hit(m);hit(m,'Again');if(topic.feet&&i)move()});move();guard();hit(full[k]);if(topic.more)guard();hit(full[k],'Again');if(k)singles();move(1)});
 // then it opens up: short clusters, never the same shape twice in a row, with a reset after each
 let last=-1,i=0;while(len()<S.len*1600){const bits=[()=>{const m=full[i%2];hit(m);if(Math.random()<.5)hit(m,Math.random()<.5?'Again':'One more')},guard,singles,()=>{hit(full[(i+1)%2]);guard()},()=>{guard();guard()}];
  for(let k=0;k<(lv===1||topic.feet?2:3);k++){let b;do b=topic.more&&Math.random()<.4?4:rnd(bits.length);while(b===last);last=b;bits[b]()}move(i%3===1);i++}
 const b=T().burn,F=[{s:'Last ten. '+cap(sides(b[0],S.south)),gap:150,c:'',show:''}];for(let k=0;k<30;k++)F.push({s:cap(b[1]),gap:b[2],c:'x',show:'1'});
 return{title:'Round '+(n+1),dur:S.len*1000,rest:S.rest*1000,items:it,fin:n?{at:13000,items:F}:null,ritems:n<N-1?[{s:pick(RESTS),gap:1000,c:'',show:''}]:[]}}
function build(S){S={south:false,topic:'mix',level:1,rounds:6,len:180,rest:60,pace:1,...S};const used=new Set(),rounds=[];for(let n=0;n<S.rounds;n++)rounds.push(round(S,n,S.rounds,used));const t=TOPICS[S.topic];
 return{prep:12000,first:(t?t.n:'Mixed')+'. Gloves on.',rounds,pace:S.pace*(S.level===1?1.06:1)}}
// every line that can ever be said, so each one can be recorded (tools/voice.py)
function lines(){const o=new Set(['Last round','Ten seconds.','Time. Good work.','Again','One more',...RESTS,'Mixed. Gloves on.']);for(const south of[false,true]){const T=t=>o.add(cap(sides(t,south)));for(const m of MOVE){T(m[1]);CUES.forEach(c=>T(m[1]+'. '+c))}
 for(const t of Object.values(TOPICS)){o.add(t.n+'. Gloves on.');T('Last ten. '+cap(sides(t.burn[0],south)));T(t.burn[1]);for(const w of[...t.d.flat(),...t.a].flatMap(words))o.add(call(w,south));for(const c of(t.s.join('')+t.g.join('')).replace(/ /g,''))o.add(call(c,south))}}return[...o]}
// flat text for the phone's background player
const clean=s=>String(s||'').replace(/[\t\n\r]/g,' ');
function encode(p){const L=[['P',p.prep,clean(p.first),p.pace].join('\t')],I=(k,x)=>L.push([k,x.gap,x.c||'','',x.feed?1:0,clean(x.show),clean(x.s)].join('\t'));for(const r of p.rounds){L.push(['R',r.dur,r.rest,r.fin?r.fin.at:0,clean(r.title)].join('\t'));r.items.forEach(x=>I('I',x));if(r.fin)r.fin.items.forEach(x=>I('F',x));r.ritems.forEach(x=>I('Q',x))}return L.join('\n')}
return{lines,build,encode,call,sides,speak,cap}})();

/* The player. voice = {say(text), stop(), busy(), snd(name)}. tick(now) is called about 20 times a second with a steady clock in ms. */
class Core{
 constructor(text,voice){this.v=voice;this.R=[];this.pace=1;let r;for(const l of text.split('\n')){const f=l.split('\t');if(f[0]==='P'){this.prep=+f[1];this.first=f[2];this.pace=+f[3]}else if(f[0]==='R')this.R.push(r={dur:+f[1],rest:+f[2],fin:+f[3],title:f[4],I:[],F:[],Q:[]});else r[f[0]].push({gap:+f[1],c:f[2],snd:f[3],feed:f[4]==='1',show:f[5],s:f[6]})}
  this.phase='prep';this.round=0;this.left=this.prep;this.last=-1;this.paused=false;this.list=null;this.i=-1;this.st='idle';this.cur=null;this.wait=0;this.spoke=0;this.done={};this.work=0;this.mark=99;this.calls=0;this.begun=false}
 tick(now){const dt=this.last<0?0:Math.max(0,Math.min(now-this.last,500));this.last=now;if(this.paused||this.phase==='done')return;
  if(!this.begun){this.begun=true;this.v.say(this.first)}
  this.left-=dt;if(this.phase==='round')this.work+=dt;const s=Math.ceil(this.left/1000);
  if(this.phase!=='round'&&s<=3&&s>0&&s<this.mark){this.mark=s;this.v.snd('tick')}
  if(this.phase==='rest'&&s<=10&&this.mark>10){this.mark=10;this.list=null;this.v.stop();this.v.say('Ten seconds.')}
  if(this.phase==='round'&&s<=10&&this.mark>10){this.mark=10;this.v.snd('sticks')}
  if(this.left<=0)return this.turn();
  this.feed(dt)}
 turn(){this.v.stop();this.mark=99;this.st='idle';this.cur=null;this.i=-1;const r=this.R[this.round];
  if(this.phase==='round'){this.v.snd('end');if(this.round===this.R.length-1){this.phase='done';this.left=0;this.v.say('Time. Good work.');return}
   if(r.rest>0){this.phase='rest';this.left=r.rest;this.list=r.Q;this.wait=1500;this.st='gap';return}this.round++}
  else if(this.phase==='rest')this.round++;
  this.phase='round';this.left=this.R[this.round].dur;this.list=this.R[this.round].I;this.v.snd('bell');this.wait=900;this.st='gap'}
 feed(dt){const r=this.R[this.round];if(!this.list)return;
  if(this.st==='say'){this.spoke+=dt;if(this.spoke>250&&(!this.v.busy()||this.spoke>4000+this.cur.s.length*130)){this.st='gap';this.wait=this.cur.gap*(this.phase==='round'&&this.list!==r.F?this.pace:1)}return}
  if(this.st==='gap'){this.wait-=dt;if(this.wait>0)return;if(this.cur&&this.cur.c&&this.cur.show)this.done[this.cur.c]=(this.done[this.cur.c]||0)+1;this.st='idle'}
  if(this.phase==='round'&&this.list===r.I&&r.F.length&&this.left<=r.fin){this.list=r.F;this.i=-1}
  if(this.i+1<this.list.length)this.play(this.i+1);else if(this.phase==='round'&&this.list===r.I)this.play(Math.max(0,this.list.length-8))}
 play(i){this.i=i;const x=this.cur=this.list[i];this.calls++;if(x.snd)this.v.snd(x.snd);if(x.s){this.v.say(x.s);this.st='say';this.spoke=0}else{this.st='gap';this.wait=x.gap}}
 cmd(c){if(this.phase==='done')return;if(c==='pause'){this.paused=!this.paused;if(this.paused)this.v.stop();else if(this.cur&&this.st==='say')this.play(this.i)}
  else if(c==='again'&&this.cur&&this.list&&this.phase==='round'){this.v.stop();let i=this.i;while(i>0&&(!this.list[i].show||/^(Again|Once more|Twice)/.test(this.list[i].s)))i--;this.play(i)}
  else if(c==='skip'&&this.list&&this.phase==='round'){this.v.stop();const id=this.cur&&this.cur.c;let i=this.i+1;while(i<this.list.length-1&&(!this.list[i].show||this.list[i].c===id))i++;if(i<this.list.length)this.play(i)}
  else if(c==='next')this.left=0;else if(c==='slower')this.pace=Math.min(2,this.pace+.15);else if(c==='faster')this.pace=Math.max(.6,this.pace-.15);
  else if(c==='stop'){this.v.stop();this.phase='done';this.left=0;this.stopped=true}}
 state(){const x=this.cur,r=this.R[Math.min(this.round,this.R.length-1)];return{phase:this.phase,round:this.round,rounds:this.R.length,title:r.title,left:Math.max(0,this.left),dur:this.phase==='round'?r.dur:this.phase==='rest'?r.rest:this.prep,paused:this.paused,s:x?x.s:'',show:x?x.show:'',c:x?x.c:'',feed:!!(x&&x.feed),go:this.st==='gap'&&!!x&&!!x.show,gapLeft:this.wait,i:this.calls,pace:this.pace,work:this.work,stopped:!!this.stopped,next:this.round+1<this.R.length?this.R[this.round+1].title:'',done:this.done}}
}
if(typeof module!=='undefined')module.exports={Plan,Core};
