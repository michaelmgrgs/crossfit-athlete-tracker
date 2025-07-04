import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SessionList } from "@/components/session-list"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Import additional components
import { DateRangePicker } from "@/components/date-range-picker"

export default function SessionsPage() {
  return (
    <div className="container py-6 md:py-12">
      <div className="flex flex-col items-start gap-4 md:flex-row md:justify-between">
        <div className="grid gap-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Training Sessions</h1>
          <p className="text-muted-foreground">View available sessions and record your weights.</p>
        </div>
      </div>

      <div className="mt-6 md:mt-8">
        <Tabs defaultValue="today">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="today" className="text-xs sm:text-sm">
              Today
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="text-xs sm:text-sm">
              Upcoming
            </TabsTrigger>
            <TabsTrigger value="past" className="text-xs sm:text-sm">
              Past Sessions
            </TabsTrigger>
          </TabsList>
          <TabsContent value="today" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Today's Sessions</CardTitle>
                <CardDescription>Sessions available today that you can attend</CardDescription>
              </CardHeader>
              <CardContent>
                <SessionList type="today" />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="upcoming" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Sessions</CardTitle>
                <CardDescription>Sessions scheduled for the coming days</CardDescription>
              </CardHeader>
              <CardContent>
                <SessionList type="upcoming" />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="past" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-4">
                  <div>
                    <CardTitle>Past Sessions</CardTitle>
                    <CardDescription>Sessions you've attended and recorded weights for</CardDescription>
                  </div>
                  <DateRangePicker />
                </div>
              </CardHeader>
              <CardContent>
                <SessionList type="past" />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
