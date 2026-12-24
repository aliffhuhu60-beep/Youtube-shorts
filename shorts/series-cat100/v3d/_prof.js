const { chromium } = require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+process.argv[2]);
const r=await p.evaluate(()=>{const o={};const px=new Uint8Array(4);const T=(k,f)=>{f();renderFrame(1);FX.R.getContext().readPixels(0,0,1,1,6408,5121,px);const s=performance.now();for(let i=0;i<2;i++){renderFrame(1+i*.03);FX.R.getContext().readPixels(0,0,1,1,6408,5121,px);}o[k]=Math.round((performance.now()-s)/2);};
T('full',()=>{});T('noshadow',()=>{FX.R.shadowMap.autoUpdate=false});FX.R.shadowMap.autoUpdate=true;
T('nocats',()=>cats.forEach(c=>c.root.visible=false));T('cats',()=>cats.forEach(c=>c.root.visible=true));
T('samples0',()=>{FX.rt.samples=0;FX.rt.dispose()});T('nodof',()=>{const d=drawPass;window.__d=d;drawPass=(m,t)=>{if(m!==FX.mDof)d(m,t)}});
T('720p',()=>{FX.rt.setSize(720,1280)});let tri=FX.R.info.render.triangles;o.tri=tri;return o});console.log(r);
const s=Date.now();for(let i=0;i<4;i++)await p.screenshot({path:'/tmp/claude-0/x.jpg',type:'jpeg',quality:90});console.log('shot',(Date.now()-s)/4);await b.close()})()
