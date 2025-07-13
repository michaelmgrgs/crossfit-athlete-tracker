"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type {
  UserSubscription,
  UserSubscriptionResponse,
  UserAttendance,
  UserAttendanceResponse,
  ClassSession,
} from "@/types/api"
import { useClasses } from "@/contexts/classes-context"
import { parseISO, isValid, isWithinInterval } from "date-fns"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/contexts/auth-context"


interface SubscriptionStats {
  totalSessions: number
  attendedSessions: number
  remainingSessions: number
  subscriptionActive: boolean
  endDate: string
  startDate: string
  category: string
  progressPercentage: number
}

interface SubscriptionContextType {
  subscription: UserSubscription | null
  attendance: UserAttendance[]
  subscriptionStats: SubscriptionStats | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined)

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [subscription, setSubscription] = useState<UserSubscription | null>(null)
  const [attendance, setAttendance] = useState<UserAttendance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { allClasses } = useClasses()

  // For now, we'll use a hardcoded user ID. In a real app, this would come from authentication
  const userId = user.username;

  const fetchSubscription = async (): Promise<UserSubscription | null> => {
    const response = await apiClient.post<UserSubscriptionResponse>(
      "https://icydcsfd40.execute-api.eu-north-1.amazonaws.com/get-user-subscription",
      { userId: userId },
    )

    if (response.status === 401) {
      // 401 is already handled by apiClient, just throw to stop execution
      throw new Error("Unauthorized")
    }

    if (response.error) {
      throw new Error(`Failed to fetch subscription: ${response.error}`)
    }

    if (!response.data || !Array.isArray(response.data.subscriptions)) {
      throw new Error("Invalid response format from subscription API")
    }

    // Return the first active subscription (assuming one subscription per user)
    return response.data.subscriptions.length > 0 ? response.data.subscriptions[0] : null
  }

  const fetchAttendance = async (): Promise<UserAttendance[]> => {
    const response = await apiClient.post<UserAttendanceResponse>(
      "https://icydcsfd40.execute-api.eu-north-1.amazonaws.com/get-user-attendance",
      { userId: userId },
    )

    if (response.status === 401) {
      // 401 is already handled by apiClient, just throw to stop execution
      throw new Error("Unauthorized")
    }

    if (response.error) {
      throw new Error(`Failed to fetch attendance: ${response.error}`)
    }

    if (!response.data || !Array.isArray(response.data.classes)) {
      throw new Error("Invalid response format from attendance API")
    }

    return response.data.classes
  }

  const calculateSubscriptionStats = (
    subscription: UserSubscription | null,
    attendance: UserAttendance[],
    allClasses: ClassSession[],
  ): SubscriptionStats | null => {
    if (!subscription) return null

    try {
      const startDate = parseISO(subscription.StartDate)
      const endDate = parseISO(subscription.EndDate)

      if (!isValid(startDate) || !isValid(endDate)) {
        console.error("Invalid subscription dates")
        return null
      }

      // Filter attended classes that fall within the subscription period
      const attendedClassesInPeriod = attendance.filter((attendedClass) => {
        const classData = allClasses.find((c) => c.ClassId === attendedClass.ClassId)
        if (!classData) return false

        try {
          const classDate = parseISO(classData.ClassTime)
          if (!isValid(classDate)) return false

          return isWithinInterval(classDate, { start: startDate, end: endDate })
        } catch {
          return false
        }
      })

      const totalSessions = subscription.classes
      const attendedSessions = attendedClassesInPeriod.length
      const remainingSessions = Math.max(0, totalSessions - attendedSessions)
      const progressPercentage = totalSessions > 0 ? (attendedSessions / totalSessions) * 100 : 0

      // Check if subscription is still active (end date is in the future)
      const subscriptionActive = endDate > new Date()

      return {
        totalSessions,
        attendedSessions,
        remainingSessions,
        subscriptionActive,
        endDate: subscription.EndDate,
        startDate: subscription.StartDate,
        category: subscription.category,
        progressPercentage,
      }
    } catch (error) {
      console.error("Error calculating subscription stats:", error)
      return null
    }
  }

  const fetchAllData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch both subscription and attendance data in parallel
      const [subscriptionData, attendanceData] = await Promise.allSettled([fetchSubscription(), fetchAttendance()])

      // Handle subscription result
      if (subscriptionData.status === "fulfilled") {
        setSubscription(subscriptionData.value)
      } else {
        console.error("Error fetching subscription:", subscriptionData.reason)
        setSubscription(null)
      }

      // Handle attendance result
      if (attendanceData.status === "fulfilled") {
        setAttendance(attendanceData.value)
      } else {
        console.error("Error fetching attendance:", attendanceData.reason)
        setAttendance([])
      }

      // If both failed, set error
      if (subscriptionData.status === "rejected" && attendanceData.status === "rejected") {
        throw new Error("Failed to fetch subscription and attendance data")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch subscription data"
      setError(errorMessage)
      console.error("Error fetching subscription data:", err)

      // Set empty data on error
      setSubscription(null)
      setAttendance([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAllData()
  }, [])

  const refetch = async () => {
    await fetchAllData()
  }

  // Calculate subscription stats whenever data changes
  const subscriptionStats = calculateSubscriptionStats(subscription, attendance, allClasses)

  return (
    <SubscriptionContext.Provider
      value={{
        subscription,
        attendance,
        subscriptionStats,
        loading,
        error,
        refetch,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  )
}

export function useSubscription() {
  const context = useContext(SubscriptionContext)
  if (context === undefined) {
    throw new Error("useSubscription must be used within a SubscriptionProvider")
  }
  return context
}
