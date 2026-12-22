// does the phone's own code unpack every recorded line to exactly the sound that was checked? Arguments: folder with ClipTest, java, AndroidBuild folder
import fs from 'fs';import{execFileSync}from'child_process';
const[,,dir,java,tools]=process.argv;
for(const f of fs.readdirSync('web/voice').filter(f=>f.endsWith('.json'))){const v=f.slice(0,-5),check=tools+'/voice/check/'+v;if(!fs.existsSync(check)){console.log(v,'has no check recordings here, skipped');continue}
 fs.writeFileSync(dir+'/clips.txt',Object.values(JSON.parse(fs.readFileSync('web/voice/'+f))).map(a=>a.join(' ')).join('\n'));console.log(v,execFileSync(java,['-cp',dir,'app.kru.ClipTest','web/voice/'+v+'.bin',check,dir+'/clips.txt']).toString().trim())}
