import subprocess, json, os, re
FD='/tmp/pdk/fdpr'
Ws=[0.42,1.0,5.0]; Ls=[0.15,0.18,0.5,1.0]; Ts=[-40,27,125]; VDs=[0.05,1.8]
corners=['tt','ff','ss','fs','sf']
out={}
for c in corners:
    lines=['* sky130 nfet_01v8 grid, corner '+c, '.param mc_mm_switch=0 mc_pr_switch=0',
      f'.include "{FD}/models/mini_all.spice"',
      f'.include "{FD}/cells/nfet_01v8/sky130_fd_pr__nfet_01v8__{c}.corner.spice"',
      f'.include "{FD}/cells/nfet_01v8/sky130_fd_pr__nfet_01v8__mismatch.corner.spice"',
      'Vg g 0 0']
    names=[]
    k=0
    for vd in VDs:
        for w in Ws:
            for l in Ls:
                k+=1; lines.append(f'Vd{k} d{k} 0 {vd}'); lines.append(f'X{k} d{k} g 0 0 sky130_fd_pr__nfet_01v8 w={w} l={l}')
                names.append((vd,w,l,k))
    lines.append('.dc Vg 0 1.8 0.025')
    lines.append('.control')
    for t in Ts:
        lines.append(f'option temp={t}'); lines.append('run')
        vecs=' '.join(f'i(Vd{k})' for (_,_,_,k) in names)
        lines.append(f'wrdata /tmp/pdk/runs/{c}_{t}.txt {vecs}')
    lines.append('.endc'); lines.append('.end')
    open(f'/tmp/pdk/runs/{c}.cir','w').write('\n'.join(lines))
    r=subprocess.run(['ngspice','-b',f'/tmp/pdk/runs/{c}.cir'],cwd='/tmp/pdk',capture_output=True,text=True,timeout=600)
    ver=re.search(r'ngspice-(\d+)',r.stdout+r.stderr)
    for t in Ts:
        rows=[list(map(float,l.split())) for l in open(f'/tmp/pdk/runs/{c}_{t}.txt') if l.strip()]
        for j,(vd,w,l,k) in enumerate(names):
            col=[-row[2*j+1] for row in rows]
            out[f'{c}|{t}|{w}|{l}|{vd}']=col
    print(c, 'ok', len(rows))
json.dump({'vg':[round(i*0.025,3) for i in range(73)],'curves':out},open('/tmp/pdk/grid.json','w'))
