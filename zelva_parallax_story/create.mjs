import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,join,relative,isAbsolute,sep} from 'node:path';
import {ask,normalize,projectPlan} from './scripts/brief.mjs';
const base=fileURLToPath(new URL('.',import.meta.url));
const [target,...args]=process.argv.slice(2);
const template=args[0]&&!args[0].startsWith('--')?args.shift():'motion';
const names=fs.readdirSync(join(base,'templates')).filter(n=>n.endsWith('.json')).map(n=>n.slice(0,-5));
const usage=`node create.mjs <new-directory> [${names.join('|')}] [--brief file.json | --demo]`;
const demo=args.length===1&&args[0]==='--demo';
if(target==='--help'){console.log(usage);process.exit(0)}
if(!target||!names.includes(template)||(!demo&&args.length&&!(args.length===2&&args[0]==='--brief')))throw Error(usage);
const dest=resolve(target), rel=relative(base,dest);
if(!rel||(!rel.startsWith('..'+sep)&&!isAbsolute(rel))||fs.existsSync(dest))throw Error('Choose a NEW project directory outside the skill');
if(template==='hormuz'&&!demo)throw Error('The fixed Hormuz reference requires --demo. For a custom still use opening, detail or result.');
const original=JSON.parse(fs.readFileSync(join(base,'templates',template+'.json'),'utf8'));
const video=original.frames>1;
let brief,plan;
try{
 const answers=demo?{}:args.length?normalize(JSON.parse(fs.readFileSync(args[1],'utf8')),video):await ask(video);
 brief={mode:demo?'demo':'project',template,...answers};
 plan=demo?original:projectPlan(original,brief);
}catch(e){console.error('BRIEF STOP:',e.message);process.exit(1)}
const save=(name,data)=>fs.writeFileSync(join(dest,'qa',name),JSON.stringify(data,null,2)+'\n');
fs.mkdirSync(dest,{recursive:true});
for(const n of ['package.json','package-lock.json','src','scripts','components','animations','templates','references','index.html','video-qa','DESIGN-SYSTEM.md','WORKFLOW.md','style.json'])fs.cpSync(join(base,n),join(dest,n),{recursive:true,errorOnExist:true,force:false});
if(fs.existsSync(join(base,'data')))fs.cpSync(join(base,'data'),join(dest,'data'),{recursive:true});
fs.mkdirSync(join(dest,'public/art'),{recursive:true});
fs.mkdirSync(join(dest,'qa'));save('brief.json',brief);save('plan.json',plan);
fs.copyFileSync(join(base,template==='hormuz'?'references/hormuz.md':'references/example-notes.md'),join(dest,'qa/record.md'));
console.log(`${dest}\n${brief.mode} / ${template}: ${plan.width}×${plan.height}, ${plan.language}`);
if(video)console.log(`${plan.frames} frames @ ${plan.fps} fps = ${plan.frames/plan.fps} s`);
if(!demo){
 console.log('پروژهٔ اولیه ساخته شد. متن، سوژه و منابع نمونه را با سفارش qa/brief.json تطبیق بده.');
 if(video&&brief.audio!=='silent')console.log('صدای درخواستی را طبق WORKFLOW.md اضافه کن. فایل صوتی همراه نمونه نیست.');
}
console.log('Read WORKFLOW.md. Then npm ci, npm test, npm run scan.');
