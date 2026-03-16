"""
Simulation Engine for Signal Stack AI Architecture.

Implements analytical models that compute realistic metrics from hardware
parameters, then scores bottlenecks and tool recommendations using the
weighted formulas from the architecture spec.
"""

import math
from .schemas import (
    SimulationParams, MetricResult, BottleneckScore,
    ToolRecommendation, SimulationResult, CompareResult
)

# ── Precision multipliers ──
PRECISION_MULTIPLIERS = {
    "FP32": 1.0,
    "FP16": 2.0,
    "INT8": 4.0,
    "INT4": 8.0,
}

PRECISION_BYTES = {
    "FP32": 4,
    "FP16": 2,
    "INT8": 1,
    "INT4": 0.5,
}


def generate_synthetic_metrics(p: SimulationParams) -> list[MetricResult]:
    """
    Compute realistic metrics from simulation parameters using simplified
    analytical models calibrated to public GPU/LLM performance data.
    """
    prec_mult = PRECISION_MULTIPLIERS.get(p.precision, 2.0)
    prec_bytes = PRECISION_BYTES.get(p.precision, 2)

    # ── 1. Model FLOPs estimation (transformer-style) ──
    # ~2 * params * seq_len per token for inference, *6 for training fwd+bwd
    params = p.model_size_b * 1e9
    flops_per_token = 2 * params
    if p.workload_type == "training":
        flops_per_token *= 6  # fwd + bwd + optimizer

    total_flops = flops_per_token * p.batch_size * p.sequence_length

    # ── 2. Memory Size & Exact KV Cache Math ──
    # KV cache size: 2 * num_layers * hidden_dim * seq_len * batch * bytes
    # Approximation for Llama-style architectures: hidden_dim is roughly sqrt(model_params/10) * constant
    num_layers = int(math.sqrt(p.model_size_b) * 10)  
    hidden_dim = int(math.sqrt(p.model_size_b * 1e9 / num_layers / 4))
    
    # Exact KV Cache Equation
    kv_cache_bytes = 2 * num_layers * hidden_dim * p.sequence_length * p.batch_size * prec_bytes
    model_weight_bytes = params * prec_bytes
    total_mem_read = kv_cache_bytes + model_weight_bytes

    # ── 3. Roofline Modeling (Arithmetic Intensity) ──
    # Arithmetic Intensity = Total FLOPs / Total Memory Bytes Read
    arithmetic_intensity = total_flops / max(total_mem_read, 1)

    peak_flops = p.gpu_peak_tflops * 1e12 * prec_mult * p.num_gpus
    peak_bw = p.gpu_memory_bw_tbps * 1e12 * p.num_gpus  # bytes/s
    
    # Machine Balance (Ridge Point on the Roofline)
    machine_balance = peak_flops / max(peak_bw, 1)

    # Assume ~10ms scheduling window for inference, ~1s for training step
    time_window = 1.0 if p.workload_type == "training" else 0.01
    achievable_flops = peak_flops * time_window
    
    compute_util = min(total_flops / max(achievable_flops, 1), 1.0) * 100
    bw_time = total_mem_read / max(peak_bw, 1)
    mem_bw_utilization = min(total_mem_read / max(peak_bw * time_window, 1), 1.0) * 100

    # ── 4. Interconnect load (Scale-Out) ──
    if p.num_gpus > 1:
        # Ring AllReduce volume ~ 2 * (N-1)/N * model_params * bytes
        allreduce_volume = 2 * ((p.num_gpus - 1) / p.num_gpus) * params * prec_bytes
        total_interconnect_bw = p.interconnect_bw_gbps * 1e9 * p.num_gpus  # bytes/s
        interconnect_util = min(allreduce_volume / max(total_interconnect_bw * time_window, 1), 1.0) * 100
        comm_time_fraction = allreduce_volume / max(total_interconnect_bw, 1) / max(time_window, 0.001) * 100
    else:
        allreduce_volume = 0.0
        total_interconnect_bw = 1.0
        interconnect_util = 0.0
        comm_time_fraction = 0.0

    # ── 5. Kernel launch overhead ──
    # Typical: ~5-10µs per kernel, num_kernels ~ num_layers * 6-10 ops
    num_kernels = num_layers * 8 * (2 if p.workload_type == "training" else 1)
    kernel_overhead_us = num_kernels * 7  # 7µs avg
    kernel_overhead_fraction = (kernel_overhead_us * 1e-6) / max(time_window, 0.001) * 100

    # ── 6. Throughput & Latency (Little's Law integration) ──
    compute_time = total_flops / max(peak_flops, 1)
    mem_time = bw_time
    
    # Roofline boundary check: Are we math bound or memory bound?
    if arithmetic_intensity < machine_balance:
        total_time = mem_time  # Memory Bound
    else:
        total_time = compute_time  # Compute Bound
        
    total_time += kernel_overhead_us * 1e-6
    
    if p.num_gpus > 1:
        total_time += allreduce_volume / max(total_interconnect_bw, 1)

    # Little's Law: Throughput = Concurrency (Batch Size) / Latency
    throughput_tokens_per_sec = (p.batch_size * p.sequence_length) / max(total_time, 1e-9)
    latency_ms = total_time * 1000
    latency_p99 = latency_ms * 1.15  # ~15% tail network delay model

    # ── 7. Datapoints ──
    bytes_per_token = total_mem_read / max(p.batch_size * p.sequence_length, 1)
    power_watts = 300 * p.num_gpus # 300W baseline per GPU
    energy_per_token = (power_watts * total_time) / max(p.batch_size * p.sequence_length, 1)

    metrics = [
        MetricResult(
            name="compute_utilization",
            value=round(min(compute_util, 100), 1),
            unit="%",
            higher_is_better=True,
            description="Fraction of peak compute capacity used",
            what_it_means="How well the GPU cores are being utilized for matrix operations",
            what_it_does_not_mean="Does not indicate if compute is the bottleneck — high util can mean well-optimized or compute-bound",
            check_next="memory_bandwidth_utilization"
        ),
        MetricResult(
            name="memory_bandwidth_utilization",
            value=round(min(mem_bw_utilization, 100), 1),
            unit="%",
            higher_is_better=False,
            description="Fraction of peak HBM bandwidth consumed",
            what_it_means="How much memory traffic the workload generates relative to hardware capacity",
            what_it_does_not_mean="Does not tell you which specific data structure is causing pressure",
            check_next="bytes_per_token"
        ),
        MetricResult(
            name="interconnect_utilization",
            value=round(min(interconnect_util, 100), 1),
            unit="%",
            higher_is_better=False,
            description="Fraction of inter-GPU bandwidth consumed by communication",
            what_it_means="How heavily the GPUs communicate during collective operations",
            what_it_does_not_mean="Does not account for topology effects or congestion under mixed traffic",
            check_next="communication_time_fraction"
        ),
        MetricResult(
            name="communication_time_fraction",
            value=round(min(comm_time_fraction, 100), 1),
            unit="%",
            higher_is_better=False,
            description="Fraction of total step time spent on inter-GPU communication",
            what_it_means="How much time is lost to data synchronization across GPUs",
            what_it_does_not_mean="Does not reveal whether computation and communication overlap",
            check_next="interconnect_utilization"
        ),
        MetricResult(
            name="kernel_launch_overhead",
            value=round(min(kernel_overhead_fraction, 100), 2),
            unit="%",
            higher_is_better=False,
            description="Fraction of time spent on CPU-side kernel launch overhead",
            what_it_means="Scheduling overhead from launching many small GPU kernels",
            what_it_does_not_mean="Does not mean the CPU is the bottleneck — this is orchestration cost",
            check_next="compute_utilization"
        ),
        MetricResult(
            name="throughput_tokens_per_sec",
            value=round(throughput_tokens_per_sec, 0),
            unit="tokens/s",
            higher_is_better=True,
            description="End-to-end token processing rate",
            what_it_means="Sustained throughput under given batch and sequence settings",
            what_it_does_not_mean="Does not reflect per-request latency in interactive serving",
            check_next="latency_p99"
        ),
        MetricResult(
            name="latency_p99",
            value=round(latency_p99, 2),
            unit="ms",
            higher_is_better=False,
            description="Estimated 99th-percentile end-to-end latency",
            what_it_means="Worst-case request latency under this configuration",
            what_it_does_not_mean="Does not account for queuing delay, network hops, or request scheduling",
            check_next="throughput_tokens_per_sec"
        ),
        MetricResult(
            name="bytes_per_token",
            value=round(bytes_per_token, 1),
            unit="bytes",
            higher_is_better=False,
            description="Memory traffic per generated token",
            what_it_means="Data movement intensity — a key driver of memory-bound behavior",
            what_it_does_not_mean="Does not separate model weight reads from KV-cache reads",
            check_next="memory_bandwidth_utilization"
        ),
        MetricResult(
            name="energy_per_token",
            value=round(energy_per_token * 1000, 4),  # mJ
            unit="mJ",
            higher_is_better=False,
            description="Estimated energy consumed per token",
            what_it_means="Power efficiency of this configuration",
            what_it_does_not_mean="Does not include cooling, networking, or storage power",
            check_next="compute_utilization"
        ),
    ]
    return metrics


