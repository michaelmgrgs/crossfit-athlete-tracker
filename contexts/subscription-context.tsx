"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/contexts/auth-context"
import type { SubscriptionInfo, AttendanceRecord } from "@/types/api"

interface SubscriptionContextType {
  subscription: SubscriptionInfo | null
  attendanceHistory: AttendanceRecord[]
  loading: boolean
  error: string | null
  refreshSubscription: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined)

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth()
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null)
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSubscriptionData = async () => {
    if (!isAuthenticated || !user?.sub) {
      setSubscription(null)
      setAttendanceHistory([])
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Use the actual user ID from authentication instead of hardcoded "12"
      const response = await apiClient.get<{
        subscription: SubscriptionInfo
        attendanceHistory: AttendanceRecord[]
      }>(`https://hq5dxw0b7a.execute-api.eu-north-1.amazonaws.com/getUserSubscription?userId=${user.sub}`)

      if (response.data) {
        setSubscription(response.data.subscription || null)
        setAttendanceHistory(response.data.attendanceHistory || [])
      }
    } catch (error) {
      console.error("Error fetching subscription data:", error)
      setError("Failed to load subscription information")
      setSubscription(null)
      setAttendanceHistory([])
    } finally {
      setLoading(false)
    }
  }

  const refreshSubscription = async () => {
    await fetchSubscriptionData()
  }

  useEffect(() => {
    if (isAuthenticated && user?.sub) {
      fetchSubscriptionData()
    }
  }, [isAuthenticated, user?.sub])

  return (
    <SubscriptionContext.Provider
      value={{
        subscription,
        attendanceHistory,
        loading,
        error,
        refreshSubscription,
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
