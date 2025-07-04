"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { CalendarIcon, Plus, Trash2 } from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function NewSessionPage() {
  const router = useRouter()
  const [date, setDate] = useState<Date>()
  const [movements, setMovements] = useState([{ name: "", weight: "", reps: "", sets: "" }])

  const addMovement = () => {
    setMovements([...movements, { name: "", weight: "", reps: "", sets: "" }])
  }

  const removeMovement = (index: number) => {
    const newMovements = [...movements]
    newMovements.splice(index, 1)
    setMovements(newMovements)
  }

  const updateMovement = (index: number, field: string, value: string) => {
    const newMovements = [...movements]
    newMovements[index] = { ...newMovements[index], [field]: value }
    setMovements(newMovements)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Here you would save the session data
    console.log("Session data:", { date, movements })
    router.push("/sessions")
  }

  return (
    <div className="container py-6 md:py-12">
      <div className="grid gap-1">
        <h1 className="text-3xl font-bold tracking-tight">Log New Session</h1>
        <p className="text-muted-foreground">Record your CrossFit training session and track your progress.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
            <CardDescription>Enter the details of your training session</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="session-date">Session Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="session-type">Session Type</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select session type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="wod">WOD (Workout of the Day)</SelectItem>
                  <SelectItem value="strength">Strength Training</SelectItem>
                  <SelectItem value="skill">Skill Work</SelectItem>
                  <SelectItem value="endurance">Endurance</SelectItem>
                  <SelectItem value="recovery">Recovery</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Session Notes</Label>
              <Textarea id="notes" placeholder="Add any notes about this session..." className="min-h-[100px]" />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Movements</Label>
                <Button type="button" variant="outline" size="sm" onClick={addMovement}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Movement
                </Button>
              </div>

              {movements.map((movement, index) => (
                <Card key={index}>
                  <CardContent className="pt-6">
                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                      <div className="space-y-2">
                        <Label htmlFor={`movement-${index}`}>Movement</Label>
                        <Select onValueChange={(value) => updateMovement(index, "name", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select movement" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="squat">Back Squat</SelectItem>
                            <SelectItem value="deadlift">Deadlift</SelectItem>
                            <SelectItem value="bench">Bench Press</SelectItem>
                            <SelectItem value="press">Shoulder Press</SelectItem>
                            <SelectItem value="snatch">Snatch</SelectItem>
                            <SelectItem value="clean">Clean</SelectItem>
                            <SelectItem value="jerk">Jerk</SelectItem>
                            <SelectItem value="pullup">Pull-up</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`weight-${index}`}>Weight (kg)</Label>
                        <Input
                          id={`weight-${index}`}
                          type="number"
                          placeholder="0"
                          value={movement.weight}
                          onChange={(e) => updateMovement(index, "weight", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`reps-${index}`}>Reps</Label>
                        <Input
                          id={`reps-${index}`}
                          type="number"
                          placeholder="0"
                          value={movement.reps}
                          onChange={(e) => updateMovement(index, "reps", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`sets-${index}`}>Sets</Label>
                        <Input
                          id={`sets-${index}`}
                          type="number"
                          placeholder="0"
                          value={movement.sets}
                          onChange={(e) => updateMovement(index, "sets", e.target.value)}
                        />
                      </div>
                    </div>
                    {movements.length > 1 && (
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
          <CardFooter>
            <Button type="submit" className="ml-auto">
              Save Session
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
