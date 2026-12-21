// makes the bell, clapper and beeps from sine waves and noise, so nothing is borrowed
import fs from 'fs';
const R=44100;fs.mkdirSync('web/snd',{recursive:true});
const wav=(n,sec,f)=>{const N=sec*R|0,b=Buffer.alloc(44+N*2);b.write('RIFF',0);b.writeUInt32LE(36+N*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(R,24);b.writeUInt32LE(R*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(N*2,40);
 let m=0;const a=new Float64Array(N);for(let i=0;i<N;i++){a[i]=f(i/R);m=Math.max(m,Math.abs(a[i]))}for(let i=0;i<N;i++)b.writeInt16LE(Math.round(a[i]/m*.85*32767*Math.min(1,(N-i)/400)),44+i*2);fs.writeFileSync(`web/snd/${n}.wav`,b)};
const s=(f,t)=>Math.sin(2*Math.PI*f*t);
const ding=t=>t<0?0:[[523,.8,1.5],[1046,.55,2],[1255,1,2.3],[1571,.5,3],[2093,.45,3.6],[2794,.35,5],[3730,.25,8],[5230,.12,14]].reduce((a,[f,v,d])=>a+v*(s(f,t)+.8*s(f*1.0034,t))*Math.exp(-t*d),0)+(t<.012?(Math.random()-.5)*2.5*(1-t/.012):0);
const clack=t=>t<0?0:(s(1150,t)+.7*s(1870,t)+(Math.random()-.5)*.8)*Math.exp(-t*60);
wav('bell',2.4,ding);wav('end',3.4,t=>ding(t)+ding(t-.45)+ding(t-.9));wav('sticks',.9,t=>clack(t)+clack(t-.18)+clack(t-.36));
wav('tick',.16,t=>s(880,t)*Math.exp(-t*22));wav('tock',.12,t=>(s(1320,t)+.4*s(2640,t))*Math.exp(-t*35));
