"use client"

import { Home, Calendar, Dumbbell, User, Users, UserCheck, CreditCard } from "lucide-react"
import { cn } from "@/lib/utils"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { authService } from "@/lib/auth-service"

export const MobileBottomNav = () => {
  const pathname = usePathname()
  const { user } = useAuth()

  const isCoach = authService.isCoach(user)
  const isEmployee = authService.isEmployee(user)

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/sessions", label: "Sessions", icon: Calendar },
    { href: "/movements", label: "Movements", icon: Dumbbell },
    // { href: "/offers", label: "Offers", icon: CreditCard },
    { href: "/profile", label: "Profile", icon: User },
  ]

  // Add role-specific navigation items
  if (isCoach) {
    navItems.splice(1, 0, { href: "/coach", label: "Coach", icon: Users })
  }

  if (isEmployee) {
    navItems.splice(1, 0, { href: "/employee", label: "Attendance", icon: UserCheck })
  }

  // Limit to 5 items for mobile
  const displayItems = navItems.slice(0, 5)

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t md:hidden">
      <nav className="flex items-center justify-around h-16">
        {displayItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center space-y-1 px-2 py-1 text-xs font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "text-primary")} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

export default MobileBottomNav
