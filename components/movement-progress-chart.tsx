"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"

export function MovementProgressChart() {
  const [selectedMovement, setSelectedMovement] = useState("squat")

  // This would be replaced with actual chart implementation
  // using a library like Recharts or Chart.js
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Select value={selectedMovement} onValueChange={setSelectedMovement}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select movement" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="squat">Back Squat</SelectItem>
            <SelectItem value="deadlift">Deadlift</SelectItem>
            <SelectItem value="bench">Bench Press</SelectItem>
            <SelectItem value="clean">Clean</SelectItem>
            <SelectItem value="snatch">Snatch</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="h-[300px] border-2 border-dashed rounded-md flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p>Movement progress chart will be displayed here</p>
          <p className="text-sm">Showing weight progression for {getMovementName(selectedMovement)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
        <StatCard label="Current Max" value="120kg" />
        <StatCard label="Starting Weight" value="60kg" />
        <StatCard label="Improvement" value="+100%" />
        <StatCard label="Last Increase" value="5kg (2 days ago)" />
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

function getMovementName(value: string): string {
  const movements = {
    squat: "Back Squat",
    deadlift: "Deadlift",
    bench: "Bench Press",
    clean: "Clean",
    snatch: "Snatch",
  }
  return movements[value as keyof typeof movements] || value
}
