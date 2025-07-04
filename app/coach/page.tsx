"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Plus, Trash2 } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth-context"
import { authService } from "@/lib/auth-service"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api-client"

interface Movement {
  MoveName: string
  Reps: string
  rounds: string
}

export default function CoachPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  // Check if user is a coach
  const isCoach = authService.isCoach(user)

  const [sessionData, setSessionData] = useState({
    className: "",
    date: undefined as Date | undefined,
    time: "",
    place: "",
    description: "",
    movements: [{ MoveName: "", Reps: "", rounds: "" }] as Movement[],
  })

  if (!isCoach) {
    return (
      <div className="container py-6 md:py-12">
        <Alert variant="destructive">
          <AlertDescription>You don't have permission to access the coach dashboard.</AlertDescription>
        </Alert>
      </div>
    )
  }

  const addMovement = () => {
    setSessionData((prev) => ({
      ...prev,
      movements: [...prev.movements, { MoveName: "", Reps: "", rounds: "" }],
    }))
  }

  const removeMovement = (index: number) => {
    setSessionData((prev) => ({
      ...prev,
      movements: prev.movements.filter((_, i) => i !== index),
    }))
  }

  const updateMovement = (index: number, field: keyof Movement, value: string) => {
    setSessionData((prev) => ({
      ...prev,
      movements: prev.movements.map((movement, i) => (i === index ? { ...movement, [field]: value } : movement)),
    }))
  }

  const handleInputChange = (field: string, value: string | Date | undefined) => {
    setSessionData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validate required fields
      if (!sessionData.className || !sessionData.date || !sessionData.time || !sessionData.place) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields (Class Name, Date, Time, Place).",
          variant: "destructive",
        })
        return
      }

      // Generate ClassId (timestamp-based)
      const classId = Date.now()

      // Combine date and time into ISO string
      const dateTimeString = `${format(sessionData.date, "yyyy-MM-dd")}T${sessionData.time}:00+00:00`

      // Prepare session data for API
      const sessionPayload = {
        ClassId: classId,
        ClassName: sessionData.className,
        ClassTime: dateTimeString,
        ClassDateGroup: "ALL",
        Coach: user?.name ? `${user.name} ${user.family_name}` : user?.username || "Unknown Coach",
        Moves: sessionData.movements
          .filter((m) => m.MoveName.trim() !== "")
          .map((m) => ({
            MoveName: m.MoveName,
            Reps: Number.parseInt(m.Reps) || 0,
            rounds: Number.parseInt(m.rounds) || 1,
          })),
        Place: sessionData.place,
      }

      console.log("Creating session:", sessionPayload)

      const response = await apiClient.post(
        "https://v8m0ewgy58.execute-api.eu-north-1.amazonaws.com/addSession",
        sessionPayload,
      )

      if (response.error) {
        throw new Error(response.error)
      }

      toast({
        title: "Session Created",
        description: "The training session has been created successfully.",
      })

      // Reset form
      setSessionData({
        className: "",
        date: undefined,
        time: "",
        place: "",
        description: "",
        movements: [{ MoveName: "", Reps: "", rounds: "" }],
      })
    } catch (error) {
      console.error("Error creating session:", error)
      toast({
        title: "Error",
        description: "Failed to create session. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-6 md:py-12">
      <div className="grid gap-1 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Coach Dashboard</h1>
        <p className="text-muted-foreground">Create training sessions for your athletes.</p>
      </div>

      {/* Create Session Form */}
      <Card>
        <CardHeader>
          <CardTitle>Create New Session</CardTitle>
          <CardDescription>Set up a new training session for your athletes</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="className">Class Name *</Label>
                <Input
                  id="className"
                  value={sessionData.className}
                  onChange={(e) => handleInputChange("className", e.target.value)}
                  placeholder="e.g., Morning WOD, Strength Training"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="place">Place *</Label>
                <Select value={sessionData.place} onValueChange={(value) => handleInputChange("place", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sheraton">Sheraton</SelectItem>
                    <SelectItem value="CFC">CFC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Date and Time */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !sessionData.date && "text-muted-foreground",
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {sessionData.date ? format(sessionData.date, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={sessionData.date}
                      onSelect={(date) => handleInputChange("date", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time *</Label>
                <Input
                  id="time"
                  type="time"
                  value={sessionData.time}
                  onChange={(e) => handleInputChange("time", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={sessionData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Describe the workout, goals, or any special instructions..."
                className="min-h-[100px]"
              />
            </div>

            {/* Movements */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Movements</Label>
                <Button type="button" variant="outline" size="sm" onClick={addMovement}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Movement
                </Button>
              </div>

              {sessionData.movements.map((movement, index) => (
                <Card key={index}>
                  <CardContent className="pt-6">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor={`movement-${index}`}>Movement</Label>
                        <Input
                          id={`movement-${index}`}
                          value={movement.MoveName}
                          onChange={(e) => updateMovement(index, "MoveName", e.target.value)}
                          placeholder="e.g., Back Squat"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`reps-${index}`}>Reps</Label>
                        <Input
                          id={`reps-${index}`}
                          type="number"
                          value={movement.Reps}
                          onChange={(e) => updateMovement(index, "Reps", e.target.value)}
                          placeholder="e.g., 5"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`rounds-${index}`}>Rounds</Label>
                        <Input
                          id={`rounds-${index}`}
                          type="number"
                          value={movement.rounds}
                          onChange={(e) => updateMovement(index, "rounds", e.target.value)}
                          placeholder="e.g., 3"
                        />
                      </div>
                    </div>
                    {sessionData.movements.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="mt-4 text-destructive"
                        onClick={() => removeMovement(index)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
          <div className="flex justify-end p-6 pt-0">
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Session"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
