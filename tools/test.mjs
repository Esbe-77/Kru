// runs whole sessions at high speed with a pretend voice, and checks them
import fs from 'fs';import vm from 'vm';
const ctx={console,Math,module:undefined};vm.createContext(ctx);vm.runInContext(fs.readFileSync('web/data.js','utf8')+fs.readFileSync('web/engine.js','utf8')+';this.X={Plan,Core,COMBOS,MOVES,FEED,STAGES}',ctx);const{Plan,Core,COMBOS,MOVES,STAGES}=ctx.X;
let bad=0;const fail=(...a)=>{bad++;console.log('FAIL',...a)};
export function run(text,every,log){let t=0,until=0;const v={say(s){log.push([t,s]);until=t+Plan.speak(s)},stop(){until=t},busy:()=>t<until,snd(s){log.push([t,'#'+s])}};const c=new Core(text,v);for(;c.phase!=='done'&&t<6e6;t+=50){c.tick(t);if(every)every(c,t)}return[c,t]}
const show=process.argv[2];
const kinds=['today','flow','react',...Object.keys(Plan.FOCUS),'c0','c30','c63'];let n=0;
for(const south of[false,true])for(const st of[1,2,3,5,8])for(const kind of kinds)for(const[rounds,len,rest]of[[3,120,30],[6,180,60],[12,300,60]]){
 const mast={};COMBOS.forEach(c=>{if(c.st<st)mast[c.id]=3});const p=Plan.build({south,mast,rounds,len,rest},kind);n++;const id=[kind,st,rounds,len,south].join('/');
 if(p.rounds.length!==rounds||p.rounds.some(r=>!r))fail(id,'rounds',p.rounds.length);
 const enc=Plan.encode(p);if(/undefined|NaN|\{[LR]\}/.test(enc))fail(id,'text',enc.match(/.{40}(undefined|NaN|\{[LR]\}).{20}/)?.[0]);
 const log=[];let maxGap=0,lastSay=0;const[c,t]=run(enc,null,log);const want=12000+rounds*len*1000+(rounds-1)*rest*1000;if(Math.abs(t-want)>rounds*200)fail(id,'length',t,want);
 const says=log.filter(l=>l[1][0]!=='#');for(const[a]of says){maxGap=Math.max(maxGap,a-lastSay);lastSay=a}if(maxGap>(rest+12)*1000)fail(id,'silent for',maxGap);
 if(south===false&&p.rounds.some(r=>r.items.length<8))fail(id,'few items');
 // nothing above your level without being taught
 if(kind==='today'){const ok=new Set([...COMBOS.filter(c=>mast[c.id]).map(c=>c.id),...p.learnt]);for(const r of p.rounds)for(const x of r.items)if(x.c&&!ok.has(x.c))fail(id,'unknown combo',x.c)}
}
console.log(n,'sessions, problems:',bad);
if(show){const mast={};COMBOS.forEach(c=>{if(c.st<+show)mast[c.id]=3});const log=[];run(Plan.encode(Plan.build({mast,rounds:6,len:180,rest:60})),null,log);console.log(log.filter(l=>l[1]!=='#tock').map(l=>(l[0]/1000).toFixed(1)+'  '+l[1]).join('\n'))}
process.exitCode=bad?1:0;
