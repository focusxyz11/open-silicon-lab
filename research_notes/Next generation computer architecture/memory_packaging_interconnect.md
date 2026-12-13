# Memory, packaging and interconnect: how systems are being rebuilt around moving data (as of December 2026)

Method note: compiled 13 December 2026 from web searches only. Two primary hosts (semiengineering.com, www.nvidia.com) were blocked by the session's network, so several items rest on trade press or secondary explainers. Each one is marked. "Shipping" means volume or early shipments are reported, "announced" means only a spec or a roadmap. A year in brackets marks a fact older than 2026.

## 1. HBM3E to HBM4 / HBM4E: bandwidth, capacity, interface, power, base dies, suppliers, cost and supply

### Takeaway
HBM4 (JEDEC JESD270-4, April 2025) doubles the interface to 2048 bits and the channels to 32. At the base 8 Gb/s per pin that gives 2 TB/s per stack, with stacks up to 64 GB (16-high × 32 Gb dies). All three makers were shipping HBM4 by mid-2026, at vendor pin speeds of about 10–11.7 Gb/s (2.8–3.3 TB/s per stack), mainly for Nvidia Vera Rubin. The base die is moving to foundry logic, which opens the door to custom base dies (HBM4E). Memory and ABF substrates, not CoWoS, are now named as the bottlenecks.

