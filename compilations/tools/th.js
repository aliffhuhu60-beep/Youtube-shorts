const { chromium } = require(process.env.PW); const fs=require('fs'),path=require('path');
const J=[['one-wish','ep03',16,.75],['one-wish','ep03',17,.6],['no-mirrors','ep01',21,.6],['no-mirrors','ep01',19,.7],['no-mirrors','ep04',0,.5],['last-player','ep01',0,.7],['last-player','ep02',10,.8],['last-player','ep04',17,.8],['last-player','ep03',15,.6]];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
for(const [s,e,i,k] of J){const p=await b.newPage({viewport:{width:1920,height:1080}});const d=`/tmp/wide/series-${s}/${e}`;await p.goto('file://'+d+'/scene.html');await p.evaluate(()=>document.fonts.load('900 40px Nunito'));
 const D=fs.readFileSync(d+'/durations.txt','utf8').trim().split(',').map(Number),L=fs.readFileSync(d+'/script.txt','utf8').split('\n').filter(x=>x.trim());
 const lj=d+'/lines.json';await p.evaluate(({durations,lines,meta})=>window.setup({durations,lines,meta}),{durations:D,lines:L,meta:L.map(()=>({caption:''}))});
 await p.addStyleTag({content:'#cap,#title,#tag,.hud{display:none!important}'});const t=D.slice(0,i).reduce((a,c)=>a+c,0)+D[i]*k;await p.evaluate(t=>window.renderFrame(t),t);await p.screenshot({path:`/tmp/wide/th/${s}_${e}_${i}.jpg`,type:'jpeg',quality:93});await p.close();}
await b.close();})();
