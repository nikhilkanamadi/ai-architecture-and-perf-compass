from pydantic import BaseModel, Field
from typing import List, Optional, Dict

class Scenario(BaseModel):
    workload_type: str = Field(..., description="e.g., 'LLM inference'")
    hardware_type: str = Field(..., description="e.g., 'NVIDIA GPU cluster'")
    goal: str = Field(..., description="e.g., 'diagnose bottleneck'")
    suspected_issue: Optional[str] = Field(None, description="e.g., 'low utilization'")
    latency_or_throughput: str = Field(..., description="'latency' or 'throughput'")
    environment: str = Field(..., description="e.g., 'real hardware' or 'simulation'")

class ToolRecommendation(BaseModel):
    name: str
    score: float
    reason: str

class BottleneckRecommendation(BaseModel):
    name: str
    confidence: float

class InsightMemo(BaseModel):
    primary_bottleneck: BottleneckRecommendation
    recommended_tools: List[ToolRecommendation]
    recommended_experiments: List[str]
    blind_spots: List[str]

class ToolInfo(BaseModel):
    id: str
    name: str
    category: str
    best_for: List[str]
    weak_for: List[str]

# ── Phase 2: Simulation Engine Models ──

class SimulationParams(BaseModel):
    batch_size: int = Field(32, ge=1, le=512, description="Batch size for inference/training")
    sequence_length: int = Field(2048, ge=128, le=32768, description="Sequence length (tokens)")
    model_size_b: float = Field(7.0, ge=0.1, le=500.0, description="Model size in billions of parameters")
    precision: str = Field("FP16", description="FP32, FP16, INT8, or INT4")
    num_gpus: int = Field(1, ge=1, le=64, description="Number of GPUs")
    gpu_peak_tflops: float = Field(312.0, description="Peak GPU TFLOPS (e.g. A100=312 FP16)")
    gpu_memory_bw_tbps: float = Field(2.0, description="GPU HBM bandwidth in TB/s (e.g. A100=2.0)")
    interconnect_bw_gbps: float = Field(600.0, description="Inter-GPU bandwidth in GB/s (e.g. NVLink=600)")
    workload_type: str = Field("inference", description="'inference' or 'training'")

class MetricResult(BaseModel):
    name: str
    value: float
    unit: str
    higher_is_better: bool
    description: str
    what_it_means: str
    what_it_does_not_mean: str
    check_next: str

class BottleneckScore(BaseModel):
    name: str
    confidence: float
    supporting_signals: List[str]
    contradicting_signals: List[str]

class SimulationResult(BaseModel):
    params: SimulationParams
    metrics: List[MetricResult]
    bottlenecks: List[BottleneckScore]
    recommended_tools: List[ToolRecommendation]
    recommended_experiments: List[str]
    blind_spots: List[str]

class SyntheticObservation(BaseModel):
    id: str
    label: str
    evidence_type: str
    workload: str
    hardware: str
    precision: str
    batch_size: int
    sequence_length: int
    num_gpus: int
    metrics: Dict[str, float]
    comparability_tags: List[str]

class CompareResult(BaseModel):
    run_a: SimulationResult
    run_b: SimulationResult
    metric_deltas: Dict[str, float]
    bottleneck_shifts: List[str]
    comparability_warnings: List[str]

