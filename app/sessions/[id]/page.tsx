"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar, Clock, Dumbbell, Users, MapPin, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { useClasses } from "@/contexts/classes-context"
import { useUserMoves } from "@/contexts/user-moves-context"
import { format, parseISO, isPast, isValid } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/contexts/auth-context"


export default function SessionDetailPage() {
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const sessionId = params.id as string
  const { allClasses, loading, error } = useClasses()
  const { submitMoves, submitting, userMoves } = useUserMoves()
  const { toast } = useToast()

  // Find the session by ID from all classes (both upcoming and past)
  const session = allClasses.find((c) => c.ClassId.toString() === sessionId)

  const [weights, setWeights] = useState<Record<string, string>>({})
  const [reps, setReps] = useState<Record<string, string>>({})
  const [rounds, setRounds] = useState<Record<string, string>>({})

  // Initialize weights, reps, and rounds state when session is found
  useEffect(() => {
    if (session?.Moves) {
      const initialWeights = session.Moves.reduce((acc, _, index) => ({ ...acc, [index]: "" }), {})
      const initialReps = session.Moves.reduce((acc, move, index) => ({ ...acc, [index]: move.Reps.toString() }), {})
      const initialRounds = session.Moves.reduce(
        (acc, move, index) => ({ ...acc, [index]: (move.rounds || 1).toString() }),
        {},
      )

      setWeights(initialWeights)
      setReps(initialReps)
      setRounds(initialRounds)
    }
  }, [session])

  // Check if weights are already recorded for this session
  const checkIfWeightsRecorded = () => {
    if (!session) return false

    const sessionDate = getSessionDate(session.ClassTime)
    const sessionDateString = format(sessionDate, "yyyy-MM-dd")

    // Check if any moves were recorded on the same date as this session
    return session.Moves.some((sessionMove) =>
      userMoves.some(
        (userMove) =>
          userMove.MoveName.toLowerCase() === sessionMove.MoveName.toLowerCase() &&
          userMove.Date.startsWith(sessionDateString),
      ),
    )
  }

  const handleWeightChange = (moveIndex: string, value: string) => {
    setWeights((prev) => ({ ...prev, [moveIndex]: value }))
  }

  const handleRepsChange = (moveIndex: string, value: string) => {
    setReps((prev) => ({ ...prev, [moveIndex]: value }))
  }

  const handleRoundsChange = (moveIndex: string, value: string) => {
    setRounds((prev) => ({ ...prev, [moveIndex]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!session) return

    // Prepare moves data for submission
    const movesToSubmit = session.Moves.map((move, index) => ({
      MoveName: move.MoveName,
      Reps: Number.parseInt(reps[index]) || move.Reps,
      Weight: Number.parseInt(weights[index]) || 0,
      rounds: Number.parseInt(rounds[index]) || move.rounds || 1,
    })).filter((move) => move.Weight > 0)

    if (movesToSubmit.length === 0) {
      toast({
        title: "No weights entered",
        description: "Please enter at least one weight before submitting.",
        variant: "destructive",
      })
      return
    }

    const sessionDate = getSessionDate(session.ClassTime)
      const userId = user.username;

    const submitData = {
      userId:user.username, // In a real app, this would come from authentication
      date: sessionDate.toISOString(),
      moves: movesToSubmit,
    }

    const success = await submitMoves(submitData)

    if (success) {
      toast({
        title: "Weights recorded successfully!",
        description: "Your weights have been saved.",
      })
      router.push("/sessions")
    } else {
      toast({
        title: "Failed to record weights",
        description: "Please try again.",
        variant: "destructive",
      })
    }
  }

  // Helper function to safely parse and format dates
  const getSessionDate = (dateString: string) => {
    try {
      const date = parseISO(dateString)
      return isValid(date) ? date : new Date()
    } catch {
      return new Date()
    }
  }

  const getFormattedDate = (dateString: string) => {
    try {
      const date = getSessionDate(dateString)
      return format(date, "PPP")
    } catch {
      return "Date not available"
    }
  }

  const getFormattedTime = (dateString: string) => {
    try {
      const date = getSessionDate(dateString)
      return format(date, "p")
    } catch {
      return "Time not available"
    }
  }

  if (loading) {
    return (
      <div className="container py-6 md:py-12">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading session details...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-6 md:py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Error Loading Session</h1>
          <p className="text-muted-foreground">{error}</p>
          <Button className="mt-4" onClick={() => router.push("/sessions")}>
            Back to Sessions
          </Button>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="container py-6 md:py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Session Not Found</h1>
          <p className="text-muted-foreground">The session you're looking for doesn't exist.</p>
          <Button className="mt-4" onClick={() => router.push("/sessions")}>
            Back to Sessions
          </Button>
        </div>
      </div>
    )
  }

  const sessionDate = getSessionDate(session.ClassTime)
  const isPastSession = isPast(sessionDate)
  const weightsAlreadyRecorded = checkIfWeightsRecorded()

  return (
    <div className="container py-6 md:py-12">
      <div className="grid gap-1">
        <h1 className="text-3xl font-bold tracking-tight">{session.ClassName || "Session"}</h1>
        <p className="text-muted-foreground">
          {isPastSession ? "Record your weights for this session" : "View session details"}
        </p>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Session Details</CardTitle>
              <CardDescription>Information about this training session</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{getFormattedDate(session.ClassTime)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{getFormattedTime(session.ClassTime)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>Coach {session.Coach || "TBD"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{session.Place || "Location TBD"}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Badge variant={isPastSession ? "outline" : "default"}>
                  {isPastSession ? "Completed" : "Upcoming"}
                </Badge>
                {weightsAlreadyRecorded && (
                  <Badge variant="outline" >
                    Weights Recorded
                  </Badge>
                )}
              </div>

              <Separator />

              <div>
                <h3 className="font-medium mb-2">Movements</h3>
                {session.Moves && session.Moves.length > 0 ? (
                  <ul className="space-y-2">
                    {session.Moves.map((movement, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <Dumbbell className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {movement.MoveName || `Movement ${index + 1}`} - {movement.Reps || 0} reps
                          {movement.rounds && movement.rounds > 1 && ` x ${movement.rounds} rounds`}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No movements specified for this session.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Record Your Weights</CardTitle>
              <CardDescription>Add the weights you used for each movement</CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                {!isPastSession && (
                  <Alert>
                    <AlertTitle>This session hasn't happened yet</AlertTitle>
                    <AlertDescription>You can record your weights after attending this session.</AlertDescription>
                  </Alert>
                )}

                {weightsAlreadyRecorded && (
                  <Alert>
                    <AlertTitle>Weights Already Recorded</AlertTitle>
                    <AlertDescription>You have already recorded weights for this session.</AlertDescription>
                  </Alert>
                )}

                {session.Moves && session.Moves.length > 0 ? (
                  session.Moves.map((movement, index) => (
                    <div key={index} className="space-y-3 p-4 border rounded-lg">
                      <Label className="text-base font-medium">{movement.MoveName || `Movement ${index + 1}`}</Label>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-2">
                          <Label htmlFor={`reps-${index}`} className="text-sm">
                            Reps
                          </Label>
                          <Input
                            id={`reps-${index}`}
                            type="number"
                            value={reps[index] || ""}
                            onChange={(e) => handleRepsChange(index.toString(), e.target.value)}
                            disabled={!isPastSession || weightsAlreadyRecorded || submitting}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`rounds-${index}`} className="text-sm">
                            Rounds
                          </Label>
                          <Input
                            id={`rounds-${index}`}
                            type="number"
                            value={rounds[index] || ""}
                            onChange={(e) => handleRoundsChange(index.toString(), e.target.value)}
                            disabled={!isPastSession || weightsAlreadyRecorded || submitting}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`weight-${index}`} className="text-sm">
                            Weight (kg)
                          </Label>
                          <Input
                            id={`weight-${index}`}
                            type="number"
                            placeholder="Weight in kg"
                            value={weights[index] || ""}
                            onChange={(e) => handleWeightChange(index.toString(), e.target.value)}
                            disabled={!isPastSession || weightsAlreadyRecorded || submitting}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No movements to record weights for.</p>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    !isPastSession ||
                    weightsAlreadyRecorded ||
                    submitting ||
                    !session.Moves ||
                    session.Moves.length === 0
                  }
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : weightsAlreadyRecorded ? (
                    "Weights Already Recorded"
                  ) : (
                    "Save Weights"
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}
