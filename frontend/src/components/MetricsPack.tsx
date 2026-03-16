import { useState } from 'react';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Library, Activity, Zap, HardDrive, Network, Timer, Box, Layers, ArrowRight, AlertTriangle, BookOpen, Target, HelpCircle, AlertOctagon, Wrench, Link as LinkIcon, BarChart2 } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PARSED_METRICS } from '../data/metricsData';

type MetricConfig = {
    id: string;
    title: string;
    icon: React.ElementType;
    definition: string;
    useCase: string;
    description: React.ReactNode;
};

const METRICS: MetricConfig[] = [
    {
        id: 'end-to-end-latency',
        title: 'End-to-End Latency',
        icon: Timer,
        definition: 'The total wall-clock time from the exact moment a user hits "Submit" to the moment the final piece of the response is fully generated and delivered to their screen.',
        useCase: "Imagine building an AI conversational voice agent for drive-thru ordering. If the End-to-End Latency exceeds 1.5 seconds, the human driver assumes the AI didn't hear them and starts repeating their order. Strict latency boundaries dictate exactly how large or complex of an AI model you can physically deploy.",
        description: (
            <div className="space-y-6 text-slate-700">
                <p>For streaming LLMs, latency is uniquely divided into two distinct phases: how long the user waits to see the first word (<strong>TTFT</strong>), and how fast the remaining words are generated (<strong>Decode Time</strong>).</p>
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <h4 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <ArrowRight className="w-5 h-5 text-indigo-500" /> Latency Pipeline
                    </h4>
                    <div className="flex flex-col space-y-2">
                        <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-100 shadow-sm flex-wrap gap-2 text-sm md:text-base">
                            <span className="font-medium">1. Queue Time</span>
                            <span className="text-xs md:text-sm text-slate-500 font-mono">Gateway</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-100 shadow-sm flex-wrap gap-2 text-sm md:text-base">
                            <span className="font-medium">2. Tokenization & Transfer</span>
                            <span className="text-xs md:text-sm text-slate-500 font-mono">CPU → GPU</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-100 shadow-sm flex-wrap gap-2 text-sm md:text-base">
                            <span className="font-medium text-indigo-900">3. Prefill Phase (Compute Bound)</span>
                            <span className="text-xs md:text-sm text-indigo-600 font-bold">TTFT Hit!</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100 shadow-sm flex-wrap gap-2 text-sm md:text-base">
                            <span className="font-medium text-amber-900">4. Decode Phase (Memory Bound)</span>
                            <span className="text-xs md:text-sm text-amber-700 font-mono">Token-by-Token</span>
                        </div>
                    </div>
                </div>
            </div>
        )
    },
    {
        id: 'throughput',
        title: 'Throughput',
        icon: Activity,
        definition: 'The volume of completely finished work the system can pump out within a given time window (e.g., Tokens per Second, or Requests per Second). If Latency is about a single user, Throughput is about total simultaneous users.',
        useCase: "If you are building an offline document summarizer that runs every night for a legal firm, nobody cares if a single summary takes 2 seconds vs 4 seconds (Latency doesn't matter). What matters is that the system can chug through 500,000 documents before morning. For this offline workload, you will configure your AI servers to run at a massive Batch Size, maximizing Throughput to save hardware costs.",
        description: (
            <div className="space-y-6 text-slate-700">
                <p>Throughput must be interpreted carefully because bigger batches drastically increase throughput but heavily hurt user latency.</p>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <h4 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <Box className="w-5 h-5 text-indigo-500" /> Batching Trade-offs
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
                            <h4 className="font-bold text-emerald-900 mb-2">High Throughput (Batch = 256)</h4>
                            <p className="text-emerald-800">Compute Bound. The GPU reads model weights from HBM <strong>once</strong>, and applies them to 256 different requests simultaneously in the Tensor Cores. Massive efficiency.</p>
                        </div>
                        <div className="bg-rose-50 p-4 rounded-xl border border-rose-200">
                            <h4 className="font-bold text-rose-900 mb-2">Low Throughput (Batch = 1)</h4>
                            <p className="text-rose-800">Memory Bound. The GPU reads model weights from HBM, applies them to 1 request, and then has to read them all over again. Tensor Cores idle.</p>
                        </div>
                    </div>
                </div>
            </div>
        )
    },
    {
        id: 'tail-latency',
        title: 'Tail Latency (P99)',
        icon: AlertTriangle,
        definition: 'Tail Latency measures the slowest requests in your system. If your P99 latency is 2.5 seconds, 99% of your users got a response in 2.5 seconds or less, but the unluckiest 1% waited longer.',
        useCase: "Imagine an AI copilot inside a code editor. If the average latency is 200ms (great!), but the P99 is 4 seconds (terrible!), 1 out of every 100 times a developer presses a key, the editor will abruptly freeze for 4 seconds. Because developers type constantly, they will hit that 1% edge case within minutes and uninstall the extension out of frustration.",
        description: (
            <div className="space-y-6 text-slate-700">
                <p>Average (mean) latency is extremely deceptive because a few incredibly slow requests can hide behind thousands of fast ones.</p>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <h4 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-indigo-500" /> The Lie of "Average" Latency
                    </h4>
                    <div className="flex flex-col space-y-3">
                        <div className="w-full bg-slate-200 rounded-full h-8 flex overflow-hidden shadow-inner">
                            <div className="bg-emerald-500 h-8 flex items-center justify-center text-xs sm:text-sm text-white font-bold" style={{ width: '98%' }}>
                                <span className="hidden sm:inline">980 Requests (Fast: 120ms)</span>
                                <span className="sm:hidden">98% Fast</span>
                            </div>
                            <div className="bg-rose-500 h-8" style={{ width: '2%' }}></div>
                        </div>
                        <div className="flex items-center justify-center gap-4 text-xs sm:text-sm font-medium text-slate-700 mt-2">
                            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-emerald-500 rounded-full shadow-sm"></div> 980 Fast</div>
                            <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-rose-500 rounded-full shadow-sm"></div> 20 Slow (P99 tail)</div>
                        </div>
                        <p className="text-slate-600 text-center text-sm md:text-base mt-2">If you only look at the average, it says ~200ms. But 20 users experienced a terrible 4.5 second delay.</p>
                    </div>
                </div>
            </div>
        )
    },
    {
        id: 'effective-gpu',
        title: 'Effective GPU Utilization',
        icon: Zap,
        definition: "Just because the GPU is running at 100%, is it actually doing useful math? Effective utilization measures the percentage of time the GPU is doing actual Tensor Core Matrix Multiplication, rather than orchestrating data or sitting idle.",
        useCase: "You deploy a new open-source LLM and nvidia-smi shows your $40,000 H100 is running at 99% utilization. You think everything is great! But the tokens are generating agonizingly slowly. Profiling the system reveals that the GPU is spending 80% of its active time just fetching memory (a memory stall). Your Raw Utilization is 99%, but your Effective Utilization is only 19%. You are wasting your hardware.",
        description: (
            <div className="space-y-6 text-slate-700">
                <p>A GPU's utilization meter only tells you if the GPU is active. It does not tell you if it is stuck in a traffic jam waiting for tiny chunks of data to arrive from the CPU.</p>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <h4 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <Zap className="w-5 h-5 text-indigo-500" /> Pipeline Comparison
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-rose-50/50 border border-rose-200 p-4 rounded-xl">
                            <h5 className="font-bold text-rose-800 mb-3">Poor Pipeline (20% Effective)</h5>
                            <div className="space-y-2 text-sm">
                                <div className="p-2 bg-white rounded border border-rose-100">1. CPU Preps Data (Wait)</div>
                                <div className="p-2 bg-white rounded border border-rose-100">2. CPU sends to GPU (Wait)</div>
                                <div className="p-2 bg-rose-500 text-white font-bold rounded">3. GPU Math (Useful!)</div>
                                <div className="p-2 bg-white rounded border border-rose-100">4. GPU sends to CPU (Wait)</div>
                            </div>
                        </div>

                        <div className="bg-emerald-50/50 border border-emerald-200 p-4 rounded-xl">
                            <h5 className="font-bold text-emerald-800 mb-3">Optimized Pipeline (80% Effective)</h5>
                            <div className="space-y-2 text-sm relative h-48">
                                <div className="p-2 bg-emerald-500 text-white font-bold rounded mb-2">GPU Math Stream 1</div>
                                <div className="p-2 bg-emerald-600 text-white font-bold rounded absolute top-12 left-6 right-0 shadow-lg">GPU Math Stream 2 (Overlapped)</div>
                                <p className="absolute bottom-4 left-0 right-0 text-emerald-700 italic text-center">Data transfer is hidden behind compute via Async Streams.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    },
    {
        id: 'memory-bandwidth',
        title: 'Memory Bandwidth Pressure',
        icon: HardDrive,
        definition: "Measures how close your GPU is to hitting its physical limit for moving data between its RAM (HBM) and its Compute Cores (Tensor Cores). Modern AI models are incredibly 'Memory Bound.'",
        useCase: "You try to increase the throughput of an LLM by increasing the Concurrent Batch Size. Suddenly, performance falls off a cliff. Why? Because every new concurrent user requires their own 'KV Cache' (a memory store of their previous conversation). Fetching 64 users' KV Caches simultaneously hits the physical Memory Bandwidth wall of the GPU (e.g. 3.0 TB/s).",
        description: (
            <div className="space-y-6 text-slate-700">
                <p>The math inside the Tensor Cores is actually very fast, but the GPU spends most of its time waiting for the gigabytes of model weights to be fetched across the wire.</p>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <h4 className="font-semibold text-slate-900 mb-6 flex items-center gap-2">
                        <HardDrive className="w-5 h-5 text-indigo-500" /> The Memory Wall
                    </h4>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex-1 w-full relative">
                            <div className="p-6 bg-indigo-100 rounded-xl border border-indigo-200 text-center shadow-sm">
                                <div className="font-bold text-indigo-900 text-lg mb-1">GPU RAM (HBM)</div>
                                <div className="text-indigo-700">Gigabytes of Model Weights & KV Cache</div>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row items-center justify-center shrink-0 my-4 md:my-0">
                            <div className="px-5 py-2.5 bg-amber-100 border border-amber-300 shadow-sm text-amber-900 text-sm md:text-base font-bold rounded-full mb-3 md:mb-0 md:mr-4">The Wall (3.0 TB/s)</div>
                            <ArrowRight className="w-8 h-8 text-amber-500 transform rotate-90 md:rotate-0" />
                        </div>

                        <div className="flex-1 w-full">
                            <div className="p-6 bg-rose-100 rounded-xl border border-rose-200 text-center shadow-sm">
                                <div className="font-bold text-rose-900 text-lg mb-1">Tensor Cores</div>
                                <div className="text-rose-700">Computing units starved, waiting for data.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    },
    {
        id: 'scaling-efficiency',
        title: 'Scaling Efficiency',
        icon: Network,
        definition: "Scaling Efficiency measures how effectively you are using a cluster of GPUs compared to a single GPU. If 1 GPU processes 1,000 tx/s, you might expect 8 GPUs to process 8,000 tx/s. If they only process 6,000 tx/s, your efficiency is 75%.",
        useCase: "You are training a new foundational model and rent 1,024 GPUs. You realize your Scaling Efficiency is an abysmal 40%. You are effectively throwing away 60% of your multi-million dollar compute budget. You immediately stop the training run and switch your network topology from standard Ethernet to NVIDIA InfiniBand to fix the bottleneck.",
        description: (
            <div className="space-y-6 text-slate-700">
                <p>The missing 25% of compute power is lost to <strong>Communication Overhead</strong>—the time the GPUs spent talking to each other across the network (doing an AllReduce) instead of doing math.</p>

                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                    <h4 className="font-semibold text-slate-900 mb-6 flex items-center gap-2">
                        <Network className="w-5 h-5 text-indigo-500" /> The Communication Tax
                    </h4>
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row gap-4 items-center">
                            <div className="flex-1 p-4 bg-white rounded border border-slate-300 text-center w-full shadow-sm">
                                <span className="font-mono text-slate-800">GPU 1: Compute (100ms)</span>
                            </div>
                            <ArrowRight className="text-slate-400 hidden sm:block" />
                            <div className="flex-1 p-4 bg-rose-100 text-rose-900 rounded border border-rose-300 text-center w-full font-bold shadow-sm">
                                Sync Wait (50ms)
                            </div>
                        </div>
                        <div className="flex justify-center items-center flex-col sm:flex-row my-2 sm:my-0">
                            <ArrowRight className="w-6 h-6 text-slate-300 transform rotate-90 sm:hidden mb-2" />
                            <div className="font-mono text-xs sm:text-sm text-slate-600 bg-slate-200 px-4 py-2 rounded-full border border-slate-300 shadow-sm text-center">
                                Network Interconnect (AllReduce)
                            </div>
                            <ArrowRight className="w-6 h-6 text-slate-300 transform rotate-90 sm:hidden mt-2" />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4 items-center">
                            <div className="flex-1 p-4 bg-white rounded border border-slate-300 text-center w-full shadow-sm">
                                <span className="font-mono text-slate-800">GPU 2: Compute (100ms)</span>
                            </div>
                            <ArrowRight className="text-slate-400 hidden sm:block" />
                            <div className="flex-1 p-4 bg-rose-100 text-rose-900 rounded border border-rose-300 text-center w-full font-bold shadow-sm">
                                Sync Wait (50ms)
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }
];

export default function MetricsPack() {
    const [activeMetricId, setActiveMetricId] = useState(METRICS[0].id);

    const activeMetric = METRICS.find(m => m.id === activeMetricId) || METRICS[0];
    const ActiveIcon = activeMetric.icon;

    const parsedData = PARSED_METRICS.find(p => p.id === activeMetricId);

    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in slide-in-from-bottom-4 duration-500 fade-in">
            <div className="md:col-span-3 space-y-2">
                <div className="mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                        <Library className="w-5 h-5 text-indigo-500" /> Metric Hub
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Deep dive into the core properties of AI systems.</p>
                </div>
                <div className="flex flex-row md:flex-col overflow-x-auto pb-4 md:pb-0 space-x-3 md:space-x-0 md:space-y-2 hide-scrollbar -mx-4 px-4 md:mx-0 md:px-0" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                    <style dangerouslySetInnerHTML={{
                        __html: `
                        .hide-scrollbar::-webkit-scrollbar { display: none; }
                    `}} />
                    {METRICS.map(m => {
                        const Icon = m.icon;
                        const isActive = activeMetricId === m.id;
                        return (
                            <button
                                key={m.id}
                                onClick={() => setActiveMetricId(m.id)}
                                className={`flex-shrink-0 md:flex-shrink w-auto md:w-full flex items-center gap-3 text-left px-5 py-3.5 rounded-xl transition-all font-semibold md:font-medium border md:border-transparent ${isActive
                                    ? 'bg-indigo-600 text-white shadow-md border-indigo-700/50'
                                    : 'bg-white md:bg-transparent text-slate-600 hover:bg-slate-50 hover:text-indigo-600 border-slate-200 shadow-sm md:shadow-none'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 md:w-4 md:h-4 ${isActive ? 'text-indigo-200' : 'text-slate-400'}`} />
                                <span className="whitespace-nowrap md:whitespace-normal md:text-sm">{m.title}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="md:col-span-9">
                <Card className="shadow-lg border-slate-200 border-t-4 border-t-indigo-500 overflow-hidden">
                    <CardHeader className="bg-slate-50 border-b border-slate-100 pb-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                                <ActiveIcon className="w-6 h-6 text-indigo-600" />
                            </div>
                            <CardTitle className="text-2xl text-slate-900">{activeMetric.title}</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="p-6 md:p-8 space-y-8">

                            {/* Definition Section */}
                            <div className="space-y-3">
                                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                                    <BookOpen className="w-5 h-5 text-indigo-500" /> Clear Definition
                                </h3>
                                <p className="text-slate-700 leading-relaxed text-lg">
                                    {activeMetric.definition}
                                </p>
                            </div>

                            {/* Use Case Section */}
                            <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100 rounded-full blur-3xl opacity-50 -mr-10 -mt-10 pointer-events-none"></div>
                                <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2 mb-3">
                                    <Target className="w-5 h-5 text-indigo-500" /> Real-World Use Case
                                </h3>
                                <p className="text-indigo-900/90 leading-relaxed font-medium text-lg">
                                    {activeMetric.useCase}
                                </p>
                            </div>

                            {/* Visual Breakdown / Description Section */}
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2 mb-4">
                                    <Layers className="w-5 h-5 text-indigo-500" /> Deep Dive & Visuals
                                </h3>
                                {activeMetric.description}
                            </div>

                            {parsedData && (
                                <div className="space-y-10 pt-8 border-t border-slate-200 mt-12">

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                <Activity className="w-5 h-5 text-indigo-500" /> Why This Matters
                                            </h3>
                                            <div className="prose prose-slate bg-white p-5 rounded-xl border border-slate-200 shadow-sm leading-relaxed">
                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsedData.whyItMatters}</ReactMarkdown>
                                            </div>

                                            {parsedData.formulas && (
                                                <>
                                                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 mt-6">
                                                        <Box className="w-5 h-5 text-indigo-500" /> Core Formulas
                                                    </h3>
                                                    <div className="prose prose-slate bg-slate-50 p-5 rounded-xl border border-slate-200 leading-relaxed">
                                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsedData.formulas}</ReactMarkdown>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <div className="space-y-4">
                                            {parsedData.example && (
                                                <>
                                                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                        <BookOpen className="w-5 h-5 text-indigo-500" /> Example Scenario
                                                    </h3>
                                                    <div className="prose prose-slate bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 leading-relaxed">
                                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsedData.example}</ReactMarkdown>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                <HelpCircle className="w-5 h-5 text-sky-500" /> What Good Teams Ask
                                            </h3>
                                            <ul className="space-y-3">
                                                {parsedData.goodTeamsAsk.map((q, i) => (
                                                    <li key={i} className="flex items-start gap-3 text-base text-slate-700 bg-white p-4 rounded-lg border border-slate-100 shadow-sm leading-relaxed">
                                                        <span className="text-sky-500 font-bold mt-0.5">•</span> {q}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                <AlertOctagon className="w-5 h-5 text-rose-500" /> Common Mistakes
                                            </h3>
                                            <ul className="space-y-3">
                                                {parsedData.commonMistakes.map((m, i) => (
                                                    <li key={i} className="flex items-start gap-3 text-base text-rose-800 bg-rose-50 p-4 rounded-lg border border-rose-100 leading-relaxed">
                                                        <span className="text-rose-500 font-bold mt-0.5">✕</span> {m}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                <BarChart2 className="w-5 h-5 text-indigo-500" /> High-Signal Interpretation
                                            </h3>
                                            <ul className="space-y-3">
                                                {parsedData.highSignal.map((s, i) => {
                                                    const [condition, result] = s.split('->');
                                                    return (
                                                        <li key={i} className="text-base text-slate-700 bg-white p-4 rounded-lg border border-slate-100 shadow-sm leading-relaxed">
                                                            {condition && <span className="font-semibold text-slate-900 block sm:inline">{condition} <ArrowRight className="inline w-4 h-4 text-indigo-400 mx-1 hidden sm:inline" /> </span>}
                                                            {result}
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                <Wrench className="w-5 h-5 text-amber-500" /> Tools & Measurement
                                            </h3>
                                            <div className="prose prose-slate bg-white p-5 rounded-xl border border-slate-200 mb-4 leading-relaxed">
                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsedData.howToMeasure}</ReactMarkdown>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {parsedData.tools.map((t, i) => (
                                                    <span key={i} className="inline-flex items-center px-3 py-1.5 rounded-md text-sm font-medium bg-slate-100 text-slate-800 border border-slate-200" dangerouslySetInnerHTML={{ __html: t.replace(/\\*\\*(.*?)\\*\\*/g, '<strong>$1</strong>') }}>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {parsedData.externalLinks.length > 0 && (
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                                <LinkIcon className="w-5 h-5 text-indigo-500" /> External Links
                                            </h3>
                                            <div className="flex flex-wrap gap-3">
                                                {parsedData.externalLinks.map((link, i) => (
                                                    <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex flex-col p-4 bg-white border border-slate-200 rounded-lg hover:border-indigo-400 hover:shadow-sm transition-all group w-full sm:w-auto min-w-[250px]">
                                                        <span className="font-medium text-slate-800 group-hover:text-indigo-600 transition-colors text-base">{link.text}</span>
                                                        <span className="text-sm text-slate-400 mt-1 truncate max-w-[300px]">{link.url}</span>
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            )}

                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
