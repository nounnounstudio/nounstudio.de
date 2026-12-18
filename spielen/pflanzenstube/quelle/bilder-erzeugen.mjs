import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
await p.goto('file:///home/claude/pflanzenstube/dist/index.html');await new Promise(r=>setTimeout(r,6000));
const list=JSON.parse(process.argv[2]);
for(const [sp,st,form,seed,name] of list){
 const u=await p.evaluate((sp,st,form,seed)=>{if(!thumbs.r){initThumbs()}thumbs.r.setSize(630,735);thumbs.cam.aspect=630/735;thumbs.cam.updateProjectionMatrix();return renderPlantThumb(sp,st,false,seed,'terra',form)},sp,st,form,seed);
 fs.writeFileSync('/home/claude/demo/img/'+name+'.png',Buffer.from(u.split(',')[1],'base64'));console.log('ok',name);
}
await b.close();
