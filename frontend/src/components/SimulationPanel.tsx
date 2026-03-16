import React, { useState, useCallback } from "react"
import axios from "axios"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Loader2, Cpu, HardDrive, Network, Zap, AlertTriangle, CheckCircle2, FlaskConical } from "lucide-react"
import MetricCard from "./MetricCard"
import { API_BASE_URL } from "@/config"

interface MetricResult {
    name: string; value: number; unit: string; higher_is_better: boolean;
    description: string; what_it_means: string; what_it_does_not_mean: string; check_next: string;
}
interface BottleneckScore {
    name: string; confidence: number; supporting_signals: string[]; contradicting_signals: string[];
}
interface ToolRec { name: string; score: number; reason: string }
interface SimResult {
    metrics: MetricResult[]; bottlenecks: BottleneckScore[];
    recommended_tools: ToolRec[]; recommended_experiments: string[]; blind_spots: string[];
}

const BOTTLENECK_ICONS: Record<string, React.ReactNode> = {
    memory_bandwidth_pressure: <HardDrive className="w-4 h-4" />,
    compute_saturation: <Cpu className="w-4 h-4" />,
    interconnect_bottleneck: <Network className="w-4 h-4" />,
    orchestration_overhead: <Zap className="w-4 h-4" />,
}

function bnColor(conf: number): string {
    if (conf > 0.7) return "bg-red-500"
    if (conf > 0.4) return "bg-amber-500"
    return "bg-emerald-500"
}

function bnBg(conf: number): string {
    if (conf > 0.7) return "bg-red-50 border-red-200"
    if (conf > 0.4) return "bg-amber-50 border-amber-200"
    return "bg-emerald-50 border-emerald-200"
}

