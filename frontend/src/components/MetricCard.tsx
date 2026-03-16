import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { BookOpen } from "lucide-react"

interface MetricCardProps {
    name: string
    value: number
    unit: string
    higherIsBetter: boolean
    description: string
    whatItMeans: string
    whatItDoesNotMean: string
    checkNext: string
    onNavigate?: (tab: string, hash?: string) => void
}

function getColor(value: number, higherIsBetter: boolean): string {
    if (higherIsBetter) {
        if (value > 75) return "text-emerald-600"
        if (value > 40) return "text-amber-600"
        return "text-red-500"
    } else {
        if (value > 75) return "text-red-500"
        if (value > 40) return "text-amber-600"
        return "text-emerald-600"
    }
}

function getProgressColor(value: number, higherIsBetter: boolean): string {
    if (higherIsBetter) {
        if (value > 75) return "[&>div]:bg-emerald-500"
        if (value > 40) return "[&>div]:bg-amber-500"
        return "[&>div]:bg-red-500"
    } else {
        if (value > 75) return "[&>div]:bg-red-500"
        if (value > 40) return "[&>div]:bg-amber-500"
        return "[&>div]:bg-emerald-500"
    }
}

export default function MetricCard({
    name, value, unit, higherIsBetter, description,
    whatItMeans, whatItDoesNotMean, checkNext, onNavigate
}: MetricCardProps) {
    const isPercentage = unit === "%"
    const displayName = name.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())
    const colorClass = getColor(isPercentage ? value : Math.min(value / 100, 100), higherIsBetter)
    const [expanded, setExpanded] = React.useState(false)

    return (
        <Card className="shadow-sm hover:shadow-md transition-shadow cursor-pointer border-slate-200" onClick={() => setExpanded(!expanded)}>
            <CardHeader className="pb-2 pt-4 px-4">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-slate-600 tracking-wide uppercase">
                        {displayName}
                    </CardTitle>
                    <span className={`text-2xl font-bold tabular-nums ${colorClass}`}>
                        {typeof value === 'number' ? (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toFixed(1)) : value}
                        <span className="text-xs font-normal ml-1 text-slate-400">{unit}</span>
                    </span>
                </div>
            </CardHeader>
            <CardContent className="px-4 pb-3 space-y-2">
                {isPercentage && (
                    <Progress value={Math.min(value, 100)} className={`h-2 ${getProgressColor(value, higherIsBetter)}`} />
                )}
                <p className="text-xs text-slate-500">{description}</p>

                {expanded && (
                    <div className="mt-3 space-y-2 text-xs border-t border-slate-100 pt-3 animate-in slide-in-from-top-2 duration-200">
                        <div className="bg-blue-50 rounded-md p-2">
                            <span className="font-semibold text-blue-700">✓ What it means:</span>
                            <p className="text-blue-600 mt-0.5">{whatItMeans}</p>
                        </div>
                        <div className="bg-orange-50 rounded-md p-2">
                            <span className="font-semibold text-orange-700">✗ What it doesn't mean:</span>
                            <p className="text-orange-600 mt-0.5">{whatItDoesNotMean}</p>
                        </div>
                        <div className="bg-slate-50 rounded-md p-2">
                            <span className="font-semibold text-slate-600">→ Check next:</span>
                            <span className="text-slate-500 ml-1">{checkNext.replace(/_/g, " ")}</span>
                        </div>
                        {onNavigate && (
                            <Button
                                variant="outline"
                                className="w-full mt-2 bg-indigo-50 border-indigo-100 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 flex items-center gap-2 justify-center"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    onNavigate("guide", `metric-${name}`)
                                }}
                            >
                                <BookOpen className="w-4 h-4" /> Deep Dive in Architecture Guide
                            </Button>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
