from .schemas import ToolInfo

MOCK_TOOLS = {
    "nsight_systems": ToolInfo(
        id="nsight_systems",
        name="Nsight Systems",
        category="Profiler",
        best_for=["CPU/GPU interaction and gaps", "trace-derived orchestration insight"],
        weak_for=["hypothetical future-architecture prediction"]
    ),
    "timeloop": ToolInfo(
        id="timeloop",
        name="Timeloop / Accelergy",
        category="Modeling",
        best_for=["mapping, reuse, cycles, energy, area-style design exploration"],
        weak_for=["software/runtime launch bottlenecks"]
    ),
    "gem5": ToolInfo(
        id="gem5",
        name="gem5",
        category="Simulator",
        best_for=["full-system architectural statistics", "cache/memory/system exploration"],
        weak_for=["fast accelerator mapping trade-offs"]
    ),
    "ramulator2": ToolInfo(
        id="ramulator",
        name="Ramulator2",
        category="Simulator",
        best_for=["detailed DRAM and memory-system behavior"],
        weak_for=["end-to-end workload latency"]
    ),
    "mlperf": ToolInfo(
        id="mlperf",
        name="MLPerf Metadata",
        category="Benchmark",
        best_for=["standard benchmark definitions", "public result comparison"],
        weak_for=["workload-specific production conclusions"]
    )
}
