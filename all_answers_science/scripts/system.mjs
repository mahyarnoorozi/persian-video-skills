import fs from 'node:fs';
export async function ready(page,errors){
 const start=Date.now();
 while(!errors.length){
  if(await page.evaluate(()=>typeof window.videoQA?.measure==='function'))return;
  if(Date.now()-start>30000)throw Error('Renderer did not expose window.videoQA.measure within 30 seconds');
  await new Promise(resolve=>setTimeout(resolve,80));
 }
 throw Error('Renderer initialization failed: '+errors.slice(0,4).join('\n'));
}
export function chrome(){
 const file=[process.env.CHROME_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium','/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome',...[process.env.PROGRAMFILES,process.env.LOCALAPPDATA].map(s=>s+'/Google/Chrome/Application/chrome.exe')].find(p=>p&&fs.existsSync(p));
 if(!file)throw Error('Set CHROME_PATH to the local Chromium executable.');return file;
}
