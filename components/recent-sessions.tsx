"use client"

import { ArrowUpRight, Loader2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useClasses } from "@/contexts/classes-context"
import { format, isToday, parseISO, isValid } from "date-fns"

export function RecentSessions() {
  const { upcomingClasses, loading, error } = useClasses()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2 text-sm text-muted-foreground">Loading sessions...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-destructive">Failed to load sessions</p>
        <p className="text-xs text-muted-foreground">{error}</p>
      </div>
    )
  }

  // Helper function to safely check if a date is today
  const isSessionToday = (dateString: string) => {
    try {
      const classDate = parseISO(dateString)
      return isValid(classDate) && isToday(classDate)
    } catch {
      return false
    }
  }

  // Helper function to safely format time
  const formatSessionTime = (dateString: string) => {
    try {
      const classDate = parseISO(dateString)
      return isValid(classDate) ? format(classDate, "h:mm a") : "Time TBD"
    } catch {
      return "Time TBD"
    }
  }

  // Filter upcoming classes for today
  const todaySessions = upcomingClasses.filter((classItem) => isSessionToday(classItem.ClassTime))

  if (todaySessions.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-muted-foreground">No sessions scheduled for today</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {todaySessions.slice(0, 3).map((session, index) => (
        <div key={`${session.ClassId}-${session.ClassTime}-${index}`} className="flex items-center justify-between">
          <div>
            <div className="font-medium">{session.ClassName || "Session"}</div>
            <div className="text-sm text-muted-foreground">
              {formatSessionTime(session.ClassTime)} with {session.Coach || "Coach TBD"}
            </div>
            <div className="text-xs text-muted-foreground">{session.Place || "Location TBD"}</div>
          </div>
          <Button size="sm" variant="outline" asChild>
            <Link href={`/sessions/${session.ClassId}`}>View</Link>
          </Button>
        </div>
      ))}
      <div className="pt-2">
        <Link href="/sessions" className="text-sm font-medium text-primary flex items-center">
          View all sessions
          <ArrowUpRight className="ml-1 h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
