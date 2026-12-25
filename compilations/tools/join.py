import json,subprocess,sys,os,numpy as np
s=sys.argv[1]; segs=json.load(open('/tmp/wide/plan.json'))[s]; SR=48000; X=int(.14*SR); FX={}
def load(e):
    if e not in FX:
        r=subprocess.run(['ffmpeg','-v','error','-i',f'/tmp/wide/series-{s}/ep0{e}/mix.mp3','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
        FX[e]=np.frombuffer(r,np.float32).reshape(-1,2)
    return FX[e]
N=sum(b-a for _,a,b in segs); out=np.zeros((N*SR//30+SR,2),np.float32); pos=0; marks=[]
for i,(e,a,b) in enumerate(segs):
    x=load(e); i0=a*SR//30; n=(b-a)*SR//30; post=X if i<len(segs)-1 else 0
    seg=x[i0:i0+n+post].copy()
    if len(seg)<n+post: seg=np.vstack([seg,np.zeros((n+post-len(seg),2),np.float32)])
    r=np.linspace(0,1,X)[:,None]
    if i: seg[:X]*=np.sin(r*np.pi/2)          # new part fades in under the tail of the previous one: no gap
    if post: seg[n:]*=np.cos(r*np.pi/2)
    out[pos:pos+len(seg)]+=seg
    if a==0: marks.append((e,pos/SR))
    pos+=n
out=np.clip(out[:pos],-.98,.98); d=f'/tmp/wide/out_{s}'; os.makedirs(d,exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s16le',d+'/a.wav'],input=out.tobytes(),check=True)
# longest quiet stretch, to prove there is no hole at the joins
m=np.abs(out).max(1); w=SR//20; lv=20*np.log10(np.maximum(m[:len(m)//w*w].reshape(-1,w).max(1),1e-6)); q=lv<-50
p=0; run=[]; 
for k,v in enumerate(list(q)+[False]):
    if v and not p: p=k+1
    if not v and p:
        if k-p+1>=6: run.append((round((p-1)/20,1),round(k/20,1)))
        p=0
print(s,round(pos/SR,2),'marks',[(e,round(t,1)) for e,t in marks],'quiet',run)
if len(sys.argv)>2:
    with open(d+'/list.txt','w') as f:
        k=0
        fd=d+'/f'; subprocess.run(['rm','-rf',fd]); os.makedirs(fd)
        for e,a,b in segs:
            for j in range(a,b):
                src=f'/tmp/wide/series-{s}/ep0{e}/frames/{j:05d}.jpg'; assert os.path.getsize(src)>3000,src; os.symlink(src,f'{fd}/{k:06d}.jpg'); k+=1
    subprocess.run(f'ffmpeg -v error -y -framerate 30 -i {d}/f/%06d.jpg -i {d}/a.wav -map 0:v -map 1:a -c:v libx264 -preset veryfast -crf 20 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart {d}/tmp.mp4 && mv {d}/tmp.mp4 {d}/final.mp4',shell=True,check=True)
