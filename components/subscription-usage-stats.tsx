"use client"

import { useSubscription } from "@/contexts/subscription-context"
import { useClasses } from "@/contexts/classes-context"
import { Loader2, Calendar, TrendingUp, Clock } from "lucide-react"
import { parseISO, isValid } from "date-fns"

export function SubscriptionUsageStats() {
  const { subscriptionStats, attendance, loading, error } = useSubscription()
  const { allClasses } = useClasses()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2 text-sm text-muted-foreground">Loading usage stats...</span>
      </div>
    )
  }

  if (error || !subscriptionStats) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-muted-foreground">Unable to load usage statistics</p>
      </div>
    )
  }

  // Calculate weekly average
  const subscriptionStart = parseISO(subscriptionStats.startDate)
  const subscriptionEnd = parseISO(subscriptionStats.endDate)

  if (!isValid(subscriptionStart) || !isValid(subscriptionEnd)) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-muted-foreground">Invalid subscription dates</p>
      </div>
    )
  }

  const totalWeeks = Math.ceil((subscriptionEnd.getTime() - subscriptionStart.getTime()) / (7 * 24 * 60 * 60 * 1000))
  const weeklyAverage = totalWeeks > 0 ? (subscriptionStats.attendedSessions / totalWeeks).toFixed(1) : "0"

  // Find most active day of the week
  const attendedClasses = attendance
    .map((att) => allClasses.find((cls) => cls.ClassId === att.ClassId))
    .filter((cls) => cls !== undefined)
    .map((cls) => {
      try {
        const date = parseISO(cls!.ClassTime)
        return isValid(date) ? date.getDay() : null
      } catch {
        return null
      }
    })
    .filter((day) => day !== null)

  const dayCount = attendedClasses.reduce(
    (acc, day) => {
      acc[day!] = (acc[day!] || 0) + 1
      return acc
    },
    {} as Record<number, number>,
  )

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  const mostActiveDay =
    Object.entries(dayCount).length > 0
      ? dayNames[Number.parseInt(Object.entries(dayCount).sort(([, a], [, b]) => b - a)[0][0])]
      : "No data"

  // Calculate efficiency (sessions used vs time passed)
  const now = new Date()
  const timePassedRatio = Math.min(
    1,
    (now.getTime() - subscriptionStart.getTime()) / (subscriptionEnd.getTime() - subscriptionStart.getTime()),
  )
  const expectedSessions = Math.floor(subscriptionStats.totalSessions * timePassedRatio)
  const efficiency =
    expectedSessions > 0 ? Math.round((subscriptionStats.attendedSessions / expectedSessions) * 100) : 0

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="flex items-center gap-3 p-4 border rounded-lg">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Calendar className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <div className="text-sm font-medium text-muted-foreground">Weekly Average</div>
          <div className="text-2xl font-bold">{weeklyAverage}</div>
          <div className="text-xs text-muted-foreground">sessions per week</div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 border rounded-lg">
        <div className="p-2 bg-green-100 rounded-lg">
          <TrendingUp className="h-5 w-5 text-green-600" />
        </div>
        <div>
          <div className="text-sm font-medium text-muted-foreground">Efficiency</div>
          <div className="text-2xl font-bold">{efficiency}%</div>
          <div className="text-xs text-muted-foreground">vs expected usage</div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 border rounded-lg">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Clock className="h-5 w-5 text-purple-600" />
        </div>
        <div>
          <div className="text-sm font-medium text-muted-foreground">Most Active Day</div>
          <div className="text-lg font-bold">{mostActiveDay}</div>
          <div className="text-xs text-muted-foreground">{dayCount[dayNames.indexOf(mostActiveDay)] || 0} sessions</div>
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 border rounded-lg">
        <div className="p-2 bg-orange-100 rounded-lg">
          <Calendar className="h-5 w-5 text-orange-600" />
        </div>
        <div>
          <div className="text-sm font-medium text-muted-foreground">Days Left</div>
          <div className="text-2xl font-bold">
            {Math.max(0, Math.ceil((subscriptionEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)))}
          </div>
          <div className="text-xs text-muted-foreground">until expiry</div>
        </div>
      </div>
    </div>
  )
}
