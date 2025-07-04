"use client"

import type React from "react"
import { usePathname } from "next/navigation"
import "@/app/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Navbar } from "@/components/navbar"
import { MobileBottomNav } from "@/components/mobile-bottom-nav"
import { ClassesProvider } from "@/contexts/classes-context"
import { UserMovesProvider } from "@/contexts/user-moves-context"
import { SubscriptionProvider } from "@/contexts/subscription-context"
import { AuthProvider } from "@/contexts/auth-context"
import { ProtectedRoute } from "@/components/protected-route"
import { ApiErrorBoundary } from "@/components/api-error-boundary"
import { Toaster } from "@/components/ui/toaster"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isAuthPage = pathname?.startsWith("/auth")

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AuthProvider>
        {isAuthPage ? (
          // Auth pages without navigation
          <>
            {children}
            <Toaster />
          </>
        ) : (
          // Regular pages with navigation and protection
          <ProtectedRoute>
            <ApiErrorBoundary>
              <ClassesProvider>
                <UserMovesProvider>
                  <SubscriptionProvider>
                    <div className="flex min-h-screen flex-col">
                      <Navbar />
                      <main className="flex-1 pb-16 md:pb-0">{children}</main>
                      <MobileBottomNav />
                    </div>
                  </SubscriptionProvider>
                </UserMovesProvider>
              </ClassesProvider>
            </ApiErrorBoundary>
            <Toaster />
          </ProtectedRoute>
        )}
      </AuthProvider>
    </ThemeProvider>
  )
}
