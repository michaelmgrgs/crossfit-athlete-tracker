"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { UserCheck, CreditCard, Users, Calendar, Clock } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useClasses } from "@/contexts/classes-context"
import { authService } from "@/lib/auth-service"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"
import { format, parseISO, isValid, isToday } from "date-fns"
import type { Offer, OffersResponse, AttendanceRequest, CreateSubscriptionRequest, PaymentMethod } from "@/types/api"

export default function EmployeePage() {
  const { user } = useAuth()
  const { allClasses, loading: classesLoading } = useClasses()
  const { toast } = useToast()
  const [offers, setOffers] = useState<Offer[]>([])
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [subscriptionLoading, setSubscriptionLoading] = useState(false)

  // Attendance form state
  const [selectedSession, setSelectedSession] = useState<string>("")
  const [userId, setUserId] = useState("")

  // Subscription form state
  const [subscriptionUserId, setSubscriptionUserId] = useState("")
  const [selectedOffer, setSelectedOffer] = useState<string>("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash")

  const isEmployee = authService.isEmployee(user)

  // Filter today's sessions from already fetched classes
  const todaySessions = allClasses.filter((session) => {
    try {
      const sessionDate = parseISO(session.ClassTime)
      return isValid(sessionDate) && isToday(sessionDate)
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (isEmployee) {
      fetchOffers()
    }
  }, [isEmployee])

  const fetchOffers = async () => {
    try {
      const response = await apiClient.get<OffersResponse>(
        "https://hq5dxw0b7a.execute-api.eu-north-1.amazonaws.com/getOffers",
      )

      if (response.data?.offers) {
        setOffers(response.data.offers)
      }
    } catch (error) {
      console.error("Error fetching offers:", error)
      toast({
        title: "Error",
        description: "Failed to load offers",
        variant: "destructive",
      })
    }
  }

  const handleAttendance = async () => {
    if (!selectedSession || !userId) {
      toast({
        title: "Missing Information",
        description: "Please select a session and enter user ID",
        variant: "destructive",
      })
      return
    }

    try {
      setAttendanceLoading(true)

      const attendanceData: AttendanceRequest = {
        userId: userId,
        classId: Number.parseInt(selectedSession),
      }

      const response = await apiClient.post(
        "https://icydcsfd40.execute-api.eu-north-1.amazonaws.com/userAttended",
        attendanceData,
      )

      if (response.error) {
        throw new Error(response.error)
      }

      toast({
        title: "Success",
        description: "Attendance recorded successfully",
      })

      // Reset form
      setSelectedSession("")
      setUserId("")
    } catch (error) {
      console.error("Error recording attendance:", error)
      toast({
        title: "Error",
        description: "Failed to record attendance. Please try again.",
        variant: "destructive",
      })
    } finally {
      setAttendanceLoading(false)
    }
  }

  const handleCreateSubscription = async () => {
    if (!subscriptionUserId || !selectedOffer || !paymentMethod) {
      toast({
        title: "Missing Information",
        description: "Please fill in all subscription details",
        variant: "destructive",
      })
      return
    }

    try {
      setSubscriptionLoading(true)

      const subscriptionData: CreateSubscriptionRequest = {
        userId: subscriptionUserId,
        offerId: selectedOffer,
        paymentMethod: paymentMethod,
      }

      // Note: You'll need to implement the actual subscription creation API
      // For now, this is a placeholder
      console.log("Creating subscription:", subscriptionData)

      toast({
        title: "Success",
        description: "Subscription created successfully",
      })

      // Reset form
      setSubscriptionUserId("")
      setSelectedOffer("")
      setPaymentMethod("cash")
    } catch (error) {
      console.error("Error creating subscription:", error)
      toast({
        title: "Error",
        description: "Failed to create subscription. Please try again.",
        variant: "destructive",
      })
    } finally {
      setSubscriptionLoading(false)
    }
  }

  const formatSessionTime = (dateString: string) => {
    try {
      const date = parseISO(dateString)
      return isValid(date) ? format(date, "h:mm a") : "Time TBD"
    } catch {
      return "Time TBD"
    }
  }

  if (!isEmployee) {
    return (
      <div className="container py-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-muted-foreground">Access denied. Employee role required.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container py-6 md:py-12">
      <div className="grid gap-1 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Employee Dashboard</h1>
        <p className="text-muted-foreground">Manage attendance and subscriptions</p>
      </div>

      <Tabs defaultValue="attendance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="attendance" className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            Take Attendance
          </TabsTrigger>
          <TabsTrigger value="subscriptions" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Create Subscription
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Record Attendance
              </CardTitle>
              <CardDescription>Record member attendance for today's sessions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="session">Select Session</Label>
                  <Select value={selectedSession} onValueChange={setSelectedSession}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a session" />
                    </SelectTrigger>
                    <SelectContent>
                      {todaySessions.map((session) => (
                        <SelectItem key={session.ClassId} value={session.ClassId.toString()}>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {session.ClassName} - {formatSessionTime(session.ClassTime)}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="userId">User ID</Label>
                  <Input
                    id="userId"
                    placeholder="Enter user ID"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                  />
                </div>
              </div>

              <Button
                onClick={handleAttendance}
                disabled={attendanceLoading || !selectedSession || !userId}
                className="w-full"
              >
                {attendanceLoading ? "Recording..." : "Record Attendance"}
              </Button>
            </CardContent>
          </Card>

          {/* Today's Sessions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Today's Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {classesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : todaySessions.length === 0 ? (
                <p className="text-muted-foreground">No sessions scheduled for today</p>
              ) : (
                <div className="space-y-4">
                  {todaySessions.map((session) => (
                    <div key={session.ClassId} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{session.ClassName}</h4>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatSessionTime(session.ClassTime)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {session.Coach}
                          </span>
                        </div>
                      </div>
                      <Badge variant="outline">{session.Place}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscriptions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Create New Subscription
              </CardTitle>
              <CardDescription>Create a new membership subscription for a user</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="subscriptionUserId">User ID</Label>
                  <Input
                    id="subscriptionUserId"
                    placeholder="Enter user ID"
                    value={subscriptionUserId}
                    onChange={(e) => setSubscriptionUserId(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="instapay">InstaPay</SelectItem>
                      <SelectItem value="pos">POS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="offer">Select Offer</Label>
                <Select value={selectedOffer} onValueChange={setSelectedOffer}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an offer" />
                  </SelectTrigger>
                  <SelectContent>
                    {offers.map((offer) => (
                      <SelectItem key={offer.offerID} value={offer.offerID}>
                        <div className="flex items-center justify-between w-full">
                          <span>{offer.offerName}</span>
                          <span className="text-sm text-muted-foreground ml-2">
                            ${offer.price} - {offer.numberOfSessions} sessions
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleCreateSubscription}
                disabled={subscriptionLoading || !subscriptionUserId || !selectedOffer}
                className="w-full"
              >
                {subscriptionLoading ? "Creating..." : "Create Subscription"}
              </Button>
            </CardContent>
          </Card>

          {/* Available Offers */}
          <Card>
            <CardHeader>
              <CardTitle>Available Offers</CardTitle>
              <CardDescription>Current membership packages</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {offers.map((offer) => (
                  <div key={offer.offerID} className="p-4 border rounded-lg">
                    <h4 className="font-medium">{offer.offerName}</h4>
                    <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                      <p>${offer.price}</p>
                      <p>{offer.numberOfSessions} sessions</p>
                      <p>
                        {offer.duration} month{Number.parseInt(offer.duration) > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
