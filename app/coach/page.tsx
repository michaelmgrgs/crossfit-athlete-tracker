"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Plus, Calendar, Dumbbell } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { authService } from "@/lib/auth-service"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"
import type { Move, MovesResponse, AddMoveRequest } from "@/types/api"

interface SessionMovement {
  id: string
  name: string
  reps: number
  rounds: number
}

export default function CoachPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [moves, setMoves] = useState<Move[]>([])
  const [creating, setCreating] = useState(false)
  const [addingMove, setAddingMove] = useState(false)

  // Session form state
  const [sessionName, setSessionName] = useState("")
  const [sessionDate, setSessionDate] = useState("")
  const [sessionTime, setSessionTime] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")
  const [movements, setMovements] = useState<SessionMovement[]>([])

  // Add move form state
  const [newMoveName, setNewMoveName] = useState("")

  const isCoach = authService.isCoach(user)

  useEffect(() => {
    if (isCoach) {
      fetchMoves()
    }
  }, [isCoach])

  const fetchMoves = async () => {
    try {
      const response = await apiClient.get<MovesResponse>(
        "https://85vfllhvh9.execute-api.eu-north-1.amazonaws.com/getMoves",
      )

      if (response.data?.moves) {
        setMoves(response.data.moves)
      }
    } catch (error) {
      console.error("Error fetching moves:", error)
      toast({
        title: "Error",
        description: "Failed to load moves",
        variant: "destructive",
      })
    }
  }

  const handleAddMove = async () => {
    if (!newMoveName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter a move name",
        variant: "destructive",
      })
      return
    }

    try {
      setAddingMove(true)

      const moveData: AddMoveRequest = {
        moveName: newMoveName.trim(),
      }

      const response = await apiClient.post("https://85vfllhvh9.execute-api.eu-north-1.amazonaws.com/addMove", moveData)

      if (response.error) {
        throw new Error(response.error)
      }

      toast({
        title: "Success",
        description: "Move added successfully",
      })

      // Refresh moves list and reset form
      await fetchMoves()
      setNewMoveName("")
    } catch (error) {
      console.error("Error adding move:", error)
      toast({
        title: "Error",
        description: "Failed to add move. Please try again.",
        variant: "destructive",
      })
    } finally {
      setAddingMove(false)
    }
  }

  const addMovementToSession = () => {
    const newMovement: SessionMovement = {
      id: Date.now().toString(),
      name: "",
      reps: 1,
      rounds: 1,
    }
    setMovements([...movements, newMovement])
  }

  const updateMovement = (id: string, field: keyof SessionMovement, value: string | number) => {
    setMovements(movements.map((movement) => (movement.id === id ? { ...movement, [field]: value } : movement)))
  }

  const removeMovement = (id: string) => {
    setMovements(movements.filter((movement) => movement.id !== id))
  }

  const handleCreateSession = async () => {
    if (!sessionName || !sessionDate || !sessionTime || !location) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    if (movements.length === 0) {
      toast({
        title: "Missing Movements",
        description: "Please add at least one movement to the session",
        variant: "destructive",
      })
      return
    }

    try {
      setCreating(true)

      // Generate ClassId (timestamp-based)
      const classId = Date.now()

      // Combine date and time into ISO string

      const dateTimeString = `${sessionDate}T${sessionTime}`; // No 'Z'
      const localDate = new Date(dateTimeString);

      // If you need ISO format with local timezone offset:
      const isoWithLocalOffset = localDate.toISOString();

      // Prepare session data for API
      const sessionData = {
        ClassId: classId,
        ClassName: sessionName,
        ClassTime: isoWithLocalOffset, // Now properly formatted as ISO datetime
        ClassDateGroup: "ALL",
        Place: location,
        Coach: user?.name ? `${user.name} ${user.family_name || ""}`.trim() : user?.username || "Unknown Coach",
        Moves: movements.map((m) => ({
          MoveName: m.name,
          Reps: m.reps,
          rounds: m.rounds,
        })),
      }

      console.log("Creating session with ISO datetime:", sessionData)

      const response = await apiClient.post(
        "https://v8m0ewgy58.execute-api.eu-north-1.amazonaws.com/add-session",
        sessionData,
      )

      if (response.error) {
        throw new Error(response.error)
      }

      toast({
        title: "Success",
        description: "Session created successfully",
      })

      // Reset form
      setSessionName("")
      setSessionDate("")
      setSessionTime("")
      setLocation("")
      setDescription("")
      setMovements([])
    } catch (error) {
      console.error("Error creating session:", error)
      toast({
        title: "Error",
        description: "Failed to create session. Please try again.",
        variant: "destructive",
      })
    } finally {
      setCreating(false)
    }
  }

  if (!isCoach) {
    return (
      <div className="container py-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-muted-foreground">Access denied. Coach role required.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container py-6 md:py-12">
      <div className="grid gap-1 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Coach Dashboard</h1>
        <p className="text-muted-foreground">Create sessions and manage movements</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Create Session */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Create New Session
            </CardTitle>
            <CardDescription>Schedule a new training session with movements</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sessionName">Session Name</Label>
                <Input
                  id="sessionName"
                  placeholder="e.g., Morning WOD"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sheraton">Sheraton</SelectItem>
                    <SelectItem value="CFC">CFC</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sessionDate">Date</Label>
                <Input
                  id="sessionDate"
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sessionTime">Time</Label>
                <Input
                  id="sessionTime"
                  type="time"
                  value={sessionTime}
                  onChange={(e) => setSessionTime(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Session description or notes"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <Separator />

            {/* Movements Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Movements</Label>
                <Button onClick={addMovementToSession} size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Movement
                </Button>
              </div>

              {movements.length === 0 ? (
                <p className="text-sm text-muted-foreground">No movements added yet</p>
              ) : (
                <div className="space-y-3">
                  {movements.map((movement) => (
                    <div key={movement.id} className="grid gap-3 p-3 border rounded-lg md:grid-cols-4">
                      <div className="space-y-1">
                        <Label className="text-xs">Movement</Label>
                        <Select
                          value={movement.name}
                          onValueChange={(value) => updateMovement(movement.id, "name", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select movement" />
                          </SelectTrigger>
                          <SelectContent>
                            {moves.map((move) => (
                              <SelectItem key={move.MoveName} value={move.MoveName}>
                                {move.MoveName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Reps</Label>
                        <Input
                          type="number"
                          min="1"
                          value={movement.reps}
                          onChange={(e) => updateMovement(movement.id, "reps", Number.parseInt(e.target.value) || 1)}
                        />
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Rounds</Label>
                        <Input
                          type="number"
                          min="1"
                          value={movement.rounds}
                          onChange={(e) => updateMovement(movement.id, "rounds", Number.parseInt(e.target.value) || 1)}
                        />
                      </div>

                      <div className="flex items-end">
                        <Button onClick={() => removeMovement(movement.id)} size="sm" variant="destructive">
                          Remove
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button onClick={handleCreateSession} disabled={creating} className="w-full">
              {creating ? "Creating..." : "Create Session"}
            </Button>
          </CardContent>
        </Card>

        {/* Add Move & Available Moves */}
        <div className="space-y-6">
          {/* Add New Move */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5" />
                Add New Movement
              </CardTitle>
              <CardDescription>Add a new movement to the database</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newMoveName">Movement Name</Label>
                <Input
                  id="newMoveName"
                  placeholder="e.g., Deadlift, Push-up"
                  value={newMoveName}
                  onChange={(e) => setNewMoveName(e.target.value)}
                />
              </div>

              <Button onClick={handleAddMove} disabled={addingMove || !newMoveName.trim()} className="w-full">
                {addingMove ? "Adding..." : "Add Movement"}
              </Button>
            </CardContent>
          </Card>

          {/* Available Moves */}
          <Card>
            <CardHeader>
              <CardTitle>Available Movements</CardTitle>
              <CardDescription>{moves.length} movements in database</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                {moves.map((move) => (
                  <Badge key={move.MoveName} variant="secondary">
                    {move.MoveName}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
