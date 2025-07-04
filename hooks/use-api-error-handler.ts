"use client"

import { useCallback } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"

export function useApiErrorHandler() {
  const { signOut } = useAuth()
  const { toast } = useToast()

  const handleApiError = useCallback(
    (error: any, context?: string) => {
      console.error(`API Error${context ? ` in ${context}` : ""}:`, error)

      // Handle 401 Unauthorized
      if (error?.status === 401 || error?.message?.includes("401")) {
        toast({
          title: "Session Expired",
          description: "Your session has expired. Please sign in again.",
          variant: "destructive",
        })
        signOut()
        return
      }

      // Handle other errors
      const errorMessage = error?.message || error?.error || "An unexpected error occurred"

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    },
    [signOut, toast],
  )

  const withErrorHandling = useCallback(
    async (
      apiCall: () => Promise<any>,
      context?: string,
      showSuccessToast?: { title: string; description: string },
    ): Promise<any | null> => {
      try {
        const result = await apiCall()

        if (showSuccessToast) {
          toast({
            title: showSuccessToast.title,
            description: showSuccessToast.description,
          })
        }

        return result
      } catch (error) {
        handleApiError(error, context)
        return null
      }
    },
    [handleApiError, toast],
  )

  return {
    handleApiError,
    withErrorHandling,
  }
}
