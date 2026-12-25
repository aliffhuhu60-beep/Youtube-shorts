import json,subprocess,time,os
os.chdir('/tmp/wide'); plan=json.load(open('plan.json'))
jobs=[]
for s in ('one-wish','no-mirrors','last-player'):
    for e,a,b in plan[s]:
        for k in range(a,b,300): jobs.append((s,e,k,min(b,k+300)))
env=dict(os.environ,PW='/home/claude/.npm-global/lib/node_modules/playwright-core',CHROME='/usr/bin/google-chrome')
run=[];log=open('queue.log','a')
while jobs or run:
    run=[r for r in run if r[0].poll() is None or print(time.strftime('%H:%M:%S'),r[1],r[0].returncode,file=log,flush=True)]
    while jobs and len(run)<2:
        s,e,a,b=jobs.pop(0); run.append((subprocess.Popen(['node','render.js',f'ep0{e}','frames','30',str(a),str(b)],cwd=f'series-{s}',env=env,stdout=subprocess.DEVNULL,stderr=log),(s,e,a,b)))
    time.sleep(1)
print('ALLDONE',file=log,flush=True)
