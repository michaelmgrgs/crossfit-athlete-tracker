"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dumbbell, User, Menu, LogOut, Users, UserCheck, CreditCard } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { authService } from "@/lib/auth-service"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const { user, signOut } = useAuth()

  const isCoach = authService.isCoach(user)
  const isEmployee = authService.isEmployee(user)

  const navItems = [
    { href: "/sessions", label: "Sessions" },
    { href: "/movements", label: "Movements" },
    // { href: "/offers", label: "Offers" },
  ]

  // Add role-specific navigation items
  if (isCoach) {
    navItems.unshift({ href: "/coach", label: "Coach Dashboard" })
  }

  if (isEmployee) {
    navItems.unshift({ href: "/employee", label: "Attendance" })
  }

  const getUserInitials = () => {
    if (user?.name && user?.family_name) {
      return `${user.name.charAt(0)}${user.family_name.charAt(0)}`.toUpperCase()
    }
    return user?.username?.charAt(0).toUpperCase() || "U"
  }

  const getUserRole = () => {
    if (isCoach) return "Coach"
    if (isEmployee) return "Employee"
    return "Member"
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        {/* Logo */}
        <Link href="/" className="mr-4 flex items-center space-x-2">
          <Dumbbell className="h-6 w-6" />
          <span className="hidden font-bold sm:inline-block">CrossFit Tracker</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-foreground/80">
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop User Menu */}
        <div className="flex flex-1 items-center justify-end space-x-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Profile" />
                  <AvatarFallback>{getUserInitials()}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <div className="flex items-center justify-start gap-2 p-2">
                <div className="flex flex-col space-y-1 leading-none">
                  {user?.name && (
                    <p className="font-medium">
                      {user.name} {user.family_name}
                    </p>
                  )}
                  {user?.email && <p className="w-[200px] truncate text-sm text-muted-foreground">{user.email}</p>}
                  <p className="text-xs text-muted-foreground">{getUserRole()}</p>
                </div>
              </div>
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/offers">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Offers
                </Link>
              </DropdownMenuItem>
              {isCoach && (
                <DropdownMenuItem asChild>
                  <Link href="/coach">
                    <Users className="mr-2 h-4 w-4" />
                    Coach Dashboard
                  </Link>
                </DropdownMenuItem>
              )}
              {isEmployee && (
                <DropdownMenuItem asChild>
                  <Link href="/employee">
                    <UserCheck className="mr-2 h-4 w-4" />
                    Take Attendance
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={signOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col space-y-4 mt-4">
                <Link href="/" className="flex items-center space-x-2 mb-4">
                  <Dumbbell className="h-6 w-6" />
                  <span className="font-bold">CrossFit Tracker</span>
                </Link>

                {/* User info in mobile menu */}
                <div className="flex items-center space-x-2 p-2 border rounded-lg">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/placeholder.svg?height=32&width=32" alt="Profile" />
                    <AvatarFallback>{getUserInitials()}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    {user?.name && (
                      <p className="font-medium text-sm">
                        {user.name} {user.family_name}
                      </p>
                    )}
                    {user?.email && <p className="text-xs text-muted-foreground truncate">{user.email}</p>}
                    <p className="text-xs text-muted-foreground">{getUserRole()}</p>
                  </div>
                </div>

                <nav className="flex flex-col space-y-2">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-2 py-1 text-lg font-medium transition-colors hover:text-foreground/80"
                      onClick={() => setIsOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    href="/profile"
                    className="block px-2 py-1 text-lg font-medium transition-colors hover:text-foreground/80"
                    onClick={() => setIsOpen(false)}
                  >
                    Profile
                  </Link>
                  {isCoach && (
                    <Link
                      href="/coach"
                      className="block px-2 py-1 text-lg font-medium transition-colors hover:text-foreground/80"
                      onClick={() => setIsOpen(false)}
                    >
                      Coach Dashboard
                    </Link>
                  )}
                  {isEmployee && (
                    <Link
                      href="/employee"
                      className="block px-2 py-1 text-lg font-medium transition-colors hover:text-foreground/80"
                      onClick={() => setIsOpen(false)}
                    >
                      Take Attendance
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      signOut()
                      setIsOpen(false)
                    }}
                    className="block px-2 py-1 text-lg font-medium transition-colors hover:text-foreground/80 text-left"
                  >
                    Sign out
                  </button>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
