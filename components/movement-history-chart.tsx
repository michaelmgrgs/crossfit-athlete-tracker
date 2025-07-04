"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"

interface MovementHistoryChartProps {
  movement: any
}

export function MovementHistoryChart({ movement }: MovementHistoryChartProps) {
  const [timeRange, setTimeRange] = useState("all")

  // This would be replaced with actual chart implementation
  // using a library like Recharts or Chart.js
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="month">Last Month</SelectItem>
            <SelectItem value="quarter">Last 3 Months</SelectItem>
            <SelectItem value="year">Last Year</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="h-[300px] border-2 border-dashed rounded-md flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p>Weight progression chart will be displayed here</p>
          <p className="text-sm">Showing data for {getTimeRangeLabel(timeRange)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
        <StatCard label="Starting Weight" value={movement.startingWeight} />
        <StatCard label="Current Weight" value={movement.personalRecord} />
        <StatCard label="Improvement" value={movement.improvement} />
        <StatCard label="Sessions Tracked" value={movement.history?.length.toString() || "0"} />
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        <div className="text-lg font-bold mt-1">{value}</div>
      </CardContent>
    </Card>
  )
}

function getTimeRangeLabel(value: string): string {
  const ranges = {
    month: "Last Month",
    quarter: "Last 3 Months",
    year: "Last Year",
    all: "All Time",
  }
  return ranges[value as keyof typeof ranges] || value
}
