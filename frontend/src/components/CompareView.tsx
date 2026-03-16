import { useState, useCallback } from "react"
import axios from "axios"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Loader2, ArrowLeftRight, AlertTriangle } from "lucide-react"
import { API_BASE_URL } from "@/config"

interface SimParams {
    batch_size: number; sequence_length: number; model_size_b: number; precision: string;
    num_gpus: number; gpu_peak_tflops: number; gpu_memory_bw_tbps: number;
    interconnect_bw_gbps: number; workload_type: string;
}
interface MetricResult {
    name: string; value: number; unit: string; higher_is_better: boolean;
    description: string; what_it_means: string; what_it_does_not_mean: string; check_next: string;
}
interface BottleneckScore {
    name: string; confidence: number; supporting_signals: string[]; contradicting_signals: string[];
}
interface ToolRec { name: string; score: number; reason: string }
interface SimResult {
    params: SimParams; metrics: MetricResult[]; bottlenecks: BottleneckScore[];
    recommended_tools: ToolRec[]; recommended_experiments: string[]; blind_spots: string[];
}
interface CompareResultType {
    run_a: SimResult; run_b: SimResult;
    metric_deltas: Record<string, number>;
    bottleneck_shifts: string[];
    comparability_warnings: string[];
}

function ParamPanel({ prefix, params, setParams }: {
    prefix: string; params: SimParams; setParams: (p: SimParams) => void
}) {
    const modelSizes = [0.5, 1.3, 3, 7, 13, 30, 70, 175, 405]
    const batchSizes = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512]
    const seqLengths = [128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768]
    const gpuCounts = [1, 2, 4, 8, 16, 32, 64]

    return (
        <div className="space-y-4">
            <h4 className="font-semibold text-sm text-slate-700">{prefix}</h4>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <div className="flex justify-between"><Label className="text-xs">Batch Size</Label><Badge variant="secondary" className="text-[10px] font-mono">{params.batch_size}</Badge></div>
                    <Slider min={0} max={batchSizes.length - 1} step={1} value={[Math.max(0, batchSizes.indexOf(params.batch_size))]}
                        onValueChange={([v]) => setParams({ ...params, batch_size: batchSizes[v] })} />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between"><Label className="text-xs">Seq Length</Label><Badge variant="secondary" className="text-[10px] font-mono">{params.sequence_length}</Badge></div>
                    <Slider min={0} max={seqLengths.length - 1} step={1} value={[Math.max(0, seqLengths.indexOf(params.sequence_length))]}
                        onValueChange={([v]) => setParams({ ...params, sequence_length: seqLengths[v] })} />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between"><Label className="text-xs">Model Size</Label><Badge variant="secondary" className="text-[10px] font-mono">{params.model_size_b}B</Badge></div>
                    <Slider min={0} max={modelSizes.length - 1} step={1} value={[Math.max(0, modelSizes.indexOf(params.model_size_b))]}
                        onValueChange={([v]) => setParams({ ...params, model_size_b: modelSizes[v] })} />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between"><Label className="text-xs">GPUs</Label><Badge variant="secondary" className="text-[10px] font-mono">{params.num_gpus}x</Badge></div>
                    <Slider min={0} max={gpuCounts.length - 1} step={1} value={[Math.max(0, gpuCounts.indexOf(params.num_gpus))]}
                        onValueChange={([v]) => setParams({ ...params, num_gpus: gpuCounts[v] })} />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                    <Label className="text-xs">Precision</Label>
                    <Select value={params.precision} onValueChange={(v) => setParams({ ...params, precision: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="FP32">FP32</SelectItem><SelectItem value="FP16">FP16</SelectItem>
                            <SelectItem value="INT8">INT8</SelectItem><SelectItem value="INT4">INT4</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1">
                    <Label className="text-xs">Workload</Label>
                    <Select value={params.workload_type} onValueChange={(v) => setParams({ ...params, workload_type: v })}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="inference">Inference</SelectItem><SelectItem value="training">Training</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </div>
    )
}

function deltaColor(v: number, higherIsBetter: boolean): string {
    if (v === 0) return "text-slate-400"
    const good = higherIsBetter ? v > 0 : v < 0
    return good ? "text-emerald-600" : "text-red-500"
}

export default function CompareView() {
    const defaultParams: SimParams = {
        batch_size: 32, sequence_length: 2048, model_size_b: 7, precision: "FP16",
        num_gpus: 1, gpu_peak_tflops: 312, gpu_memory_bw_tbps: 2.0,
        interconnect_bw_gbps: 600, workload_type: "inference",
    }

    const [paramsA, setParamsA] = useState<SimParams>({ ...defaultParams })
    const [paramsB, setParamsB] = useState<SimParams>({ ...defaultParams, num_gpus: 4 })
    const [result, setResult] = useState<CompareResultType | null>(null)
    const [loading, setLoading] = useState(false)

    const runCompare = useCallback(async () => {
        setLoading(true)
        setResult(null)
        try {
            const res = await axios.post(`${API_BASE_URL}/api/compare`, {
                params_a: paramsA,
                params_b: paramsB
            })
            setResult(res.data)
        } catch (err) {
            console.error("Compare error:", err)
        } finally {
            setLoading(false)
        }
    }, [paramsA, paramsB])

    return (
        <div className="space-y-6">
            <Card className="shadow-lg border-0 ring-1 ring-slate-200">
                <CardHeader className="bg-gradient-to-r from-violet-50 to-fuchsia-50 rounded-t-xl border-b border-slate-100">
                    <CardTitle className="text-xl flex items-center gap-2">
                        <ArrowLeftRight className="w-5 h-5 text-violet-600" />
                        Compare Configurations
                    </CardTitle>
                    <CardDescription>Side-by-side comparison with comparability checks</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                            <ParamPanel prefix="Configuration A" params={paramsA} setParams={setParamsA} />
                        </div>
                        <div className="p-4 bg-violet-50/50 rounded-xl border border-violet-100">
                            <ParamPanel prefix="Configuration B" params={paramsB} setParams={setParamsB} />
                        </div>
                    </div>
                    <Button onClick={runCompare} className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-6 rounded-xl" disabled={loading}>
                        {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Comparing...</> : "⚡ Compare Configurations"}
                    </Button>
                </CardContent>
            </Card>

            {result && (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 fade-in">

                    {/* Comparability Warnings */}
                    {result.comparability_warnings.length > 0 && (
                        <Card className="border-orange-200 bg-orange-50/50 shadow-md">
                            <CardContent className="pt-4">
                                {result.comparability_warnings.map((w, i) => (
                                    <div key={i} className="flex items-start gap-2 text-sm text-orange-800 py-1">
                                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" /> {w}
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {result.bottleneck_shifts.length > 0 && (
                        <Card className="border-indigo-200 bg-indigo-50/50 shadow-md">
                            <CardContent className="pt-4">
                                {result.bottleneck_shifts.map((s, i) => (
                                    <div key={i} className="text-sm text-indigo-800 font-medium py-1">🔄 {s}</div>
                                ))}
                            </CardContent>
                        </Card>
                    )}

                    {/* Metric Delta Table */}
                    <Card className="shadow-sm">
                        <CardHeader className="pb-3 border-b border-slate-100">
                            <CardTitle className="text-lg">Metric Comparison</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <div className="divide-y divide-slate-100">
                                <div className="grid grid-cols-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                                    <span>Metric</span><span className="text-right">Config A</span><span className="text-right">Config B</span><span className="text-right">Delta</span>
                                </div>
                                {result.run_a.metrics.map((mA) => {
                                    const mB = result.run_b.metrics.find(m => m.name === mA.name)
                                    const delta = result.metric_deltas[mA.name] ?? 0
                                    return (
                                        <div key={mA.name} className="grid grid-cols-4 py-2.5 text-sm hover:bg-slate-50 transition-colors">
                                            <span className="text-slate-700 capitalize">{mA.name.replace(/_/g, " ")}</span>
                                            <span className="text-right font-mono text-slate-600">{mA.value.toFixed(1)} <span className="text-xs text-slate-400">{mA.unit}</span></span>
                                            <span className="text-right font-mono text-slate-600">{mB?.value.toFixed(1) ?? "—"} <span className="text-xs text-slate-400">{mA.unit}</span></span>
                                            <span className={`text-right font-mono font-bold ${deltaColor(delta, mA.higher_is_better)}`}>
                                                {delta > 0 ? "+" : ""}{delta.toFixed(1)}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