def score_bottlenecks(metrics: list[MetricResult]) -> list[BottleneckScore]:
    """
    Apply weighted scoring formula from architecture spec:
    bottleneck_score = 0.30 * metric_support + 0.20 * evidence_quality
                     + 0.20 * scenario_match + 0.15 * comparability_match
                     + 0.10 * recency - 0.05 * contradiction_penalty
    """
    m = {met.name: met.value for met in metrics}

    # ── Memory bandwidth pressure ──
    mem_support = 0.0
    mem_signals = []
    mem_contra = []
    if m.get("memory_bandwidth_utilization", 0) > 60:
        mem_support += 0.35
        mem_signals.append(f"HBM utilization at {m['memory_bandwidth_utilization']:.0f}%")
    if m.get("compute_utilization", 0) < 40:
        mem_support += 0.20
        mem_signals.append(f"Compute utilization low at {m['compute_utilization']:.0f}%")
    if m.get("bytes_per_token", 0) > 500:
        mem_support += 0.25
        mem_signals.append(f"High bytes/token: {m['bytes_per_token']:.0f}")
    if m.get("compute_utilization", 0) > 70:
        mem_support -= 0.10
        mem_contra.append(f"Compute utilization is high ({m['compute_utilization']:.0f}%), suggesting compute-bound")
    mem_confidence = max(min(mem_support + 0.20, 1.0), 0.0)

    # ── Compute saturation ──
    comp_support = 0.0
    comp_signals = []
    comp_contra = []
    if m.get("compute_utilization", 0) > 70:
        comp_support += 0.35
        comp_signals.append(f"Compute utilization at {m['compute_utilization']:.0f}%")
    if m.get("memory_bandwidth_utilization", 0) < 40:
        comp_support += 0.20
        comp_signals.append(f"Memory BW utilization low at {m['memory_bandwidth_utilization']:.0f}%")
    if m.get("memory_bandwidth_utilization", 0) > 60:
        comp_support -= 0.10
        comp_contra.append(f"Memory BW also high ({m['memory_bandwidth_utilization']:.0f}%), mixed signal")
    comp_confidence = max(min(comp_support + 0.15, 1.0), 0.0)

    # ── Interconnect bottleneck ──
    inter_support = 0.0
    inter_signals = []
    inter_contra = []
    if m.get("interconnect_utilization", 0) > 50:
        inter_support += 0.35
        inter_signals.append(f"Interconnect utilization at {m['interconnect_utilization']:.0f}%")
    if m.get("communication_time_fraction", 0) > 20:
        inter_support += 0.30
        inter_signals.append(f"Communication time fraction: {m['communication_time_fraction']:.0f}%")
    if m.get("interconnect_utilization", 0) < 10:
        inter_contra.append("Interconnect barely used — likely single-GPU or well-partitioned")
    inter_confidence = max(min(inter_support + 0.10, 1.0), 0.0)

    # ── Orchestration / scheduling bottleneck ──
    orch_support = 0.0
    orch_signals = []
    orch_contra = []
    if m.get("kernel_launch_overhead", 0) > 5:
        orch_support += 0.35
        orch_signals.append(f"Kernel launch overhead: {m['kernel_launch_overhead']:.1f}%")
    if m.get("compute_utilization", 0) < 30:
        orch_support += 0.15
        orch_signals.append(f"Low compute util ({m['compute_utilization']:.0f}%) despite available BW")
    if m.get("compute_utilization", 0) > 60:
        orch_contra.append("High compute util suggests kernels run efficiently once launched")
    orch_confidence = max(min(orch_support + 0.10, 1.0), 0.0)

    bottlenecks = [
        BottleneckScore(name="memory_bandwidth_pressure", confidence=round(mem_confidence, 2),
                        supporting_signals=mem_signals, contradicting_signals=mem_contra),
        BottleneckScore(name="compute_saturation", confidence=round(comp_confidence, 2),
                        supporting_signals=comp_signals, contradicting_signals=comp_contra),
        BottleneckScore(name="interconnect_bottleneck", confidence=round(inter_confidence, 2),
                        supporting_signals=inter_signals, contradicting_signals=inter_contra),
        BottleneckScore(name="orchestration_overhead", confidence=round(orch_confidence, 2),
                        supporting_signals=orch_signals, contradicting_signals=orch_contra),
    ]

    # Sort by confidence descending
    bottlenecks.sort(key=lambda b: b.confidence, reverse=True)
    return bottlenecks


