# Packs the ngspice runs (grid.py), the mismatch copies (mc.py), the bins (bins.py) and the design rules into
# ../data/sky130.json for the page. Run grid.py, mc.py and bins.py first (they need ngspice and the SkyWater models,
# see README.md).
import json, math
g=json.load(open('/tmp/pdk/grid.json')); mc=json.load(open('/tmp/pdk/mc.json')); bins=json.load(open('/tmp/pdk/bins.json'))
curves={k:[round(math.log10(max(v,1e-18))*1000) for v in vals] for k,vals in g['curves'].items()}
rules=[('difftap.1','Width of diff',0.150),('poly.1a','Width of poly (the channel length, at least)',0.150),
 ('poly.7','Extension of diff beyond poly',0.250),('poly.8','Extension of poly beyond diff (endcap)',0.130),
 ('licon.1','Width and length of a contact (licon)',0.170),('licon.2','Spacing of contact to contact',0.170),
 ('licon.5a','Enclosure of a contact by diff',0.040),('licon.8','Enclosure of a poly contact by poly',0.050),
 ('licon.11','Spacing of a diff contact to the gate',0.055),('licon.14','Spacing of a poly contact to diff',0.190),
 ('li.1','Width of local interconnect (li1)',0.170),('li.5','Enclosure of a contact by li1, on one of two sides',0.080),
 ('npc.1','Width of the nitride cut around a poly contact',0.270)]
out={'tool':{'name':'ngspice','version':'42'},
 'models':{'repo':'google/skywater-pdk-libs-sky130_fd_pr','commit':'f62031a1be9aefe902d6d54cddd6f59b57627436','date':'2020-11-10','device':'sky130_fd_pr__nfet_01v8','level':54,'version':4.5,'binCount':180},
 'rules':{'repo':'google/skywater-pdk','file':'docs/rules/periphery-rules.rst','commit':'7198cf647113f56041e02abf3eb623692820c5e1','list':[{'id':a,'what':b,'v':c} for a,b,c in rules]},
 'vg':g['vg'],'W':[0.42,1.0,5.0],'L':[0.15,0.18,0.5,1.0],'T':[-40,27,125],'corners':['tt','ff','ss','fs','sf'],'VD':[0.05,1.8],
 'curves':curves,'bins':bins['bins'],'mc':mc}
json.dump(out,open('../data/sky130.json','w'),separators=(',',':'))
print('ok', len(curves))
