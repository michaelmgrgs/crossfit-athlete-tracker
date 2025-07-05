import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MovementsList } from "@/components/movements-list"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function MovementsPage() {
  return (
    <div className="container py-6 md:py-12">
      <div className="flex flex-col items-start gap-4 md:flex-row md:justify-between">
        <div className="grid gap-1">
          <h1 className="text-3xl font-bold tracking-tight">Your Movements</h1>
          <p className="text-muted-foreground">Track your personal records across all CrossFit movements.</p>
        </div>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Movement Library</CardTitle>
            <CardDescription>All movements you've performed with your personal records</CardDescription>
            <div className="flex flex-col gap-4 mt-4 sm:flex-row">
              {/* <Input placeholder="Search movements..." className="sm:max-w-xs" />
              <Select defaultValue="all">
                <SelectTrigger className="sm:max-w-xs">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="strength">Strength</SelectItem>
                  <SelectItem value="olympic">Olympic Lifts</SelectItem>
                  <SelectItem value="gymnastics">Gymnastics</SelectItem>
                  <SelectItem value="conditioning">Conditioning</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="pr">
                <SelectTrigger className="sm:max-w-xs">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pr">Highest PR</SelectItem>
                  <SelectItem value="recent">Most Recent</SelectItem>
                  <SelectItem value="name">Alphabetical</SelectItem>
                  <SelectItem value="improvement">Most Improvement</SelectItem>
                </SelectContent>
              </Select>  todo uncomment for searching*/}
            </div>
          </CardHeader>
          <CardContent>
            <MovementsList />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
