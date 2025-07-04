"use client"

import { useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Award, Calendar, ArrowUp, Loader2 } from "lucide-react"
import { useUserMoves } from "@/contexts/user-moves-context"
import { format, parseISO, isValid } from "date-fns"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function MovementDetailPage() {
  const params = useParams()
  const movementName = decodeURIComponent(params.id as string)
  const { userMoves, loading, error } = useUserMoves()

  if (loading) {
    return (
      <div className="container py-6 md:py-12">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading movement details...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-6 md:py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Error Loading Movement</h1>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  // Filter moves for this specific movement
  const movementData = userMoves.filter((move) => move.MoveName === movementName)

  if (movementData.length === 0) {
    return (
      <div className="container py-6 md:py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Movement Not Found</h1>
          <p className="text-muted-foreground">No data found for this movement.</p>
        </div>
      </div>
    )
  }

  // Calculate stats
  const personalRecord = Math.max(...movementData.map((move) => move.waight))
  const startingWeight = Math.min(...movementData.map((move) => move.waight))
  const improvement =
    personalRecord > startingWeight
      ? `+${Math.round(((personalRecord - startingWeight) / startingWeight) * 100)}%`
      : "0%"

  const prEntry = movementData.find((move) => move.waight === personalRecord)
  const startEntry = movementData.find((move) => move.waight === startingWeight)

  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString)
      return isValid(date) ? format(date, "PPP") : "Date unknown"
    } catch {
      return "Date unknown"
    }
  }

  // Sort by date (newest first)
  const sortedData = [...movementData].sort((a, b) => new Date(b.Date).getTime() - new Date(a.Date).getTime())

  return (
    <div className="container py-6 md:py-12">
      <div className="flex flex-col items-start gap-4 md:flex-row md:justify-between">
        <div className="grid gap-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">{movementName}</h1>
            <Badge variant="outline">{movementData[0]?.type || "movement"}</Badge>
          </div>
          <p className="text-muted-foreground">Track your progress and history for this movement.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm font-medium text-muted-foreground">Personal Record</div>
            <div className="text-3xl font-bold mt-1 flex items-center">
              {personalRecord}kg
              <Award className="h-5 w-5 ml-2 text-yellow-500" />
            </div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <Calendar className="h-3 w-3 mr-1" />
              {prEntry ? formatDate(prEntry.Date) : "Unknown"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm font-medium text-muted-foreground">Starting Weight</div>
            <div className="text-3xl font-bold mt-1">{startingWeight}kg</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <Calendar className="h-3 w-3 mr-1" />
              {startEntry ? formatDate(startEntry.Date) : "Unknown"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm font-medium text-muted-foreground">Improvement</div>
            <div className="text-3xl font-bold mt-1 flex items-center">
              {improvement}
              <ArrowUp className="h-5 w-5 ml-2 text-green-500" />
            </div>
            <div className="text-xs text-muted-foreground mt-1">Since first recorded</div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Session History</CardTitle>
            <CardDescription>All recorded weights for {movementName}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Weight</TableHead>
                  <TableHead>Reps</TableHead>
                  <TableHead>Rounds</TableHead>
                  <TableHead className="text-right">Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedData.map((entry, i) => (
                  <TableRow key={i}>
                    <TableCell>{formatDate(entry.Date)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {entry.waight}kg
                        {entry.waight === personalRecord && <Badge className="bg-yellow-500">PR</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>{entry.Reps}</TableCell>
                    <TableCell>{entry.rounds || 1}</TableCell>
                    <TableCell className="text-right">
                      {i === 0 ? "Latest session" : i === sortedData.length - 1 ? "First recorded" : ""}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
