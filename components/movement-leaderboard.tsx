"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export function MovementLeaderboard() {
  const [category, setCategory] = useState("strength")

  // This would typically fetch from your API
  const strengthMovements = [
    { name: "Back Squat", value: "140kg", date: "May 15, 2025" },
    { name: "Deadlift", value: "180kg", date: "April 22, 2025" },
    { name: "Bench Press", value: "110kg", date: "June 1, 2025" },
    { name: "Shoulder Press", value: "75kg", date: "May 28, 2025" },
    { name: "Clean & Jerk", value: "100kg", date: "June 5, 2025" },
    { name: "Snatch", value: "80kg", date: "May 10, 2025" },
  ]

  const conditioningMovements = [
    { name: "500m Row", value: "1:32", date: "June 2, 2025" },
    { name: "1 Mile Run", value: "6:45", date: "May 20, 2025" },
    { name: "Burpees (1 min)", value: "28 reps", date: "June 8, 2025" },
    { name: "Double Unders (1 min)", value: "87 reps", date: "May 25, 2025" },
    { name: "Assault Bike (1 min)", value: "28 cals", date: "June 1, 2025" },
    { name: "Wall Balls (2 min)", value: "65 reps", date: "May 18, 2025" },
  ]

  const movements = category === "strength" ? strengthMovements : conditioningMovements

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="strength">Strength</SelectItem>
            <SelectItem value="conditioning">Conditioning</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Movement</TableHead>
            <TableHead>Personal Record</TableHead>
            <TableHead className="hidden sm:table-cell">Date Achieved</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {movements.map((movement, i) => (
            <TableRow key={i}>
              <TableCell>{movement.name}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {movement.value}
                  {i === 0 && <Badge className="bg-yellow-500">Best</Badge>}
                </div>
              </TableCell>
              <TableCell className="hidden sm:table-cell">{movement.date}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
