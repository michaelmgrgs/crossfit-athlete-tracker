import { CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function UpcomingSession() {
  // This would typically fetch from your API
  const upcomingSession = {
    date: "Tomorrow, 6:00 PM",
    type: "CrossFit WOD",
    coach: "Coach Mike",
    remainingSpots: 3,
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center">
        <CalendarDays className="mr-2 h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">{upcomingSession.date}</span>
      </div>
      <div>
        <div className="text-2xl font-bold">{upcomingSession.type}</div>
        <p className="text-sm text-muted-foreground">with {upcomingSession.coach}</p>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{upcomingSession.remainingSpots} spots remaining</span>
        <Button size="sm" asChild>
          <Link href="/sessions/book">Book Now</Link>
        </Button>
      </div>
    </div>
  )
}
