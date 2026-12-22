// runs whole sessions at high speed with a pretend voice and checks the flow. node tools/test.mjs elbows 2 prints an elbow session at level 2
import fs from 'fs';import vm from 'vm';
const x={console,Math};vm.createContext(x);vm.runInContext(fs.readFileSync('web/data.js','utf8')+fs.readFileSync('web/engine.js','utf8')+';this.X={Plan,Core,MOVES,TOPICS}',x);const{Plan,Core,MOVES,TOPICS}=x.X;
const LEN=fs.existsSync('web/voice/bm_george.json')?JSON.parse(fs.readFileSync('web/voice/bm_george.json')):{},spoken=s=>LEN[s]?LEN[s][1]/24:Plan.speak(s); // real length of the slower recording, ms
let bad=0,n=0;const fail=(...a)=>{if(bad++<15)console.log('FAIL',...a)};
for(const[k,t]of Object.entries(TOPICS))for(const m of(t.d.flat().join('')+t.s.join('')+t.a.join('')+t.g.join('')).replace(/ /g,''))if(!MOVES[m])fail('no such move',k,m);
const run=(text,log)=>{let t=0,until=0;const v={say(s){log.push([t,s]);until=t+spoken(s)},stop(){until=t},busy:()=>t<until,snd(s){log.push([t,'#'+s])}},c=new Core(text,v);for(;c.phase!=='done'&&t<9e6;t+=50)c.tick(t);return[c,t]};
const own={boxing:/jab|cross|hook|uppercut|overhand/i,kicks:/kick/i,teeps:/teep/i,elbows:/elbow/i,knees:/knee/i,defence:/check|cover|parry|lean|slip|guard/i,footwork:/step|pivot|angle|circle/i};
const stat={},said=new Set();
for(const topic of['mix',...Object.keys(TOPICS)])for(const level of[1,2,3])for(const pace of[1.2,.82,1])for(const[rounds,len,rest,south]of[[1,60,30,true],[12,300,60,true],[6,180,60,false]]){n++;const id=[topic,level,pace,rounds].join('/'),p=Plan.build({topic,south,level,pace,rounds,len,rest}),enc=Plan.encode(p);
 if(p.rounds.length!==rounds)fail(id,'rounds');if(/undefined|NaN|\{[LR]\}/.test(enc))fail(id,'text');const log=[],[c,t]=run(enc,log),want=12000+rounds*len*1000+(rounds-1)*rest*1000;if(Math.abs(t-want)>rounds*200)fail(id,'length',t,want);
 let on=0,prev=0,calls=0,def=0,mov=0,mine=0;for(const[a,s]of log){if(s[0]!=='#')said.add(s);if(s==='#bell'){on=1;prev=a;continue}if(s==='#end'){on=0;continue}if(!on||s[0]==='#')continue;if(a-prev>9000)fail(id,'gap of',a-prev,s);prev=a;calls++;if(/check|cover|lean|parry|long|slip/i.test(s))def++;if(/^(Circle|Step|Pivot|Angle)/.test(s))mov++;if(own[topic]&&own[topic].test(s))mine++;if(s.split(' ').length>12)fail(id,'too wordy',s)}
 if(!def||!mov)fail(id,'no defence or movement');if(own[topic]&&rounds>1&&mine/calls<.3)fail(id,'off topic',mine/calls);
 if(level===2&&pace===1&&rounds===6)stat[topic]=`${(calls/18).toFixed(0)} a minute, defence ${(100*def/calls).toFixed(0)}%, footwork ${(100*mov/calls).toFixed(0)}%, on topic ${(100*mine/calls).toFixed(0)}%`}
const known=new Set(Plan.lines());for(const s of said)if(!known.has(s))fail('never recorded:',s);
for(const f of fs.existsSync('web/voice')?fs.readdirSync('web/voice').filter(f=>/json$/.test(f)):[]){const o=JSON.parse(fs.readFileSync('web/voice/'+f)),size=fs.statSync('web/voice/'+f.replace('json','bin')).size;let end=0;for(const s of known)if(!o[s])fail(f,'has no',s);else end=Math.max(end,o[s][0]+Math.ceil(o[s][1]/2));if(end!==size)fail(f,'size',end,size)}
console.log(n,'sessions, problems:',bad,'| different spoken lines:',said.size,'of',known.size);
if(process.argv[2]){console.log(stat);const log=[];run(Plan.encode(Plan.build({topic:process.argv[2],level:+process.argv[3]||1,rounds:2,len:120,rest:30})),log);console.log(log.map(l=>(l[0]/1000).toFixed(1)+' '+l[1]).join(' | '))}
process.exitCode=bad?1:0;
