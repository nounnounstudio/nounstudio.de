import puppeteer from 'puppeteer-core';import fs from 'node:fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();await p.goto('file:///home/claude/pflanzenstube/dist/index.html');await new Promise(r=>setTimeout(r,4000));
const ids=['aloe','friede','pilea','monst','clari','macul','pink','albo','melano','thai','middle','roth'];
const m=await p.evaluate(ids=>ids.map(i=>{const s=SPI[i];return {id:i,n:s.n,lat:s.lat,r:s.r,base:s.base,fact:s.fact}}),ids);
fs.writeFileSync('/home/claude/demo/meta.json',JSON.stringify(m,null,1));await b.close();
