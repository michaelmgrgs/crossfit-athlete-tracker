"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SubscriptionStatus } from "@/components/subscription-status"
import { SubscriptionUsageStats } from "@/components/subscription-usage-stats"
import { useUserMoves } from "@/contexts/user-moves-context"
import { useAuth } from "@/contexts/auth-context"
import { Loader2 } from "lucide-react"
import { format, parseISO, isValid } from "date-fns"

export default function ProfilePage() {
  const { userMoves, loading: movesLoading } = useUserMoves()
  const { user, refreshUser } = useAuth()
  const [profile, setProfile] = useState({
    name: "",
    family_name: "",
    email: "",
    birthdate: "",
    gender: "",
  })
  const [loading, setLoading] = useState(false)

  // Initialize profile data from user context
  useEffect(() => {
    if (user) {
      setProfile({
        name: user.name || "",
        family_name: user.family_name || "",
        email: user.email || "",
        birthdate: user.birthdate || "",
        gender: user.gender || "",
      })
    }
  }, [user])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setProfile((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Here you would update the user profile in Cognito
      // For now, we'll just simulate the update
      console.log("Profile update data:", profile)

      // Refresh user data after update
      await refreshUser()

      // Show success message (you could use a toast here)
      alert("Profile updated successfully!")
    } catch (error) {
      console.error("Profile update error:", error)
      alert("Failed to update profile. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Calculate lifetime records from user moves
  const getLifetimeRecords = () => {
    if (!userMoves || userMoves.length === 0) return []

    const movementRecords = userMoves.reduce(
      (acc, move) => {
        const moveName = move.MoveName
        if (!acc[moveName] || move.waight > acc[moveName].weight) {
          acc[moveName] = {
            name: moveName,
            weight: move.waight,
            date: move.Date,
          }
        }
        return acc
      },
      {} as Record<string, { name: string; weight: number; date: string }>,
    )

    return Object.values(movementRecords).sort((a, b) => b.weight - a.weight)
  }

  // Calculate total volume stats
  const getTotalVolumeStats = () => {
    if (!userMoves || userMoves.length === 0) {
      return {
        sessions: 0,
        totalReps: 0,
        totalWeight: 0,
      }
    }

    // Group by date to count unique sessions
    const sessionDates = new Set(userMoves.map((move) => move.Date.split("T")[0]))
    const sessions = sessionDates.size

    const totalReps = userMoves.reduce((sum, move) => sum + move.Reps, 0)
    const totalWeight = userMoves.reduce((sum, move) => sum + move.waight * move.Reps, 0)

    return {
      sessions,
      totalReps,
      totalWeight,
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString)
      return isValid(date) ? format(date, "yyyy-MM-dd") : dateString
    } catch {
      return dateString
    }
  }

  const getUserInitials = () => {
    if (user?.name && user?.family_name) {
      return `${user.name.charAt(0)}${user.family_name.charAt(0)}`.toUpperCase()
    }
    return user?.username?.charAt(0).toUpperCase() || "U"
  }

  const lifetimeRecords = getLifetimeRecords()
  const volumeStats = getTotalVolumeStats()

  return (
    <div className="container py-6 md:py-12">
      <div className="grid gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>
        <p className="text-muted-foreground">Manage your personal information and view subscription details.</p>
      </div>

      <div className="mt-8">
        <Tabs defaultValue="personal">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personal">Personal Info</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="statistics">Statistics</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src="/placeholder.svg?height=64&width=64" alt="Profile" />
                    <AvatarFallback>{getUserInitials()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update your personal details and preferences</CardDescription>
                    {user?.email_verified && (
                      <div className="mt-1">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Email Verified
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name">First Name</Label>
                      <Input id="name" name="name" value={profile.name} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="family_name">Last Name</Label>
                      <Input id="family_name" name="family_name" value={profile.family_name} onChange={handleChange} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={profile.email}
                      onChange={handleChange}
                      disabled // Email changes should be handled through Cognito
                    />
                    <p className="text-xs text-muted-foreground">
                      Email changes require verification and should be done through account settings.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="birthdate">Birth Date</Label>
                      <Input
                        id="birthdate"
                        name="birthdate"
                        type="date"
                        value={formatDate(profile.birthdate)}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">Gender</Label>
                      <Input id="gender" name="gender" value={profile.gender} onChange={handleChange} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Username</Label>
                    <Input value={user?.username || ""} disabled />
                    <p className="text-xs text-muted-foreground">Username cannot be changed after account creation.</p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="ml-auto" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="subscription" className="mt-6">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Subscription Details</CardTitle>
                  <CardDescription>View your CrossFit membership and session usage</CardDescription>
                </CardHeader>
                <CardContent>
                  <SubscriptionStatus detailed />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Usage Statistics</CardTitle>
                  <CardDescription>Your attendance and usage patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <SubscriptionUsageStats />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="statistics" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Statistics</CardTitle>
                <CardDescription>View your lifetime and recent performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium">Lifetime Records</h3>
                    {movesLoading ? (
                      <div className="flex items-center justify-center py-4">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span className="ml-2">Loading records...</span>
                      </div>
                    ) : lifetimeRecords.length > 0 ? (
                      <div className="mt-4 max-h-64 overflow-y-auto">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {lifetimeRecords.map((record, index) => (
                            <StatCard key={index} title={record.name} value={`${record.weight}kg`} />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground mt-4">No movement records found</p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-medium">Total Volume (All Time)</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <StatCard title="Sessions" value={volumeStats.sessions.toString()} />
                      <StatCard title="Total Reps" value={volumeStats.totalReps.toLocaleString()} />
                      <StatCard title="Total Weight" value={`${volumeStats.totalWeight.toLocaleString()}kg`} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-sm font-medium text-muted-foreground">{title}</div>
        <div className="text-2xl font-bold mt-1">{value}</div>
      </CardContent>
    </Card>
  )
}
