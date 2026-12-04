import subprocess, random, json, math, statistics as st
FD='/tmp/pdk/fdpr'; random.seed(130)
sizes=[(1.0,0.15),(0.42,0.15),(5.0,1.0)]
vt={s:[] for s in sizes}
P=['vth0','voff','toxe']
for run in range(300):
    vals={p:random.gauss(0,1) for p in P}
    lines=['* mc','.param mc_mm_switch=0 mc_pr_switch=0',f'.include "{FD}/models/mini_all.spice"',
      f'.include "{FD}/cells/nfet_01v8/sky130_fd_pr__nfet_01v8__tt.corner.spice"',
      f'.include "{FD}/cells/nfet_01v8/sky130_fd_pr__nfet_01v8__mismatch.corner.spice"']
    for p in P: lines.append(f'.param sky130_fd_pr__nfet_01v8__{p}_slope_spectre={vals[p]:.6f}')
    lines.append('Vg g 0 0')
    for k,(w,l) in enumerate(sizes,1):
        lines+= [f'Vd{k} d{k} 0 0.05', f'X{k} d{k} g 0 0 sky130_fd_pr__nfet_01v8 w={w} l={l}']
    lines+=['.dc Vg 0.2 0.8 0.002','.control','run','wrdata /tmp/pdk/mc.txt '+' '.join(f'i(Vd{k})' for k in range(1,4)),'.endc','.end']
    open('/tmp/pdk/mc.cir','w').write('\n'.join(lines))
    subprocess.run(['ngspice','-b','/tmp/pdk/mc.cir'],cwd='/tmp/pdk',capture_output=True,timeout=120)
    rows=[list(map(float,l.split())) for l in open('/tmp/pdk/mc.txt') if l.strip()]
    for j,(w,l) in enumerate(sizes):
        target=1e-7*w/l
        for a,b in zip(rows,rows[1:]):
            ia,ib=-a[2*j+1],-b[2*j+1]
            if ia<target<=ib:
                x=a[0]+(b[0]-a[0])*(math.log(target)-math.log(ia))/(math.log(ib)-math.log(ia)); vt[(w,l)].append(x); break
res={}
for s,v in vt.items():
    res[f'{s[0]}x{s[1]}']={'n':len(v),'mean':st.mean(v),'sigma':st.stdev(v),'avt_mVum':st.stdev(v)*1000*math.sqrt(s[0]*s[1])}
    print(s,len(v),round(st.mean(v),4),'sigma mV',round(st.stdev(v)*1000,2),'A_Vt mV.um',round(st.stdev(v)*1000*math.sqrt(s[0]*s[1]),2))
json.dump(res,open('/tmp/pdk/mc.json','w'))
