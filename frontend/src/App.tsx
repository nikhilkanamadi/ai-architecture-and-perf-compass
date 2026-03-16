import { useState } from 'react'
import axios from 'axios'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, ArrowRight, CheckCircle2, AlertTriangle, AlertCircle, FlaskConical, ArrowLeftRight, BookOpen, Library } from "lucide-react"
import SimulationPanel from "@/components/SimulationPanel"
import CompareView from "@/components/CompareView"
import Guide from "@/components/Guide"
import MetricsPack from "@/components/MetricsPack"
import { API_BASE_URL } from "@/config"

// Types matching Backend Pydantic Models
interface BottleneckRecommendation {
    name: string
    confidence: number
}

interface ToolRecommendation {
    name: string
    score: number
    reason: string
}

interface InsightMemo {
    primary_bottleneck: BottleneckRecommendation
    recommended_tools: ToolRecommendation[]
    recommended_experiments: string[]
    blind_spots: string[]
}

function App() {
    const [activeTab, setActiveTab] = useState("guide")
    const [loading, setLoading] = useState(false)
    const [memo, setMemo] = useState<InsightMemo | null>(null)

    const handleNavigate = (tab: string, hash?: string) => {
        setActiveTab(tab)
        if (hash) {
            setTimeout(() => {
                const el = document.getElementById(hash)
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    el.classList.add("ring-2", "ring-indigo-400", "ring-offset-2", "rounded-xl", "transition-all")
                    setTimeout(() => el.classList.remove("ring-2", "ring-indigo-400", "ring-offset-2", "rounded-xl", "transition-all"), 2000)
                }
            }, 100)
        }
    }

    // Form State
    const [workloadType, setWorkloadType] = useState("LLM inference")
    const [hardwareType, setHardwareType] = useState("NVIDIA GPU cluster")
    const [latencyOrThroughput, setLatencyOrThroughput] = useState("latency")
    const [environment, setEnvironment] = useState("real hardware")
    const [suspectedIssue, setSuspectedIssue] = useState("low utilization")

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMemo(null)
        try {
            const response = await axios.post(`${API_BASE_URL}/api/recommend`, {
                workload_type: workloadType,
                hardware_type: hardwareType,
                goal: "diagnose bottleneck",
                latency_or_throughput: latencyOrThroughput,
                environment: environment,
                suspected_issue: suspectedIssue
            })
            setMemo(response.data)
        } catch (error) {
            console.error("Error fetching recommendation", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Top Bar */}
            <div className="bg-white border-b border-slate-200 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
                        Signal Stack AI <span className="text-blue-600">Architecture</span>
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Turn public benchmark and simulator data into high-signal architectural decisions.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-5 mb-6 h-12 bg-slate-100 p-1 rounded-xl">
                        <TabsTrigger value="guide" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm font-medium flex items-center gap-2">
                            <BookOpen className="w-4 h-4" /> Guide
                        </TabsTrigger>
                        <TabsTrigger value="metrics" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm font-medium flex items-center gap-2">
                            <Library className="w-4 h-4" /> Metrics Pack
                        </TabsTrigger>
                        <TabsTrigger value="scenario" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm font-medium flex items-center gap-2">
                            <ArrowRight className="w-4 h-4" /> Scenario Intake
                        </TabsTrigger>
                        <TabsTrigger value="simulation" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm font-medium flex items-center gap-2">
                            <FlaskConical className="w-4 h-4" /> Simulation Engine
                        </TabsTrigger>
                        <TabsTrigger value="compare" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm text-sm font-medium flex items-center gap-2">
                            <ArrowLeftRight className="w-4 h-4" /> Compare
                        </TabsTrigger>
                    </TabsList>

                    {/* ── Tab 0: Guide ── */}
                    <TabsContent value="guide">
                        <Guide onNavigate={handleNavigate} />
                    </TabsContent>

                    {/* ── Tab X: Metrics Pack ── */}
                    <TabsContent value="metrics">
                        <MetricsPack />
                    </TabsContent>

                    {/* ── Tab 1: Scenario Intake ── */}
                    <TabsContent value="scenario">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                            <div className="lg:col-span-4 space-y-6">
                                <Card className="shadow-lg border-0 ring-1 ring-slate-200">
                                    <CardHeader className="bg-slate-100/50 rounded-t-xl border-b border-slate-100">
                                        <CardTitle className="text-xl flex items-center gap-2">
                                            <ArrowRight className="w-5 h-5 text-blue-600" />
                                            Define Scenario
                                        </CardTitle>
                                        <CardDescription>What are you trying to build or debug?</CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-6">
                                        <form onSubmit={handleSubmit} className="space-y-5">
                                            <div className="space-y-2">
                                                <Label htmlFor="workload">Workload Type</Label>
                                                <Input id="workload" value={workloadType} onChange={(e) => setWorkloadType(e.target.value)} placeholder="e.g. LLM inference" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="hardware">Hardware Type</Label>
                                                <Input id="hardware" value={hardwareType} onChange={(e) => setHardwareType(e.target.value)} placeholder="e.g. NVIDIA GPU cluster" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="environment">Environment</Label>
                                                <Select value={environment} onValueChange={setEnvironment}>
                                                    <SelectTrigger id="environment"><SelectValue placeholder="Select Environment" /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="real hardware">Real Hardware</SelectItem>
                                                        <SelectItem value="simulation">Simulation / Model</SelectItem>
                                                        <SelectItem value="hypothetical redesign">Hypothetical Redesign</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="metricTarget">Target Metric</Label>
                                                <Select value={latencyOrThroughput} onValueChange={setLatencyOrThroughput}>
                                                    <SelectTrigger id="metricTarget"><SelectValue placeholder="Select Target" /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="latency">Latency (P99, P50)</SelectItem>
                                                        <SelectItem value="throughput">Throughput (Tokens/s)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="issue">Suspected Issue / Symptom</Label>
                                                <Input id="issue" value={suspectedIssue} onChange={(e) => setSuspectedIssue(e.target.value)} placeholder="e.g. low utilization, memory bandwidth limit" />
                                            </div>
                                            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 rounded-xl transition-all shadow-md hover:shadow-lg" disabled={loading}>
                                                {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Generate Insight Memo"}
                                            </Button>
                                        </form>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="lg:col-span-8 space-y-6">
                                {!memo && !loading && (
                                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl bg-white/50">
                                        <CheckCircle2 className="w-16 h-16 mb-4 text-slate-300" />
                                        <h3 className="text-xl font-medium text-slate-500">Waiting for Scenario</h3>
                                        <p className="max-w-sm text-center mt-2 text-sm">
                                            Fill out the parameters on the left to generate an actionable insight memo.
                                        </p>
                                    </div>
                                )}
                                {loading && (
                                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-blue-600 space-y-4">
                                        <Loader2 className="w-12 h-12 animate-spin" />
                                        <p className="text-lg font-medium animate-pulse">Running Decision Engine...</p>
                                    </div>
                                )}
                                {memo && (
                                    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500 fade-in">
                                        <Card className="border-l-4 border-l-blue-600 shadow-md">
                                            <CardHeader className="bg-blue-50/50 pb-4">
                                                <CardTitle className="text-xl flex items-center justify-between">
                                                    <span className="flex items-center gap-2">
                                                        <AlertCircle className="w-5 h-5 text-blue-600" />
                                                        Primary Bottleneck Hypothesis
                                                    </span>
                                                    <span className="text-sm font-normal px-3 py-1 bg-white rounded-full border border-blue-100 text-blue-700 shadow-sm">
                                                        {(memo.primary_bottleneck.confidence * 100).toFixed(0)}% Confidence
                                                    </span>
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="pt-6">
                                                <p className="text-3xl font-bold tracking-tight text-slate-800 capitalize">
                                                    {memo.primary_bottleneck.name}
                                                </p>
                                            </CardContent>
                                        </Card>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Card className="shadow-sm">
                                                <CardHeader className="pb-3 border-b border-slate-100">
                                                    <CardTitle className="text-lg">Recommended Tools</CardTitle>
                                                    <CardDescription>Ranked by decision usefulness</CardDescription>
                                                </CardHeader>
                                                <CardContent className="pt-4 space-y-4">
                                                    {memo.recommended_tools.map((tool, idx) => (
                                                        <div key={idx} className="flex gap-4 p-3 rounded-lg bg-slate-50 border border-slate-100 hover:border-blue-200 transition-colors">
                                                            <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold">#{idx + 1}</div>
                                                            <div>
                                                                <h4 className="font-semibold text-slate-900">{tool.name}</h4>
                                                                <p className="text-sm text-slate-600 mt-1">{tool.reason}</p>
                                                                <div className="mt-2 text-xs font-mono text-slate-400 bg-white px-2 py-1 inline-block rounded border border-slate-200">Score: {tool.score.toFixed(2)}</div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </CardContent>
                                            </Card>
                                            <div className="space-y-6">
                                                <Card className="shadow-sm">
                                                    <CardHeader className="pb-3 border-b border-slate-100 bg-emerald-50/30">
                                                        <CardTitle className="text-lg flex items-center gap-2 text-emerald-800">
                                                            <CheckCircle2 className="w-5 h-5" /> Next Experiments
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="pt-4">
                                                        <ul className="space-y-3">
                                                            {memo.recommended_experiments.map((exp, idx) => (
                                                                <li key={idx} className="flex gap-3 text-slate-700 text-sm"><span className="text-emerald-500 mt-0.5">•</span>{exp}</li>
                                                            ))}
                                                        </ul>
                                                    </CardContent>
                                                </Card>
                                                <Card className="shadow-sm border-orange-200">
                                                    <CardHeader className="pb-3 border-b border-orange-100 bg-orange-50/50">
                                                        <CardTitle className="text-lg flex items-center gap-2 text-orange-800">
                                                            <AlertTriangle className="w-5 h-5" /> Blind Spots
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="pt-4">
                                                        <ul className="space-y-3">
                                                            {memo.blind_spots.map((spot, idx) => (
                                                                <li key={idx} className="flex gap-3 text-slate-700 text-sm"><span className="text-orange-500 mt-0.5">!</span>{spot}</li>
                                                            ))}
                                                        </ul>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabsContent>

                    {/* ── Tab 2: Simulation Engine ── */}
                    <TabsContent value="simulation">
                        <SimulationPanel onNavigate={handleNavigate} />
                    </TabsContent>

                    {/* ── Tab 3: Compare ── */}
                    <TabsContent value="compare">
                        <CompareView />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}

export default App
