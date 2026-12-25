import json,subprocess,time,os
os.chdir('/tmp/wide'); plan=json.load(open('plan.json')); jobs=[]
def ok(p):
    try:
        with open(p,'rb') as f:
            f.seek(-2,2); return f.read()==b'\xff\xd9'
    except OSError: return False
for s in ('no-mirrors','last-player'):
    for e,a,b in plan[s]:
        miss=[k for k in range(a,b) if not ok(f'series-{s}/ep0{e}/frames/{k:05d}.jpg')]
        i=0
        while i<len(miss):
            j=i
            while j+1<len(miss) and miss[j+1]==miss[j]+1 and miss[j+1]-miss[i]<200: j+=1
            jobs.append((s,e,miss[i],miss[j]+1)); i=j+1
env=dict(os.environ,PW='/home/claude/.npm-global/lib/node_modules/playwright-core',CHROME='/usr/bin/google-chrome')
log=open('queue2.log','a'); print('todo',sum(b-a for *_,a,b in jobs),len(jobs),file=log,flush=True); run=[]
while jobs or run:
    r2=[]
    for p,j,t in run:
        if p.poll() is None: r2.append((p,j,t))
        else: print(time.strftime('%H:%M:%S'),j,p.returncode,round((time.time()-t)/(j[3]-j[2]),2),'s/f left',sum(b-a for *_,a,b in jobs),file=log,flush=True)
    run=r2
    while jobs and len(run)<2:
        s,e,a,b=jobs.pop(0); run.append((subprocess.Popen(['node','render.js',f'ep0{e}','frames','30',str(a),str(b)],cwd=f'series-{s}',env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL),(s,e,a,b),time.time()))
    time.sleep(1)
print('ALLDONE',file=log,flush=True)