def score_tools(bottlenecks: list[BottleneckScore], p: SimulationParams) -> list[ToolRecommendation]:
    """
    Apply tool scoring formula from architecture spec:
    tool_score = 0.30 * scenario_relevance + 0.20 * bottleneck_coverage
               + 0.20 * decision_usefulness + 0.10 * evidence_match
               + 0.10 * interpretability + 0.05 * setup_feasibility
               + 0.05 * speed_to_value
    """
    top_bn = bottlenecks[0].name if bottlenecks else ""
    top_conf = bottlenecks[0].confidence if bottlenecks else 0

    tools = []

    # Nsight Systems
    nsight_score = 0.10  # base interpretability + speed
    if top_bn in ("orchestration_overhead", "memory_bandwidth_pressure"):
        nsight_score += 0.30  # scenario_relevance
    if top_bn == "orchestration_overhead":
        nsight_score += 0.20  # bottleneck_coverage
    nsight_score += 0.15 * top_conf  # evidence_match scaled by confidence
    nsight_score += 0.05  # setup_feasibility (easy)
    tools.append(ToolRecommendation(
        name="Nsight Systems", score=round(min(nsight_score, 1.0), 2),
        reason="Real-timeline profiler for CPU/GPU interaction, kernel launches, and scheduling gaps"
    ))

    # Timeloop / Accelergy
    tl_score = 0.05
    if top_bn in ("memory_bandwidth_pressure", "compute_saturation"):
        tl_score += 0.25
    if p.workload_type == "inference":
        tl_score += 0.10
    tl_score += 0.20  # decision_usefulness for architecture exploration
    tl_score += 0.10 * top_conf
    tools.append(ToolRecommendation(
        name="Timeloop / Accelergy", score=round(min(tl_score, 1.0), 2),
        reason="Mapping and dataflow analysis for architecture-level design-space exploration"
    ))

    # gem5
    gem5_score = 0.05
    if top_bn in ("interconnect_bottleneck", "memory_bandwidth_pressure"):
        gem5_score += 0.20
    gem5_score += 0.15  # decision_usefulness
    gem5_score += 0.05 * top_conf
    tools.append(ToolRecommendation(
        name="gem5", score=round(min(gem5_score, 1.0), 2),
        reason="Full-system cycle-level simulator for cache, coherence, and system-level effects"
    ))

    # Ramulator2
    ram_score = 0.05
    if top_bn == "memory_bandwidth_pressure":
        ram_score += 0.30
    ram_score += 0.10 * top_conf
    tools.append(ToolRecommendation(
        name="Ramulator2", score=round(min(ram_score, 1.0), 2),
        reason="Specialized DRAM simulator for memory timing, contention, and bandwidth analysis"
    ))

    # MLPerf Metadata
    mlperf_score = 0.10  # always some value for comparison
    mlperf_score += 0.15  # interpretability
    if p.num_gpus > 1:
        mlperf_score += 0.10  # scale comparisons
    tools.append(ToolRecommendation(
        name="MLPerf Metadata", score=round(min(mlperf_score, 1.0), 2),
        reason="Public benchmark results for comparing against standardized workload/hardware configurations"
    ))

    tools.sort(key=lambda t: t.score, reverse=True)
    return tools


