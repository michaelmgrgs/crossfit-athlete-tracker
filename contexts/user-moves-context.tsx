"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { UserMove, UserMovesResponse, SubmitMovesRequest } from "@/types/api"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/contexts/auth-context"


interface UserMovesContextType {
  userMoves: UserMove[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  submitMoves: (data: SubmitMovesRequest) => Promise<boolean>
  submitting: boolean
}

const UserMovesContext = createContext<UserMovesContextType | undefined>(undefined)

export function UserMovesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [userMoves, setUserMoves] = useState<UserMove[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // For now, we'll use a hardcoded user ID. In a real app, this would come from authentication
  const userId = user.username;



  const fetchUserMoves = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await apiClient.post<UserMovesResponse>(
        "https://85vfllhvh9.execute-api.eu-north-1.amazonaws.com/getUserMoves",
        { userId: userId },
      )

      if (response.status === 401) {
        // 401 is already handled by apiClient, just return
        return
      }

      if (response.error) {
        throw new Error(`Failed to fetch user moves: ${response.error}`)
      }

      if (!response.data || !Array.isArray(response.data.moves)) {
        throw new Error("Invalid response format from user moves API")
      }

      setUserMoves(response.data.moves)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch user moves"
      setError(errorMessage)
      console.error("Error fetching user moves:", err)
      setUserMoves([])
    } finally {
      setLoading(false)
    }
  }

  const submitMoves = async (data: SubmitMovesRequest): Promise<boolean> => {
    try {
      setSubmitting(true)
      setError(null)

      const response = await apiClient.post(
        "https://85vfllhvh9.execute-api.eu-north-1.amazonaws.com/submitUserMoves",
        data,
      )

      if (response.status === 401) {
        // 401 is already handled by apiClient, just return false
        return false
      }

      if (response.error) {
        throw new Error(`Failed to submit moves: ${response.error}`)
      }

      // Refresh user moves after successful submission
      await fetchUserMoves()
      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to submit moves"
      setError(errorMessage)
      console.error("Error submitting moves:", err)
      return false
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    fetchUserMoves()
  }, [])

  const refetch = async () => {
    await fetchUserMoves()
  }

  return (
    <UserMovesContext.Provider
      value={{
        userMoves,
        loading,
        error,
        refetch,
        submitMoves,
        submitting,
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
