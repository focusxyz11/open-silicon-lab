import re, json
t=open('/tmp/pdk/fdpr/cells/nfet_01v8/sky130_fd_pr__nfet_01v8__tt.pm3.spice').read()
blocks=re.split(r'\n\.model ',t)[1:]
models=[]
num=lambda s: float(re.match(r'\{?\s*([-+]?[0-9.]+(?:[eE][-+]?[0-9]+)?)',s).group(1))
for b in blocks:
    name=b.split()[0]
    def g(k):
        m=re.search(r'(?<![A-Za-z0-9_])'+k+r'\s*=\s*(\{[^}]*\}|[-+0-9.eE]+)',b)
        return num(m.group(1)) if m else None
    models.append({'bin':int(name.split('.')[-1]),'lmin':g('lmin'),'lmax':g('lmax'),'wmin':g('wmin'),'wmax':g('wmax'),'toxe':g('toxe'),'vth0':g('vth0'),'u0':g('u0'),'vsat':g('vsat'),'level':g('level'),'version':g('version')})
out={}
for w in [0.42,1.0,5.0]:
  for l in [0.15,0.18,0.5,1.0]:
    W,L=w*1e-6,l*1e-6
    hit=[m for m in models if m['lmin']<=L*1.0000001 and L<m['lmax'] and m['wmin']<=W*1.0000001 and W<m['wmax']]
    m=hit[0] if hit else None
    out[f'{w}|{l}']=m
    print(w,l,m and (m['bin'],m['lmin'],m['lmax'],m['wmin'],m['wmax'],m['vth0'],m['toxe'],m['u0']))
print(len(models),'bins')
json.dump({'count':len(models),'bins':out},open('/tmp/pdk/bins.json','w'))
