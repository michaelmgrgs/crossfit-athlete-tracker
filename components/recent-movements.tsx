import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

export function RecentMovements() {
  // This would typically fetch from your API
  const recentMovements = [
    { name: "Back Squat", weight: "120kg", date: "2 days ago" },
    { name: "Deadlift", weight: "160kg", date: "3 days ago" },
    { name: "Clean & Jerk", weight: "90kg", date: "5 days ago" },
  ]

  return (
    <div className="space-y-4">
      {recentMovements.map((movement, i) => (
        <div key={i} className="flex items-center justify-between">
          <div>
            <div className="font-medium">{movement.name}</div>
            <div className="text-sm text-muted-foreground">{movement.date}</div>
          </div>
          <div className="font-bold">{movement.weight}</div>
        </div>
      ))}
      <div className="pt-2">
        <Link href="/movements" className="text-sm font-medium text-primary flex items-center">
          View all movements
          <ArrowUpRight className="ml-1 h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
