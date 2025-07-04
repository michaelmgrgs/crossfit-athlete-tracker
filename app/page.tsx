import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dumbbell, Calendar, Clock } from "lucide-react"
import { RecentSessions } from "@/components/recent-sessions"
import { SubscriptionStatus } from "@/components/subscription-status"

export default function Home() {
  return (
    <div className="container py-6 md:py-12">
      <div className="flex flex-col items-start gap-4 md:flex-row md:justify-between">
        <div className="grid gap-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Welcome back, Athlete!</h1>
          <p className="text-muted-foreground">Track your CrossFit journey and monitor your progress.</p>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Button asChild className="w-full md:w-auto">
            <Link href="/sessions">
              <Dumbbell className="mr-2 h-4 w-4" />
              View Sessions
            </Link>
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2 mt-6 md:mt-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <RecentSessions />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Subscription Status</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <SubscriptionStatus />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
