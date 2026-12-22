// Export the film to a real video file. Needs ffmpeg, Chrome, and `npm install`.
//   node render.mjs film.mp4            CHROME=/path/to/chrome to use another browser
//   node render.mjs test.mp4 48         only the first 48 frames
import puppeteer from 'puppeteer-core';import{spawn}from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import{serve}from './serve.mjs';
const out=process.argv[2]||'film.mp4',most=+process.argv[3]||Infinity,FIRST=14,SAMPLES=+process.env.SAMPLES||28,chrome=process.env.CHROME||{darwin:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',win32:'C:/Program Files/Google/Chrome/Application/chrome.exe'}[process.platform]||'/usr/bin/google-chrome';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'match-')),wav=path.join(dir,'sound.wav'),b=await puppeteer.launch({executablePath:chrome,headless:true,protocolTimeout:240000,args:['--enable-gpu','--ignore-gpu-blocklist',...(process.platform==='darwin'?['--use-angle=metal']:[])]});let code=0;
try{
  const p=await b.newPage();p.on('pageerror',e=>console.error(e.message));await p.goto(`http://127.0.0.1:${await serve()}/export.html`);
  console.log('sound');fs.writeFileSync(wav,Buffer.from(await p.evaluate(first=>{const u=new Uint8Array(Snd.wav(Snd.film(),first/FPS));let q='';for(let k=0;k<u.length;k+=32768)q+=String.fromCharCode(...u.subarray(k,k+32768));return btoa(q)},FIRST),'base64'));
  const end=await p.evaluate(()=>init(document.querySelector('#c')).then(()=>Math.round(DUR*FPS))),N=Math.min(end,FIRST+most);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-','-i',wav,'-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-aac_coder','fast','-b:a','256k','-shortest','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']}),done=new Promise(r=>ff.on('close',r));
  for(let f=FIRST;f<N;f++){const j=await p.evaluate((f,n)=>{frame(f,{n});const s=document.querySelector('#c').toDataURL('image/jpeg',.96);if(g.isContextLost())throw Error('the graphics card gave up, try again with SAMPLES=12');return s.split(',')[1]},f,SAMPLES);if(!ff.stdin.write(Buffer.from(j,'base64')))await new Promise(r=>ff.stdin.once('drain',r));if(f%12===0)process.stdout.write(`\rframe ${f}/${N}`)}
  ff.stdin.end();code=await done;console.log(`\n${out}`);
}catch(e){console.error(e);code=1}
fs.rmSync(dir,{recursive:true,force:true});b.process()?.kill();process.exit(code);