### Cited Findings
- [2025] JEDEC released the HBM4 standard JESD270-4. The JEDEC press release is dated 16 April 2025. It has a 2048-bit interface at up to 8 Gb/s per pin, giving up to 2 TB/s per stack. — [Business Wire / JEDEC press release](https://www.businesswire.com/news/home/20250416843598/en); [All About Circuits](https://www.allaboutcircuits.com/news/jedec-officially-releases-hbm4-memory-standard)
- [2025] HBM4 stacks range from 4-high to 16-high, built from 24 Gb or 32 Gb dies. 16-high × 32 Gb gives 64 GB per stack. — [All About Circuits](https://www.allaboutcircuits.com/news/jedec-officially-releases-hbm4-memory-standard)
- [2025] Channels per stack double from 16 (HBM3) to 32, each with two pseudo-channels. VDDQ and VDDC levels may be vendor-specific, which serves power efficiency. — [Business Wire / JEDEC](https://www.businesswire.com/news/home/20250416843598/en); [eeNews Europe](https://www.eenewseurope.com/en/hbm4-standard-doubles-channel-count-for-ai-boost)
- Conflict: one Tom's Hardware piece labels the spec "JESD238", while JEDEC and the others use JESD270-4. — [Tom's Hardware](https://www.tomshardware.com/pc-components/ram/jedec-finalizes-hbm4-memory-standard-with-major-bandwidth-and-efficiency-upgrades)
- [2025] SK hynix said in September 2025 that it had finished HBM4 development and was ready for mass production, at pin speeds above 10 Gb/s. Mass shipments were reported from Q2 2026, ramping in H2 2026. — [Wikipedia: High Bandwidth Memory](https://en.wikipedia.org/wiki/High_Bandwidth_Memory); [whatledto timeline, updated 3 Sep 2026](https://whatledto.com/events/hbm-memory-supply) (secondary)
- Samsung announced the first commercial HBM4 shipments in February 2026 (dated 12 or 19 February, depending on the source), at 11.7 Gb/s per pin and up to about 3.3 TB/s per stack. — [semihub HBM guide](https://semihub.io/en/blog/hbm-guide-2.html); [whatledto](https://whatledto.com/events/hbm-memory-supply) (secondary; the date conflict is not resolved)
- Micron began volume shipments of 36 GB 12-high HBM4 in calendar Q1 2026, for Nvidia Vera Rubin. It quotes more than 11 Gb/s and more than 2.8 TB/s per stack. — [themodelpress HBM suppliers](https://themodelpress.com/explainers/hbm-suppliers); [pandromeda](https://pandromeda.com/hardware/hbm4-explained-bandwidth-makers-and-hbm4-vs-hbm4e) (secondary)
- Nvidia pushed suppliers to faster-than-JEDEC pins for Rubin, which reportedly delayed HBM4 volume to early 2026. A finer microbump pitch (40 µm to 25 µm or below) and better interposers are cited as what made the 2048-bit interface practical. — [semihub](https://semihub.io/en/blog/hbm-guide-2.html) (secondary)
- Reported HBM supply share in Q2 2026: SK hynix about 50%, Samsung 33%, Micron 18%. Another source gives SK hynix 62% and says Micron has passed Samsung, so the shares conflict. — [whatledto](https://whatledto.com/events/hbm-memory-supply); [presenc.ai](https://presenc.ai/research/hbm-market-share-samsung-skhynix-micron-2026) (both secondary)
- With HBM4 the base (logic) die moves from the DRAM maker's own process to foundry logic (for example TSMC). This makes custom base dies possible: controller and compute logic put in the memory stack for HBM4E. — [effectstory: HBM4's base die split](https://effectstory.com/en/articles/hbm4-base-die-memory-logic-division-of-labor); [digitalelectronics blog, Nov 2026](https://blog.digitalelectronics.co.in/2026/11/hbm4-explained-bandwidth-base-dies.html) (secondary)
- TSMC (August 2026) named memory and ABF substrates as the AI bottlenecks, now that 5.5-reticle CoWoS is above 98–99% yield. — [TrendForce, 11 Aug 2026](https://www.trendforce.com/news/2026/08/11/news-tsmcs-5-5-reticle-cowos-reportedly-tops-99-yield-flags-memory-abf-as-ai-bottlenecks/)

### Inferences
- The generational jump is mostly width (1024 to 2048 bits) rather than pin speed. Bandwidth per stack rose about 1.5–2.5× over HBM3E (about 1.2 TB/s, a figure from the field not verified here), while the shoreline and microbump count doubled. That is why packaging pitch and interposer area are now coupled to memory bandwidth.
- A logic-process base die turns HBM into a co-designed chiplet. This is the first mainstream step toward near-memory compute in the base die.

### Gaps
- Primary HBM4E specs (pin speed, timing, whether 2027 is the target) and which customers use custom base dies were not found in a primary source.
- No sourced energy-per-bit (pJ/bit) figure for HBM3E or HBM4 was found.
- No sourced HBM price per GB or cost premium over DDR5, and no sourced wafer-capacity figures, were found.
- HBM3E baseline specs (9.2–9.8 Gb/s, 1024-bit, 36 GB 12-high) were not re-verified in this pass.

## 2. Chiplets and standards: UCIe, advanced packaging, hybrid bonding pitch roadmaps, 3D-stacked SRAM, logic-on-logic

### Takeaway
UCIe 3.0 (August 2025) doubles the top rate to 64 GT/s for 2D and 2.5D packaging. TSMC is in volume with 5.5-reticle CoWoS in 2026, with a 14-reticle package planned for 2028 and more beyond that in 2029. Hybrid-bond pitch is 9 µm in shipping products (AMD X3D on TSMC SoIC-X, Intel Foveros Direct gen 1), with 3–6 µm next and 4.5 µm or 3 µm targets around 2027–2029, depending on the source.

### Cited Findings
- [2025] UCIe 3.0 was released 5 August 2025. It adds 48 and 64 GT/s, up from 32 GT/s in 2.x, for 2D (standard) and 2.5D (advanced) packaging. It is backward compatible with earlier versions. — [Business Wire / UCIe Consortium, 5 Aug 2025](https://www.businesswire.com/news/home/20250805909613/en/UCIe-Consortium-Introduces-3.0-Specification-With-64-GTs-Performance-and-Enhanced-Manageability); [UCIe Consortium presentation](https://www.uciexpress.org/_files/ugd/8dc731_746ce30fe54b4988af132f574b6e36d6.pdf)
- [2025] The Consortium claims 1.7–2× linear and 1.3–1.6× areal bandwidth density over UCIe 2.0. FMS 2025 slides give about 1.65× linear for UCIe-S and about 2× for UCIe-A, with "similar power efficiency". — [UCIe Consortium presentation](https://www.uciexpress.org/_files/ugd/8dc731_746ce30fe54b4988af132f574b6e36d6.pdf); [FMS 2025, Chowdhary](https://files.futurememorystorage.com/proceedings/2025/20250807_CHIP-303-1_Rea_Chowdhary.pdf)
- [2025] Target bit error rate in UCIe 3.0: 1e-15 at 48 GT/s and 1e-12 at 64 GT/s. The higher rates use quarter-rate clocking. — [UCIe presentation](https://www.uciexpress.org/_files/ugd/8dc731_746ce30fe54b4988af132f574b6e36d6.pdf)
- Synopsys says 64 GT/s draws more power than 32 GT/s, mainly in the transmitter and receiver. This is in some tension with the Consortium's "similar efficiency" claim. — [Synopsys: The road to 64G UCIe IP](https://www.synopsys.com/articles/ucie-3-0-64gbps-challenges.html)
- In 2026 TSMC makes the largest CoWoS, at 5.5 reticles, with more than 98% (reportedly 99%) yield. — [TrendForce, 11 Aug 2026](https://www.trendforce.com/news/2026/08/11/news-tsmcs-5-5-reticle-cowos-reportedly-tops-99-yield-flags-memory-abf-as-ai-bottlenecks/); [Silicon Analysts, 18 Aug 2026](https://siliconanalysts.com/market/tsmc-cowos-5-5x-reticle-hits-98-99-yield-in-volume-production-14x-roadmap-confir-2026-08-18)
- Roadmap: [2024–2025] TSMC had said 9.5-reticle interposers in 2027 (12 HBM stacks plus 4 accelerators). The 2026 roadmap shows a 14-reticle package in 2028 and beyond 14 reticles in 2029, and the 9.5× step reads as a roadmap item. — [Silicon Analysts](https://siliconanalysts.com/market/tsmc-cowos-5-5x-reticle-hits-98-99-yield-in-volume-production-14x-roadmap-confir-2026-08-18); [Nomad Semi, TSMC 2025 symposium](https://www.nomadsemi.com/p/tsmc-2025-technology-symposium)
- [2024] TSMC's System-on-Wafer (SoW), a wafer-scale integration built with CoWoS, is targeted for mass production in 2027. — [TrendForce, 4 Jun 2024](https://www.trendforce.com/news/2024/06/04/news-fueled-by-ai-demand-tsmc-targets-its-system-on-wafer-manufactured-with-cowos-to-enter-mass-production-in-2027/)
- SoIC hybrid-bond pitch: the shipping AMD X3D parts use TSMC SoIC-X at 9 µm. SoIC-X spans 4.5–9 µm, with a 3 µm offering on the roadmap for 2027 [2025 report]. A 2026 report instead says 6 µm is in mass production and 4.5 µm is targeted for 2029. — [Tom's Hardware, Intel EMIB/Foveros roadmaps](https://tomshardware.com/tech-industry/semiconductors/analyzing-intels-emib-and-foveros-advanced-packaging-roadmaps-how-intel-plans-to-scale-chips-in-every-direction); [Software Acquisition: SoIC 3 µm by 2027](https://www.softwareacquisition.com/tsmc-advances-3d-stacked-soic-packaging-targets-ultra-dense-3%CE%BCm-pitch-by-2027/); [Inside Deep Tech CoWoS guide](https://www.insidedeeptech.com/tsmc-cowos-packaging-full-guide/) (the sources conflict)
- [2025] TSMC described pairing a reticle-sized A16 top die on an N2 bottom die with SoIC by 2027: logic-on-logic stacking. — [Nomad Semi](https://www.nomadsemi.com/p/tsmc-2025-technology-symposium)
- [2024] Intel: the first generation of Foveros Direct uses copper hybrid bonding at 9 µm pitch, and the second generation goes to 3 µm. Clearwater Forest is the first product with Foveros Direct, but its exact pitch is undisclosed. — [Intel Clearwater Forest white paper, Feb 2024](https://www.intel.com/content/dam/www/central-libraries/us/en/documents/2024-02/intel-tech-clearwater-wp.pdf); [Tom's Hardware](https://www.tomshardware.com/pc-components/cpus/intel-foundry-roadmap-update-new-18a-pt-variant-that-enables-3d-die-stacking-14a-process-node-enablement)
- [2025] Intel 18A-PT adds through-silicon vias and hybrid bonding at a pitch under 5 µm, for a 3D base die. — [Tom's Hardware](https://www.tomshardware.com/pc-components/cpus/intel-foundry-roadmap-update-new-18a-pt-variant-that-enables-3d-die-stacking-14a-process-node-enablement); [Intel Foundry AI/HPC](https://www.intel.com/content/www/us/en/foundry/library/ai-hpc.html)
- Microbump pitches are typically 40–50 µm, while hybrid bonding targets under 2 µm. — [Semiconductor Engineering: CMOS 2.0](https://semiengineering.com/cmos-2-0-layered-logic-for-the-post-nanosheet-era/)

### Inferences
- Package area, not die area, is now the unit of scaling: from 1 reticle (about 830 mm²) to 5.5× in 2026 and about 14× by 2028. The "chip" becomes the package.
- Hybrid bonding pitch is shrinking about 2–3× every few years (9 µm to 3–4.5 µm). Each halving gives 4× the vertical connection density, which is what makes cache-on-logic and logic-on-logic economic.

### Gaps
- UCIe energy per bit (the spec targets roughly 0.25–0.5 pJ/bit for advanced packages) was not confirmed by a source in this pass. The UCIe 3.0 GB/s/mm figures were not obtained either.
- No 2026 primary source was found for TSMC CoWoS-L capacity (wafers per month) or for 3D V-Cache generation details (Zen 5 cache-under-die).
- The TSMC 2026 symposium numbers on Semiconductor Engineering could not be fetched (the host was blocked).

## 3. CXL 2.0 / 3.x memory expansion and pooling: deployments and measured latency

### Takeaway
CXL memory expansion is real, but production pooling evidence is thin. The best public numbers are still Microsoft's Pond paper (ASPLOS 2023): about 142 ns for CXL-like remote access against 78 ns local on Intel. A Google-affiliated critique argues pools add more latency, and a 2026 arXiv measurement finds a CXL pool at 3.1× local DRAM latency.

### Cited Findings
- [2023] Pond (Microsoft, ASPLOS 2023) measured 78 ns NUMA-local, 80 GB/s against 142 ns remote, 30 GB/s on Intel (comparable to ¾ of a CXL ×8 link). On AMD it measured 115 ns local against 255 ns remote. — [Pond, arXiv 2203.00241](https://arxiv.org/pdf/2203.00241)
- [2023] With a 222% latency increase, 23% of 158 workloads slowed by less than 1%. A 16-socket pool cut the DRAM needed by 7%. These results come from emulation, not a live pool. — [Pond, ASPLOS 2023](https://www.microsoft.com/en-us/research/wp-content/uploads/2022/10/Pond-ASPLOS23.pdf)
- [2023] A Google-affiliated critique ("A Case Against CXL Memory Pooling", HotNets 2023) says CXL adds about 140 ns for pointer chasing even when a device is directly attached. Pools add switches, retimers and queueing, so Pond is optimistic. — [Levis et al., HotNets 2023](https://sing.stanford.edu/site/assets/publications/cxl-hotnets23.pdf)
- 2026: in Intel MLC tests, a CXL memory pool shows 3.1× the latency of local DRAM. Memory pooling was introduced in CXL 2.0. — [CCCL: node-spanning GPU collectives with CXL memory pooling, arXiv 2602.22457](https://arxiv.org/pdf/2602.22457)
- 2026 research directions include CXL plus RDMA tiered pooling for microVM snapshots and a photonic-CXL memory appliance for the LLM KV cache. — [Aquifer, arXiv 2606.24079](https://arxiv.org/pdf/2606.24079); [Photonic-CXL KV cache, arXiv 2607.27187](https://arxiv.org/pdf/2607.27187)
- Analysis: expansion (one host plus a CXL DIMM or card) pays off before pooling does. — [vlsi.kr: CXL pooling threshold](https://www.vlsi.kr/en/cxl-pooling-threshold-en/) (secondary)

### Inferences
- CXL behaves like a "far NUMA node" of about 140–250 ns. It suits capacity and bandwidth expansion, and cold tiers such as the KV cache, rather than hot working sets. The AI-era use is shifting toward KV-cache and inference memory tiers.

### Gaps
- No primary 2026 source was found for production CXL pooling deployments at hyperscalers, CXL 3.1 or 3.2 switch silicon in volume, or the CXL 4.0 spec status. These need a direct check with the CXL Consortium.

## 4. Scale-up and scale-out fabrics: NVLink 5/6, NVL72/NVL144, UALink, Ultra Ethernet, rack as the computer

### Takeaway
Nvidia's 2026 rack is the Vera Rubin NVL72: 72 Rubin packages (144 dies, once marketed as "NVL144") and 36 Vera CPUs, with NVLink 6 at about 3.6 TB/s per GPU and about 260 TB/s per rack. Its power is about 190–230 kW. The open alternatives have specs (UALink 200G 1.0 in April 2025, 2.0 in April 2026; Ultra Ethernet 1.0 in June 2025, 1.1 in October 2026) but little or no shipping merchant UALink silicon by late 2026.

### Cited Findings
- Nvidia's NVLink page lists 3.6 TB/s of NVLink per GPU for the Rubin platform. A later datasheet reportedly gives 3 TB/s. Rack scale-up bandwidth is 260 TB/s, and a later page reportedly says 216 TB/s. — [Nvidia NVLink page](https://www.nvidia.com/en-eu/data-center/nvlink); [VRLA Tech](https://vrlatech.com/nvidia-vera-rubin-architecture-explained/); [Lightyard](https://lightyard.ai/notes/vera-rubin-nvl144-2027) (the discrepancy is not resolved; nvidia.com could not be fetched)
- The "NVL144" name (2025 roadmap) was replaced by "Vera Rubin NVL72", which counts 72 packages and 36 Vera CPUs. — [Lightyard](https://lightyard.ai/notes/vera-rubin-nvl144-2027) (secondary)
- [2025] At GTC 2025 Nvidia showed Rubin Ultra in the Kyber rack, 576 Rubin Ultra GPU dies, in 2027, at about 600 kW per rack. — [The Register, 19 Mar 2025](https://theregister.com/2025/03/19/nvidia_charts_course_for_600kw/?td=rt-9cs); [Tom's Hardware](https://www.tomshardware.com/pc-components/gpus/nvidia-shows-off-rubin-ultra-with-600-000-watt-kyber-racks-and-infrastructure-coming-in-2027)
- Nvidia: growing the NVLink domain to 72 GPUs raised rack power density 3.4× while GPU power rose about 75%. — [Nvidia developer blog: 800 V HVDC](https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/)
- [2025] UALink 200G 1.0 was ratified 8 April 2025. It runs 200 GT/s per lane (212.5 GT/s signalling with FEC) and supports up to 1,024 accelerators per pod. — [UALink 1.0 white paper](https://ualinkconsortium.org/wp-content/uploads/2025/04/UALink-1.0-White_Paper_FINAL.pdf); [SDxCentral](https://www.sdxcentral.com/news/ualink-consortium-releases-200g-10-specification-for-ai-accelerator-interconnects/); [IEEE 802.3 E4AI overview](https://www.ieee802.org/3/ad_hoc/E4AI/public/25_0624/lusted_e4ai_01_250624.pdf)
- UALink 2.0 was published in April 2026. First UALink 1.0 silicon was expected in labs in H2 2026, so the 2.0 spec arrived before any merchant 1.0 silicon. — [Wikipedia: UALink](https://en.wikipedia.org/wiki/UALink); [pragma.vision](https://pragma.vision/observe/ualink-200g-1-0); [Blocks & Files, 2025](https://www.blocksandfiles.com/ai-ml/2025/04/09/the-ultra-accelerator-link-consortium-has-released-its-first-spec/1608339) (secondary)
- [2025] Ultra Ethernet 1.0 was released 11 June 2025. The UEC history lists 1.0.3 (July 2026) and 1.1 (12 October 2026, the current version). — [Linux Foundation / UEC](https://www.linuxfoundation.org/press/uec-launches-spec-1.0); [UEC specification history](https://ultraethernet.org/specification-history/)

### Inferences
- "The computer" is now the NVLink domain: 72 packages in 2026 and 144 packages (576 dies) in the 2027 Kyber rack. Each step multiplies rack power, which is why power delivery (section 6) and optics (section 5) are part of the same story.
- Open scale-up (UALink) trails NVLink by about one generation in shipped silicon. Ethernet-based scale-up is the competing open route, but no source was found here.

### Gaps
- Official Vera Rubin NVL72 datasheet numbers (HBM4 per GPU, about 288 GB? per-GPU bandwidth, FP4 PFLOPS) could not be verified because nvidia.com was blocked.
- NVLink 5 (GB200/GB300, 1.8 TB/s per GPU) was not re-verified in this pass.
- Nothing found on AMD Helios / MI400 rack scale-up (UALink over Ethernet) or Broadcom SUE.

## 5. Silicon photonics and co-packaged optics (CPO)

### Takeaway
CPO switches reached early shipment in 2025–2026: Broadcom's 102.4 Tb/s Tomahawk 6 "Davisson" and Nvidia's Quantum-X Photonics InfiniBand, with Spectrum-X Photonics Ethernet ramping in H2 2026. Reported optics energy is about 4–5.6 pJ/bit, against about 15 pJ/bit or more for pluggables (a figure not sourced here). Optical I/O on the compute package itself (Ayar Labs, Lightmatter, Celestial AI, now part of Marvell) is sampling or in reference platforms, not in volume.

### Cited Findings
- Broadcom Tomahawk 6 Davisson (102.4 Tb/s CPO Ethernet): first shipments reportedly from October 2025, with volume shipping claimed in 2026. Another source says it is still sampling to early-access customers. — [Capital Atlas](https://thecapitalatlas.substack.com/p/twenty-one-watts-saved-one-engine); [ChinaSemiOps](https://chinasemiops.com/cpo-related-ics-power-management-opportunity/) (conflicting secondary sources)
- Nvidia Quantum-X Photonics (InfiniBand CPO) shipped at low volume from early 2026, after slipping from late 2025. Spectrum-X Photonics went to select partners in June 2026, with the ramp in H2 2026. — [Macroplane CPO 2026](https://macroplane.com/blog/co-packaged-optics); [Next Waves Insight](https://nextwavesinsight.com/photonic-compute-production-lightmatter-ayar-labs/) (secondary)
- Energy: about 9 W and 5.6 pJ/bit per 1.6T CPO port, roughly 21 W saved per port compared with pluggables. An arXiv paper cites about 5 pJ/bit for Tomahawk 6 with integrated optical engines, and a low-reliability source claims under 3.8 pJ/bit. Vendors claim about 70% lower optical power than pluggables. — [Capital Atlas](https://thecapitalatlas.substack.com/p/twenty-one-watts-saved-one-engine); [arXiv 2607.27187](https://arxiv.org/pdf/2607.27187)
- [2025] Lightmatter Passage M1000 is a 3D photonic interposer for a 4,000 mm² die complex with 114 Tb/s of optical bandwidth. The L200 and L200X 3D optical chiplets give 32 and 64 Tb/s (one source says 34 Tb/s). Lightmatter said it could ship in summer 2025 (M1000) and 2026 (L200). — [Tom's Hardware](https://www.tomshardware.com/tech-industry/lightmatter-unveils-high-performance-photonic-superchip-claims-worlds-fastest-ai-interconnect); [The Register, 1 Apr 2025](https://www.theregister.com/2025/04/01/lightmatter_photonics_passage/); [DCD](https://datacenterdynamics.com/en/news/lightmatter-unveils-m1000-and-l200-passage-photonic-interconnects)
- Lightmatter's reference kits: EVK100 at 3.2 Tb/s per fibre and 1.9 pJ/bit, EVK50 at 800 Gb/s per fibre and 2.6 pJ/bit. — [Lightmatter Passage](https://lightmatter.co/passage/)
- [2025] Ayar Labs' next-generation TeraPHY reaches up to 8 Tb/s per chiplet. Ayar raised a $500 M Series E in the late-2025 to mid-2026 window. — [The Register](https://www.theregister.com/2025/04/01/lightmatter_photonics_passage/); [Optim VC](https://www.optim.vc/the-state-of-silicon-photonics-whos-building-whos-buying-and-where-the-industry-is-heading/)
- Marvell completed its acquisition of Celestial AI (the "Photonic Fabric" for optical scale-up) on 2 February 2026. The price was $3.25 B ($1.0 B cash plus about 27.2 M shares), plus up to $2.25 B in earnout if cumulative revenue passes $2.0 B by the end of FY2029. — [Marvell 10-Q filing](https://www.sec.gov/Archives/edgar/data/0001835632/000183563226000019/mrvl-20260502.htm); [Marvell deal deck, Dec 2025](https://d1io3yog0oux5.cloudfront.net/_a2ff1b1766821fdbdf60a17efbf050dd/marvell/files/pages/marvell/db/3831/description/2025-12_02-Marvell-to-Acquire-Celestial-AI-vF2.pdf)

### Inferences
- Optics has reached the switch package (scale-out) in 2025–2026. Reaching the GPU or XPU package for scale-up is the 2027–2028 step: the products exist as interposers and chiplets, and big-platform acquisitions (Marvell–Celestial) signal intent. Copper still carries scale-up inside the 2026 NVL72 rack.

### Gaps
- No primary Nvidia or Broadcom datasheet with pJ/bit or shipment volumes was found. TSMC COUPE timing was not confirmed. The reach of copper (about 1–2 m at 200G per lane) compared with optics was not sourced.

## 6. Backside power delivery, and power and cooling per rack

### Takeaway
Backside power is in Intel 18A (PowerVia) now and moves to TSMC A16 (Super Power Rail), which slipped to 2027. Rack power went from about 130 kW (GB200 NVL72, a figure not sourced here) to about 180–230 kW (Vera Rubin NVL72, 2026), then about 600–660 kW (Kyber, 2027), with Nvidia planning for 1 MW racks on 800 V DC from 2027.

### Cited Findings
- Intel PowerVia moves the coarse-pitch power metals and bumps to the back side, with nano-TSVs in every standard cell. — [Intel Foundry, data center process technologies](https://www.intel.com/content/www/us/en/foundry/library/advanced-process-technologies-for-data-center.html); [IEEE Spectrum: Intel 18A](https://spectrum.ieee.org/intel-18a)
- A16 is TSMC's first node with Super Power Rail backside power. It was advertised for late 2026 and is now shown for 2027. — [Silicon Analysts / TSMC 2026 roadmap coverage](https://siliconanalysts.com/market/tsmc-cowos-5-5x-reticle-hits-98-99-yield-in-volume-production-14x-roadmap-confir-2026-08-18); [Nomad Semi](https://www.nomadsemi.com/p/tsmc-2025-technology-symposium)
- Vera Rubin NVL72 draws about 187 kW (Max-Q) or 227 kW (Max-P), with other estimates of 200–240 kW. SemiAnalysis says racks ramping in late 2026 and 2027 top out at 180–220 kW. — [Lightyard](https://lightyard.ai/notes/vera-rubin-nvl144-2027); [SemiAnalysis: 800 VDC](https://newsletter.semianalysis.com/p/inside-the-800vdc-revolution-part)
- Nvidia says 54 V DC distribution hits physical limits beyond about 200 kW per rack. It is moving to 800 V DC, supporting 1 MW racks from 2027, alongside Kyber. — [Nvidia developer blog, 800 V HVDC](https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/); [Nvidia blog: gigawatt AI factories](https://blogs.nvidia.com/blog/gigawatt-ai-factories/)
- Kyber is about 600 kW (Tom's Hardware's extrapolation from GTC 2025), or approaching 660 kW (SemiAnalysis). — [Tom's Hardware](https://www.tomshardware.com/pc-components/gpus/nvidia-shows-off-rubin-ultra-with-600-000-watt-kyber-racks-and-infrastructure-coming-in-2027); [SemiAnalysis](https://newsletter.semianalysis.com/p/inside-the-800vdc-revolution-part)

### Inferences
- Backside power frees front-side metal for signals and cuts IR drop. Architecturally, it matters most for dense 3D stacks, where front and back of a die both become interfaces. Power delivery now runs as one problem from the grid (800 V DC) through the rack to the transistor (backside rails).

### Gaps
- No sourced measured benefit of PowerVia or A16 (IR drop, density, performance) was obtained in this pass, and no sourced cooling limit (W/cm² for cold plates or immersion).

## 7. Hard limits and roadmaps to about 2030–2035

### Takeaway
The limits are the reticle (about 26 × 33 mm, overcome by multi-reticle packages up to about 14× by 2028), bump and bond pitch (40–50 µm microbumps to under 2 µm hybrid bonding), heat and power per rack (moving toward 1 MW), and energy per bit moved (about 5 pJ/bit CPO optics, about 2 pJ/bit for photonic I/O kits). imec's 2026 roadmap puts CFET at A7 (about 2033), A5 at 2035–2036 and A3 by 2038, with gains moving to cell and 3D integration (CMOS 2.0).

### Cited Findings
- imec's 2026 roadmap: CFET is the lead option for A7 (about 2033), A5 comes in 2035–2036 (42 nm contacted poly pitch) and A3 by 2038 (39 nm CPP, 50 nm cell height). Density gains move beyond transistor scaling. — [Tom's Hardware, imec 2026 roadmap](https://www.tomshardware.com/tech-industry/semiconductors/imecs-2026-roadmap-details-0-3nm-nodes-by-2038-cfet-transistors-become-viable-at-0-7nm-company-redefines-moores-law-as-cell-sizes-gain-importance-for-density); [TrendForce, 9 Jul 2026](https://www.trendforce.com/news/2026/07/09/news-imec-roadmap-extends-to-a3-by-2038-chip-density-gains-shift-beyond-traditional-transistor-scaling/); [imec CFET article](https://www.imec-int.com/en/articles/advancing-cfet-based-device-roadmap-novel-integration-modules-and-standard-cell)
- CMOS 2.0 (imec) splits the system-on-chip into layers, each optimized for its function and joined by hybrid bonding (die-to-wafer, wafer-to-wafer). The push comes partly from the need for more on-chip memory and from DRAM scaling. — [arXiv 2510.04535, CMOS 2.0 invited paper](https://arxiv.org/html/2510.04535v1); [Semiconductor Engineering](https://semiengineering.com/cmos-2-0-layered-logic-for-the-post-nanosheet-era/)
- Pitch path: microbumps at 40–50 µm, hybrid bonding targeting under 2 µm. Shipping hybrid bonds are at 9 µm, with 3–4.5 µm targeted for 2027–2029 (TSMC, Intel). — [Semiconductor Engineering](https://semiengineering.com/cmos-2-0-layered-logic-for-the-post-nanosheet-era/); [Tom's Hardware](https://tomshardware.com/tech-industry/semiconductors/analyzing-intels-emib-and-foveros-advanced-packaging-roadmaps-how-intel-plans-to-scale-chips-in-every-direction)
- Package size: 5.5× reticle in 2026, 14× in 2028, beyond 14× in 2029, and wafer-scale SoW from about 2027. — [Silicon Analysts](https://siliconanalysts.com/market/tsmc-cowos-5-5x-reticle-hits-98-99-yield-in-volume-production-14x-roadmap-confir-2026-08-18); [TrendForce 2024](https://www.trendforce.com/news/2024/06/04/news-fueled-by-ai-demand-tsmc-targets-its-system-on-wafer-manufactured-with-cowos-to-enter-mass-production-in-2027/)
- Rack power heads toward 1 MW and beyond from 2027. — [Nvidia developer blog](https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/)

### Inferences
- The energy hierarchy (on-die wire well under 0.1 pJ/bit, then 2.5D/3D die-to-die, then optics at about 2–5 pJ/bit, then pluggables) sets the architecture. Computation clusters where bits are cheapest to move, which is why stacking, wide HBM and rack-scale copper domains win before optics. These per-level figures are partly unsourced: treat them as orders of magnitude.

### Gaps
- No IRDS 2024 packaging or "More than Moore" chapter figures, and no sourced energy-per-bit ladder (on-chip, UCIe, HBM, NVLink, optics) from a single authoritative source, were found. A follow-up should target IRDS 2024 and the imec ITF 2026 slides.
- Several primary hosts (semiengineering.com, nvidia.com) were blocked in this session.
