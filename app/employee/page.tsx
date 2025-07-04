"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { QrCode, UserCheck, Clock, Users } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useClasses } from "@/contexts/classes-context"
import { authService } from "@/lib/auth-service"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { format, parseISO, isValid, isWithinInterval, addMinutes, subMinutes } from "date-fns"

interface AttendanceRecord {
  userId: string
  userName: string
  sessionId: string
  timestamp: string
}

export default function EmployeePage() {
  const { user } = useAuth()
  const { allClasses, loading: classesLoading } = useClasses()
  const { toast } = useToast()

  // Check if user is an employee
  const isEmployee = authService.isEmployee(user)

  const [userId, setUserId] = useState("")
  const [userName, setUserName] = useState("")
  const [selectedSession, setSelectedSession] = useState<string | null>(null)
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(false)

  if (!isEmployee) {
    return (
      <div className="container py-6 md:py-12">
        <Alert variant="destructive">
          <AlertDescription>You don't have permission to access the employee dashboard.</AlertDescription>
        </Alert>
      </div>
    )
  }

  // Get sessions that are within the attendance window (now or ±45 minutes)
  const getAvailableSessions = () => {
    const now = new Date()
    const windowStart = subMinutes(now, 45)
    const windowEnd = addMinutes(now, 45)

    return allClasses.filter((session) => {
      try {
        const sessionTime = parseISO(session.ClassTime)
        if (!isValid(sessionTime)) return false

        return isWithinInterval(sessionTime, { start: windowStart, end: windowEnd })
      } catch {
        return false
      }
    })
  }

  const availableSessions = getAvailableSessions()

  const handleUserIdSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId.trim()) {
      toast({
        title: "Error",
        description: "Please enter a user ID",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      // Here you would fetch user details from your API
      // For now, we'll simulate it
      const mockUserName = `User ${userId}`
      setUserName(mockUserName)

      toast({
        title: "User Found",
        description: `Found user: ${mockUserName}`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "User not found",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAttendance = async (sessionId: string) => {
    if (!userId || !userName) {
      toast({
        title: "Error",
        description: "Please scan or enter a user ID first",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const attendanceRecord: AttendanceRecord = {
        userId,
        userName,
        sessionId,
        timestamp: new Date().toISOString(),
      }

      // Here you would call your API to record attendance
      // For now, we'll add it to local state
      setAttendanceRecords((prev) => [...prev, attendanceRecord])

      toast({
        title: "Attendance Recorded",
        description: `Attendance recorded for ${userName}`,
      })

      // Clear user data for next scan
      setUserId("")
      setUserName("")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to record attendance",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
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

  const getSessionStatus = (dateString: string) => {
    try {
      const sessionTime = parseISO(dateString)
      const now = new Date()

      if (sessionTime < now) {
        return { status: "ongoing", color: "bg-green-500" }
      } else {
        return { status: "upcoming", color: "bg-blue-500" }
      }
    } catch {
      return { status: "unknown", color: "bg-gray-500" }
    }
  }

  return (
    <div className="container py-6 md:py-12">
      <div className="grid gap-1 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Employee Dashboard</h1>
        <p className="text-muted-foreground">Take attendance for training sessions.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-4 mb-8">
        {/* Quick Stats */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Sessions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableSessions.length}</div>
            <p className="text-xs text-muted-foreground">Within attendance window</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Attendance</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceRecords.length}</div>
            <p className="text-xs text-muted-foreground">Records taken</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {availableSessions.filter((s) => getSessionStatus(s.ClassTime).status === "ongoing").length}
            </div>
            <p className="text-xs text-muted-foreground">Currently running</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {availableSessions.filter((s) => getSessionStatus(s.ClassTime).status === "upcoming").length}
            </div>
            <p className="text-xs text-muted-foreground">Starting soon</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="attendance" className="space-y-6">
        <TabsList>
          <TabsTrigger value="attendance">Take Attendance</TabsTrigger>
          <TabsTrigger value="sessions">Available Sessions</TabsTrigger>
          <TabsTrigger value="records">Attendance Records</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* User Input */}
            <Card>
              <CardHeader>
                <CardTitle>Scan or Enter User ID</CardTitle>
                <CardDescription>Use QR code scanner or manually enter user ID</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleUserIdSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="userId">User ID</Label>
                    <div className="flex gap-2">
                      <Input
                        id="userId"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder="Enter user ID or scan QR code"
                      />
                      <Button type="button" variant="outline" size="icon">
                        <QrCode className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Looking up..." : "Find User"}
                  </Button>
                </form>

                {userName && (
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium text-green-900">User Found</p>
                        <p className="text-sm text-green-700">
                          {userName} (ID: {userId})
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Session Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Session</CardTitle>
                <CardDescription>Choose the session to record attendance for</CardDescription>
              </CardHeader>
              <CardContent>
                {classesLoading ? (
                  <p className="text-muted-foreground">Loading sessions...</p>
                ) : availableSessions.length === 0 ? (
                  <p className="text-muted-foreground">No sessions available for attendance at this time.</p>
                ) : (
                  <div className="space-y-3">
                    {availableSessions.map((session) => {
                      const sessionStatus = getSessionStatus(session.ClassTime)
                      return (
                        <div
                          key={session.ClassId}
                          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedSession === session.ClassId.toString()
                              ? "border-primary bg-primary/5"
                              : "border-border hover:bg-muted/50"
                          }`}
                          onClick={() => setSelectedSession(session.ClassId.toString())}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium">{session.ClassName}</div>
                              <div className="text-sm text-muted-foreground">
                                {formatSessionTime(session.ClassTime)} • {session.Coach}
                              </div>
                              <div className="text-xs text-muted-foreground">{session.Place}</div>
                            </div>
                            <Badge variant="outline" className={`${sessionStatus.color} text-white border-transparent`}>
                              {sessionStatus.status}
                            </Badge>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Record Attendance Button */}
          {userName && selectedSession && (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  <div>
                    <h3 className="text-lg font-medium">Ready to Record Attendance</h3>
                    <p className="text-muted-foreground">
                      Recording attendance for {userName} in{" "}
                      {availableSessions.find((s) => s.ClassId.toString() === selectedSession)?.ClassName}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleAttendance(selectedSession)}
                    disabled={loading}
                    size="lg"
                    className="w-full max-w-md"
                  >
                    <UserCheck className="mr-2 h-5 w-5" />
                    {loading ? "Recording..." : "Record Attendance"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="sessions">
          <Card>
            <CardHeader>
              <CardTitle>Available Sessions</CardTitle>
              <CardDescription>Sessions within the attendance window (±45 minutes)</CardDescription>
            </CardHeader>
            <CardContent>
              {availableSessions.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No sessions available for attendance at this time.
                </p>
              ) : (
                <div className="space-y-4">
                  {availableSessions.map((session) => {
                    const sessionStatus = getSessionStatus(session.ClassTime)
                    return (
                      <div key={session.ClassId} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{session.ClassName}</div>
                            <div className="text-sm text-muted-foreground">
                              {formatSessionTime(session.ClassTime)} • Coach {session.Coach}
                            </div>
                            <div className="text-xs text-muted-foreground">{session.Place}</div>
                            {session.Moves && session.Moves.length > 0 && (
                              <div className="text-xs text-muted-foreground mt-1">
                                Movements: {session.Moves.map((m) => m.MoveName).join(", ")}
                              </div>
                            )}
                          </div>
                          <Badge variant="outline" className={`${sessionStatus.color} text-white border-transparent`}>
                            {sessionStatus.status}
                          </Badge>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="records">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Records</CardTitle>
              <CardDescription>Recent attendance records taken today</CardDescription>
            </CardHeader>
            <CardContent>
              {attendanceRecords.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No attendance records yet today.</p>
              ) : (
                <div className="space-y-3">
                  {attendanceRecords.map((record, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{record.userName}</div>
                          <div className="text-sm text-muted-foreground">ID: {record.userId}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {availableSessions.find((s) => s.ClassId.toString() === record.sessionId)?.ClassName ||
                              "Unknown Session"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {format(parseISO(record.timestamp), "h:mm a")}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
