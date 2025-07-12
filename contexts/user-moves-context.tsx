"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/contexts/auth-context"
import type { UserMove } from "@/types/api"

interface UserMovesContextType {
  userMoves: UserMove[]
  loading: boolean
  error: string | null
  refreshUserMoves: () => Promise<void>
  submitUserMove: (moveData: {
    sessionId: number
    moveName: string
    weight: number
    reps: number
    rounds: number
  }) => Promise<{ success: boolean; message: string }>
}

const UserMovesContext = createContext<UserMovesContextType | undefined>(undefined)

export function UserMovesProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth()
  const [userMoves, setUserMoves] = useState<UserMove[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchUserMoves = async () => {
    if (!isAuthenticated || !user?.sub) {
      setUserMoves([])
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Use the actual user ID from authentication instead of hardcoded "12"
      const response = await apiClient.get<{ userMoves: UserMove[] }>(
        `https://ixqhkqzqe8.execute-api.eu-north-1.amazonaws.com/getUserMoves?userId=${user.sub}`,
      )

      if (response.data?.userMoves) {
        setUserMoves(response.data.userMoves)
      } else {
        setUserMoves([])
      }
    } catch (error) {
      console.error("Error fetching user moves:", error)
      setError("Failed to load user moves")
      setUserMoves([])
    } finally {
      setLoading(false)
    }
  }

  const submitUserMove = async (moveData: {
    sessionId: number
    moveName: string
    weight: number
    reps: number
    rounds: number
  }) => {
    if (!isAuthenticated || !user?.sub) {
      return { success: false, message: "User not authenticated" }
    }

    try {
      const payload = {
        userId: user.sub, // Use actual user ID from authentication
        sessionId: moveData.sessionId,
        moveName: moveData.moveName,
        weight: moveData.weight,
        reps: moveData.reps,
        rounds: moveData.rounds,
      }

      const response = await apiClient.post(
        "https://ixqhkqzqe8.execute-api.eu-north-1.amazonaws.com/submitUserMove",
        payload,
      )

      if (response.error) {
        throw new Error(response.error)
      }

      // Refresh user moves after successful submission
      await fetchUserMoves()

      return { success: true, message: "Move submitted successfully" }
    } catch (error) {
      console.error("Error submitting user move:", error)
      return { success: false, message: "Failed to submit move" }
    }
  }

  const refreshUserMoves = async () => {
    await fetchUserMoves()
  }

  useEffect(() => {
    if (isAuthenticated && user?.sub) {
      fetchUserMoves()
    }
  }, [isAuthenticated, user?.sub])

  return (
    <UserMovesContext.Provider
      value={{
        userMoves,
        loading,
        error,
        refreshUserMoves,
        submitUserMove,
      }}
    >
      {children}
    </UserMovesContext.Provider>
  )
}

export function useUserMoves() {
  const context = useContext(UserMovesContext)
  if (context === undefined) {
    throw new Error("useUserMoves must be used within a UserMovesProvider")
  }
  return context
}
