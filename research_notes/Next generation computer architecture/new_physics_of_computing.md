# New physics of computing: substrates and unconventional paradigms (as of 13 December 2026)

Scope: post-FinFET devices and beyond-CMOS; analog/in-memory, optical, neuromorphic, probabilistic/thermodynamic, reversible/adiabatic, superconducting and quantum computing as architectures. Each finding is tagged **[measured]** (silicon or experiment, published), **[vendor claim]** (a company's own figure, not independently replicated) or **[projection]** (roadmap or simulation). Dates are of the source or the result. Research method: 15 web searches and fetches, 13 December 2026. Many hits were aggregators. Where only an aggregator carried a number, it is flagged. Two primary sites could not be fetched from this session: quantinuum.com was blocked by the session's network allowlist, and nature.com full text was not tried.

## 1. Transistor roadmap: GAA nanosheets, CFET, 2D channels, and cost per transistor

### Takeaway
Gate-all-around (GAA) nanosheets are in volume in 2025–2026: Intel 18A reached high-volume manufacturing in late 2025, and TSMC N2 ships in 2026. Density gains per node are now about 1.1–1.3x, and SRAM barely scales. CFET (stacked n/p transistors) is imec's choice for the A7 node, about 2031 at the earliest, and 2D channels come after it. The best available estimates say cost per transistor is flat to rising at 2 nm, not falling, but the figures are soft because foundries do not publish prices.

### Cited Findings
- **Intel 18A:** high-volume manufacturing in late 2025, by Intel's FY2025 10-K. In the same filing Intel says it "may pause or discontinue" 14A and later leading-edge nodes without a significant external foundry customer **[company filing, Feb 2026]** — [Intel 10-K FY2025, SEC](https://www.sec.gov/Archives/edgar/data/50863/000005086326000011/intc-20251227.htm)
- **18A against Intel 3:** about 30% density gain, and either 25% more performance or 36% lower power (VLSI 2025) **[vendor claim]** — [Tom's Hardware](https://www.tomshardware.com/tech-industry/semiconductors/intel-details-18a-process-technology-boosts-performance-by-25-percent-or-lowers-power-consumption-by-36-percent)
- **SRAM bitcells:** at ISSCC 2025, the high-density SRAM bitcell was 0.021 µm² for both Intel 18A and TSMC N2, with peak macro density of about 38.1 Mb/mm² for both. That is about the level of N3E/N5: SRAM has nearly stopped shrinking. An earlier pre-conference report gave N2 0.0175 µm² and conflicts with this **[measured, ISSCC 2025; secondary reporting]** — [Tech Centurion](https://www.techcenturion.com/intel-18a-vs-tsmc-n2); conflicting: [Tom's Hardware](https://www.tomshardware.com/tech-industry/tsmcs-n2-process-has-a-major-advantage-over-intels-18a-sram-density)
- **Logic density:** TechInsights estimates about 313 MTr/mm² for N2 and about 238 MTr/mm² for 18A, a 1.32x gap. SemiAnalysis puts 18A slightly below N3P and close to 30% below N2 **[analyst estimates, 2025]** — [Tech Centurion](https://www.techcenturion.com/intel-18a-vs-tsmc-n2); [SemiAnalysis VLSI 2025](https://newsletter.semianalysis.com/p/vlsi2025)
- **TSMC A14 (2028):** more than 20% logic density over N2 **[projection]** — [TechCurrent](https://www.techcurrent.tech/article/2nm-node-economics-gate-all-around)
- **CFET timing:** imec expects monolithic CFET to replace the outer-wall forksheet at the A7 node. Industry coverage puts the earliest volume window around 2031 **[projection]** — [imec](https://www.imec-int.com/en/articles/performance-boosters-scale-monolithic-cfet-across-multiple-logic-technology-nodes); [SemiWiki CFET wiki](https://semiwiki.com/wikis/industry-wikis/complementary-fet-cfet-wiki)
- **CFET at IEDM 2025:** imec integrated an embedded middle-dielectric-isolation module into a full monolithic CFET flow, and its top devices worked with different channel orientations (top nMOS and bottom pMOS) **[measured, Dec 2025]**. Dense backside metal-0 routing with CFET enables the 3-track standard cells needed at A3/A2 **[projection]** — [imec](https://www.imec-int.com/en/articles/advancing-cfet-based-device-roadmap-novel-integration-modules-and-standard-cell-2)
- **2D channels:** imec plans to introduce 2D MX2 devices first at the A7 node, in planar form, before using them in CFET channels. Si channels must thin below 10 nm by A2 **[projection]** — [imec](https://www.imec-int.com/en/articles/introducing-2d-material-based-devices-logic-scaling-roadmap)
- **Wafer prices:** reported at about $20–25k for 3 nm and about $30k for 2 nm, roughly +50%. One 2026 analysis expects a smaller 10–20% premium. All of these figures come from supply-chain reports; TSMC does not publish prices **[reported, 2025–26]** — [Kurums](https://kurums.com/chip-fab-cost-wafer-prices-by-node/); [m1k.tech](https://m1k.tech/2026/07/tsmc-price-hike-2026-no-floor/)
- **Cost per transistor:** one estimate rises from about $0.97 per billion transistors at 3 nm to about $1.18 at 2 nm, because wafer prices rose faster than density **[analyst estimate, low-quality source]** — [Medium (Ayvatas)](https://medium.com/@ayvataskenan/the-death-of-the-cheaper-as-it-shrinks-assumption-and-why-no-one-is-noticing-1f763c2f44da). A consultancy calls automatic cost decline over — [Simon-Kucher](https://www.simon-kucher.com/en/insights/end-automatic-cost-decline-rethinking-moores-law-modern-era)

### Inferences
- Taking about 1.15–1.3x density per node against wafer prices up 20–50% per node, cost per transistor at the leading edge is roughly flat or slightly up. The gains now come from performance per watt and from packaging (chiplets, 3D), not from cheaper transistors.
- Because SRAM stalls at about 38 Mb/mm², on-chip memory capacity is the binding constraint. That favours architectures that move less data: near- and in-memory compute, and 3D-stacked SRAM or DRAM.

### Gaps
- I did not get IRDS 2024/2025 tables for energy per switch, gate pitch or density per year. The IRDS "More Moore" PDFs need a direct read.
- TSMC A16 (backside power, "Super Power Rail") measured density and power figures were not found. Neither were Samsung SF2 or Intel 14A figures from primary sources.
- The cost-per-transistor numbers rest on unverified wafer prices. No primary analyst model (IBS, SemiAnalysis) was accessible.
- No 2025–26 demonstration of a working 2D-channel CFET was confirmed. An arXiv paper (2607.12707) asks whether 2D GAA CFETs are optimal for A2, but it was not read.

## 2. Fundamental limits: Landauer against today's switch, and reversible/adiabatic computing

### Takeaway
Landauer's bound, kT ln2 ≈ 2.9 zJ per erased bit at 300 K, applies to erasing information, not to every logic operation. A careful 2023 analysis puts the practical floor for irreversible CMOS at about 3×10⁻²⁰ to 10⁻¹⁸ J per switch. Real chips today spend far more per useful operation than that floor, because wires, clocking and memory dominate. Reversible/adiabatic CMOS has its first net-energy-recovery silicon, Vaire's Ice River (2025): about 30% savings on test structures, not a processor.

### Cited Findings
- **Landauer bound:** kT ln2 ≈ 2.9×10⁻²¹ J at 300 K. It bounds bit erasure; sources warn it is often misused as a general limit for logic operations **[physics]** — [Douglas Paul, Glasgow](https://userweb.eng.gla.ac.uk/douglas.paul/SiGe/limits.html); [Boechler, Snider, Lent, APL 2010](https://www3.nd.edu/~lent/pdf/nd/BoechlerSniderLentFundamentaAPL2010.pdf)
- **Practical CMOS floor:** a 2023 analysis estimates the minimum irreversible CMOS switching cost at about 3×10⁻²⁰ to 6×10⁻¹⁹ J per switch, and adopts loose bounds of 3×10⁻²⁰ to 10⁻¹⁸ J. Reliable storage needs 1–2 orders of magnitude above Landauer **[analysis]** — [arXiv 2312.08595, "Limits to the Energy Efficiency of CMOS Microprocessors"](https://arxiv.org/pdf/2312.08595)
- **Ice River (Vaire Computing):** a 22 nm test chip with on-chip resonator energy recovery. Recovery factors were 1.77 for a capacitor array and 1.41 for a shift register at 500 MHz, about 30% less energy for the same work. This is the first reported net energy recovery in adiabatic CMOS **[measured, 2025; test structures only]** — [EE Times](https://www.eetimes.com/vaire-demos-energy-recovery-with-reversible-computing-test-chip/)
- **Resonator figure:** the resonator alone recovered about 50% of its energy. Vaire acknowledged that this excludes significant system overhead. Results were below Vaire's own simulations of about 2x **[measured]**. Slower speed and high cost are stated barriers. Vaire targets 1 GHz next **[projection]** — [Yahoo/Tech](https://tech.yahoo.com/computing/articles/vaire-computing-ice-river-chip-173100395.html); [Cloudspress](https://www.cloudspress.com/vaires-4-5m-reversible-computing-bet-produced-a-test-chip-but-commercial-ai-hardware-is-still-far-off/)
- **Conflicting details:** announcement dates vary between March and May 2025. Funding is reported as $4.5M in one source and more than $12M by September 2026 in another — [Quantum Zeitgeist](https://quantumzeitgeist.com/vaire-a-british-startup-validates-reversible-computing/); [Runtimewire](https://runtimewire.com/article/hannah-earley-vaire-reversible-computing-energy-recycling-chip)

### Inferences
- The device floor at the switch is about 10x to 350x above Landauer (by arithmetic on the bounds above). The system gap is much larger: a GPU's energy per useful operation (pJ-class per FLOP including data movement) is about 10⁸–10⁹ above Landauer. So the near-term lever is data movement and architecture, not the transistor. This order of magnitude is not from a fetched source; verify it before quoting.
- Adiabatic computing trades speed for energy, since energy per operation falls as switching slows. It suits throughput-bound, parallel workloads such as AI inference rather than latency-bound single threads. Measured gains (about 1.4–1.8x) are far from the 10–100x pitched long-term.

### Gaps
- No primary measurement of energy per switch for N2 or 18A transistors (CV²) was found. It should come from IRDS or IEDM papers.
- No Vaire result beyond Ice River (no processor, no second chip) was confirmed by December 2026.

## 3. Neuromorphic: Loihi 2 / Hala Point, NorthPole, SpiNNaker2, BrainChip

### Takeaway
The best-documented neuromorphic or brain-inspired result is IBM NorthPole. Strictly it is a digital near-memory inference chip, not a spiking one. In 2024 it ran a 3B-parameter LLM at 72.7x better tokens/s/W than an H100 at that GPU's lowest-latency operating point. Hala Point (Intel, 2024) is the largest spiking system: 1.15B neurons at 2.6 kW. Most efficiency multipliers are vendor-measured against chosen GPU operating points, and there is no controlled cross-platform benchmark.

### Cited Findings
- **Hala Point:** 1,152 Loihi 2 processors, 1.15 billion neurons, 2,600 W maximum. Up to 20 petaops, with more than 15 TOPS/W (8-bit) on conventional DNNs under Intel's test conditions. Described as a research prototype at Sandia **[vendor measured, April 2024]** — [Intel Newsroom](https://newsroom.intel.com/artificial-intelligence/intel-builds-worlds-largest-neuromorphic-system-to-enable-more-sustainable-ai); [Sandia](https://newsreleases.sandia.gov/artificial_neuron/); [AnandTech](https://www.anandtech.com/show/21355/intel-and-sandia-national-laboratories-roll-out-hala-point-neuromorphic-research-system)
- **NorthPole hardware:** 12 nm, 22 billion transistors, 795 mm² **[measured]** — [IBM Research](https://research.ibm.com/blog/northpole-llm-inference-results)
- **NorthPole LLM result:** a 3B-parameter Granite-derived model on 16 cards delivered 28,356 tokens/s. Energy metric (tokens/s/W) was 72.7x better than the GPU at its lowest-latency point (H100), and latency was 46.9x lower than the GPU at its best-energy point (L4). Caveat: a 12 nm chip compared against 4–7 nm GPUs, at chosen operating points **[vendor measured, HPEC Sept 2024]** — [NorthPole HPEC 2024 paper](https://modha.org/wp-content/uploads/2024/09/NorthPole_HPEC_LLM_2024.pdf)
- **NorthPole rack system:** 3 instances of Granite-3.3-8B-instruct at 2,048 context, 28 simultaneous users, 2.8 ms per-user inter-token latency **[vendor measured, arXiv Nov 2025]** — [arXiv 2511.15950](https://arxiv.org/abs/2511.15950v1)
- **NorthPole image classification:** 25x better frames per joule than a V100 **[vendor claim, Science 2023]** — [Wikipedia: Cognitive computer](https://en.wikipedia.org/wiki/Cognitive_computer)
- **SpiNNaker2:** SpiNNcloud claims 18x the energy efficiency of GPUs **[vendor claim]**. A 2026 chip paper describes the many-core architecture — [arXiv 2607.24396](https://arxiv.org/pdf/2607.24396); [Supercomputing News](https://www.supercomputing.news/emerging/neuromorphic-computing-2026-spinnaker2-intel-edge-robotics)
- **Loihi against a SpiNNaker2 prototype (independent, 2020):** the winner depends on the workload. Loihi was faster and more efficient at small input dimension in keyword spotting and adaptive control; SpiNNaker2 won at large dimension **[measured, small-scale]** — [arXiv 2009.08921](https://arxiv.org/pdf/2009.08921)

### Inferences
- The robust lesson is architectural, not spiking: keeping weights in on-chip memory next to compute (NorthPole) gives large energy and latency wins at batch-1 inference. Spiking advantages show up on sparse, event-driven, small-model tasks, not on dense transformer workloads.
- Capacity is the limit. NorthPole's 3B model needed 16 cards because on-chip SRAM is small, which ties back to the SRAM scaling stall in section 1.

### Gaps
- BrainChip Akida 2025–26 status and measured efficiency: none found.
- No independent, same-task comparison of NorthPole, Loihi 2, SpiNNaker2 and a modern GPU was found. Intel's Loihi 3 or successor plans in 2026 are unconfirmed.

## 4. Photonic and optical compute: Lightmatter, Lightelligence, academic ONNs

### Takeaway
Lightmatter's Nature 2025 paper is the first photonic processor to run real models (ResNet, BERT, Atari RL) unmodified at near-electronic accuracy, at 65.5 TOPS for 78 W electrical and 1.6 W optical: about 0.8 TOPS/W (derived), below today's GPUs. Accuracy still degrades on harder language tasks, and the photonics does only the linear algebra (matrix multiply). Nonlinearities, memory and control stay electronic. Commercially, optics is winning first at interconnect (Lightmatter Passage, co-packaged optics), not at compute.

### Cited Findings
- **Lightmatter processor:** "Universal photonic artificial intelligence acceleration," Nature 640, 368–374 (April 2025). Six chips in one package, including four 128×128 photonic tensor cores; it runs ResNet and BERT without retraining **[measured]** — [Nature](https://www.nature.com/articles/s41586-025-08854-x); [TechPowerUp](https://www.techpowerup.com/335260/lightmatter-unveils-six-chip-photonic-ai-processor-with-incredible-performance-watt)
- **Reported results:** 65.5 TOPS (16-bit block floating point) at 78 W electrical and 1.6 W optical, so about 0.8 TOPS/W (derived) ([Physics World](https://physicsworld.com/a/photonic-computer-chips-perform-as-well-as-purely-electronic-counterparts-say-researchers/)); ResNet on ImageNet about 79.3–79.7%, CIFAR-10 86.4%; BERT-Tiny on IMDB 83.2%. SQuAD F1 values (43.5 / 12.0 / 27.5) are reported with unclear column meanings **[measured, via secondary tables; unverified against the paper]** — [paper PDF mirror](https://radicaldatascience.wordpress.com/wp-content/uploads/2025/04/nature-paper-_universal-photonic-artificial-intelligence-acceleration_.pdf)
- **Press framing:** about 90% of conventional accuracy on image classification, but under 30% on natural-language question answering **[press framing]** — [heise](https://www.heise.de/en/news/First-light-processors-operate-AI-efficiently-10354733.html); [Physics World](https://physicsworld.com/a/photonic-computer-chips-perform-as-well-as-purely-electronic-counterparts-say-researchers/)
- **"3x speed, 10x efficiency of an A100":** this is a blogger's estimate, not from the paper — [HackerNoon](https://hackernoon.com/the-truth-behind-those-100x-faster-ai-chip-headlines)
- **Configurable precision:** academic work on photonic-electronic GEMM with configurable precision (2026) addresses the precision limit — [arXiv 2604.12278](https://arxiv.org/pdf/2604.12278)

### Inferences
- Analog optical precision is set by shot noise, thermal drift and DAC/ADC resolution. In practice it is about 4–8 effective bits per pass, which is why results degrade on SQuAD-type tasks. The conversion overhead of DACs, ADCs and lasers limits real system efficiency. This is first-principles reasoning, not from a fetched source.
- Only the matrix-multiply share of a workload is "optical-able". By Amdahl's law the end-to-end gain is capped by the electronic remainder and the conversions.

### Gaps
- Lightelligence (PACE, Nature 2024) measured results were not retrieved.
- No 2026 Lightmatter compute product shipment or measured system-level benchmark was found; the company has pivoted its emphasis to Passage interconnect.
- No independent measurement was found of what fraction of transformer FLOPs and energy optics can absorb.

## 5. Probabilistic and thermodynamic computing: Extropic, Normal Computing, p-bits

### Takeaway
Both startups have silicon, but no independently replicated advantage. Normal Computing's CN101 (taped out in 2025, shown at Hot Chips 2026) ran small generative models on-chip (MNIST cVAE; CIFAR-10 flow-matching across 6 chips). Extropic's 10,000x figure mixes chip measurements with simulation. Academic p-bit work (Camsari, UCSB) has the most rigorous data: sMTJ p-bits flipping at 1–5 µs, and FPGA p-computers scaled to about 5,000 p-bits.

### Cited Findings
- **Normal Computing CN101:** tape-out announced 2025, presented at Hot Chips 2026. It validates thermodynamic linear algebra in digital form. A conditional VAE generates MNIST on one chip; a convolutional flow-matching model generates CIFAR-10 across 6 chips **[vendor measured, 2026]**. The 1000x energy efficiency figure is a roadmap target **[projection]** — [Normal Computing](https://www.normalcomputing.com/blog/normal-computing-announces-tape-out-of-worlds-first-thermodynamic-computing-chip); [VLSI.kr analysis](https://www.vlsi.kr/en/normal-computing-deep-dive-en/)
- **Funding:** Normal raised $50M led by Samsung Catalyst **[reported, 2026]** — [HyperSinc](https://hypersinc.com/article/normal-computing-raises-50m-led-by-samsung-catalyst-for-thermodynamic-ai-chip-1774787571020)
- **Extropic, about 10,000x less energy per sample than GPU on Fashion-MNIST:** this combines measured chip data with circuit models and simulation of a future device **[projection]** — [VKTR](https://www.vktr.com/ai-news/extropic-claims-10000x-energy-savings-with-new-probabilistic-ai-chip/); [CACM](https://cacm.acm.org/news/thermodynamic-computing-becomes-cool/)
- **Extropic Z1T, up to 140x lower energy per token than an H100:** an unreviewed benchmark on a tiny model, partly projected **[vendor claim]** — [explainx.ai](https://explainx.ai/blog/extropic-z1t-thermodynamic-sparse-transformer-hardware-2026)
- **ARIA:** the UK agency is funding a thermodynamic computing chip effort — [ARIA](https://aria.org.uk/insights-1/developing-a-world-first-thermodynamic-computing-chip)
- **p-bits:** CMOS+sMTJ prototype p-bits fluctuate at 1–5 µs. sMTJ p-bits are estimated to replace about 10,000 transistors at about 2 fJ per random bit, roughly 100x less than digital CMOS p-bits **[measured fluctuation; energy estimated]** — [arXiv 2304.05949](https://arxiv.org/html/2304.05949v3)
- **Sparse Ising machines:** flips per second scale linearly with p-bit count; systems reached about 5,000 p-bits (Nature Electronics) **[measured]** — [UCSB news](https://news.ucsb.edu/print/pdf/node/20662)
- **250-MTJ Ising machine (2025):** projects about 10¹⁵ flips/s and about 10⁻¹³ J per p-bit sample for a 1 Mbit array **[projection]** — [arXiv 2506.14590](https://arxiv.org/pdf/2506.14590)

### Inferences
- These machines accelerate sampling, which is native to the hardware's noise, and suit energy-based and diffusion-like models, Bayesian inference and combinatorial optimisation. They do not accelerate dense deterministic matrix multiply. Their value depends on algorithms being recast as sampling.

### Gaps
- No independent benchmark of CN101 or Extropic hardware against a GPU on the same task was found.

## 6. Superconducting digital (SFQ) and cryogenic computing

### Takeaway
SFQ logic switches at about 10⁻¹⁹ J and runs at tens to hundreds of GHz. imec projects 100x energy efficiency and 1000x compute density over CMOS for AI, including cooling. These remain projections: there is no large-scale superconducting AI system, and its spin-out Snowcap Compute is pre-product.

### Cited Findings
- **imec projection:** superconducting digital could deliver 100x energy efficiency and 1000x compute density over CMOS. Its roadmap scales Josephson junctions and interconnect over three generations, plus 3D integration and cooling. The article is about 2.5 years old **[projection]** — [imec](https://www.imec-int.com/en/articles/superconducting-digital-technology-revolutionize-ai-and-machine-learning-roadmap)
- **SFQ logic:** operates at tens to hundreds of GHz at about 10⁻¹⁹ J per switching event **[device physics/measured, Jan 2026 review]** — [arXiv 2601.09969](https://arxiv.org/pdf/2601.09969)
- **Cryocooling:** cooling overhead must be amortised across many nodes sharing a cryostat — [arXiv 2601.03922](https://arxiv.org/pdf/2601.03922)
- **IRDS roadmap:** IRDS notes superconductor roadmap efforts have not been sustained and calls for an application-driven roadmap — [IRDS 2023 CEQIP](https://irds.ieee.org/images/files/pdf/2023/2023_IRDS_CEQIP.pdf)

### Inferences
- Carnot cooling at 4 K costs at least about 74 W per W, and practical cryocoolers cost several hundred to about 1000 W per W. A 10⁻¹⁹ J switch therefore costs about 10⁻¹⁷–10⁻¹⁶ J at the wall: still competitive, but much of the edge vanishes. This is first-principles reasoning, not from a fetched source. Memory density, the lack of a dense superconducting RAM, is the other blocker.
- The nearest real use is control and readout electronics for superconducting quantum computers.

### Gaps
- No measured Snowcap Compute chip result or 2025–26 imec SFQ demonstration was found.

## 7. Quantum computing as an accelerator: 2025–2026 milestones

### Takeaway
Error correction below threshold is established (Google Willow, late 2024). In 2025–26 the field moved to higher logical fidelity and dozens of logical qubits: Quantinuum Helios reports a record of 99.9995% logical fidelity (October 2026), and QuEra/Harvard reports 96 logical qubits (January 2026). Google showed a verifiable 13,000x speedup on a physics task (Quantum Echoes, October 2025). No useful commercial workload has a demonstrated quantum advantage. Fault-tolerant machines (IBM Starling: 200 logical qubits, 10⁸ gates) target 2029.

### Cited Findings
- **Google Willow:** a 105-qubit processor whose surface-code error fell as code distance grew, i.e. below threshold **[measured, Nature Dec 2024]** — [Wikipedia: Willow processor](https://en.wikipedia.org/wiki/Willow_processor)
- **Quantum Echoes (OTOC):** a 13,000x speedup over the fastest classical supercomputers. It is verifiable by another quantum computer of similar quality. Critics note it is narrow, one instance class **[measured, Nature Oct 2025]** — [Google blog](https://blog.google/innovation-and-ai/technology/research/quantum-echoes-willow-verifiable-quantum-advantage/); [Quantum Computing Report](https://quantumcomputingreport.com/google-quantum-ai-achieves-verifiable-quantum-advantage-on-willow-chip-with-quantum-echoes-algorithm/)
- **No Willow successor:** no successor chip was found announced by December 2026 — [Wikipedia: Google Quantum AI](https://en.wikipedia.org/wiki/Google_Quantum_AI)
- **Quantinuum Helios:** logical fidelity of 99.9995% on 19 October 2026, a claimed 10x improvement on its September 2026 record and 100x lower error than Google's best published superconducting result **[vendor measured; press release, not fetched]** — [Quantinuum press release](https://www.quantinuum.com/press-releases/quantinuum-breaks-error-correction-world-record-by-10x-validating-its-leading-path-to-fault-tolerant-quantum-computing-by-2029). Fault tolerance is targeted for 2029 **[projection]**
- **Helios logical qubit counts:** 98 physical qubits. Counts conflict across aggregators: about 48–50 error-corrected logical qubits, up to 94 error-detected **[unverified]** — [quantummarketcap](https://quantummarketcap.com/roadmap); [quantumleaptech](https://quantumleaptech.pro/articles/quantum-error-correction-2026-progress)
- **QuEra/Harvard:** 96 logical qubits, January 2026 **[reported by an aggregator; unverified]** — [Frontier Milestones](https://news.frontiermilestones.org/articles/state-quantum-2026/)
- **Microsoft + Quantinuum:** logical error up to 800x below physical; active computation with error correction in a June 2026 Nature study **[reported, unverified]** — [quantumleaptech](https://quantumleaptech.pro/articles/quantum-error-correction-2026-progress)
- **IBM roadmap (June 2025):** Loon (2025, 112 qubits, all fault-tolerance elements), Kookaburra (2026, qLDPC memory module), Cockatoo (2027), Starling (2029, 200 logical qubits, 100M gates) **[projection]** — [The Quantum Insider](https://thequantuminsider.com/2025/06/10/ibm-offers-roadmap-toward-large-scale-fault-tolerant-quantum-computer-at-new-ibm-quantum-data-center/)
- **Kookaburra status:** not confirmed delivered by October 2026; one tracker says it is missing from the new roadmap **[conflicting]** — [PostQuantum](https://postquantum.com/engineering-news/ibm-quantum-roadmap-kookaburra/)
- **IBM "trusted quantum advantage":** claimed with partners on Heron in July 2026, as preprints that trackers list as candidates **[vendor claim]** — [PostQuantum: IBM](https://postquantum.com/quantum-computing-companies/ibm/)

### Inferences
- Plausible accelerator workloads: quantum chemistry and materials simulation, physics simulation (where Quantum Echoes lives) and cryptanalysis (Shor). All need fault tolerance at about 10²–10³ logical qubits and about 10⁸+ gates, so the earliest is around 2029–2032 on vendor roadmaps.
- AI training and inference, and dense linear algebra on big classical data, are poor fits: loading the data is the bottleneck and the speedups are at most quadratic.
- Architecturally a QPU is an attached accelerator with a large classical co-processor for decoding; decoding needs real-time, µs-latency classical compute.

### Gaps
- The Quantinuum press release could not be fetched: www.quantinuum.com is blocked by this session's network allowlist and must be allowed to verify it.
- Logical qubit counts (Helios, QuEra) come from aggregators. Primary papers are needed.
- No confirmed 2026 Google milestone (a long-lived logical qubit) was found.

## Overall horizon (synthesis for the report writer)

### Takeaway
Near-term (2026–2030) architecture is GAA nanosheet → backside power → forksheet CMOS, with gains mainly from near-memory and dataflow architecture and 3D packaging. Medium-term (2030s): CFET (A7, about 2031), optical interconnect, and possibly adiabatic or thermodynamic co-processors for niches. Long-shot or niche: superconducting digital (a cryo cost-benefit still unproven at scale), photonic compute beyond matmul, and quantum as a fault-tolerant accelerator for simulation and cryptanalysis around 2029+.

### Cited Findings
- See sections 1–7. The nearest-to-real results: Intel 18A and TSMC N2 in volume ([Intel 10-K](https://www.sec.gov/Archives/edgar/data/50863/000005086326000011/intc-20251227.htm)); NorthPole LLM 72.7x energy metric ([HPEC 2024](https://modha.org/wp-content/uploads/2024/09/NorthPole_HPEC_LLM_2024.pdf)); Lightmatter running real models at about 0.8 TOPS/W (65.5 TOPS at about 80 W) ([Nature 2025](https://www.nature.com/articles/s41586-025-08854-x)); Vaire's 1.41–1.77x energy recovery ([EE Times](https://www.eetimes.com/vaire-demos-energy-recovery-with-reversible-computing-test-chip/)).

### Inferences
- Across paradigms, the largest measured gains (10–70x) come from moving compute next to memory, not from new physics. The new-physics results that are measured are about 1.4–2x (adiabatic), below today's GPUs (photonic compute, about 0.8 TOPS/W), or not yet independently benchmarked (thermodynamic, SFQ).

### Gaps
- No analog in-memory compute results (IBM HERMES PCM chip, Sagence, EnCharge) were researched in this pass. They belong to "analog" and should be added.
