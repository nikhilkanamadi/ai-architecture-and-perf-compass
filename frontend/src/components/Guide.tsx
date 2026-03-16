import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Cpu, HardDrive, Network, Timer, Activity, BookOpen, ExternalLink, ArrowRight, Layers, Share2, Zap, Scale, BarChart3, PieChart as PieChartIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from "recharts"

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];

export default function Guide({ onNavigate }: { onNavigate: (tab: string) => void }) {
    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500 fade-in">
            {/* Hero Section */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 md:p-12 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

                <div className="relative z-10 max-w-3xl">
                    <Badge className="bg-blue-500/30 text-blue-50 hover:bg-blue-500/40 border-blue-400/30 mb-6 py-1.5 px-3">
                        <BookOpen className="w-4 h-4 mr-2 inline" /> Architecture Guide
                    </Badge>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
                        Mastering AI Hardware Bottlenecks
                    </h1>
                    <p className="text-lg md:text-xl text-blue-100 font-medium mb-8 max-w-2xl leading-relaxed">
                        Understanding the physics behind Large Language Models and Foundation Models. Learn to identify whether your workload is bound by compute, memory, or the network.
                    </p>
                    <div className="flex flex-wrap gap-4">
                        <Button onClick={() => onNavigate("simulation")} className="bg-white text-blue-700 hover:bg-blue-50 font-semibold py-6 px-6 rounded-xl shadow-lg transition-transform hover:scale-105">
                            Launch Simulator <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                        <Button onClick={() => onNavigate("scenario")} variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10 font-semibold py-6 px-6 rounded-xl backdrop-blur-sm">
                            Get an Insight Memo
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Core Resources */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="mb-4">
                        <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-800 border-b border-slate-200 pb-2">
                            <Activity className="w-6 h-6 text-indigo-500" /> Key Architecture Metrics
                        </h2>
                        <p className="text-slate-500 mt-2">The physical ceilings that limit token generation and training speed.</p>
                    </div>

                    <div id="metric-compute_utilization" className="scroll-mt-6">
                        <Card className="shadow-md border-indigo-100 ring-1 ring-slate-900/5 hover:shadow-lg transition-shadow">
                            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <div className="p-2 bg-indigo-100 rounded-lg"><Cpu className="w-5 h-5 text-indigo-600" /></div>
                                    Compute Utilization (teraFLOPS)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4 text-slate-700 leading-relaxed">
                                <p>
                                    <strong>Compute Utilization</strong> measures the percentage of the GPU's tensor cores actively performing mathematical operations (Matrix Multiplications) out of the theoretical peak.
                                </p>
                                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                                    <h4 className="font-semibold text-indigo-900 mb-2">Why it matters:</h4>
                                    <ul className="list-disc pl-5 space-y-1 text-sm text-indigo-800">
                                        <li>High compute utilization means you are getting maximum value out of your hardware investment.</li>
                                        <li>If you are <em>Compute Bound</em>, buying a faster GPU (more TFLOPS) will immediately speed up your workload.</li>
                                        <li>If utilization is low, buying a faster GPU is a waste of money—you need to optimize data loading or change precision first.</li>
                                    </ul>
                                </div>
                                <div className="flex items-center gap-2 pt-2">
                                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Helpful Resources:</span>
                                    <a href="https://docs.nvidia.com/" target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded">
                                        NVIDIA Architecture Docs <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div id="metric-memory_bandwidth_utilization" className="scroll-mt-6">
                        <Card className="shadow-md border-emerald-100 ring-1 ring-slate-900/5 hover:shadow-lg transition-shadow">
                            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <div className="p-2 bg-emerald-100 rounded-lg"><HardDrive className="w-5 h-5 text-emerald-600" /></div>
                                    Memory Bandwidth (TB/s)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4 text-slate-700 leading-relaxed">
                                <p>
                                    <strong>Memory Bandwidth Utilization</strong> occurs when the GPU computes answers faster than it can fetch the weights from its own VRAM (High Bandwidth Memory).
                                </p>
                                <p>
                                    In large language models, generating a single token requires reading the entire model weight matrix. For a 70B model in FP16 (140GB), generating 10 tokens a second requires moving 1.4 Terabytes of data per second across the GPU's internal bus.
                                </p>
                                <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                                    <h4 className="font-semibold text-emerald-900 mb-2">Why it matters:</h4>
                                    <ul className="list-disc pl-5 space-y-1 text-sm text-emerald-800">
                                        <li>LLM Inference, especially autoregressive decoding (batch size 1), is almost universally <strong>Memory Bandwidth Bound</strong>.</li>
                                        <li>If you are memory bound, you must lower precision (Quantization: INT8, INT4), use larger batch sizes, or use KV-Cache optimizations (PagedAttention, vLLM).</li>
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div id="metric-interconnect_utilization" className="scroll-mt-6">
                        <Card className="shadow-md border-orange-100 ring-1 ring-slate-900/5 hover:shadow-lg transition-shadow">
                            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <div className="p-2 bg-orange-100 rounded-lg"><Network className="w-5 h-5 text-orange-600" /></div>
                                    Interconnect & Network (NVLink/PCIe)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4 text-slate-700 leading-relaxed">
                                <p>
                                    <strong>Interconnect Utilization</strong> measures the saturation of the cables connecting multiple GPUs (NVLink) or multiple nodes (InfiniBand/RoCE). When models are too large to fit on one GPU, they use Tensor Parallelism or Pipeline Parallelism.
                                </p>
                                <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100">
                                    <h4 className="font-semibold text-orange-900 mb-2">Why it matters:</h4>
                                    <ul className="list-disc pl-5 space-y-1 text-sm text-orange-800">
                                        <li>Every time a computation is split, GPUs must synchronize their results using <code>AllReduce</code> operations.</li>
                                        <li>If interconnect usage is above 80%, GPUs are spending more time talking than doing math (the "Communication Overhead" trap).</li>
                                        <li>Fixes include upgrading networking topology or using techniques like Ring Attention.</li>
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div id="metric-5d_parallelism" className="scroll-mt-6">
                        <Card className="shadow-md border-purple-100 ring-1 ring-slate-900/5 hover:shadow-lg transition-shadow">
                            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <div className="p-2 bg-purple-100 rounded-lg"><Layers className="w-5 h-5 text-purple-600" /></div>
                                    The 5D Parallelism Matrix
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4 text-slate-700 leading-relaxed">
                                <p>
                                    Training trillion-parameter Mixture of Experts (MoE) models demands distributing the massive workload across five distinct dimensions—<strong>5D Parallelism</strong>.
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                                        <h4 className="font-semibold text-purple-900 mb-1 text-sm">1. Data Parallelism (DP)</h4>
                                        <p className="text-xs text-purple-800">Shards the dataset across GPUs. Often paired with ZeRO to shard optimizer states, freeing up memory.</p>
                                    </div>
                                    <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                                        <h4 className="font-semibold text-purple-900 mb-1 text-sm">2. Tensor Parallelism (TP)</h4>
                                        <p className="text-xs text-purple-800">Splits individual matrix multiplications (like Attention heads) across GPUs. Highly communication-intensive (AllReduce).</p>
                                    </div>
                                    <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                                        <h4 className="font-semibold text-purple-900 mb-1 text-sm">3. Pipeline Parallelism (PP)</h4>
                                        <p className="text-xs text-purple-800">Splits the model vertically by layers. GPU 1 computes layer 1, then passes activations to GPU 2 for layer 2.</p>
                                    </div>
                                    <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100">
                                        <h4 className="font-semibold text-purple-900 mb-1 text-sm">4. Context Parallelism (CP)</h4>
                                        <p className="text-xs text-purple-800">Splits exceptionally long input sequences (e.g. 1M tokens) across multiple GPUs to avoid memory blowouts.</p>
                                    </div>
                                    <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100 md:col-span-2">
                                        <h4 className="font-semibold text-purple-900 mb-1 text-sm">5. Expert Parallelism (EP)</h4>
                                        <p className="text-xs text-purple-800">Specific to MoE (Mixture of Experts) models. Different GPUs hold different specialized "experts". Tokens are routed across the network via an All-to-All communication to the correct GPU, processed, and routed back (Token Dispatch & Token Restore).</p>
                                    </div>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-lg mt-4 border border-slate-200 text-sm">
                                    <ExternalLink className="w-4 h-4 text-slate-400 inline mr-2" />
                                    <strong>MoE Parallel Folding:</strong> State-of-the-art training architectures use heterogeneous mappings. Because Attention layers are dense sequences but MoE layers are sparse token-level processes, top-tier implementations fold the topology. Attention layers map to <code className="bg-slate-200 px-1 rounded">TP × CP × DP × PP</code>, while MoE layers map differently to <code className="bg-slate-200 px-1 rounded">TP × EP × DP × PP</code>, dynamically reducing communication overhead where it hurts most.
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div id="metric-network_fabric" className="scroll-mt-6">
                        <Card className="shadow-md border-sky-100 ring-1 ring-slate-900/5 hover:shadow-lg transition-shadow">
                            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <div className="p-2 bg-sky-100 rounded-lg"><Share2 className="w-5 h-5 text-sky-600" /></div>
                                    Distributed Systems & The Network Fabric
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4 text-slate-700 leading-relaxed">
                                <p>
                                    As models grow into the trillions of parameters, no single server can hold the model. The network topology that connects these servers becomes the ultimate bottleneck. This is known as the <strong>Scale-Out Fabric</strong>.
                                </p>

                                <div className="space-y-4 mt-4">
                                    <div className="bg-sky-50/50 p-4 rounded-xl border border-sky-100">
                                        <h4 className="font-semibold text-sky-900 mb-2 border-b border-sky-200 pb-1">Scale-Up vs Scale-Out</h4>
                                        <ul className="list-disc pl-5 space-y-2 text-sm text-sky-800">
                                            <li><strong>Scale-Up (Intra-Node):</strong> How GPUs inside a single physical server talk to each other. Mostly dominated by <strong>NVIDIA NVLink / NVSwitch</strong>. A modern DGX H100 system supports 900 GB/s bidirectional bandwidth per GPU, allowing all 8 GPUs to act as one giant GPU for Tensor Parallelism.</li>
                                            <li><strong>Scale-Out (Inter-Node):</strong> How different servers talk to each other across the datacenter. This uses standard networking cables (optics) and switches. Crucial for Data Parallelism and Pipeline Parallelism.</li>
                                        </ul>
                                    </div>

                                    <div className="bg-sky-50/50 p-4 rounded-xl border border-sky-100">
                                        <h4 className="font-semibold text-sky-900 mb-2 border-b border-sky-200 pb-1">The Ethernet vs InfiniBand War</h4>
                                        <p className="text-sm text-sky-800 mb-2">Historically, AI supercomputers used <strong>NVIDIA InfiniBand</strong> because it guaranteed lossless, ultra-low latency packet delivery—essential when one dropped packet pauses 10,000 GPUs waiting on a synchronized AllReduce operation.</p>
                                        <p className="text-sm text-sky-800">Today, <strong>RoCE (RDMA over Converged Ethernet)</strong> powered by ultra-high bandwidth switch silicon (like <strong>Broadcom Tomahawk 5</strong> or <strong>Jericho3-AI</strong>) is challenging InfiniBand. These Ethernet switches now support 51.2 Tbps of throughput, using advanced congestion control and load-balancing (like packet spraying) to achieve InfiniBand-like performance on open standards.</p>
                                    </div>

                                    <div className="bg-sky-50/50 p-4 rounded-xl border border-sky-100">
                                        <h4 className="font-semibold text-sky-900 mb-2 border-b border-sky-200 pb-1">Measurable Metrics</h4>
                                        <ul className="list-disc pl-5 space-y-1 text-sm text-sky-800">
                                            <li><span className="font-semibold">Bisection Bandwidth:</span> The total bandwidth available if you split the datacenter perfectly in half and all servers in half A talk to half B. Target: Non-blocking (1:1 ratio).</li>
                                            <li><span className="font-semibold">Tail Latency (P99.9):</span> Average network latency matters less than the slowest packet. Since AI training (AllReduce) operates in lockstep, the entire cluster moves at the speed of the single slowest packet.</li>
                                            <li><span className="font-semibold">Effective Goodput:</span> Raw line rate (e.g. 400 Gbps) minus the overhead of the protocol (headers, congestion control retries).</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div id="metric-advanced_networking" className="scroll-mt-6">
                        <Card className="shadow-md border-indigo-100 ring-1 ring-slate-900/5 hover:shadow-lg transition-shadow">
                            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <div className="p-2 bg-indigo-100 rounded-lg"><Activity className="w-5 h-5 text-indigo-600" /></div>
                                    Advanced Network Engineering
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4 text-slate-700 leading-relaxed">
                                <p>
                                    Platform engineers must model the structural limits of cluster networks to predict performance at massive scale.
                                </p>

                                <div className="space-y-4 mt-4">
                                    <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                                        <h4 className="font-semibold text-indigo-900 mb-2 border-b border-indigo-200 pb-1">AI Datacenter Topologies</h4>
                                        <ul className="list-disc pl-5 space-y-2 text-sm text-indigo-800">
                                            <li><strong>Non-blocking Fat-Tree (Clos):</strong> The gold standard. A hierarchical web of leaf, spine, and core switches where every GPU has a dedicated, uncompromised path to every other GPU. Expensive and cable-heavy.</li>
                                            <li><strong>Torus / Dragonfly:</strong> Groups nodes into fully-connected local blocks that are loosely connected globally. Cheaper to build, but requires advanced adaptive routing because distant GPUs share bandwidth (causing contention).</li>
                                        </ul>
                                    </div>

                                    <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                                        <h4 className="font-semibold text-indigo-900 mb-2 border-b border-indigo-200 pb-1">The AllReduce Communication Bottleneck</h4>
                                        <p className="text-sm text-indigo-800 mb-2">During Data Parallelism (DP), all GPUs must sum their computed gradients to update the model weights. The most common algorithm is <strong>Ring AllReduce</strong>.</p>
                                        <p className="text-sm text-indigo-800"><strong>Data Transferred = <code>2 × (N - 1) / N × (Model Size)</code></strong></p>
                                        <p className="text-xs text-indigo-700 mt-2">Where <em>N</em> is the number of GPUs. Mathematically, as you scale to thousands of GPUs, the data each GPU must send across the network approaches <strong>2x the Model Size</strong> per training step. This is why multi-terabit Ethernet (Tomahawk) and InfiniBand are mandatory.</p>
                                    </div>

                                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm">
                                        <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2"><PieChartIcon className="w-4 h-4" /> Reference Architecture: Llama 3 Training</h4>
                                        <p className="text-slate-700 mb-2">To contextualize sheer scale, Meta trained the Llama 3 405B model using a customized <strong>RoCE Ethernet</strong> network built on Arista switches (Broadcom Tomahawk 4/5) and NVIDIA H100s.</p>

                                        <div className="flex flex-col md:flex-row gap-4 items-center mt-4 mb-4 bg-white/50 rounded-lg p-2 border border-slate-200/50">
                                            <div className="w-full md:w-1/2 h-48">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={[
                                                                { name: 'Compute (H100s)', value: 40 },
                                                                { name: 'Network Fabric', value: 35 },
                                                                { name: 'Storage (Solid State)', value: 15 },
                                                                { name: 'Cooling & Power', value: 10 },
                                                            ]}
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius={40}
                                                            outerRadius={80}
                                                            paddingAngle={5}
                                                            dataKey="value"
                                                        >
                                                            {
                                                                [
                                                                    { name: 'Compute (H100s)', value: 40 },
                                                                    { name: 'Network Fabric', value: 35 },
                                                                    { name: 'Storage (Solid State)', value: 15 },
                                                                    { name: 'Cooling & Power', value: 10 },
                                                                ].map((_entry, index) => (
                                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                                ))
                                                            }
                                                        </Pie>
                                                        <RechartsTooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            </div>
                                            <div className="w-full md:w-1/2">
                                                <ul className="list-disc pl-5 space-y-2 text-slate-600">
                                                    <li><strong>GPU Count:</strong> 24,576 H100 GPUs</li>
                                                    <li><strong>Network Fabric:</strong> Non-blocking Fat-Tree</li>
                                                    <li><strong>Link Speed:</strong> 400 Gbps per GPU</li>
                                                    <li><strong>Storage:</strong> 240 PB of solid-state storage feeding the network.</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div id="metric-resource_optimization" className="scroll-mt-6">
                        <Card className="shadow-md border-rose-100 ring-1 ring-slate-900/5 hover:shadow-lg transition-shadow">
                            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <div className="p-2 bg-rose-100 rounded-lg"><Zap className="w-5 h-5 text-rose-600" /></div>
                                    Core Resource Optimization Techniques
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4 text-slate-700 leading-relaxed">
                                <p>
                                    When hardware limits are reached, AI software engineering must step in to optimize at the lowest levels of the stack. Here are the core techniques used to squeeze maximum FLOPS and bandwidth out of a GPU.
                                </p>

                                <div className="space-y-4 mt-4">
                                    <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                                        <h4 className="font-semibold text-rose-900 mb-2 border-b border-rose-200 pb-1">FlashAttention & Kernel Fusion</h4>
                                        <ul className="list-disc pl-5 space-y-2 text-sm text-rose-800">
                                            <li><strong>The Problem:</strong> Standard attention requires constantly reading/writing massive NxN matrices to the slow, main GPU High Bandwidth Memory (HBM).</li>
                                            <li><strong>The Solution (Kernel Fusion):</strong> Instead of launching multiple separate operations, code is fused so the math happens entirely inside the ultra-fast SRAM (cache) directly next to the compute cores.</li>
                                            <li><strong>FlashAttention:</strong> An IO-aware exact attention algorithm that uses tiling to compute attention in SRAM, turning a <em>Memory-Bound</em> operation into a wildly more efficient <em>Compute-Bound</em> operation.</li>
                                        </ul>
                                    </div>

                                    <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                                        <h4 className="font-semibold text-rose-900 mb-2 border-b border-rose-200 pb-1">PagedAttention & KV-Cache Management</h4>
                                        <ul className="list-disc pl-5 space-y-2 text-sm text-rose-800">
                                            <li><strong>The Problem:</strong> The KV-Cache (which stores previous tokens' states) grows dynamically and unpredictably during generation, leading to massive memory fragmentation (up to 60% wasted VRAM).</li>
                                            <li><strong>The Solution:</strong> Inspired by operating systems, PagedAttention (used in vLLM) allocates memory in fixed-size blocks (pages). This drops memory waste to near 0%, allowing the server to cram dramatically higher Batch Sizes onto the exact same GPU, massively increasing Throughput.</li>
                                        </ul>
                                    </div>

                                    <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100">
                                        <h4 className="font-semibold text-rose-900 mb-2 border-b border-rose-200 pb-1">Precision & Quantization</h4>
                                        <p className="text-sm text-rose-800 mb-2">Math is cheaper when precision is lower. Moving from 16-bit floats (FP16/BF16) to 8-bit integers (INT8) or 4-bit (INT4/AWQ) yields two massive benefits:</p>
                                        <ul className="list-disc pl-5 space-y-1 text-sm text-rose-800">
                                            <li><strong>Memory Bandwidth Saver:</strong> You only have to load half (or a quarter) of the data from slow HBM memory to generate a token.</li>
                                            <li><strong>Compute Multiplier:</strong> Tensor cores can execute substantially more INT8 operations per cycle than FP16 operations.</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div id="metric-high_signal_tradeoffs" className="scroll-mt-6">
                        <Card className="shadow-md border-teal-100 ring-1 ring-slate-900/5 hover:shadow-lg transition-shadow">
                            <CardHeader className="bg-slate-50 border-b border-slate-100 pb-4">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <div className="p-2 bg-teal-100 rounded-lg"><Scale className="w-5 h-5 text-teal-600" /></div>
                                    High-Signal Measurable Tradeoffs
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6 space-y-4 text-slate-700 leading-relaxed">
                                <p>
                                    Architecture is the art of constraint management. Below are the three most critical, mathematically provable tradeoffs that AI Platform Engineers must actively monitor.
                                </p>

                                <div className="space-y-4 mt-4">
                                    <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100">
                                        <h4 className="font-semibold text-teal-900 mb-2 border-b border-teal-200 pb-1 flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Tradeoff 1: Batch Size vs Latency (Throughput vs TTFT)</h4>
                                        <p className="text-sm text-teal-800 mb-2">The ultimate inference dilemma. By increasing the batch size, you process more users simultaneously, mathematically moving your system from being <strong>Memory Bandwidth Bound</strong> to <strong>Compute Bound</strong>. This massively increases Throughput (Tokens/Sec).</p>

                                        <div className="h-64 mt-4 mb-4 bg-white/50 rounded-lg p-2 border border-teal-100/50">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart
                                                    data={[
                                                        { batch: 1, throughput: 10, latency: 15 },
                                                        { batch: 8, throughput: 65, latency: 18 },
                                                        { batch: 32, throughput: 220, latency: 30 },
                                                        { batch: 128, throughput: 600, latency: 85 },
                                                        { batch: 256, throughput: 950, latency: 250 },
                                                        { batch: 512, throughput: 1100, latency: 600 }
                                                    ]}
                                                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                                >
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                                    <XAxis dataKey="batch" label={{ value: "Batch Size", position: "insideBottom", offset: -5 }} className="text-xs text-slate-500" />
                                                    <YAxis yAxisId="left" label={{ value: "Throughput", angle: -90, position: "insideLeft" }} className="text-xs text-emerald-600" />
                                                    <YAxis yAxisId="right" orientation="right" label={{ value: "Latency (ms)", angle: 90, position: "insideRight" }} className="text-xs text-rose-600" />
                                                    <RechartsTooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #e2e8f0' }} />
                                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                                    <Line yAxisId="left" type="monotone" dataKey="throughput" name="Throughput (SaaS Value)" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                                                    <Line yAxisId="right" type="monotone" dataKey="latency" name="Latency (User Pain)" stroke="#ef4444" strokeWidth={3} />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>

                                        <ul className="list-disc pl-5 space-y-1 text-sm text-teal-800">
                                            <li><strong>The Cost:</strong> Latency (Time-to-First-Token) increases dramatically as the GPU waits to collect enough requests to fill the batch.</li>
                                            <li><strong>The Signal:</strong> Watch the <code>Arithmetic Intensity</code> curve. Stop increasing batch size when latency exceeds your Service Level Agreement (SLA).</li>
                                        </ul>
                                    </div>

                                    <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100">
                                        <h4 className="font-semibold text-teal-900 mb-2 border-b border-teal-200 pb-1 flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Tradeoff 2: Precision vs Quality (Quantization Limits)</h4>
                                        <p className="text-sm text-teal-800 mb-2">Dropping weights from 16-bit (FP16) to 4-bit (INT4/AWQ) yields a 4x reduction in Memory Bandwidth pressure and allows a 70B model to fit on a single GPU.</p>

                                        <div className="h-56 mt-4 mb-4 bg-white/50 rounded-lg p-2 border border-teal-100/50">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart
                                                    layout="vertical"
                                                    data={[
                                                        { name: 'FP16 (16-bit)', vram: 140, speed: 1.0, quality: 100 },
                                                        { name: 'INT8 (8-bit)', vram: 70, speed: 1.8, quality: 97 },
                                                        { name: 'INT4 (4-bit)', vram: 35, speed: 3.2, quality: 85 },
                                                    ]}
                                                    margin={{ top: 5, right: 30, left: 50, bottom: 5 }}
                                                >
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                                                    <XAxis type="number" className="text-xs text-slate-500" />
                                                    <YAxis dataKey="name" type="category" className="text-xs font-semibold text-slate-700" width={90} />
                                                    <RechartsTooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #e2e8f0' }} />
                                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                                    <Bar dataKey="vram" name="VRAM Req (GB)" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                                                    <Bar dataKey="speed" name="Relative Speed" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>

                                        <ul className="list-disc pl-5 space-y-1 text-sm text-teal-800">
                                            <li><strong>The Cost:</strong> Model degradation (perplexity increases, hallucination rates rise).</li>
                                            <li><strong>The Signal:</strong> If your application requires exact reasoning (e.g., coding, mathematics), quantization below 8-bit often destroys accuracy. 4-bit is reserved for conversational or summarization tasks where slight deviations are acceptable.</li>
                                        </ul>
                                    </div>

                                    <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100">
                                        <h4 className="font-semibold text-teal-900 mb-2 border-b border-teal-200 pb-1">Tradeoff 3: Tensor Parallelism vs Pipeline Parallelism</h4>
                                        <p className="text-sm text-teal-800 mb-2">When a model exceeds the memory of one GPU, you must split it. How you split it dictates your network bottleneck.</p>
                                        <ul className="list-disc pl-5 space-y-1 text-sm text-teal-800">
                                            <li><strong>Tensor Parallelism (TP):</strong> Splits single math operations. <em>Pro:</em> No pipeline bubbles (idle time). <em>Con:</em> Requires massive <code>AllReduce</code> bandwidth. It must be constrained to the Scale-Up fabric (e.g., within 8 GPUs on a single NVLink server).</li>
                                            <li><strong>Pipeline Parallelism (PP):</strong> Splits layers across servers. <em>Pro:</em> Very low network bandwidth required (only passes activations). <em>Con:</em> Introduces "pipeline bubbles" where downstream GPUs sit idle waiting for upstream GPUs to finish.</li>
                                            <li><strong>The Signal:</strong> Maximize TP within a single server chassis, then use PP to scale across the datacenter network Ethernet/InfiniBand.</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                </div>

                {/* Right Column: Outcomes & Glossary */}
                <div className="space-y-6 lg:pl-4">
                    <div className="sticky top-6 space-y-6">
                        <Card className="bg-slate-900 text-slate-100 border-0 shadow-lg relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl -mr-10 -mt-10" />
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2 text-white">
                                    <Timer className="w-5 h-5 text-indigo-400" /> Business Outcomes
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 text-sm">
                                <div id="metric-latency">
                                    <h4 className="font-bold text-indigo-300 mb-1 border-b border-slate-700 pb-1">Latency (Time to First Token)</h4>
                                    <p className="text-slate-300">How fast a user gets their first word back. Essential for real-time chatbots. Mostly bound by <strong>Compute</strong> during the "Prefill" phase.</p>
                                </div>
                                <div id="metric-throughput">
                                    <h4 className="font-bold text-emerald-300 mb-1 border-b border-slate-700 pb-1">Throughput (Tokens / Sec)</h4>
                                    <p className="text-slate-300">How many total tokens you can pump out across hundreds of requests simultaneously. Essential for batch processing offline. Bound by <strong>Memory Bandwidth</strong> during the "Decode" phase.</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="shadow-sm border-slate-200">
                            <CardHeader className="bg-slate-50 pb-3">
                                <CardTitle className="text-base text-slate-800">Quick Sandbox</CardTitle>
                                <CardDescription className="text-xs">Learn by experimenting</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-4 space-y-3">
                                <p className="text-xs text-slate-600 mb-2">Try these scenarios in the Simulation Engine to see bottlenecks shift live:</p>
                                <Button variant="ghost" onClick={() => onNavigate("simulation")} className="w-full justify-start text-xs border border-indigo-100 hover:bg-indigo-50 hover:text-indigo-700">
                                    <HardDrive className="w-3 h-3 mr-2 text-indigo-500 mb-0.5" /> Set Batch: 1 (Memory Bound)
                                </Button>
                                <Button variant="ghost" onClick={() => onNavigate("simulation")} className="w-full justify-start text-xs border border-emerald-100 hover:bg-emerald-50 hover:text-emerald-700">
                                    <Cpu className="w-3 h-3 mr-2 text-emerald-500 mb-0.5" /> Set Batch: 256 (Compute Bound)
                                </Button>
                                <Button variant="ghost" onClick={() => onNavigate("simulation")} className="w-full justify-start text-xs border border-orange-100 hover:bg-orange-50 hover:text-orange-700">
                                    <Network className="w-3 h-3 mr-2 text-orange-500 mb-0.5" /> 8x GPUs (Interconnect Bound)
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>

            </div>
        </div>
    )
}

