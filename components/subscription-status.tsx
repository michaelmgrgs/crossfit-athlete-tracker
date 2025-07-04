"use client"

import { Progress } from "@/components/ui/progress"
import { useSubscription } from "@/contexts/subscription-context"
import { Loader2, AlertCircle } from "lucide-react"
import { format, parseISO, isValid } from "date-fns"
import { Badge } from "@/components/ui/badge"

interface SubscriptionStatusProps {
  detailed?: boolean
}

export function SubscriptionStatus({ detailed = false }: SubscriptionStatusProps) {
  const { subscriptionStats, loading, error } = useSubscription()

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2 text-sm text-muted-foreground">Loading subscription...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 py-4">
        <AlertCircle className="h-5 w-5 text-destructive" />
        <div>
          <p className="text-sm text-destructive">Failed to load subscription</p>
          <p className="text-xs text-muted-foreground">{error}</p>
        </div>
      </div>
    )
  }

  if (!subscriptionStats) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-muted-foreground">No active subscription found</p>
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

  const progressValue = Math.min(
    100,
    Math.max(0, 100 - (subscriptionStats.remainingSessions / subscriptionStats.totalSessions) * 100),
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-bold">{subscriptionStats.category} Plan</div>
        <Badge variant={subscriptionStats.subscriptionActive ? "default" : "destructive"}>
          {subscriptionStats.subscriptionActive ? "Active" : "Expired"}
        </Badge>
      </div>

      <p className="text-sm text-muted-foreground">
        {subscriptionStats.subscriptionActive
          ? `Expires on ${formatDate(subscriptionStats.endDate)}`
          : `Expired on ${formatDate(subscriptionStats.endDate)}`}
      </p>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span>Sessions Used</span>
          <span className="font-medium">
            {subscriptionStats.attendedSessions} of {subscriptionStats.totalSessions}
          </span>
        </div>
        <Progress value={progressValue} className="h-2" />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{subscriptionStats.remainingSessions} sessions remaining</span>
          <span>{Math.round(subscriptionStats.progressPercentage)}% used</span>
        </div>
      </div>

      {detailed && (
        <div className="space-y-4 pt-4">
          <div className="grid gap-2">
            <div className="flex items-center justify-between text-sm">
              <span>Subscription started</span>
              <span className="font-medium">{formatDate(subscriptionStats.startDate)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Total sessions included</span>
              <span className="font-medium">{subscriptionStats.totalSessions}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Sessions attended</span>
              <span className="font-medium">{subscriptionStats.attendedSessions}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Sessions remaining</span>
              <span className="font-medium text-primary">{subscriptionStats.remainingSessions}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
