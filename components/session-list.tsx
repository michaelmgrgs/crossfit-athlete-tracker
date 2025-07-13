"use client"

import { Button } from "@/components/ui/button"
import { Calendar, ChevronRight, Dumbbell, Loader2 } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { useClasses } from "@/contexts/classes-context"
import { format, isToday, isFuture, isPast, parseISO, isValid } from "date-fns"
import { useUserMoves } from "@/contexts/user-moves-context"

interface SessionListProps {
  type: "today" | "upcoming" | "past"
}

export function SessionList({ type }: SessionListProps) {
  const { upcomingClasses, pastClasses, loading, error } = useClasses()
    const { submitMoves, submitting, userMoves } = useUserMoves()


  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2 text-muted-foreground">Loading sessions...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive">Failed to load sessions</p>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    )
  }

  // Helper function to safely parse dates and categorize sessions
  const categorizeSession = (dateString: string) => {
    try {
      const classDate = parseISO(dateString)
      if (!isValid(classDate)) return null

      if (isToday(classDate)) return "today"
      if (isFuture(classDate)) return "upcoming"
      if (isPast(classDate)) return "past"
      return null
    } catch {
      return null
    }
  }

  // Helper function to safely format dates
  const formatSessionDate = (dateString: string) => {
    try {
      const classDate = parseISO(dateString)
      return isValid(classDate) ? format(classDate, "MMM d, h:mm a") : "Date TBD"
    } catch {
      return "Date TBD"
    }
  }

  const formatSessionTime = (dateString: string) => {
    try {
      const classDate = parseISO(dateString)
      return isValid(classDate) ? format(classDate, "h:mm a") : "Time TBD"
    } catch {
      return "Time TBD"
    }
  }

  // Get the appropriate data source based on type
  let sessions: any[] = []
    const getSessionDate = (dateString: string) => {
    try {
      const date = parseISO(dateString)
      return isValid(date) ? date : new Date()
    } catch {
      return new Date()
    }
  }
    const checkIfWeightsRecorded = (session) => {
    if (!session) return false

    const sessionDate = getSessionDate(session.ClassTime)
    const sessionDateString = format(sessionDate, "yyyy-MM-dd")

    // Check if any moves were recorded on the same date as this session
    return session.Moves.some((sessionMove) =>
      userMoves.some(
        (userMove) =>
          userMove.MoveName.toLowerCase() === sessionMove.MoveName.toLowerCase() &&
          userMove.Date.startsWith(sessionDateString),
      ),
    )
  }

  if (type === "past") {
    // Use past classes API data
    sessions = pastClasses
    sessions.forEach(element => {
      element.weightsRecorded=checkIfWeightsRecorded(element)
      
    });
  } else {
    // For today and upcoming, filter from upcoming classes
    sessions = upcomingClasses.filter((classItem) => {
      const category = categorizeSession(classItem.ClassTime)
      return category === type
    })
  }

  return (
    <div className="space-y-4">
      {type === "past" && (
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{sessions.length}</span> sessions
          </div>
        </div>
      )}
      {sessions.map((session, index) => (
        <div
          key={`${session.ClassId}-${session.ClassTime}-${index}`}
          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-start gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="font-medium">{session.ClassName || "Session"}</div>
              <div className="text-sm text-muted-foreground">
                {type === "today" ? formatSessionTime(session.ClassTime) : formatSessionDate(session.ClassTime)} with{" "}
                {session.Coach || "Coach TBD"}
              </div>
              <div className="text-xs text-muted-foreground mb-1">{session.Place || "Location TBD"}</div>
              <div className="text-sm mt-1 flex items-center gap-1">
                <Dumbbell className="h-3 w-3" />
                <span>
                  {session.Moves && session.Moves.length > 0
                    ? session.Moves.map((move: any) => move.MoveName || "Movement").join(", ")
                    : "No movements specified"}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {type === "past" && (
              <Badge variant={session.weightsRecorded ? "outline" : "destructive"}>
                {session.weightsRecorded ? "Recorded" : "Not Recorded"}
              </Badge>
            )}
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/sessions/${session.ClassId}`}>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      ))}

      {sessions.length === 0 && (
        <div className="text-center py-8">
          <Dumbbell className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-lg font-medium">No sessions available</h3>
          <p className="text-sm text-muted-foreground">
            {type === "today"
              ? "There are no sessions scheduled for today"
              : type === "upcoming"
                ? "There are no upcoming sessions scheduled"
                : "You haven't attended any sessions yet"}
          </p>
        </div>
      )}
    </div>
  )
}