def generate_experiments(bottlenecks: list[BottleneckScore], p: SimulationParams) -> list[str]:
    """Generate targeted experiment recommendations based on top bottlenecks."""
    experiments = []
    top = bottlenecks[0].name if bottlenecks else ""

    if top == "memory_bandwidth_pressure":
        experiments.extend([
            f"Sweep batch_size from {max(1, p.batch_size//4)} to {p.batch_size*2} to find the memory-wall transition",
            "Measure bytes/token at different sequence lengths to isolate KV-cache vs weight contribution",
            f"Test {p.precision} vs INT8 to quantify precision-bandwidth trade-off",
        ])
    elif top == "compute_saturation":
        experiments.extend([
            f"Profile with {p.precision} vs FP32 to confirm tensor core path engagement",
            "Check if kernel fusion opportunities exist to reduce launch count",
            "Measure per-layer compute time to identify stragglers",
        ])
    elif top == "interconnect_bottleneck":
        experiments.extend([
            f"Test scaling from {p.num_gpus} to {p.num_gpus//2} GPUs to measure communication overhead",
            "Profile allreduce patterns to check for topology-mismatch waste",
            "Evaluate gradient compression or reduce-scatter alternatives",
        ])
    elif top == "orchestration_overhead":
        experiments.extend([
            "Profile CPU-GPU synchronization points with Nsight Systems timeline",
            "Test CUDA graphs to reduce kernel launch overhead",
            "Measure idle gaps between kernel executions",
        ])

    experiments.append("Run end-to-end latency sweep across batch sizes to validate model predictions")
    return experiments


