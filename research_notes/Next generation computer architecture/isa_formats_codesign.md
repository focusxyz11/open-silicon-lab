# ISA, number formats, open hardware and hardware–software co-design (state as of December 2026)

Method note: compiled 13 December 2026 from web searches (search-result summaries, not full-page reads unless stated). Many 2026 sources are secondary blogs or aggregators; these are flagged "(secondary)". Facts marked "(background, not re-verified this session)" come from well-known primary documents cited by URL but not re-fetched here. "Shipped" vs "announced" is marked where known.

## 1. RISC-V: RVA23, vector and matrix extensions, cores and chips, market data, open cores

### Takeaway
2026 is the year RVA23 silicon arrived (SpacemiT K3 in mass production April 2026; Ubuntu 26.04 LTS targets RVA23), but the high-end licensable cores (Tenstorrent Ascalon, SiFive P570 Gen 3, Ventana Veyron V2) are mostly IP or announcements rather than volume chips; matrix extensions are still unratified and "behind schedule". RISC-V volume is large (≈6.9 billion SoCs in 2025, SHD Group) but concentrated in embedded/controller roles.

### Cited Findings
**RVA23 profile and silicon**
- RVA23 profile ratified by RISC-V International in October 2024; it makes the vector extension (RVV 1.0) and hypervisor mandatory for application processors — [Baidu Baike: RVA23 Profile](https://baike.baidu.com/en/item/RVA23%20Profile/4849701) (secondary); [RISCstar: RVA23 from ratification to readiness](https://riscstar.com/blog/rva23-from-ratification-to-real-world-readiness/)
- SpacemiT K3: announced January 2026, mass production April 2026, eight X100 cores at 2.4 GHz, ~60 TOPS AI; described as the first RVA23-compliant chip in production (claim from vendor-adjacent write-ups) — [Open RISC-V blog: K3 RVA23](https://open-riscv.com/blog/k3-rva23-architecture.html) (secondary); [myrobotproject: K3 specs](https://myrobotproject.com/blog/spacemit-k3-chip-the-rva23-risc-v-ai-cpu/) (secondary); [Wikipedia: SpacemiT](https://en.wikipedia.org/wiki/SpacemiT)
- Ubuntu 26.04 LTS (April 2026) is the first mainstream LTS distribution built for RVA23; DC-ROMA Mainboard III (RVA23 laptop board) released May 2026 — [IndexBox: RISC-V Summit Europe 2026](https://www.indexbox.io/blog/risc-v-ecosystem-strong-targets-enterprise-data-centers-with-rva23-standard/) (secondary)
- At RISC-V Summit Europe 2026 the RISC-V International CEO showed twelve companies planning RVA23 products in 2026 — [IndexBox](https://www.indexbox.io/blog/risc-v-ecosystem-strong-targets-enterprise-data-centers-with-rva23-standard/) (secondary)
- RISC-V server chips reported in production: LX500 (48 cores, mass production July 2026, Hefei), plus K3 and JH-B100 — [Open RISC-V blog: server chips enter datacenter](https://open-riscv.com/blog/risc-v-server-chips-enter-datacenter-lx500-k3-jhb100.html) (secondary, not independently confirmed)
- SiFive announced Performance P570 Gen 3 (May 2026), stated to be fully RVA23 compliant (IP announcement, not a chip) — [IndexBox](https://www.indexbox.io/blog/risc-v-ecosystem-strong-targets-enterprise-data-centers-with-rva23-standard/) (secondary)
- Alibaba XuanTie 9-series completed adaptation for Android 16 (May 2026); no primary evidence found of shipped C930 silicon or benchmarks — [IndexBox](https://www.indexbox.io/blog/risc-v-ecosystem-strong-targets-enterprise-data-centers-with-rva23-standard/); [TheZeroNet](https://thezeronet.com/risc-v-chip-adoption/) (secondary)

**High-performance licensable cores**
- Tenstorrent TT-Ascalon made available as licensable IP (December 2025); TT-Ascalon S (compute-dense variant, agentic/edge-datacenter) launched 30 June 2026; licensees include Samsung and LG — [Tenstorrent newsroom: availability](https://tenstorrent.com/en/newsroom/tenstorrent-announces-availability-of-tt-ascalon); [Tenstorrent newsroom: Ascalon S](https://tenstorrent.com/en/newsroom/tenstorrent-sets-new-performance-records-launches-tt--ascalon-s)
- Tenstorrent's own "Atlantis" silicon platform with an 8-core Ascalon-X cluster was listed as "releasing in Q3 2026" (RISC-V Summit 2025 slides) — [Troy Jones, Tenstorrent, RISC-V Summit 2025 slides](https://static.sched.com/hosted_files/riscvsummit2025/e2/Unleash%20your%20RISC-V%20Future%20with%20Tenstorrent%E2%80%99s%20High%20Performance%20Ascalon%20RISC-V%20Processor%20-%20Now%20Available!%20-%20Troy%20Jones,%20Tenstorrent.pdf)
- Counterpoint: "much of [Tenstorrent's] 2026 roadmap remains undelivered to customers"; licensing revenue depends on customers' chip ramps — [Counterpoint Research](https://counterpointresearch.com/en/insights/tenstorrent-at-the-open-frontier)
- Qualcomm acquired Ventana Micro Systems (December 2025, reported); a claim of Veyron V2 up to 192 cores per system is from a secondary source only — [TheZeroNet](https://thezeronet.com/risc-v-chip-adoption/) (secondary)

**Matrix extensions (not ratified)**
- Two tracks: Integrated Matrix Extension (IME, reuses vector registers, HPC focus) and Attached Matrix Extension (AME, independent state, AI focus) — [IME charter, riscv-admin GitHub](https://github.com/riscv-admin/integrated-matrix-extension/blob/main/charter.adoc); [RISC-V blog: towards an integrated matrix extension](https://riscv.org/blog/towards-an-integrated-matrix-extension-workload-analysis-of-cnn-inference-with-qemu-tcg-plugings/)
- SiFive's Zvma (v0.1, December 2024) is a vendor proposal for attached matrix tiles, not an RVI standard — [Zvma v0.1 PDF mirror](https://billxiang.github.io/BillXiang-BookMarks/./书签工具栏/study/处理器/risc-v/ISA/Matrix/Zvma%20Family%20of%20Attached%20Matrix%20Extensions%20-%20zvma-20241218.pdf%20(2025-02-28%2013：51：29).pdf)
- RISC-V TSC meeting, 4 February 2026: noted that "RISC-V is already behind schedule for matrix extensions" — [TSC meeting notes 2026-02-04](https://riscv.atlassian.net/wiki/spaces/TSCX/pages/1100742657/2026-02-04+TSC+Meeting)
- Google Coral documents a "Zvt Family of Vector Matrix Extensions (v0.3)" (2026) used in its hardware — [Google Coral: VME ISA extensions](https://developers.google.com/coral/guides/hardware/vme-isa-extensions)
- An April 2026 arXiv survey lists IME, VME and AME as the main RISC-V proposals; Arm SME and RISC-V VME add dedicated accumulator registers — [arXiv 2604.11615](https://arxiv.org/html/2604.11615v1)

**Market data**
- SHD Group (2026 report): ≈6.9 billion RISC-V SoCs shipped in 2025 (+37.1%); forecast 35.9 billion units and ≈$318 B device revenue by 2031; RISC-V AI accelerators 1.15 billion units in 2025 → 9.05 billion by 2031 (40.9% CAGR) — [RISC-V International: SHD forecast 2026](https://riscv.org/blog/shd-forecast-2026/); [SHD abridged report PDF, April 2026](https://theshdgroup.com/wp-content/uploads/2026/04/RISC-V-Market-Analysis-2026-Final-abridged.pdf); [ETNews, 25 June 2026](https://en.etnews.com/20260625200004)
- The often-quoted "25% market share" headline is ambiguous (all processors vs. only segments RISC-V serves); RISC-V International itself noted the ambiguity — [RISC-V International blog](https://riscv.org/blog/shd-forecast-2026/); [Yahoo Tech](https://tech.yahoo.com/computing/articles/risc-v-set-announce-25-092852659.html)

**Open cores**
- XiangShan Kunminghu (3rd generation): ≈22 SPECint2006/GHz reported in a 2026 article; 2 chips taped out in 2025, 5 expected in 2026 — [36Kr](https://eu.36kr.com/en/p/4077826450658440) (secondary)
- Earlier: ≈16 SPECint2006/GHz reported at Hot Chips 2024 (with skepticism about clock claims) — [XPU.pub Hot Chips 2024 day 2](https://xpu.pub/2024/09/05/hot-chips-2024-day-2/)
- Development measurement: kunminghu-v3 branch checkpoint run 19.64 SPECint2006/GHz (simulation, not silicon) — [XiangShan GitHub PR #6679](https://github.com/OpenXiangShan/XiangShan/pull/6679)
- XiangShan team target: SPEC CPU2006 ≈45 @ 3 GHz (projection) — [XiangShan HPCA'25 tutorial slides](https://tutorial.xiangshan.cc/hpca25/slides/20250302-HPCA25-2-Microarchitecture.pdf); [HPCA'26 tutorial intro](https://tutorial.xiangshan.cc/hpca26/slides/Introduction.pdf)

### Inferences
- Per-GHz, Kunminghu at ~20–22 SPECint2006/GHz is in the range of recent Arm Cortex-A7xx-class cores, making XiangShan the strongest evidence that an open-source core can approach commercial performance — but at simulated/early-silicon stage, not in a volume product.
- RVA23 solves the software-fragmentation problem (one target for distros); the open question for AI is matrix compute, where the ISA lags Arm SME and vendor custom extensions fill the gap (fragmentation risk returns).

### Gaps
- No primary measured benchmarks found for Ascalon silicon, XuanTie C930 silicon or Veyron V2; no shipped status for Tenstorrent Atlantis confirmed.
- CVA6 2026 performance/status, Andes and Esperanto 2025–2026 updates: not searched within budget (Esperanto reportedly wound down in 2025 — not verified this session).
- RVV adoption metrics in shipping chips not found.

## 2. Domain-specific architecture: the "new golden age" and hyperscaler ASICs vs GPUs

### Takeaway
Hennessy & Patterson's 2018 thesis (end of Dennard/Moore → domain-specific architectures, open ISAs, agile hardware) has largely played out in AI: every hyperscaler now has its own accelerator, and ASIC servers were forecast at ~28% of AI server shipments in 2026 — yet GPUs still hold ~70% of shipments and most of the installed base.

### Cited Findings
- Turing Lecture (ISCA 2018) / CACM February 2019 "A New Golden Age for Computer Architecture": drivers are domain-specific hardware, security, open ISAs, agile chip development, because Dennard scaling ended and Moore's law slowed — [CACM 2019](https://cacm.acm.org/magazines/2019/2/234352-a-new-golden-age-for-computer-architecture/abstract); [ACM Turing lecture page](https://www.acm.org/hennessy-patterson-turing-lecture); [Stanford EE380 abstract](https://web.stanford.edu/class/ee380/Abstracts/181010.html)
- Patterson 2023 keynote restates DSAs as the path forward — [Fujitsu-hosted keynote PDF](https://www.fujitsu.com/us/imagesgig5/2_Morning%20Keynote%20Prof.%20Patterson_Final.pdf)
- TrendForce (January 2026 forecast, via aggregator): ASIC-based systems 27.8% of AI server shipments in 2026, GPUs 69.7%; ASIC growth outpacing GPU growth for the first time — [Introl: Custom silicon inflection 2026](https://introl.com/blog/custom-silicon-inflection-2026-hyperscaler-asics-nvidia-gpu) (secondary; not confirmed against TrendForce)
- Specs (secondary compilation, verify against vendors): Google Ironwood (TPU v7) 192 GB HBM3E, 7.37 TB/s, ~4,614 FP8 TFLOPS; AWS Trainium3 144 GB HBM3E, 4.9 TB/s, ~2.5 PFLOPS FP8; Microsoft Maia 200 216 GB HBM3e, ~7 TB/s, >10 PFLOPS FP4 (Microsoft claim); Nvidia B300 288 GB HBM3e, ~8 TB/s — [Spheron: hyperscaler custom AI chips 2026](https://www.spheron.network/blog/hyperscaler-custom-ai-chips-2026-trainium-tpu-maia-mtia-vs-nvidia-gpu/) (secondary)
- Availability: Ironwood GA ~April 2026 on Google Cloud; Trainium3 rentable on EC2; Maia 200 and Meta MTIA mainly internal — [Spheron](https://www.spheron.network/blog/hyperscaler-custom-ai-chips-2026-trainium-tpu-maia-mtia-vs-nvidia-gpu/) (secondary)
- Broadcom-designed custom ASIC deals (Google, Meta and others) summarized as of May 2026 — [LavX: custom AI ASIC state of play, May 2026](https://news.lavx.hu/article/the-custom-ai-asic-state-of-play-may-2026-broadcom-google-meta-and-the-rest) (secondary)
- Claims of 40–65% TCO advantage for ASICs over GPUs are vendor-adjacent estimates — [GPUInsights](https://gpuinsights.net/custom-ai-silicon-vs-gpu-rental-2026/) (weak source)

### Inferences
- The "golden age" outcome is DSA specialization at the *system* level (memory capacity/bandwidth, interconnect, low-precision formats), not radically new compute paradigms: all listed ASICs are HBM-fed systolic/tensor-array designs, as are GPUs' tensor cores. Memory per chip is now a headline spec, showing the memory wall dominates.

### Gaps
- No 2025–2026 retrospective by Hennessy/Patterson found.
- Primary TrendForce figures, MTIA v2/v3 specs and measured ASIC-vs-GPU perf/W not verified.

## 3. Number formats: FP8, MX, NVFP4, BFP, posits, log formats; accuracy, energy, the floor

### Takeaway
4-bit floating point with fine-grained block scaling is now usable for *training*, not just inference: NVIDIA's NVFP4 12B/10T-token run matches FP8 within 0.04 points on MMLU-Pro (NVIDIA's own data). Block size and scale precision matter more than element bits (NVFP4 16-element E4M3 scales beat MXFP4 32-element power-of-two scales). Energy falls roughly quadratically with mantissa width for multipliers, but data movement dominates, so the floor is set by accuracy and memory, not arithmetic.

### Cited Findings
- OCP Microscaling (MX) spec v1.0 (September 2023): MXFP8 (E5M2/E4M3), MXFP6 (E3M2/E2M3), MXFP4 (E2M1), MXINT8; blocks of 32 elements share one 8-bit power-of-two (E8M0) scale; backed by AMD, Arm, Intel, Meta, Microsoft, NVIDIA, Qualcomm — [OCP MX v1.0 spec PDF](https://www.opencompute.org/documents/ocp-microscaling-formats-mx-v1-0-spec-final-pdf) (background, not re-verified this session)
- NVFP4: 16-element blocks with an FP8 E4M3 scale plus a per-tensor FP32 scale; NVIDIA attributes its advantage over MXFP4 to smaller blocks and finer scales — [NVIDIA dev blog: NVFP4 introduction](https://developer.nvidia.com/blog/?p=105120)
- NVFP4 pretraining (paper updated March 2026): 12B model, 10T tokens, MMLU-Pro 62.58% (NVFP4) vs 62.62% (FP8); recipe keeps ~15% of linear layers in BF16 (mostly final blocks), uses random Hadamard transforms and stochastic rounding — [arXiv 2509.25149v2](https://arxiv.org/html/2509.25149v2); [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/nvidia-details-efficiency-of-the-nvfp4-format-for-llm-training-new-paper-reveals-how-nvfp4-offers-benefits-over-fp8-and-bf16)
- 8B / 1T-token comparison: MXFP4 needs ~36% more tokens to reach NVFP4's final loss; final loss NVFP4 ~1.5% above BF16, MXFP4 ~2.5% above; NVFP4 weakest on code (a few points behind on MBPP+, HumanEval+) — [NVIDIA dev blog p=118052](https://developer.nvidia.com/blog/?p=118052); [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/nvidia-details-efficiency-of-the-nvfp4-format-for-llm-training-new-paper-reveals-how-nvfp4-offers-benefits-over-fp8-and-bf16)
- NVFP4 speedup vs FP8 (Llama 3.1 405B pretraining): ~1.44× on GB200, ~1.73× on GB300 (NVIDIA figures) — [NVIDIA dev blog p=118052](https://developer.nvidia.com/blog/?p=118052)
- NVIDIA research: "Pushing intelligence to 4-bit" — [NVIDIA Research blog](https://research.nvidia.com/labs/eai/blogs/pushing-intelligence-to-4-bit/)
- Energy per operation at 45 nm (Horowitz, ISSCC 2014): 8-bit int add 0.03 pJ vs 32-bit 0.1 pJ; 8-bit int multiply 0.2 pJ vs 32-bit 3.1 pJ; FP16 multiply 1.1 pJ, FP32 multiply 3.7 pJ; 32-bit DRAM read ~640 pJ — [Horowitz, "Computing's energy problem", ISSCC 2014](https://ieeexplore.ieee.org/document/6757323) (background, not re-verified this session)

### Inferences
- From Horowitz's numbers, halving integer multiply width from 32 to 8 bits (two halvings) cuts energy ~15× (≈4× per halving, consistent with quadratic multiplier scaling), while add scales roughly linearly (~1.8× per halving). A DRAM access costs ~3,000× an 8-bit multiply — so the main gain of fewer bits is fewer bytes moved, which is linear per halving.
- The practical floor in late 2026: 4-bit for weights/activations in training with block scaling and some BF16 layers; below 4 bits (ternary/1.58-bit, e.g. BitNet) is shown for inference-oriented models but not as a general training format.
- Posits and logarithmic number systems remain research formats: no shipping hyperscaler or GPU tensor unit adopted them in this survey; block scaling won the standards race.

### Gaps
- No independent (non-NVIDIA) 2026 replication of FP4 pretraining found; AMD MI355/MI400 MXFP4 training results not searched.
- Posit/LNS 2025–2026 hardware results not searched within budget.
- No measured area/energy of an MXFP4 vs FP8 MAC in a current node found.

## 4. Sparsity, MoE, attention and newer model forms

### Takeaway
Fine-grained 2:4 structured sparsity has largely under-delivered: real end-to-end speedups are ~1.0–1.44× rather than 2×, and a 2026 study finds it is dominated by lower-precision quantization (vLLM mainline dropped support). Coarse "sparsity" via mixture-of-experts is where the industry went, shifting the bottleneck to memory capacity and interconnect.

### Cited Findings
- 2:4 measured speedups: ~1.1–1.4× depending on batch size, 1.0× on at least one recent GPU — [Spheron: the 2:4 sparsity myth](https://www.spheron.network/blog/myth-nvidia-s-2-4-sparsity-doubles-your-inference-throughput/) (secondary)
- Qwen3-4B pruned to 2:4 with ModelOpt: ~0% speedup under TensorRT-LLM — [NVIDIA Model-Optimizer issue #1974](https://github.com/NVIDIA/Model-Optimizer/issues/1974)
- SparseForge: 1.40–1.44× end-to-end throughput, 2:4 LLaMA-2-7B on H800 (TensorRT-LLM), memory ~58% of dense — [arXiv 2605.06402](https://arxiv.org/pdf/2605.06402)
- ProxSparse: 1.26× end-to-end on Mistral-v0.3-7B — [arXiv 2502.00258](https://arxiv.org/pdf/2502.00258)
- Small batch (M): speedup limited or worse than dense; large M up to 2× — [ICLR 2025 sparsity workshop, arXiv 2503.16672](https://arxiv.org/pdf/2503.16672)
- "Is 2:4 sparsity still worth it?" (2026): where lower precision is available, adding 2:4 is less accurate and slower; on FP8 with retraining it gives 27% faster prefill than dense FP8 on H100; vLLM mainline removed support — [arXiv 2610.28947 via Bytez](https://bytez.com/docs/arxiv/2610.28947/paper)
- Newer patterns, e.g. (2N−2):2N sparsity (SlideSparse) — [arXiv 2603.05232](https://arxiv.org/html/2603.05232v1)

### Inferences
- MoE turns compute sparsity into a memory/communication problem: all experts must be resident (capacity) while few are active per token (low arithmetic intensity), which favours large-HBM chips (Maia 200 216 GB, B300 288 GB in §2) and fast scale-up interconnects.

### Gaps
- No sourced 2026 data found on MoE hardware effects or on state-space models (Mamba) / hybrid attention driving hardware design; search budget exhausted. This section needs a follow-up.

## 5. Compilers and programming models: MLIR, Triton, CUDA lock-in

### Takeaway
The "software moat" is narrowing for standard workloads — Triton is widely named the main crack, and AMD used AI agents to port 127 CUDA projects by 30 November 2026 — but NVIDIA keeps the lead in tuned libraries, profilers and collective communication (NCCL).

### Cited Findings
- AMD "MOAT" pipeline: AI agents ported CUDA projects to HIP/ROCm; as of 30 November 2026, 127 ports passing their own tests on AMD GPUs, 119 upstream PRs opened, 38 merged; ~111 M agent tokens — [AMD ROCm blog: MOAT](https://rocm.blogs.amd.com/software-tools-optimization/moat-agent-ports/README.html); [explainx summary](https://explainx.ai/blog/moat-amd-cuda-rocm-ai-agents-port-pipeline-december-2026)
- Triton described as the biggest erosion of CUDA's moat; hardware-agnostic kernel DSL compiling to CUDA and ROCm; AMD VP called Triton "the great equalizer" — [EE Times: taking on CUDA with ROCm](https://www.eetimes.com/taking-on-cuda-with-rocm-one-step-after-another/); [ClusterBid](https://clusterbid.com/blog/nvidia-cuda-vs-amd-rocm-ecosystem-2026) (secondary)
- Remaining gaps: Triton on ROCm "partial" (custom PTX unsupported), weaker profiling/debugging than Nsight, NCCL advantage — [Spheron: ROCm vs CUDA 2026](https://www.spheron.network/blog/rocm-vs-cuda-gpu-cloud-2026/); [GigaGPU](https://gigagpu.com/rocm-vs-cuda-production-2026/) (secondary)
- MLIR: multi-level compiler infrastructure (Lattner et al., CGO 2021), the base of many AI compilers including Triton's backend and IREE — [arXiv 2002.11054](https://arxiv.org/abs/2002.11054) (background, not re-verified this session)

### Inferences
- AI agents now attack the moat directly (porting code), which lowers the software cost of a new architecture — relevant to RISC-V and AI-ASIC entrants. But portability ≠ performance: tuned kernels and communication libraries are the remaining moat.

### Gaps
- No quantitative 2026 Triton adoption figures; no status found on RISC-V AI compiler stacks (e.g. IREE/TVM on RVV).

## 6. Open-source hardware and silicon access

### Takeaway
Making a real chip as a hobbyist or student is now routine and cheap: Tiny Tapeout runs regular shuttles on open PDKs (GF180MCU via wafer.space, IHP SG13G2), using the fully open Yosys + LibreLane/OpenROAD flow; a wafer.space run reportedly costs ~$7,000 for 1,000 chips. Sign-off at advanced nodes still needs commercial tools.

### Cited Findings
- Tiny Tapeout GF 0.2 (gf180mcuD on wafer.space): submissions closed 24 Nov 2025, chips expected May 2026 — [Tiny Tapeout GF 0.2](https://tinytapeout.com/chips/ttgf0p2/)
- Tiny Tapeout GF 0.3: opened 1 June 2026, closed 7 July 2026, chips expected October 2026; GF180 support funded by Tillitis and Wit — [Tiny Tapeout GF 0.3](https://tinytapeout.com/chips/ttgf0p3/)
- wafer.space lists Tiny Tapeout IHP 26a (March 2026) carrying a 32-bit RISC-V Linux SoC, plus wafer.space Run 2 (July 2026) — [wafer.space Tiny Tapeouts](https://wafer.space/tinytapeouts/index.html)
- Next GF shuttles (TTGF26c/d) close 7 Dec 2026, chips expected 12 May 2027; TTIHP27a planned March 2027 — [Chartered Semi: Tiny Tapeout explained (2026)](https://www.charteredsemi.com/tiny-tapeout-program-explained/) (secondary)
- IHP SG13G2: 130 nm SiGe BiCMOS open PDK under Apache 2.0 — [Abascaler: open source PDK](https://abascaler.com/blog/open-source-pdk-first-chip/) (secondary)
- wafer.space run cost ~$7,000 for 1,000 chips; another source gives $3,000–8,000 per 1,000 dies for Run 3 — [vlsi.kr: Verilog to silicon](https://www.vlsi.kr/en/open-source-chip-design-vitalik-en/); [Chartered Semi](https://www.charteredsemi.com/tiny-tapeout-program-explained/) (secondary, conflicting)
- Open flows cannot yet replace commercial sign-off at advanced nodes — [vlsi.kr: open-source EDA sign-off gap](https://www.vlsi.kr/en/open-source-eda-signoff-gap-en/) (secondary opinion)
- Open PDK status conflict: one blog says GF180MCU repo archived 23 Sep 2026, while wafer.space taped out on GF180 in January 2026 — [Abascaler](https://abascaler.com/blog/open-source-pdk-first-chip/) (unverified)

### Inferences
- The open stack's frontier is 130–180 nm: fine for learning, analog/mixed-signal and small RISC-V SoCs, two to three decades behind leading-edge logic. Its main effect is education and a talent pipeline, plus credible open RISC-V cores taped out by students.

### Gaps
- SkyWater SKY130 shuttle status 2026 (Efabless shut down in 2025 — background, not verified this session), university chip programs (e.g. US CHIPS-funded, Europe Chips Act design platforms) not searched.

## 7. AI for chip design: AlphaChip, LLM-generated RTL, EDA agents

### Takeaway
Two very different maturity levels. Macro placement by RL (AlphaChip) remains contested (Nature 2021 vs. Markov's CACM critique, 2024; Google's "That Chip Has Sailed" rebuttal). LLM-generated RTL is improving fast on small benchmarks (VerilogEval largely solved by agentic flows; harder benchmarks like ChipBench introduced in 2026), and Cadence and Synopsys ship or preview agentic tools in 2026 — but measured customer results are vendor claims (e.g. Tenstorrent 4× faster formal verification).

### Cited Findings
**AlphaChip debate**
- Markov, "Reevaluating Google's RL for IC macro placement", CACM (online 23 Oct 2024, Nov 2024 issue) — [Wikipedia: AlphaChip (controversy)](https://en.wikipedia.org/wiki/AlphaChip_(controversy)); [Vighnesh Iyer: the saga](https://vighneshiyer.com/research/eda-cad-vlsi/machine-learning-for-macro-placement-alphachip-the-saga/)
- Goldie, Mirhoseini, Dean, "That Chip Has Sailed" (Nov 2024): argues critics did not pre-train and used reduced compute; notes Markov's undisclosed Synopsys role — [arXiv 2411.10053](https://arxiv.org/pdf/2411.10053); [Jeff Dean on X](https://x.com/JeffDean/status/1858540085794451906)
- Synopsys: Markov's writings "do not represent Synopsys views" — [Wikipedia: AlphaChip (controversy)](https://en.wikipedia.org/wiki/AlphaChip_(controversy))
- Wikipedia states internal and external replication attempts have not shown the claimed benefits — [Wikipedia: AlphaChip](https://en.wikipedia.org/wiki/AlphaChip) (contested, advocacy on both sides)

**LLM-generated RTL**
- ChipBench (arXiv 2601.21448, Jan 2026): 45 Verilog-generation, 89 debugging and 132 reference-model tasks; designed harder than VerilogEval/RTLLM — [arXiv 2601.21448](https://arxiv.org/pdf/2601.21448)
- ChipVerilog (MLCAD '26): 64 generation targets from OpenCores designs — [arXiv 2607.13079](https://arxiv.org/pdf/2607.13079)
- Agentic RTL systems: ACE-RTL (fine-tuned Qwen2.5-Coder-32B generator plus Claude reflector), ChipCraftBrain (validation-first multi-agent), ChipArc (verifier-gated memory), AIChipBench (LLM agents designing AI accelerators) — [ACE-RTL arXiv 2602.10218](https://arxiv.org/pdf/2602.10218); [ChipCraftBrain arXiv 2604.19856](https://arxiv.org/pdf/2604.19856); [ChipArc arXiv 2611.37679](https://arxiv.org/pdf/2611.37679); [AIChipBench arXiv 2611.33093](https://arxiv.org/pdf/2611.33093)
- VFlow reported 83.6% pass@1 on VerilogEval (secondhand via a citing paper, unverified)

**Commercial EDA agents (claimed)**
- Cadence ChipStack AI Super Agent (Feb 2026): claims up to 10× faster design; early users NVIDIA, Altera, Qualcomm, Tenstorrent; Tenstorrent reported up to 4× faster formal verification cycles in a 3-month evaluation; >20 ChipStack customer engagements (July 2026 earnings call) — [Forbes, 10 Feb 2026](https://www.forbes.com/sites/davealtavilla/2026/02/10/cadence-chipstack-ai-super-agent-claims-up-to-10x-faster-chip-design/); [Tom's Hardware: state of agentic AI in chip design 2026](https://www.tomshardware.com/tech-industry/semiconductors/the-state-of-agentic-ai-in-chip-design-tools-in-2026-cadence-synopsys-and-siemens-all-pitch-autonomous-engineers)
- Cadence Maestro: fine-tuned models for design agents, early access for select customers Q4 2026; claims up to 30% higher quality and 5× token efficiency vs a general model — [Tom's Hardware: Cadence Maestro](https://www.tomshardware.com/tech-industry/semiconductors/cadence-reveals-maestro-fine-tuned-ai-models-built-to-run-specialized-chip-design-agents-with-early-access-coming-for-select-customers-in-q4-2026-claims-up-to-30-percent-higher-quality-results-and-up-to-5x-token-efficiency-over-a-general-purpose-ai-model)
- Synopsys AgentEngineer: March 2026 disclosed an "L4" multi-agent design/verification workflow; availability H2 2026; customers "evaluating"; no named results found — [Futurum: agentic EDA race at Computex](https://futurumgroup.com/insights/cadence-and-synopsys-accelerate-agentic-eda-race-at-computex/); [Tom's Hardware](https://www.tomshardware.com/tech-industry/semiconductors/the-state-of-agentic-ai-in-chip-design-tools-in-2026-cadence-synopsys-and-siemens-all-pitch-autonomous-engineers)
- Reported OpenAI–Synopsys "GPT-Synopsys" agent controlling the toolchain — [winzheng](https://www.winzheng.com/en/article/openai-synopsys-gpt-synopsys-chip-design-agent) (weak secondary, unverified)

### Inferences
- Demonstrated: LLMs write correct small modules and help with verification/debug; vendor agents speed specific steps (formal, testbench). Claimed but not independently shown: full autonomous ("L4/L5") design of a competitive chip. Verification by an engine (simulation, formal, sign-off) is what makes AI output trustworthy — the same "AI computes, people judge" split.

### Gaps
- Exact 2026 VerilogEval/RTLLM state-of-the-art from primary sources; independent audits of vendor productivity claims; a 2025 TCAD AlphaChip replication was mentioned but not located.
