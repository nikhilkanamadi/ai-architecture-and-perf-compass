"""
Pre-generated synthetic observation dataset for Signal Stack AI Architecture.
Covers common AI workload scenarios with full metric vectors.
"""

from .schemas import SyntheticObservation

SYNTHETIC_OBSERVATIONS: list[SyntheticObservation] = [
    # ── LLM Inference on A100 ──
    SyntheticObservation(
        id="obs-001", label="LLaMA-7B inference, A100, bs=1, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP16", batch_size=1, sequence_length=2048, num_gpus=1,
        metrics={"compute_utilization": 8.2, "memory_bandwidth_utilization": 45.3, "latency_p99": 12.1,
                 "throughput_tokens_per_sec": 169, "bytes_per_token": 1820, "kernel_launch_overhead": 3.1},
        comparability_tags=["single_accelerator", "interactive", "FP16", "kernel_level"]
    ),
    SyntheticObservation(
        id="obs-002", label="LLaMA-7B inference, A100, bs=32, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP16", batch_size=32, sequence_length=2048, num_gpus=1,
        metrics={"compute_utilization": 62.5, "memory_bandwidth_utilization": 78.1, "latency_p99": 45.8,
                 "throughput_tokens_per_sec": 1430, "bytes_per_token": 892, "kernel_launch_overhead": 1.2},
        comparability_tags=["single_accelerator", "offline", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-003", label="LLaMA-7B inference, A100, bs=128, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP16", batch_size=128, sequence_length=2048, num_gpus=1,
        metrics={"compute_utilization": 85.1, "memory_bandwidth_utilization": 92.4, "latency_p99": 152.3,
                 "throughput_tokens_per_sec": 1720, "bytes_per_token": 654, "kernel_launch_overhead": 0.4},
        comparability_tags=["single_accelerator", "offline", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-004", label="LLaMA-7B inference, A100, INT8, bs=32, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="INT8", batch_size=32, sequence_length=2048, num_gpus=1,
        metrics={"compute_utilization": 41.2, "memory_bandwidth_utilization": 52.6, "latency_p99": 28.3,
                 "throughput_tokens_per_sec": 2310, "bytes_per_token": 456, "kernel_launch_overhead": 1.4},
        comparability_tags=["single_accelerator", "offline", "INT8", "end_to_end"]
    ),

    # ── LLM Inference on H100 ──
    SyntheticObservation(
        id="obs-005", label="LLaMA-70B inference, H100, bs=1, seq=4096",
        evidence_type="simulator_output", workload="LLM inference", hardware="H100-80GB",
        precision="FP16", batch_size=1, sequence_length=4096, num_gpus=1,
        metrics={"compute_utilization": 5.6, "memory_bandwidth_utilization": 72.8, "latency_p99": 89.4,
                 "throughput_tokens_per_sec": 45, "bytes_per_token": 9800, "kernel_launch_overhead": 1.8},
        comparability_tags=["single_accelerator", "interactive", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-006", label="LLaMA-70B inference, H100x4, bs=8, seq=4096",
        evidence_type="simulator_output", workload="LLM inference", hardware="H100-80GB x4 NVLink",
        precision="FP16", batch_size=8, sequence_length=4096, num_gpus=4,
        metrics={"compute_utilization": 38.4, "memory_bandwidth_utilization": 65.2, "latency_p99": 42.1,
                 "throughput_tokens_per_sec": 780, "bytes_per_token": 4200, "kernel_launch_overhead": 0.9,
                 "interconnect_utilization": 35.2, "communication_time_fraction": 18.5},
        comparability_tags=["multi_accelerator", "interactive", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-007", label="LLaMA-70B inference, H100x8, bs=32, seq=4096",
        evidence_type="simulator_output", workload="LLM inference", hardware="H100-80GB x8 NVLink",
        precision="FP16", batch_size=32, sequence_length=4096, num_gpus=8,
        metrics={"compute_utilization": 52.1, "memory_bandwidth_utilization": 58.3, "latency_p99": 38.6,
                 "throughput_tokens_per_sec": 3400, "bytes_per_token": 3100, "kernel_launch_overhead": 0.5,
                 "interconnect_utilization": 48.7, "communication_time_fraction": 28.1},
        comparability_tags=["multi_accelerator", "offline", "FP16", "end_to_end"]
    ),

    # ── Long context ──
    SyntheticObservation(
        id="obs-008", label="LLaMA-7B inference, A100, bs=1, seq=16384",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP16", batch_size=1, sequence_length=16384, num_gpus=1,
        metrics={"compute_utilization": 12.4, "memory_bandwidth_utilization": 88.9, "latency_p99": 95.2,
                 "throughput_tokens_per_sec": 172, "bytes_per_token": 14200, "kernel_launch_overhead": 2.1},
        comparability_tags=["single_accelerator", "interactive", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-009", label="LLaMA-7B inference, A100, bs=1, seq=32768",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP16", batch_size=1, sequence_length=32768, num_gpus=1,
        metrics={"compute_utilization": 15.8, "memory_bandwidth_utilization": 96.5, "latency_p99": 210.7,
                 "throughput_tokens_per_sec": 155, "bytes_per_token": 28400, "kernel_launch_overhead": 1.9},
        comparability_tags=["single_accelerator", "interactive", "FP16", "end_to_end"]
    ),

    # ── Training workloads ──
    SyntheticObservation(
        id="obs-010", label="GPT-2 training, A100x1, bs=16, seq=1024",
        evidence_type="simulator_output", workload="LLM training", hardware="A100-80GB",
        precision="FP16", batch_size=16, sequence_length=1024, num_gpus=1,
        metrics={"compute_utilization": 72.3, "memory_bandwidth_utilization": 55.1, "latency_p99": 320.5,
                 "throughput_tokens_per_sec": 51200, "bytes_per_token": 380, "kernel_launch_overhead": 0.8},
        comparability_tags=["single_accelerator", "offline", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-011", label="GPT-2 training, A100x4, bs=64, seq=1024",
        evidence_type="simulator_output", workload="LLM training", hardware="A100-80GB x4 NVLink",
        precision="FP16", batch_size=64, sequence_length=1024, num_gpus=4,
        metrics={"compute_utilization": 68.1, "memory_bandwidth_utilization": 48.9, "latency_p99": 185.2,
                 "throughput_tokens_per_sec": 178000, "bytes_per_token": 310, "kernel_launch_overhead": 0.5,
                 "interconnect_utilization": 42.1, "communication_time_fraction": 22.3},
        comparability_tags=["multi_accelerator", "offline", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-012", label="LLaMA-7B training, H100x8, bs=32, seq=2048",
        evidence_type="simulator_output", workload="LLM training", hardware="H100-80GB x8 NVLink",
        precision="FP16", batch_size=32, sequence_length=2048, num_gpus=8,
        metrics={"compute_utilization": 78.5, "memory_bandwidth_utilization": 62.3, "latency_p99": 520.1,
                 "throughput_tokens_per_sec": 126000, "bytes_per_token": 420, "kernel_launch_overhead": 0.3,
                 "interconnect_utilization": 55.8, "communication_time_fraction": 31.4},
        comparability_tags=["multi_accelerator", "offline", "FP16", "end_to_end"]
    ),

    # ── Precision comparison set ──
    SyntheticObservation(
        id="obs-013", label="LLaMA-7B inference, A100, FP32, bs=8, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP32", batch_size=8, sequence_length=2048, num_gpus=1,
        metrics={"compute_utilization": 45.2, "memory_bandwidth_utilization": 89.5, "latency_p99": 68.4,
                 "throughput_tokens_per_sec": 240, "bytes_per_token": 3640, "kernel_launch_overhead": 1.5},
        comparability_tags=["single_accelerator", "offline", "FP32", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-014", label="LLaMA-7B inference, A100, FP16, bs=8, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP16", batch_size=8, sequence_length=2048, num_gpus=1,
        metrics={"compute_utilization": 32.1, "memory_bandwidth_utilization": 62.8, "latency_p99": 35.2,
                 "throughput_tokens_per_sec": 465, "bytes_per_token": 1820, "kernel_launch_overhead": 1.5},
        comparability_tags=["single_accelerator", "offline", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-015", label="LLaMA-7B inference, A100, INT8, bs=8, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="INT8", batch_size=8, sequence_length=2048, num_gpus=1,
        metrics={"compute_utilization": 18.9, "memory_bandwidth_utilization": 38.4, "latency_p99": 19.1,
                 "throughput_tokens_per_sec": 860, "bytes_per_token": 910, "kernel_launch_overhead": 1.6},
        comparability_tags=["single_accelerator", "offline", "INT8", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-016", label="LLaMA-7B inference, A100, INT4, bs=8, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="INT4", batch_size=8, sequence_length=2048, num_gpus=1,
        metrics={"compute_utilization": 10.5, "memory_bandwidth_utilization": 22.1, "latency_p99": 12.8,
                 "throughput_tokens_per_sec": 1280, "bytes_per_token": 455, "kernel_launch_overhead": 1.7},
        comparability_tags=["single_accelerator", "offline", "INT4", "end_to_end"]
    ),

    # ── Scale-up comparison ──
    SyntheticObservation(
        id="obs-017", label="LLaMA-70B inference, H100x2, bs=16, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="H100-80GB x2 NVLink",
        precision="FP16", batch_size=16, sequence_length=2048, num_gpus=2,
        metrics={"compute_utilization": 42.8, "memory_bandwidth_utilization": 71.5, "latency_p99": 52.3,
                 "throughput_tokens_per_sec": 625, "bytes_per_token": 5200, "kernel_launch_overhead": 0.7,
                 "interconnect_utilization": 22.1, "communication_time_fraction": 12.4},
        comparability_tags=["multi_accelerator", "offline", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-018", label="LLaMA-70B inference, H100x4, bs=16, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="H100-80GB x4 NVLink",
        precision="FP16", batch_size=16, sequence_length=2048, num_gpus=4,
        metrics={"compute_utilization": 48.2, "memory_bandwidth_utilization": 58.9, "latency_p99": 35.8,
                 "throughput_tokens_per_sec": 1450, "bytes_per_token": 3800, "kernel_launch_overhead": 0.5,
                 "interconnect_utilization": 38.5, "communication_time_fraction": 20.1},
        comparability_tags=["multi_accelerator", "offline", "FP16", "end_to_end"]
    ),
    SyntheticObservation(
        id="obs-019", label="LLaMA-70B inference, H100x8, bs=16, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="H100-80GB x8 NVLink",
        precision="FP16", batch_size=16, sequence_length=2048, num_gpus=8,
        metrics={"compute_utilization": 51.5, "memory_bandwidth_utilization": 45.2, "latency_p99": 28.1,
                 "throughput_tokens_per_sec": 2850, "bytes_per_token": 2900, "kernel_launch_overhead": 0.3,
                 "interconnect_utilization": 52.8, "communication_time_fraction": 32.5},
        comparability_tags=["multi_accelerator", "offline", "FP16", "end_to_end"]
    ),

    # ── Accelerator design exploration (simulated) ──
    SyntheticObservation(
        id="obs-020", label="Custom accelerator, Timeloop model, ResNet-50",
        evidence_type="simulator_output", workload="CNN inference", hardware="Custom ASIC (modeled)",
        precision="INT8", batch_size=1, sequence_length=224, num_gpus=1,
        metrics={"compute_utilization": 82.3, "memory_bandwidth_utilization": 34.5, "latency_p99": 2.1,
                 "throughput_tokens_per_sec": 4760, "bytes_per_token": 120, "kernel_launch_overhead": 0.0},
        comparability_tags=["single_accelerator", "offline", "INT8", "kernel_level", "simulated"]
    ),

    # ── Batch size sweep (for visualization) ──
    *[SyntheticObservation(
        id=f"obs-{21+i:03d}", label=f"LLaMA-7B inference, A100, bs={bs}, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP16", batch_size=bs, sequence_length=2048, num_gpus=1,
        metrics={
            "compute_utilization": min(5 + bs * 0.65, 95),
            "memory_bandwidth_utilization": min(30 + bs * 0.5, 98),
            "latency_p99": 8 + bs * 1.2,
            "throughput_tokens_per_sec": min(80 + bs * 55, 2200),
            "bytes_per_token": max(2000 - bs * 8, 400),
            "kernel_launch_overhead": max(4.0 - bs * 0.02, 0.2),
        },
        comparability_tags=["single_accelerator", "offline", "FP16", "end_to_end"]
    ) for i, bs in enumerate([1, 2, 4, 8, 16, 32, 64, 128, 256, 512])],

    # ── Sequence length sweep ──
    *[SyntheticObservation(
        id=f"obs-{31+i:03d}", label=f"LLaMA-7B inference, A100, bs=8, seq={sl}",
        evidence_type="simulator_output", workload="LLM inference", hardware="A100-80GB",
        precision="FP16", batch_size=8, sequence_length=sl, num_gpus=1,
        metrics={
            "compute_utilization": min(15 + sl * 0.003, 90),
            "memory_bandwidth_utilization": min(25 + sl * 0.004, 98),
            "latency_p99": 10 + sl * 0.008,
            "throughput_tokens_per_sec": max(1200 - sl * 0.04, 100),
            "bytes_per_token": 400 + sl * 0.8,
            "kernel_launch_overhead": 1.5,
        },
        comparability_tags=["single_accelerator", "offline", "FP16", "end_to_end"]
    ) for i, sl in enumerate([128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768])],

    # ── GPU count sweep ──
    *[SyntheticObservation(
        id=f"obs-{40+i:03d}", label=f"LLaMA-70B inference, H100x{ng}, bs=16, seq=2048",
        evidence_type="simulator_output", workload="LLM inference", hardware=f"H100-80GB x{ng}",
        precision="FP16", batch_size=16, sequence_length=2048, num_gpus=ng,
        metrics={
            "compute_utilization": min(25 + ng * 4, 75),
            "memory_bandwidth_utilization": max(85 - ng * 5, 30),
            "latency_p99": max(120 - ng * 12, 15),
            "throughput_tokens_per_sec": min(200 + ng * 350, 3500),
            "bytes_per_token": max(6000 - ng * 400, 1500),
            "kernel_launch_overhead": max(1.5 - ng * 0.1, 0.2),
            "interconnect_utilization": min(ng * 8, 70) if ng > 1 else 0,
            "communication_time_fraction": min(ng * 5, 45) if ng > 1 else 0,
        },
        comparability_tags=["multi_accelerator" if ng > 1 else "single_accelerator", "offline", "FP16", "end_to_end"]
    ) for i, ng in enumerate([1, 2, 4, 8, 16, 32, 64])],
]
