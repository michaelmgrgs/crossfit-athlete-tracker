"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Award, Calendar, ArrowUp, ChevronRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { useUserMoves } from "@/contexts/user-moves-context"
import { format, parseISO, isValid } from "date-fns"

export function MovementsList() {
  const { userMoves, loading, error } = useUserMoves()
  const [expandedMovement, setExpandedMovement] = useState<string | null>(null)

  const toggleExpand = (movementName: string) => {
    setExpandedMovement(expandedMovement === movementName ? null : movementName)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading your movements...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive">Failed to load movements</p>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    )
  }

  // Group movements by name and calculate stats
  const movementStats = userMoves.reduce(
    (acc, move) => {
      const moveName = move.MoveName
      if (!acc[moveName]) {
        acc[moveName] = {
          name: moveName,
          type: move.type || "",
          personalRecord: move.waight,
          prDate: move.Date,
          startingWeight: move.waight,
          startDate: move.Date,
          totalSessions: 0,
          allWeights: [],
        }
      }

      acc[moveName].totalSessions += 1
      acc[moveName].allWeights.push({
        weight: move.waight,
        date: move.Date,
        reps: move.Reps,
        rounds: move.rounds || 1,
      })

      // Update PR if this weight is higher
      if (move.waight > acc[moveName].personalRecord) {
        acc[moveName].personalRecord = move.waight
        acc[moveName].prDate = move.Date
      }

      // Update starting weight if this date is earlier
      const currentDate = parseISO(move.Date)
      const startDate = parseISO(acc[moveName].startDate)
      if (isValid(currentDate) && isValid(startDate) && currentDate < startDate) {
        acc[moveName].startingWeight = move.waight
        acc[moveName].startDate = move.Date
      }

      return acc
    },
    {} as Record<string, any>,
  )

  const movements = Object.values(movementStats).map((movement: any) => ({
    ...movement,
    improvement:
      movement.personalRecord > movement.startingWeight
        ? `+${Math.round(((movement.personalRecord - movement.startingWeight) / movement.startingWeight) * 100)}%`
        : "0%",
  }))

  if (movements.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No movements recorded yet</p>
        <p className="text-sm text-muted-foreground">Start attending sessions to track your progress!</p>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString)
      return isValid(date) ? format(date, "MMM d, yyyy") : "Date unknown"
    } catch {
      return "Date unknown"
    }
  }

  return (
    <div className="space-y-4">
      {movements.map((movement) => (
        <Card key={movement.name} className="overflow-hidden">
          <div
            className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => toggleExpand(movement.name)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="font-medium text-lg">{movement.name}</div>
                {/* <Badge variant="outline" className="hidden sm:flex">
                  {movement.type}
                </Badge> todo uncomment when type avail */}
              </div>
              <div className="flex items-center gap-4">
                <div className="text-xl font-bold">{movement.personalRecord}kg</div>
                <Award className="h-5 w-5 text-yellow-500" />
                <ChevronRight
                  className={`h-5 w-5 transition-transform ${expandedMovement === movement.name ? "rotate-90" : ""}`}
                />
              </div>
            </div>
          </div>

          {expandedMovement === movement.name && (
            <CardContent className="pt-0 pb-4 border-t">
              <div className="grid gap-4 sm:grid-cols-3 mt-4">
                <div className="space-y-1">
                  <div className="text-sm font-medium text-muted-foreground">Personal Record</div>
                  <div className="text-lg font-bold">{movement.personalRecord}kg</div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(movement.prDate)}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-medium text-muted-foreground">Starting Weight</div>
                  <div className="text-lg font-bold">{movement.startingWeight}kg</div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatDate(movement.startDate)}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm font-medium text-muted-foreground">Improvement</div>
                  <div className="text-lg font-bold flex items-center">
                    {movement.improvement}
                    <ArrowUp className="h-4 w-4 ml-1 text-green-500" />
                  </div>
                  <div className="text-xs text-muted-foreground">{movement.totalSessions} sessions</div>
                </div>
              </div>

              {/* Recent entries with rounds */}
              <div className="mt-4">
                <h4 className="text-sm font-medium text-muted-foreground mb-2">Recent Entries</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {movement.allWeights.slice(0, 5).map((entry: any, i: number) => (
                    <div key={i} className="flex items-center justify-between text-sm p-2 bg-muted/30 rounded">
                      <span>{entry.weight}kg</span>
                      <span>
                        {entry.reps} reps {entry.rounds > 1 && `x ${entry.rounds} rounds`}
                      </span>
                      <span className="text-muted-foreground">{formatDate(entry.date)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/movements/${encodeURIComponent(movement.name)}`}>View History</Link>
                </Button>
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  )
}
