/* Planner: turns "what should this person learn today" into rounds of spoken calls.
   Player: runs a plan. Core.java on the phone follows exactly the same rules, so change both together. */
const Plan=(()=>{
const rnd=n=>Math.random()*n|0,pick=a=>a[rnd(a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const sides=(t,south)=>t.replace(/\{L\}/g,south?'right':'left').replace(/\{R\}/g,south?'left':'right');
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const byId={};COMBOS.forEach(c=>byId[c.id]=c);
const isDef=m=>MOVES[m].cat==='Defence';
// the call, as spoken: "Jab, cross, left hook"
function call(moves,south){const o=[];for(let i=0;i<moves.length;i++){if(moves[i]==='j'&&moves[i+1]==='j'){o.push('double jab');i++}else o.push(MOVES[moves[i]].n)}return cap(sides(o.join(', '),south))}
// a combo is done a little faster than its moves one by one, because they overlap
const time=moves=>moves.reduce((t,m)=>t+MOVES[m].ms,0)*.92+350;
// pace: 1 is a working pace. Higher = more rest between calls.
function maker(S,pace){const it=[];let lastCue=-1;
 const o={it,say(s,gap=700,c='',show=''){it.push({k:'m',s:cap(sides(s,S.south)).replace(/([.!?] )([a-z])/g,(m,a,b)=>a+b.toUpperCase()),gap:Math.round(gap),c,show:show||''})},
 combo(moves,c,opt={}){const text=opt.text??call(moves,S.south);it.push({k:'m',s:cap(text),gap:Math.round((time(moves)+(opt.slow?900:500))*pace*(opt.x||1)),c:c||'',show:moves.join(' '),feed:!!opt.feed})},
 cue(moves){const pool=moves.flatMap(m=>MOVES[m].cue);let i=rnd(pool.length);if(i===lastCue)i=(i+1)%pool.length;lastCue=i;o.say((Math.random()<.2?pick(GENERAL):pool[i])+'.',500*pace,'')},
 len(){return it.reduce((t,x)=>t+x.gap+speak(x.s),0)}};return o}
const speak=s=>s?350+s.length*62:0; // about how long a voice needs, in ms
const finisher=S=>{const b=pick(BURN.filter(b=>S.stage>=3||b[0]!=='Switch kicks').filter(b=>S.stage>=4||b[0]!=='Knees')),f=[{k:'f',s:'Last thirty seconds. '+cap(sides(b[1],S.south)),gap:400,c:'',show:''}];for(let i=0;i<45;i++)f.push({k:'f',s:i<2*b[2].length?cap(sides(b[2][i%b[2].length],S.south))+'.':'',snd:'tock',gap:b[3],c:'',show:b[4][i%b[4].length]});f[0].title=b[0];return f};
const R=(title,sub,S,o,fin)=>({title,sub,dur:S.len*1000,items:o.it,fin:fin?{at:33000,items:finisher(S)}:null,rest:S.rest*1000,ritems:[]});

function warm(S,known){const o=maker(S,1.15);o.say('Round one is a warm up. Light and loose. Walk round the bag and find your stance.',2500);o.say('{L} foot in front, {R} foot behind, about shoulder width. Weight in the middle, {R} heel off the floor.',2500);o.say('Hands at your cheekbones, elbows in, chin down.',2500);
 const moves=[...new Set(['j','c','t','C','R',...known.flatMap(c=>c.m)])].filter(m=>!'MSgVE'.includes(m));let i=0,prev='';while(o.len()<S.len*1400){let m=i<5?moves[i]:pick(moves);if(m===prev)m=moves[(moves.indexOf(m)+1)%moves.length];prev=m;o.combo([m],'',{slow:1});o.combo([m],'',{text:'Again'});if(i%2===0)o.cue([m]);if(i%5===3)o.say(pick(['Circle to your {L}. Touch it with the jab as you go.','Circle to your {R}. Small steps, feet stay apart.','Bounce. Front foot light, ready to lift for a check.','Long guard on the bag, walk it round, then off.']),5500);i++}
 return R('Warm up','Loose and light',S,o)}

// one combo, taken apart and put back together
function learn(S,c,fresh){const o=maker(S,1.12),m=c.m,full=call(m,S.south);o.say(`New one. It’s called: ${c.name}.`,500,c.id,m.join(' '));o.say(full+'.',900,c.id,m.join(' '));o.say(c.why,700,c.id,m.join(' '));
 for(const[q,x]of fresh.slice(0,2).entries()){const M=MOVES[x];o.say(`${q?'Then':'First'}, the ${M.n}. ${M.how.join(' ')}`,700,c.id,x);o.combo([x],c.id,{slow:1});o.combo([x],c.id,{text:'Again',slow:1});o.say(M.cue[0]+'.',400,c.id);o.combo([x],c.id,{text:'Once more'})}
 const start=fresh.length?1:2;for(let n=Math.min(Math.max(start,2),m.length);n<=m.length;n++){const p=m.slice(0,n);if(n<m.length)o.say(n===Math.max(start,2)?'Start with the first part. Slow.':`Now add the ${MOVES[p[n-1]].n}.`,300,c.id,p.join(' '));else if(m.length>2)o.say('Now the whole thing.',300,c.id,p.join(' '));o.combo(p,c.id,{slow:1});o.combo(p,c.id,{text:'Again',slow:1});o.cue(p);o.combo(p,c.id,{slow:n<m.length})}
 let i=0;const twists=[['Smooth. No power, just shape.',1.1],['Now put some hip into it.',1],['Faster hands. Same shape.',.85],['Full power on the last one.',1.1],['Finish it, then step out of range.',1.25]];
 while(o.len()<S.len*1500){if(i%4===0){const t=twists[(i/4|0)%twists.length];o.say(t[0],300,c.id);o.x=t[1]}o.combo(m,c.id,{x:o.x,text:i%3===1?'Again':i%7===6?c.name:undefined});if(i%3===2)o.cue(m);if(i%6===5){const d=pick(S.stage>=3?['C','X','G']:S.stage>=2?['C','G']:['C']);o.combo([d],'')}i++}
 return R(c.name,'Learn it',S,o)}

// combos already met, mixed
function mix(S,pool,title,pace,fin){const o=maker(S,pace);o.say(title==='Everything'?'Everything you’ve got so far. Listen, then go.':'Mixed calls. Listen, then go.',500);let i=0,bag=[];const defs=S.stage>=5?['C','X','G','B']:S.stage>=3?['C','X','G','F']:S.stage>=2?['C','G']:['C'];
 while(o.len()<S.len*1500){if(!bag.length)bag=shuffle(pool);const c=bag.pop(),by=S.names&&(S.mast[c.id]||0)>=3&&i%3===2;o.combo(c.m,c.id,by?{text:c.name,x:1.25}:{});const r=Math.random();if(r<.4)o.combo(c.m,c.id,{text:r<.2?'Again':'Once more, sharper'});else if(r<.55)o.combo([...c.m,...c.m],c.id,{text:'Twice in a row',x:.95});if(i%3===1)o.cue(c.m);else if(i%7===4)o.say(pick(PRAISE),200);if(i%4===2)o.combo([pick(defs)],'');else if(i%6===5)o.say(pick(['Move. Circle {L}.','Move. Circle {R}.','Touch the bag with the jab, step round.']),2600);i++}
 return R(title,'Combinations',S,o,fin)}

// the coach attacks. You remember the answer.
function react(S,pool){const o=maker(S,1.05),seen={},set=[];for(const c of shuffle(pool)){const d=c.m[0];if(FEED[d]&&!seen[d]&&c.m.length>1){seen[d]=1;set.push(c)}if(set.length===3)break}if(!set.length)return null;
 o.say('Reaction round. I’ll call what he throws. You defend it and hit back.',600);for(const c of set){const f=FEED[c.m[0]];o.say(`When I say: ${f} You: ${call(c.m,false).toLowerCase().replace(/\bleft\b/g,'{L}').replace(/\bright\b/g,'{R}')}.`,400,c.id,c.m.join(' '));o.combo(c.m,c.id,{text:sides(f,S.south),feed:1,x:1.2});o.combo(c.m,c.id,{text:sides(f,S.south),feed:1})}
 o.say('Now I’ll mix them up. Keep your hands up between calls.',400);let i=0,last;while(o.len()<S.len*1500){let c=pick(set);if(set.length>1&&c===last&&Math.random()<.7)c=set[(set.indexOf(c)+1)%set.length];last=c;o.combo(c.m,c.id,{text:sides(FEED[c.m[0]],S.south),feed:1,x:.95});if(i%4===3)o.say(`${sides(FEED[c.m[0]],S.south)} That’s ${call(c.m,S.south).toLowerCase()}.`,300,c.id);else if(i%5===2)o.cue(c.m);if(Math.random()<.22){it=o.it.at(-1);it.gap+=900+rnd(1500)}i++}
 return R('Reaction','He attacks, you answer',S,o)}let it;

const unlocked=S=>COMBOS.filter(c=>c.st<=S.stage),known=S=>COMBOS.filter(c=>(S.mast[c.id]||0)>=1);
const next=(S,n)=>COMBOS.filter(c=>(S.mast[c.id]||0)<2).slice(0,n);
const stageOf=mast=>{const c=COMBOS.find(c=>(mast[c.id]||0)<2);return c?c.st:STAGES.length};
// moves you have never met in a combo you have learned
const freshIn=(S,c,also=[])=>{const met=new Set([...known(S).filter(k=>k.id!==c.id),...also].flatMap(k=>k.m));return [...new Set(c.m)].filter(m=>!met.has(m))};
const FOCUS={hands:['Hands','Punch combinations',c=>c.m.filter(m=>MOVES[m].cat==='Punches').length>=2],kicks:['Kicks','Body, low and switch kicks',c=>c.m.some(m=>MOVES[m].cat==='Kicks')],defence:['Defence','Checks, guards and counters',c=>c.m.some(isDef)],close:['Close range','Elbows, knees and clinch',c=>c.m.some(m=>/Elbows|Knees|Clinch/.test(MOVES[m].cat))],feet:['Footwork','Pivots, angles and exits',c=>c.m.some(m=>'vaR'.includes(m))],teeps:['Teeps','Keep them off you',c=>c.m.some(m=>'tTO'.includes(m))]};
function focusPool(S,id){const f=FOCUS[id][2];let p=unlocked(S).filter(f);if(p.length<4)p=COMBOS.filter(f).slice(0,5);return p}

function build(S,kind='today'){S={south:false,rounds:6,len:180,rest:60,pace:1,names:true,mast:{},...S};S.stage=S.stage||stageOf(S.mast);const rs=[],N=S.rounds;let learnt=[],title='Today’s lesson';
 if(kind==='today'){const nl=N<=3?1:N<=6?2:3,kn=known(S);learnt=next(S,nl);if(N>=3)rs.push(warm(S,kn));const also=[];for(const c of learnt){rs.push(learn(S,c,freshIn(S,c,also)));also.push(c)}
  const pool=[...learnt,...learnt,...shuffle(kn).slice(0,6)],dp=[...new Set([...kn,...learnt])].filter(c=>FEED[c.m[0]]),left=()=>N-rs.length;if(left()>1&&dp.length)rs.push(react(S,dp.slice(-6)));while(left()>0)rs.push(mix(S,pool.length?pool:unlocked(S),left()===1?'Everything':'Mix it up',1-.06*Math.min(rs.length,4)*.5,left()===1))}
 else if(kind==='flow'){title='Just call it';const p=known(S).length>3?known(S):unlocked(S).slice(0,8);for(let i=0;i<N;i++)rs.push(mix(S,p,i===N-1?'Everything':'Mix it up',1-.03*i,i===N-1))}
 else if(kind==='react'){title='Reaction drills';const p=unlocked(S).filter(c=>FEED[c.m[0]]);for(let i=0;i<N;i++)rs.push(react(S,p))}
 else if(byId[kind]){const c=byId[kind];title=c.name;learnt=[c];for(let i=0;i<N;i++)rs.push(i%2===0?learn(S,c,i?[]:freshIn(S,c)):mix(S,[c,c,...unlocked(S).filter(x=>x!==c&&x.m.some(m=>c.m.includes(m))).slice(0,3)],'Mix it up',1,false))}
 else{title=FOCUS[kind][0];const p=focusPool(S,kind),nw=p.filter(c=>(S.mast[c.id]||0)<2);for(let i=0;i<N;i++){if(i%3===1&&nw.length){const c=nw.shift();learnt.push(c);rs.push(learn(S,c,freshIn(S,c)))}else if(i%3===2&&p.some(c=>FEED[c.m[0]]))rs.push(react(S,p));else rs.push(mix(S,p,i===N-1?'Everything':'Mix it up',1,i===N-1))}}
 // what is said between rounds: breathe, one thing to remember, what's next
 rs.forEach((r,i)=>{const n=rs[i+1],q=r.ritems=[],say=(s,g)=>q.push({k:'r',s:sides(s,S.south),gap:g,c:'',show:''});if(!n){return}say(`${pick(['Good round.','Good work.','That’s the bell.'])} ${pick(REST)}`,2500);const ms=[...new Set(r.items.filter(x=>x.show&&!x.show.includes(' ')===false).flatMap(x=>x.show.split(' ')))].filter(m=>MOVES[m]&&MOVES[m].miss);if(S.rest>=45&&ms.length){const m=pick(ms);say(`Remember, on the ${MOVES[m].f.toLowerCase().split(',')[0]}. The usual mistake: ${MOVES[m].miss}`,2500)}const c=COMBOS.find(c=>c.name===n.title);say(c?`Next round, a new one. ${c.name}. ${call(c.m,S.south)}.`:`Next: ${n.title}.`,1500)});
 return{title,kind,prep:12000,first:rs[0].title==='Warm up'?'Gloves on.':'Gloves on. First up: '+rs[0].title+'.',learnt:learnt.map(c=>c.id),rounds:rs,pace:S.pace}}

// flat text for the phone's background player
const clean=s=>String(s||'').replace(/[\t\n\r]/g,' ');
function encode(p){const L=[['P',p.prep,clean(p.first),p.pace].join('\t')],I=(k,x)=>L.push([k,x.gap,x.c||'',x.snd||'',x.feed?1:0,clean(x.show),clean(x.s)].join('\t'));for(const r of p.rounds){L.push(['R',r.dur,r.rest,r.fin?r.fin.at:0,clean(r.title)].join('\t'));r.items.forEach(x=>I('I',x));if(r.fin)r.fin.items.forEach(x=>I('F',x));r.ritems.forEach(x=>I('Q',x))}return L.join('\n')}
return{build,encode,call,sides,speak,byId,known,unlocked,next,stageOf,FOCUS,freshIn,time,cap}})();

/* The player. voice = {say(text), stop(), busy(), snd(name)}. tick(now) is called about 20 times a second with a steady clock in ms. */
class Core{
 constructor(text,voice){this.v=voice;this.R=[];this.pace=1;let r;for(const l of text.split('\n')){const f=l.split('\t');if(f[0]==='P'){this.prep=+f[1];this.first=f[2];this.pace=+f[3]}else if(f[0]==='R')this.R.push(r={dur:+f[1],rest:+f[2],fin:+f[3],title:f[4],I:[],F:[],Q:[]});else r[f[0]].push({gap:+f[1],c:f[2],snd:f[3],feed:f[4]==='1',show:f[5],s:f[6]})}
  this.phase='prep';this.round=0;this.left=this.prep;this.last=-1;this.paused=false;this.list=null;this.i=-1;this.st='idle';this.cur=null;this.wait=0;this.spoke=0;this.done={};this.work=0;this.mark=99;this.calls=0;this.begun=false}
 tick(now){const dt=this.last<0?0:Math.max(0,Math.min(now-this.last,500));this.last=now;if(this.paused||this.phase==='done')return;
  if(!this.begun){this.begun=true;this.v.say(this.first)}
  this.left-=dt;if(this.phase==='round')this.work+=dt;const s=Math.ceil(this.left/1000);
  if(this.phase!=='round'&&s<=3&&s>0&&s<this.mark){this.mark=s;this.v.snd('tick')}
  if(this.phase==='rest'&&s<=10&&this.mark>10){this.mark=10;this.list=null;this.v.stop();this.v.say('Ten seconds. Hands up.')}
  if(this.phase==='round'&&s<=10&&this.mark>10){this.mark=10;this.v.snd('sticks')}
  if(this.left<=0)return this.turn();
  this.feed(dt)}
 turn(){this.v.stop();this.mark=99;this.st='idle';this.cur=null;this.i=-1;const r=this.R[this.round];
  if(this.phase==='round'){this.v.snd('end');if(this.round===this.R.length-1){this.phase='done';this.left=0;this.v.say('That’s the session. Well done. Take the gloves off and tell me how it went.');return}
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
