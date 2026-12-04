const Y = await import('@yowasp/yosys');
const design = 'module nand2(input a, input b, output y);\n  assign y = ~(a & b);\nendmodule\n';
let out=''; const dec=new TextDecoder(), take=b=>{ if(b) out+=dec.decode(b,{stream:true}); };
const fs = await Y.runYosys(['-q','-p','read_verilog design.v; synth -top nand2; opt_clean -purge; write_verilog -noattr net.v; tee -q -o stat.txt stat'], {'design.v':design}, {stdout:take, stderr:take, fetchProgress:()=>{}});
console.log(String(fs['net.v'])); console.log('---'); console.log(String(fs['stat.txt']));