export default function SimulationPanel({ onNavigate }: { onNavigate?: (tab: string, hash?: string) => void }) {
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<SimResult | null>(null)

    // Params
    const [batchSize, setBatchSize] = useState(32)
    const [seqLen, setSeqLen] = useState(2048)
    const [modelSize, setModelSize] = useState(7)
    const [precision, setPrecision] = useState("FP16")
    const [numGpus, setNumGpus] = useState(1)
    const [gpuTflops, setGpuTflops] = useState(312)
    const [gpuBw, setGpuBw] = useState(2.0)
    const [interconnectBw, setInterconnectBw] = useState(600)
    const [workloadType, setWorkloadType] = useState("inference")
    const [expandedBn, setExpandedBn] = useState<string | null>(null)

    const runSimulation = useCallback(async () => {
        setLoading(true)
        setResult(null)
        try {
            const res = await axios.post(`${API_BASE_URL}/api/simulate`, {
                batch_size: batchSize,
                sequence_length: seqLen,
                model_size_b: modelSize,
                precision,
                num_gpus: numGpus,
                gpu_peak_tflops: gpuTflops,
                gpu_memory_bw_tbps: gpuBw,
                interconnect_bw_gbps: interconnectBw,
                workload_type: workloadType,
            })
            setResult(res.data)
        } catch (err) {
            console.error("Simulation error:", err)
        } finally {
            setLoading(false)
        }
    }, [batchSize, seqLen, modelSize, precision, numGpus, gpuTflops, gpuBw, interconnectBw, workloadType])

    const modelSizes = [0.5, 1.3, 3, 7, 13, 30, 70, 175, 405]
    const batchSizes = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512]
    const seqLengths = [128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768]
    const gpuCounts = [1, 2, 4, 8, 16, 32, 64]

    return (
        <div className="space-y-6">

            {/* Parameter Sliders Card */}
            <Card className="shadow-lg border-0 ring-1 ring-slate-200">
                <CardHeader className="bg-gradient-to-r from-indigo-50 to-violet-50 rounded-t-xl border-b border-slate-100">
                    <CardTitle className="text-xl flex items-center gap-2">
                        <FlaskConical className="w-5 h-5 text-indigo-600" />
                        Simulation Parameters
                    </CardTitle>
                    <CardDescription>Adjust hardware and workload to see how metrics shift in real-time</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Batch Size */}
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <Label className="text-sm font-medium">Batch Size</Label>
                                <Badge variant="secondary" className="text-xs font-mono">{batchSize}</Badge>
                            </div>
                            <Slider
                                min={0} max={batchSizes.length - 1} step={1}
                                value={[batchSizes.indexOf(batchSize) >= 0 ? batchSizes.indexOf(batchSize) : 5]}
                                onValueChange={([v]) => setBatchSize(batchSizes[v])}
                                className="[&>span>span]:bg-indigo-600"
                            />
                            <div className="flex justify-between text-[10px] text-slate-400">
                                <span>1</span><span>32</span><span>512</span>
                            </div>
                        </div>

                        {/* Sequence Length */}
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <Label className="text-sm font-medium">Sequence Length</Label>
                                <Badge variant="secondary" className="text-xs font-mono">{seqLen.toLocaleString()}</Badge>
                            </div>
                            <Slider
                                min={0} max={seqLengths.length - 1} step={1}
                                value={[seqLengths.indexOf(seqLen) >= 0 ? seqLengths.indexOf(seqLen) : 4]}
                                onValueChange={([v]) => setSeqLen(seqLengths[v])}
                                className="[&>span>span]:bg-indigo-600"
                            />
                            <div className="flex justify-between text-[10px] text-slate-400">
                                <span>128</span><span>2K</span><span>32K</span>
                            </div>
                        </div>

                        {/* Model Size */}
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <Label className="text-sm font-medium">Model Size</Label>
                                <Badge variant="secondary" className="text-xs font-mono">{modelSize}B</Badge>
                            </div>
                            <Slider
                                min={0} max={modelSizes.length - 1} step={1}
                                value={[modelSizes.indexOf(modelSize) >= 0 ? modelSizes.indexOf(modelSize) : 3]}
                                onValueChange={([v]) => setModelSize(modelSizes[v])}
                                className="[&>span>span]:bg-indigo-600"
                            />
                            <div className="flex justify-between text-[10px] text-slate-400">
                                <span>0.5B</span><span>7B</span><span>405B</span>
                            </div>
                        </div>

                        {/* Precision */}
                        <div className="space-y-3">
                            <Label className="text-sm font-medium">Precision</Label>
                            <Select value={precision} onValueChange={setPrecision}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="FP32">FP32 (1x compute)</SelectItem>
                                    <SelectItem value="FP16">FP16 (2x compute)</SelectItem>
                                    <SelectItem value="INT8">INT8 (4x compute)</SelectItem>
                                    <SelectItem value="INT4">INT4 (8x compute)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Number of GPUs */}
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <Label className="text-sm font-medium">GPU Count</Label>
                                <Badge variant="secondary" className="text-xs font-mono">{numGpus}x GPU</Badge>
                            </div>
                            <Slider
                                min={0} max={gpuCounts.length - 1} step={1}
                                value={[gpuCounts.indexOf(numGpus) >= 0 ? gpuCounts.indexOf(numGpus) : 0]}
                                onValueChange={([v]) => setNumGpus(gpuCounts[v])}
                                className="[&>span>span]:bg-indigo-600"
                            />
                            <div className="flex justify-between text-[10px] text-slate-400">
                                <span>1</span><span>8</span><span>64</span>
                            </div>
                        </div>

                        {/* Workload Type */}
                        <div className="space-y-3">
                            <Label className="text-sm font-medium">Workload</Label>
                            <Select value={workloadType} onValueChange={setWorkloadType}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="inference">Inference</SelectItem>
                                    <SelectItem value="training">Training</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Advanced hardware params */}
                    <details className="group">
                        <summary className="cursor-pointer text-sm text-slate-500 hover:text-slate-700 transition-colors">
                            ▸ Advanced Hardware Params
                        </summary>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <Label className="text-xs">Peak TFLOPS</Label>
                                    <span className="text-xs font-mono text-slate-500">{gpuTflops}</span>
                                </div>
                                <Slider min={50} max={1000} step={10} value={[gpuTflops]} onValueChange={([v]) => setGpuTflops(v)} />
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <Label className="text-xs">Memory BW (TB/s)</Label>
                                    <span className="text-xs font-mono text-slate-500">{gpuBw}</span>
                                </div>
                                <Slider min={0.5} max={5} step={0.1} value={[gpuBw]} onValueChange={([v]) => setGpuBw(v)} />
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <Label className="text-xs">Interconnect BW (GB/s)</Label>
                                    <span className="text-xs font-mono text-slate-500">{interconnectBw}</span>
                                </div>
                                <Slider min={50} max={1800} step={50} value={[interconnectBw]} onValueChange={([v]) => setInterconnectBw(v)} />
                            </div>
                        </div>
                    </details>

                    <Button onClick={runSimulation} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-6 rounded-xl transition-all shadow-md hover:shadow-lg" disabled={loading}>
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Running Simulation...</> : "⚡ Run Simulation"}
                    </Button>
                </CardContent>
            </Card>

            {/* Results */}
            {loading && (
                <div className="flex flex-col items-center justify-center py-16 text-indigo-600 space-y-4">
                    <Loader2 className="w-12 h-12 animate-spin" />
                    <p className="text-lg font-medium animate-pulse">Computing metrics and scoring bottlenecks...</p>
                </div>
            )}

            {result && (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 fade-in">

                    {/* Metric Gauges */}
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                            <Cpu className="w-5 h-5 text-indigo-600" /> Computed Metrics
                            <span className="text-xs text-slate-400 font-normal ml-2">Click a card for details</span>
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {result.metrics.map((m) => (
                                <MetricCard
                                    key={m.name}
                                    name={m.name}
                                    value={m.value}
                                    unit={m.unit}
                                    higherIsBetter={m.higher_is_better}
                                    description={m.description}
                                    whatItMeans={m.what_it_means}
                                    whatItDoesNotMean={m.what_it_does_not_mean}
                                    checkNext={m.check_next}
                                    onNavigate={onNavigate}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Bottleneck Heatmap */}
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-amber-600" /> Bottleneck Analysis
                        </h3>
                        <div className="space-y-3">
                            {result.bottlenecks.map((bn) => (
                                <div
                                    key={bn.name}
                                    className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md ${bnBg(bn.confidence)} ${expandedBn === bn.name ? 'ring-2 ring-indigo-300' : ''}`}
                                    onClick={() => setExpandedBn(expandedBn === bn.name ? null : bn.name)}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-3 h-3 rounded-full ${bnColor(bn.confidence)}`} />
                                        {BOTTLENECK_ICONS[bn.name] || <Zap className="w-4 h-4" />}
                                        <span className="font-medium text-slate-800 capitalize flex-1">{bn.name.replace(/_/g, " ")}</span>
                                        <span className="text-sm font-mono font-bold">{(bn.confidence * 100).toFixed(0)}%</span>
                                        {/* Inline bar */}
                                        <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${bnColor(bn.confidence)} transition-all duration-700`} style={{ width: `${bn.confidence * 100}%` }} />
                                        </div>
                                    </div>
                                    {expandedBn === bn.name && (
                                        <div className="mt-3 pt-3 border-t border-slate-200/50 space-y-2 animate-in slide-in-from-top-2 duration-200">
                                            {bn.supporting_signals.length > 0 && (
                                                <div>
                                                    <p className="text-xs font-semibold text-emerald-700 mb-1">Supporting Signals:</p>
                                                    {bn.supporting_signals.map((s, i) => (
                                                        <p key={i} className="text-xs text-slate-600 pl-3">• {s}</p>
                                                    ))}
                                                </div>
                                            )}
                                            {bn.contradicting_signals.length > 0 && (
                                                <div>
                                                    <p className="text-xs font-semibold text-red-700 mb-1">Contradicting Signals:</p>
                                                    {bn.contradicting_signals.map((s, i) => (
                                                        <p key={i} className="text-xs text-slate-600 pl-3">• {s}</p>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Tools */}
                        <Card className="shadow-sm">
                            <CardHeader className="pb-3 border-b border-slate-100">
                                <CardTitle className="text-lg">Recommended Tools</CardTitle>
                                <CardDescription>Ranked by decision usefulness</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-4 space-y-3">
                                {result.recommended_tools.map((tool, idx) => (
                                    <div key={idx} className="flex gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-colors">
                                        <div className="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm">
                                            #{idx + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-semibold text-slate-900 text-sm">{tool.name}</h4>
                                                <span className="text-xs font-mono text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">
                                                    {(tool.score * 100).toFixed(0)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-600 mt-1">{tool.reason}</p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <div className="space-y-6">
                            {/* Experiments */}
                            <Card className="shadow-sm">
                                <CardHeader className="pb-3 border-b border-slate-100 bg-emerald-50/30">
                                    <CardTitle className="text-lg flex items-center gap-2 text-emerald-800">
                                        <CheckCircle2 className="w-5 h-5" /> Next Experiments
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <ul className="space-y-2">
                                        {result.recommended_experiments.map((exp, idx) => (
                                            <li key={idx} className="flex gap-2 text-slate-700 text-xs"><span className="text-emerald-500 mt-0.5">•</span>{exp}</li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>

                            {/* Blind Spots */}
                            <Card className="shadow-sm border-orange-200">
                                <CardHeader className="pb-3 border-b border-orange-100 bg-orange-50/50">
                                    <CardTitle className="text-lg flex items-center gap-2 text-orange-800">
                                        <AlertTriangle className="w-5 h-5" /> Blind Spots
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4">
                                    <ul className="space-y-2">
                                        {result.blind_spots.map((spot, idx) => (
                                            <li key={idx} className="flex gap-2 text-slate-700 text-xs"><span className="text-orange-500 mt-0.5">!</span>{spot}</li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
