/* One screen to start, one screen to train. A session runs in Core here in a browser, or in the phone's background service (window.Phone). */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('kru.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('kru.'+k,JSON.stringify(v))}catch{}}};
const old=store.get('set',{}),S={south:!!old.south,topic:'mix',level:1,rounds:6,len:180,rest:60,pace:1,voice:'am_michael',music:true,...store.get('pad',{})};if(!/^(am_michael|bm_george)$/.test(S.voice))S.voice='am_michael';
const save=()=>store.set('pad',S);
const seg=(k,name,o)=>`<div class="f"><span id="l-${k}">${name}</span><div class="seg" role="group" aria-labelledby="l-${k}">${o.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(S[k])===String(v)}">${t}</button>`).join('')}</div></div>`;
const sel=(k,name,o)=>`<label class="f"><span>${name}</span><select data-k="${k}">${o.map(([v,t])=>`<option value="${esc(v)}"${String(S[k])===String(v)?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
let page='home';
function home(){page='home';const l=store.get('last',null);$('#view').innerHTML=`<header><h1>Kru</h1>${l?`<p>Last time: ${l.r} round${l.r===1?'':'s'}, ${l.n} calls</p>`:'<p>Headphones in. I call, you hit.</p>'}</header>
 <div class="topics" role="group" aria-label="Topic">${[['mix','Mix it all'],...Object.entries(TOPICS).map(([k,t])=>[k,t.n])].map(([v,t])=>`<button data-k="topic" data-v="${v}" aria-pressed="${S.topic===v}">${t}</button>`).join('')}</div>
 ${seg('level','Level',[[1,'Basic'],[2,'Middle'],[3,'Hard']])}${seg('pace','Pace',[[1.2,'Easy'],[1,'Working'],[.82,'Fast']])}
 <div class="three">${sel('rounds','Rounds',[1,2,3,4,5,6,8,10,12].map(v=>[v,v]))}${sel('len','Length',[[60,'1:00'],[120,'2:00'],[180,'3:00'],[240,'4:00'],[300,'5:00']])}${sel('rest','Rest',[[30,'0:30'],[45,'0:45'],[60,'1:00'],[90,'1:30'],[120,'2:00']])}</div>
 ${seg('south','Front foot',[[false,'Left'],[true,'Right']])}
 <button class="start" data-go="1">Start</button>
 <div class="foot">${seg('voice','Coach’s voice',[['am_michael','American'],['bm_george','British']])}<button data-calls="1">What the calls mean</button></div>`}
function calls(){page='calls';const G=[['Punches','jchrbuU'],['Elbows, knees, clinch','eEVSNng'],['Kicks','KkLlHtT'],['Defence','CXGFBPs'],['Movement','vaRi']];$('#view').innerHTML=`<button class="back" data-back="1">← Back</button><h1>The calls</h1>${G.map(([t,m])=>`<h2>${t}</h2><dl>${[...m].map(x=>`<div><dt>${esc(Plan.cap(Plan.sides(MOVES[x][0],S.south)))}</dt><dd>${esc(Plan.sides(MOVES[x][2],S.south))}</dd></div>`).join('')}</dl>`).join('')}<p>New to these? Get a coach to show you them first. Wrap your hands, and stop if something hurts.</p>`;$('#view').scrollTop=0}
function goBack(){if(!$('#live').hidden)return false;if(page==='calls'){home();return true}return false}

/* playing: the phone's service, or this browser */
const Web={core:null,iv:0,ctx:{},b:0,say(s){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.rate=1.1;this.u=u;this.b=1;u.onend=u.onerror=()=>{if(this.u===u)this.b=0};speechSynthesis.speak(u)},stop(){this.b=0;if(window.speechSynthesis)speechSynthesis.cancel()},busy(){return!!this.b},snd(n){const a=this.ctx[n]||(this.ctx[n]=new Audio('snd/'+n+'.wav'));a.currentTime=0;a.play().catch(()=>{})},
 start(t){this.core=new Core(t,this);clearInterval(this.iv);this.iv=setInterval(()=>{this.core.tick(performance.now());if(this.core.phase==='done')clearInterval(this.iv)},50)},cmd(c){if(this.core)this.core.cmd(c)},state(){return this.core?this.core.state():null}};
const Dev=window.Phone?{start:t=>Phone.start(t,JSON.stringify({voice:S.voice,music:S.music})),cmd:c=>Phone.cmd(c),state:()=>{const s=Phone.state();return s?JSON.parse(s):null}}:Web;
const hear=()=>{const s=Plan.call('jchL',S.south);window.Phone?Phone.test(s,JSON.stringify({voice:S.voice})):Web.say(s)};
let lv=0,shown='',sure=0;
function openLive(){const L=$('#live');L.hidden=false;L.innerHTML='<div class="rd"></div><div class="clock"></div><div class="prog"><i></i></div><div class="say"><p></p></div><button class="pp" data-c="pause">Pause</button><div class="more"><button data-c="slower">Slower</button><button data-c="faster">Faster</button><button data-c="next"></button><button data-c="stop">End</button></div>';shown='';clearInterval(lv);lv=setInterval(drawLive,100);drawLive()}
function drawLive(){const s=Dev.state(),L=$('#live');if(!s||document.hidden)return;if(s.phase==='done'){clearInterval(lv);return finish(s)}
 const t=Math.ceil(s.left/1000),round=s.phase==='round';$('.clock',L).textContent=`${t/60|0}:${String(t%60).padStart(2,'0')}`;L.className=s.paused?'paused':round?'round':'rest';$('.prog i',L).style.transform=`scaleX(${1-s.left/s.dur})`;$('.rd',L).textContent=round?`Round ${s.round+1} of ${s.rounds}`:s.phase==='prep'?'Get ready':`Rest. Round ${s.round+2} next`;$('.pp',L).textContent=s.paused?'Carry on':'Pause';$('[data-c=next]',L).textContent=round?'End round':'Skip';
 const key=[s.i,s.phase,s.paused].join();if(key===shown)return;shown=key;const p=$('.say p',L);p.textContent=s.paused?'Paused':round?s.s:'';p.className=s.feed?'d':'';p.style.fontSize='';for(let z=parseFloat(getComputedStyle(p).fontSize);z>18&&(p.scrollHeight>p.parentNode.clientHeight||p.scrollWidth>p.parentNode.clientWidth);z-=3)p.style.fontSize=z+'px'}
function finish(s){$('#live').hidden=true;if(window.Phone)Phone.clear();if(s.work>30000)store.set('last',{r:s.stopped&&s.phase==='done'?Math.max(1,s.round+1):s.rounds,n:Object.values(s.done).reduce((a,b)=>a+b,0)});store.set('on',0);home()}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.c){if(d.c==='stop'&&!sure){sure=1;b.textContent='Sure?';setTimeout(()=>{sure=0;if(b.isConnected)b.textContent='End'},2500);return}sure=0;Dev.cmd(d.c);return drawLive()}
 if(d.k){S[d.k]=d.k==='south'?d.v==='true':d.k==='topic'||d.k==='voice'?d.v:+d.v;save();$$(`[data-k=${d.k}]`).forEach(x=>x.setAttribute('aria-pressed',x===b));if(d.k==='voice')hear();return}
 if(d.go){store.set('on',1);Dev.start(Plan.encode(Plan.build(S)));return openLive()}
 if(d.calls)return calls();if(d.back)home()});
document.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;S[k]=+e.target.value;save()});
home();
if(store.get('on',0)&&Dev.state())openLive();
