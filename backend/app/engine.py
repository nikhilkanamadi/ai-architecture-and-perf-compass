from .schemas import Scenario, InsightMemo, BottleneckRecommendation, ToolRecommendation

def generate_insight_memo(scenario: Scenario) -> InsightMemo:
    # 1. Evaluate Bottlenecks
    # Rule 1 from docs: utilization or gaps -> orchestration, nsys
    # Rule 2 from docs: redesign/dataflow -> timeloop, mapping/reuse
    # Rule 3 from docs: memory -> bandwidth, ramulator
    # MOCK LOGIC for MVP to demonstrate the flows

    bottleneck = BottleneckRecommendation(name="unknown", confidence=0.0)
    tools = []
    experiments = []
    blind_spots = []

    issue = str(scenario.suspected_issue).lower()

    if scenario.environment == "real hardware" and "utilization" in issue:
        bottleneck = BottleneckRecommendation(name="orchestration / launch overhead", confidence=0.85)
        tools = [
            ToolRecommendation(name="Nsight Systems", score=0.95, reason="Best first step for real timeline and orchestration evidence")
        ]
        experiments = [
            "Profile request-size and batch-size sweeps to measure kernel sizes",
            "Evaluate host-to-device synchronization gaps"
        ]
        blind_spots = [
            "Cannot predict hypothetical future-architecture performance",
            "Does not model memory subsystem structural limits"
        ]

    elif scenario.environment == "real hardware" and "bandwidth" in issue:
        bottleneck = BottleneckRecommendation(name="memory_bandwidth_pressure", confidence=0.80)
        tools = [
            ToolRecommendation(name="Nsight Systems", score=0.90, reason="Measure achieved memory bandwidth vs peak"),
            ToolRecommendation(name="Timeloop", score=0.60, reason="If architecture changes are needed, use for dataflow reuse modeling")
        ]
        experiments = [
            "Check achieved bandwidth vs theoretical peak limit",
            "Vary sequence length to measure impact of KV cache on bytes/token"
        ]
        blind_spots = [
            "Off-chip network congestion in multi-node setups"
        ]

    elif scenario.environment == "simulation" or "redesign" in issue or "dataflow" in issue:
        bottleneck = BottleneckRecommendation(name="mapping / dataflow inefficiency", confidence=0.75)
        tools = [
            ToolRecommendation(name="Timeloop / Accelergy", score=0.95, reason="Standard for architecture-level mapping and energy estimation"),
            ToolRecommendation(name="Ramulator2", score=0.80, reason="Needed for detailed DRAM contention analysis")
        ]
        experiments = [
            "Explore alternate tensor dimensions to maximize spatial reuse",
            "Model buffer hierarchy sizing impacts"
        ]
        blind_spots = [
            "Does not account for real software execution overheads or non-deterministic OS/network behavior",
            "Requires high-fidelity hardware configuration inputs"
        ]

    else:
        # Fallback
        bottleneck = BottleneckRecommendation(name="compute saturation (generic)", confidence=0.50)
        tools = [
            ToolRecommendation(name="gem5", score=0.70, reason="Detailed cycle-level analysis for cache hierarchies and core pipelines"),
            ToolRecommendation(name="MLPerf Metadata", score=0.65, reason="Check against existing public benchmark comparability rules")
        ]
        experiments = ["Check precision formats", "Compare to baseline benchmarks"]
        blind_spots = ["Insufficient constraints provided to narrow the bottleneck search"]

    return InsightMemo(
        primary_bottleneck=bottleneck,
        recommended_tools=tools,
        recommended_experiments=experiments,
        blind_spots=blind_spots
    )
