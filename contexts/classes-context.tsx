"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { UpcomingClass, PastClass, UpcomingClassesResponse, PastClassesResponse, ClassSession } from "@/types/api"
import { apiClient } from "@/lib/api-client"

interface ClassesContextType {
  upcomingClasses: UpcomingClass[]
  pastClasses: PastClass[]
  allClasses: ClassSession[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

const ClassesContext = createContext<ClassesContextType | undefined>(undefined)

export function ClassesProvider({ children }: { children: React.ReactNode }) {
  const [upcomingClasses, setUpcomingClasses] = useState<UpcomingClass[]>([])
  const [pastClasses, setPastClasses] = useState<PastClass[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUpcomingClasses = async (): Promise<UpcomingClass[]> => {
    const response = await apiClient.get<UpcomingClassesResponse>(
      "https://v8m0ewgy58.execute-api.eu-north-1.amazonaws.com/upcomming-classes",
    )

    if (response.status === 401) {
      // 401 is already handled by apiClient, just throw to stop execution
      throw new Error("Unauthorized")
    }

    if (response.error) {
      throw new Error(`Failed to fetch upcoming classes: ${response.error}`)
    }

    if (!response.data || !Array.isArray(response.data.upcomingClasses)) {
      throw new Error("Invalid response format from upcoming classes API")
    }

    return response.data.upcomingClasses
  }

  const fetchPastClasses = async (): Promise<PastClass[]> => {
    const response = await apiClient.get<PastClassesResponse>(
      "https://v8m0ewgy58.execute-api.eu-north-1.amazonaws.com/past-classes",
    )

    if (response.status === 401) {
      // 401 is already handled by apiClient, just throw to stop execution
      throw new Error("Unauthorized")
    }

    if (response.error) {
      throw new Error(`Failed to fetch past classes: ${response.error}`)
    }

    // Handle different possible response structures
    if (response.data && Array.isArray(response.data.pastClasses)) {
      return response.data.pastClasses
    } else if (Array.isArray(response.data)) {
      // In case the API returns an array directly
      return response.data as PastClass[]
    } else {
      throw new Error("Invalid response format from past classes API")
    }
  }

  const fetchAllClasses = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch both APIs in parallel
      const [upcoming, past] = await Promise.allSettled([fetchUpcomingClasses(), fetchPastClasses()])

      // Handle upcoming classes result
      if (upcoming.status === "fulfilled") {
        setUpcomingClasses(upcoming.value)
      } else {
        console.error("Error fetching upcoming classes:", upcoming.reason)
        setUpcomingClasses([])
      }

      // Handle past classes result
      if (past.status === "fulfilled") {
        setPastClasses(past.value)
      } else {
        console.error("Error fetching past classes:", past.reason)
        setPastClasses([])
      }

      // If both failed, set error
      if (upcoming.status === "rejected" && past.status === "rejected") {
        throw new Error("Failed to fetch both upcoming and past classes")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch classes"
      setError(errorMessage)
      console.error("Error fetching classes:", err)

      // Set empty arrays on error
      setUpcomingClasses([])
      setPastClasses([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAllClasses()
  }, [])

  const refetch = async () => {
    await fetchAllClasses()
  }

  // Combine all classes for components that need all data
  const allClasses: ClassSession[] = [...upcomingClasses, ...pastClasses]

  return (
    <ClassesContext.Provider
      value={{
        upcomingClasses,
        pastClasses,
        allClasses,
        loading,
        error,
        refetch,
      }}
    >
      {children}
    </ClassesContext.Provider>
  )
}

export function useClasses() {
  const context = useContext(ClassesContext)
  if (context === undefined) {
    throw new Error("useClasses must be used within a ClassesProvider")
  }
  return context
}
