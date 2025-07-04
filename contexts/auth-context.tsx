"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { authService, type UserInfo, type AuthTokens } from "@/lib/auth-service"
import { useRouter } from "next/navigation"

interface AuthContextType {
  user: UserInfo | null
  tokens: AuthTokens | null
  loading: boolean
  isAuthenticated: boolean
  signIn: (username: string, password: string) => Promise<{ success: boolean; message: string }>
  signUp: (userData: any) => Promise<{ success: boolean; message: string }>
  confirmSignUp: (username: string, code: string) => Promise<{ success: boolean; message: string }>
  resendCode: (username: string) => Promise<{ success: boolean; message: string }>
  forgotPassword: (username: string) => Promise<{ success: boolean; message: string }>
  confirmForgotPassword: (
    username: string,
    code: string,
    newPassword: string,
  ) => Promise<{ success: boolean; message: string }>
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null)
  const [tokens, setTokens] = useState<AuthTokens | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Initialize auth state
  useEffect(() => {
    initializeAuth()
  }, [])

  const initializeAuth = async () => {
    try {
      const storedTokens = authService.getStoredTokens()
      if (storedTokens) {
        setTokens(storedTokens)
        const result = await authService.getCurrentUser()
        if (result.success && result.user) {
          setUser(result.user)
        } else {
          // Invalid tokens, clear them
          setTokens(null)
          setUser(null)
        }
      }
    } catch (error) {
      console.error("Auth initialization error:", error)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (username: string, password: string) => {
    const result = await authService.signIn({ username, password })

    if (result.success) {
      if (result.tokens) {
        setTokens(result.tokens)
      }
      if (result.user) {
        setUser(result.user)
      } else {
        // If user data wasn't returned, fetch it separately
        const userResult = await authService.getCurrentUser()
        if (userResult.success && userResult.user) {
          setUser(userResult.user)
        }
      }
    }

    return { success: result.success, message: result.message }
  }

  const signUp = async (userData: any) => {
    const result = await authService.signUp(userData)
    return { success: result.success, message: result.message }
  }

  const confirmSignUp = async (username: string, code: string) => {
    const result = await authService.confirmSignUp(username, code)
    return { success: result.success, message: result.message }
  }

  const resendCode = async (username: string) => {
    const result = await authService.resendConfirmationCode(username)
    return { success: result.success, message: result.message }
  }

  const forgotPassword = async (username: string) => {
    const result = await authService.forgotPassword(username)
    return { success: result.success, message: result.message }
  }

  const confirmForgotPassword = async (username: string, code: string, newPassword: string) => {
    const result = await authService.confirmForgotPassword(username, code, newPassword)
    return { success: result.success, message: result.message }
  }

  const signOut = async () => {
    await authService.signOut()
    setUser(null)
    setTokens(null)
    router.push("/auth/signin")
  }

  const refreshUser = async () => {
    const result = await authService.getCurrentUser()
    if (result.success && result.user) {
      setUser(result.user)
    }
  }

  const isAuthenticated = !!user && !!tokens

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        loading,
        isAuthenticated,
        signIn,
        signUp,
        confirmSignUp,
        resendCode,
        forgotPassword,
        confirmForgotPassword,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