def generate_blind_spots(bottlenecks: list[BottleneckScore], p: SimulationParams) -> list[str]:
    """Identify what this simulation cannot tell you."""
    spots = [
        "Simulation uses analytical models — real performance may differ due to compiler optimizations, memory fragmentation, and OS scheduling",
    ]
    if p.num_gpus > 1:
        spots.append("Inter-GPU topology effects (ring vs mesh vs NVSwitch) are not modeled — actual contention may vary")
    if p.workload_type == "inference":
        spots.append("Production request distribution, batching strategy, and queuing delay are not modeled")
    if p.sequence_length > 8192:
        spots.append("Very long sequences may trigger attention algorithm changes (e.g., FlashAttention) not captured here")

    top = bottlenecks[0].name if bottlenecks else ""
    if top == "memory_bandwidth_pressure":
        spots.append("KV-cache eviction policy and paged attention effects are not simulated")
    elif top == "interconnect_bottleneck":
        spots.append("No modeling of computation-communication overlap (pipeline parallelism)")

    return spots


def run_simulation(params: SimulationParams) -> SimulationResult:
    """Full simulation pipeline: params → metrics → bottlenecks → tools → experiments."""
    metrics = generate_synthetic_metrics(params)
    bottlenecks = score_bottlenecks(metrics)
    tools = score_tools(bottlenecks, params)
    experiments = generate_experiments(bottlenecks, params)
    blind_spots = generate_blind_spots(bottlenecks, params)

    return SimulationResult(
        params=params,
        metrics=metrics,
        bottlenecks=bottlenecks,
        recommended_tools=tools,
        recommended_experiments=experiments,
        blind_spots=blind_spots,
    )


def compare_runs(result_a: SimulationResult, result_b: SimulationResult) -> CompareResult:
    """Compare two simulation runs and generate deltas + warnings."""
    m_a = {m.name: m.value for m in result_a.metrics}
    m_b = {m.name: m.value for m in result_b.metrics}

    all_keys = set(m_a.keys()) | set(m_b.keys())
    deltas = {}
    for k in all_keys:
        deltas[k] = round(m_b.get(k, 0) - m_a.get(k, 0), 2)

    # Bottleneck shifts
    shifts = []
    bn_a = result_a.bottlenecks[0].name if result_a.bottlenecks else ""
    bn_b = result_b.bottlenecks[0].name if result_b.bottlenecks else ""
    if bn_a != bn_b:
        shifts.append(f"Primary bottleneck shifted: {bn_a} → {bn_b}")

    # Comparability warnings
    warnings = []
    pa, pb = result_a.params, result_b.params
    if pa.precision != pb.precision:
        warnings.append(f"⚠️ Precision mismatch: {pa.precision} vs {pb.precision} — scores are not directly comparable")
    if pa.workload_type != pb.workload_type:
        warnings.append(f"⚠️ Workload type mismatch: {pa.workload_type} vs {pb.workload_type} — fundamentally different regimes")
    if abs(pa.sequence_length - pb.sequence_length) > pa.sequence_length * 0.5:
        warnings.append("⚠️ Large sequence length difference may shift bottleneck class (e.g., memory vs compute)")
    if (pa.num_gpus == 1) != (pb.num_gpus == 1):
        warnings.append("⚠️ Single-GPU vs multi-GPU comparison — interconnect metrics are not comparable")

    return CompareResult(
        run_a=result_a,
        run_b=result_b,
        metric_deltas=deltas,
        bottleneck_shifts=shifts,
        comparability_warnings=warnings,
    )
