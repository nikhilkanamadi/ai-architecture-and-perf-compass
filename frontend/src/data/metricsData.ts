export type ParsedMetricConfig = {
    id: string;
    whyItMatters: string;
    formulas: string;
    example: string;
    goodTeamsAsk: string[];
    subMetrics: string[];
    howToMeasure: string;
    tools: string[];
    highSignal: string[];
    commonMistakes: string[];
    externalLinks: { text: string; url: string }[];
};

export const PARSED_METRICS: ParsedMetricConfig[] = [
    {
        id: 'end-to-end-latency',
        whyItMatters: `A system can have incredibly fast mathematical kernels and high GPU utilization, but still feel "slow" to a user if network queueing, batching strategies, or API orchestration are poorly optimized. By measuring End-to-End Latency, you capture the entire pipeline.`,
        formulas: `For a single request:

\`\`\`text
End-to-End Latency
= Queue Time
+ Preprocessing Time
+ Transfer / Network Time
+ Model Compute Time
+ Postprocessing Time
+ Response Delivery Time
\`\`\`

For streaming LLM systems:

\`\`\`text
Total Response Latency
= Time to First Token (TTFT)
+ Time to Generate Remaining Tokens
\`\`\`

You can also write:

\`\`\`text
Total Response Latency
= TTFT + (Output Tokens - 1) / Decode Throughput
\`\`\``,
        example: `Suppose an LLM request has:
- queue time = 40 ms
- tokenization = 12 ms
- H2D + orchestration = 18 ms
- model prefill = 210 ms
- decoding = 320 ms
- post-processing = 10 ms

Then:

\`\`\`text
End-to-End Latency = 40 + 12 + 18 + 210 + 320 + 10 = 610 ms
\`\`\`

If output length is 65 tokens and TTFT is 260 ms, then:

\`\`\`text
Decode phase = 610 - 260 = 350 ms
Average decode speed = 64 / 0.350 = 182.9 tokens/s
\`\`\``,
        goodTeamsAsk: ["Where does the time actually go?", "Is the latency dominated by compute, memory, queueing, or network?", "Is TTFT too high?", "Is batching helping or hurting user latency?", "Is latency stable across request sizes?"],
        subMetrics: [],
        howToMeasure: `### Service / platform layer
Use request tracing and application instrumentation:
- OpenTelemetry spans and metrics
- Prometheus histograms
- API gateway / ingress logs
- service-level dashboards

### Model / runtime layer
Use:
- vLLM / TGI / Triton server metrics
- PyTorch Profiler
- CUDA event timing for kernel segments

### GPU / system layer
Use:
- NVIDIA Nsight Systems for full CPU-GPU timeline
- Nsight Compute for kernel-level hotspots`,
        tools: ["**OpenTelemetry** for request/trace instrumentation", "**Prometheus** for histogram-based latency measurement and quantiles", "**Nsight Systems** for CPU-GPU timeline analysis", "**PyTorch Profiler** for model step breakdown", "**MLPerf Inference** for standardized inference benchmarking"],
        highSignal: ["High queue time -> admission control, autoscaling, or batching policy problem", "High TTFT -> prefill, scheduler, cold-start, or orchestration problem", "High decode time -> memory bandwidth / KV-cache / kernel efficiency problem", "Stable average but bad UX -> tail-latency issue, not average issue"],
        commonMistakes: ["looking only at average latency", "measuring only model compute time", "ignoring queueing and batching delay", "mixing streaming latency and full-response latency", "comparing runs with different batch sizes or output lengths"],
        externalLinks: [{"text": "OpenTelemetry metrics concepts", "url": "https://opentelemetry.io/docs/concepts/signals/metrics/"}, {"text": "OpenTelemetry metrics data model", "url": "https://opentelemetry.io/docs/specs/otel/metrics/data-model/"}, {"text": "Prometheus histograms and summaries", "url": "https://prometheus.io/docs/practices/histograms/"}, {"text": "Prometheus metric types", "url": "https://prometheus.io/docs/concepts/metric_types/"}, {"text": "Nsight Systems User Guide", "url": "https://docs.nvidia.com/nsight-systems/UserGuide/index.html"}, {"text": "PyTorch profiler integration", "url": "https://docs.pytorch.org/docs/main/accelerator/profiler.html"}, {"text": "MLPerf Inference benchmark docs", "url": "https://docs.mlcommons.org/inference/index_gh/"}]
    },
    {
        id: 'throughput',
        whyItMatters: `Throughput tells you how much useful work the system completes per unit time. Once one request is working, the next question is: how many requests, tokens, or samples can the system sustain?

For AI systems, throughput must be interpreted carefully because:
- bigger batches can drastically increase throughput but heavily hurt user latency
- throughput may collapse under bursty load (due to KV Cache fragmentation)
- synthetic throughput may look great while real user throughput is poor`,
        formulas: `### Generic
\`\`\`text
Throughput = Completed Work / Total Time
\`\`\`

### Inference serving
\`\`\`text
Requests per Second (RPS) = Completed Requests / Second
Tokens per Second = Generated Tokens / Second
\`\`\`

### Training
\`\`\`text
Samples per Second = Number of Samples Processed / Second
Tokens per Second = Training Tokens Processed / Second
\`\`\`

### Cluster-normalized
\`\`\`text
Throughput per GPU = Total Throughput / Number of GPUs
\`\`\``,
        example: `Suppose a serving system completed:
- 900 requests in 30 seconds
- generated 162,000 output tokens in the same window
- used 6 GPUs

Then:

\`\`\`text
RPS = 900 / 30 = 30 requests/s
Tokens/s = 162,000 / 30 = 5,400 tokens/s
Tokens/s/GPU = 5,400 / 6 = 900 tokens/s/GPU
\`\`\`

Now compare two runs:

### Run A
- batch size = 4
- 24 RPS
- average latency = 380 ms

### Run B
- batch size = 16
- 34 RPS
- average latency = 690 ms

Run B has higher throughput, but a worse user experience. Throughput must always be viewed alongside latency.`,
        goodTeamsAsk: ["Is throughput measured at saturation or under a realistic workload?", "Is the throughput stable over time?", "How much throughput do we get per GPU / dollar / watt?", "Which resource saturates first when throughput increases?", "Does throughput flatten due to memory or communication limits?"],
        subMetrics: [],
        howToMeasure: `### Service layer
- request counters in Prometheus / OpenTelemetry
- server logs
- gateway metrics

### Model/runtime layer
- vLLM, Triton, TGI, Ray Serve metrics
- PyTorch profiler aggregated operator statistics

### Benchmark layer
- MLPerf Inference / MLPerf Training for standardized comparisons`,
        tools: ["**Prometheus** counters and rates", "**OpenTelemetry** counters and histograms", "**MLPerf Inference** and **MLPerf Training**", "**PyTorch Profiler**", "**Nsight Systems** to explain why throughput stalls", "**NVIDIA DCGM** to correlate throughput with GPU activity"],
        highSignal: ["Throughput rises with batch size but latency explodes -> batching trade-off", "Throughput flatlines while GPU utilization is low -> scheduler or input pipeline problem", "Throughput flatlines while memory bandwidth is high -> memory-bound system", "Throughput per GPU falls sharply as cluster size rises -> communication bottleneck"],
        commonMistakes: ["optimizing throughput without a latency target", "comparing tokens/s across different precisions, batch sizes, or sequence lengths", "ignoring warm-up and steady-state differences", "using only microbenchmarks instead of end-to-end throughput"],
        externalLinks: [{"text": "MLPerf benchmarks overview", "url": "https://mlcommons.org/benchmarks/"}, {"text": "MLPerf Inference docs", "url": "https://docs.mlcommons.org/inference/index_gh/"}, {"text": "PyTorch profiler integration", "url": "https://docs.pytorch.org/docs/main/accelerator/profiler.html"}, {"text": "Nsight Systems User Guide", "url": "https://docs.nvidia.com/nsight-systems/UserGuide/index.html"}, {"text": "NVIDIA DCGM feature overview", "url": "https://docs.nvidia.com/datacenter/dcgm/latest/user-guide/feature-overview.html"}, {"text": "OpenTelemetry metrics concepts", "url": "https://opentelemetry.io/docs/concepts/signals/metrics/"}]
    },
    {
        id: 'tail-latency',
        whyItMatters: `Average latency often looks good while real users still suffer. Tail latency captures the slowest fraction of requests, which is where production pain usually appears.

In AI systems, tail latency gets worse because of:
- bursty traffic
- variable prompt lengths
- heterogeneous batch composition
- memory pressure
- retries and backpressure
- noisy neighbors on shared GPUs / hosts
- cross-node synchronization delays`,
        formulas: `If you sort all request latencies from smallest to largest:

- **P50** = median latency
- **P95** = 95% of requests are at or below this latency
- **P99** = 99% of requests are at or below this latency

### Approximate quantile formula
For a sorted sample of size \`N\`, the rank of the \`p\` quantile is approximately:

\`\`\`text
Rank = ceil(p * N)
\`\`\`

where \`p = 0.95\`, \`0.99\`, etc.`,
        example: `Suppose you observe 1,000 requests.

- the 950th sorted latency = 780 ms -> P95 = 780 ms
- the 990th sorted latency = 1,420 ms -> P99 = 1,420 ms

Now imagine:
- average latency = 410 ms
- P95 = 780 ms
- P99 = 1,420 ms

This means many users are seeing much worse performance than the average suggests.`,
        goodTeamsAsk: ["What happens to P99 during traffic spikes?", "How much worse is P99 than P50?", "Are long prompts or certain tenants causing the tail?", "Does batching increase tail variance?", "Is the tail caused by queueing, GC, retries, interconnect contention, or GPU memory pressure?"],
        subMetrics: [],
        howToMeasure: `### Metrics layer
Use histogram-based measurement, not a single rolling average.
- Prometheus histograms + \`histogram_quantile()\`
- OpenTelemetry histograms

### Tracing layer
Use spans to separate:
- queueing
- preprocessing
- model execution
- downstream calls

### GPU/system layer
Use Nsight Systems to find outlier timeline patterns:
- launch gaps
- synchronization stalls
- CPU orchestration hiccups`,
        tools: ["**Prometheus** histograms and quantiles", "**OpenTelemetry** histograms", "**Nsight Systems**", "**PyTorch Profiler**", "**load generators** such as Locust / k6 / Vegeta (for controlled tail experiments)"],
        highSignal: ["good average, bad P99 -> unreliable user experience", "good P50, rising P99 with concurrency -> queueing or contention issue", "good P95, terrible P999 -> rare but severe outliers, often infrastructure or retry-related", "worsening tails with longer context -> memory / KV-cache / scheduler issue"],
        commonMistakes: ["using averages only", "using summaries when you need aggregatable fleet-wide histograms", "comparing P99 across different traffic shapes", "measuring only application time and not queueing time", "not separating warm-up from steady state"],
        externalLinks: [{"text": "Prometheus histograms and summaries", "url": "https://prometheus.io/docs/practices/histograms/"}, {"text": "Prometheus metric types", "url": "https://prometheus.io/docs/concepts/metric_types/"}, {"text": "Prometheus query functions (`histogram_quantile`)", "url": "https://prometheus.io/docs/prometheus/latest/querying/functions/"}, {"text": "OpenTelemetry metrics concepts", "url": "https://opentelemetry.io/docs/concepts/signals/metrics/"}, {"text": "OpenTelemetry metrics SDK", "url": "https://opentelemetry.io/docs/specs/otel/metrics/sdk/"}, {"text": "Nsight Systems User Guide", "url": "https://docs.nvidia.com/nsight-systems/UserGuide/index.html"}]
    },
    {
        id: 'effective-gpu',
        whyItMatters: `Raw GPU utilization is not enough. A GPU can look busy while doing work that does not improve end-to-end system throughput or latency efficiently.

The real question is:
**How much of the GPU's active time is useful work for the target workload?**

For AI systems, low effective utilization often comes from:
- host-side CPU orchestration delays
- poor batching
- input pipeline starvation
- memory stalls (fetching KV cache instead of computing)
- synchronization overhead`,
        formulas: ``,
        example: `Suppose over a 60-second window:
- GPU busy time = 48 s
- of that, 30 s is model compute
- 12 s is memory stall / waiting
- 6 s is communication and launch gaps

Then:

\`\`\`text
GPU Utilization = 48 / 60 = 80%
Effective GPU Utilization ≈ 30 / 60 = 50%
Useful Utilization Ratio ≈ 30 / 48 = 62.5%
\`\`\`

This is a system that looks busy, but is not effectively productive.`,
        goodTeamsAsk: ["Is the GPU starved by CPU or input pipeline?", "Are we compute-bound or memory-bound?", "Is the kernel mix too fragmented?", "Are launch gaps and synchronization reducing useful work?", "Are we maximizing tokens per GPU-second, not just activity percentage?"],
        subMetrics: [],
        howToMeasure: `### System / cluster level
- NVIDIA DCGM for continuous device-level metrics
- exporter dashboards for cluster monitoring

### Timeline level
- Nsight Systems for CPU-GPU overlap, idle gaps, launch delays, stream behavior

### Kernel level
- Nsight Compute for occupancy, warp activity, memory behavior, achieved throughput

### Framework level
- PyTorch Profiler for operator timeline and overlap`,
        tools: ["**NVIDIA DCGM**", "**Nsight Systems**", "**Nsight Compute**", "**PyTorch Profiler**", "**Prometheus / Grafana** dashboards built on exporter data"],
        highSignal: ["high utilization + low throughput -> likely memory-bound or badly scheduled", "low utilization + low throughput -> starvation or orchestration issue", "high occupancy does not automatically mean good performance", "high activity with poor tokens/GPU-second -> inefficient workload execution"],
        commonMistakes: ["equating utilization with productivity", "ignoring memory stalls", "using only cluster dashboards without timeline analysis", "not normalizing by useful output such as tokens/GPU-second"],
        externalLinks: [{"text": "NVIDIA DCGM feature overview", "url": "https://docs.nvidia.com/datacenter/dcgm/latest/user-guide/feature-overview.html"}, {"text": "Nsight Systems User Guide", "url": "https://docs.nvidia.com/nsight-systems/UserGuide/index.html"}, {"text": "Nsight Compute overview", "url": "https://docs.nvidia.com/nsight-compute/NsightCompute/index.html"}, {"text": "Nsight Compute profiling guide", "url": "https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html"}, {"text": "PyTorch profiler integration", "url": "https://docs.pytorch.org/docs/main/accelerator/profiler.html"}]
    },
    {
        id: 'memory-bandwidth',
        whyItMatters: `Many modern AI systems are limited not by arithmetic throughput but by data movement. Large models, long contexts, KV-cache growth, embedding-heavy workloads, and irregular access patterns can all make the system memory-bound.

This metric is especially important for:
- LLM decoding (autoregressive generation)
- attention with large KV cache
- embedding / recommendation lookups
- sparse or irregular workloads
- multi-tenant inference under memory pressure`,
        formulas: `### Bandwidth
\`\`\`text
Bandwidth = Data Moved / Time
\`\`\`

### Bandwidth utilization
\`\`\`text
Bandwidth Utilization = Achieved Bandwidth / Peak Theoretical Bandwidth
\`\`\`

### Arithmetic intensity
A useful diagnostic concept:

\`\`\`text
Arithmetic Intensity = FLOPs / Bytes Moved
\`\`\`

Low arithmetic intensity often indicates memory-bound behavior.`,
        example: `Suppose a kernel reads/writes 1.2 TB of data in 0.010 seconds.

\`\`\`text
Achieved Bandwidth = 1.2 TB / 0.010 s = 120 TB/s
\`\`\`

If peak theoretical bandwidth of the device is 150 TB/s:

\`\`\`text
Bandwidth Utilization = 120 / 150 = 80%
\`\`\`

Now compare two kernels:

### Kernel A
- achieved bandwidth = 80% of peak
- SM utilization = moderate
- FLOP utilization = low

Likely interpretation: memory-bound.

### Kernel B
- achieved bandwidth = 25% of peak
- SM utilization = low
- many launch gaps

Likely interpretation: not saturating memory; scheduling or pipeline problem.`,
        goodTeamsAsk: ["Are we limited by DRAM / HBM bandwidth?", "Is KV-cache traffic dominating decode?", "Is cache locality poor?", "Are we overmoving activations or parameters?", "Would fusion, tiling, quantization, or layout changes reduce bytes moved?"],
        subMetrics: [],
        howToMeasure: `### GPU-level
- NVIDIA DCGM profiling metrics
- DCGM memory bandwidth diagnostics / NVBandwidth plugin

### Kernel-level
- Nsight Compute memory metrics, throughput, and stall reasons

### Architecture simulation / design-space exploration
- Timeloop and MAESTRO for accelerator memory hierarchy trade-offs
- gem5 / Ramulator2 for system and DRAM-oriented studies`,
        tools: ["**NVIDIA DCGM**", "**Nsight Compute**", "**Nsight Systems** (to correlate memory issues with timeline stalls)", "**Timeloop**", "**MAESTRO**", "**gem5**", "**Ramulator2**"],
        highSignal: ["high achieved bandwidth + modest compute -> memory-bound", "low bandwidth + low utilization -> starvation / orchestration issue", "high TTFT or decode latency with large context -> KV-cache memory pressure likely", "scaling fails even with more compute -> memory hierarchy or communication issue"],
        commonMistakes: ["optimizing FLOPs when the workload is byte-bound", "comparing bandwidth across different precisions without noting the difference", "assuming peak memory bandwidth is reachable for every kernel", "ignoring arithmetic intensity"],
        externalLinks: [{"text": "NVIDIA DCGM feature overview", "url": "https://docs.nvidia.com/datacenter/dcgm/latest/user-guide/feature-overview.html"}, {"text": "DCGM Memory Bandwidth plugin", "url": "https://docs.nvidia.com/datacenter/dcgm/latest/user-guide/diag-memory-bandwidth.html"}, {"text": "DCGM NVBandwidth plugin", "url": "https://docs.nvidia.com/datacenter/dcgm/latest/user-guide/diag-nvbandwidth-plugin.html"}, {"text": "Nsight Compute overview", "url": "https://docs.nvidia.com/nsight-compute/NsightCompute/index.html"}, {"text": "Nsight Compute profiling guide", "url": "https://docs.nvidia.com/nsight-compute/ProfilingGuide/index.html"}, {"text": "gem5 docs", "url": "https://www.gem5.org/documentation/"}, {"text": "Timeloop", "url": "https://timeloop.csail.mit.edu/"}, {"text": "MAESTRO", "url": "https://github.com/maestro-project/maestro"}, {"text": "Ramulator2", "url": "https://github.com/CMU-SAFARI/ramulator2"}]
    },
    {
        id: 'scaling-efficiency',
        whyItMatters: `Scaling efficiency tells you whether adding more GPUs or nodes actually produces proportional speedup. This is where many AI systems break: communication overhead, synchronization, pipeline bubbles, and memory traffic often erase the gains from extra hardware.

For teams building scalable AI systems, this metric decides whether the architecture is economically and operationally viable.`,
        formulas: `### Speedup
\`\`\`text
Speedup(N) = Performance with N devices / Performance with 1 device
\`\`\`

### Scaling efficiency
\`\`\`text
Scaling Efficiency(N) = Speedup(N) / N
\`\`\`

Equivalent percentage form:

\`\`\`text
Scaling Efficiency%(N) = 100 * Speedup(N) / N
\`\`\`

### Example with throughput
If one GPU gives 1,000 tokens/s and 8 GPUs give 6,000 tokens/s:

\`\`\`text
Speedup(8) = 6,000 / 1,000 = 6
Scaling Efficiency(8) = 6 / 8 = 0.75 = 75%
\`\`\`

### Communication overhead approximation
\`\`\`text
Communication Overhead
≈ 1 - (Useful Compute Time / Total Distributed Step Time)
\`\`\`

This is a simplification, but it is useful for intuition.`,
        example: `Training step times:

### 1 GPU
- step time = 200 ms

### 8 GPUs
- step time = 38 ms

Then:

\`\`\`text
Speedup(8) = 200 / 38 = 5.26
Scaling Efficiency(8) = 5.26 / 8 = 65.8%
\`\`\`

This means 34.2% of ideal scaling was lost to overheads such as:
- all-reduce
- synchronization
- data loading
- imbalance
- pipeline bubbles`,
        goodTeamsAsk: ["How much scaling efficiency do we lose at 2, 4, 8, 16, 64 GPUs?", "Is the overhead mostly communication, memory, or scheduler related?", "Is throughput/GPU falling too quickly?", "Is the topology (NVLink / PCIe / InfiniBand) the bottleneck?", "Would data parallel, tensor parallel, or pipeline parallel changes help?"],
        subMetrics: [],
        howToMeasure: `### Benchmark level
- MLPerf Training / MLPerf Inference result comparisons
- controlled cluster experiments

### Communication level
- NCCL tests for collective performance, latency, algorithm bandwidth, and bus bandwidth

### Runtime / timeline level
- Nsight Systems to observe synchronization, stream stalls, CPU orchestration gaps

### Cluster telemetry
- DCGM plus network telemetry to correlate GPU and interconnect behavior`,
        tools: ["**NCCL Tests**", "**Nsight Systems**", "**MLPerf Training**", "**MLPerf Inference**", "**NVIDIA DCGM**", "**PyTorch Profiler**", "**gem5 / architecture simulators** for future-design studies"],
        highSignal: ["good single-GPU performance, poor multi-GPU scaling -> communication / topology problem", "good 2-GPU scaling, poor 16-GPU scaling -> cross-node issue", "throughput/GPU drops with cluster size -> diminishing returns", "strong scaling bad, weak scaling acceptable -> problem size too small or communication dominant"],
        commonMistakes: ["reporting total cluster throughput without per-GPU normalization", "comparing scaling across different batch sizes or parallelism strategies", "ignoring topology differences", "measuring only collectives and not end-to-end step time"],
        externalLinks: [{"text": "MLCommons benchmarks overview", "url": "https://mlcommons.org/benchmarks/"}, {"text": "MLPerf Inference docs", "url": "https://docs.mlcommons.org/inference/index_gh/"}, {"text": "NCCL Tests repository", "url": "https://github.com/NVIDIA/nccl-tests"}, {"text": "NCCL Tests performance notes", "url": "https://github.com/NVIDIA/nccl-tests/blob/master/doc/PERFORMANCE.md"}, {"text": "Nsight Systems User Guide", "url": "https://docs.nvidia.com/nsight-systems/UserGuide/index.html"}, {"text": "NVIDIA DCGM feature overview", "url": "https://docs.nvidia.com/datacenter/dcgm/latest/user-guide/feature-overview.html"}, {"text": "PyTorch profiler integration", "url": "https://docs.pytorch.org/docs/main/accelerator/profiler.html"}]
    },
];
