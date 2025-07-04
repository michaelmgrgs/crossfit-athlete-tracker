"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, Users, DollarSign, Calendar } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"
import type { Offer, OffersResponse } from "@/types/api"

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        setLoading(true)
        const response = await apiClient.get<OffersResponse>(
          "https://hq5dxw0b7a.execute-api.eu-north-1.amazonaws.com/getOffers",
        )

        if (response.data?.offers) {
          setOffers(response.data.offers)
        } else {
          throw new Error("No offers data received")
        }
      } catch (error) {
        console.error("Error fetching offers:", error)
        toast({
          title: "Error",
          description: "Failed to load offers. Please try again later.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchOffers()
  }, [toast])

  const getOfferColor = (offerName: string) => {
    switch (offerName.toLowerCase()) {
      case "boot camp":
        return "bg-green-500"
      case "box":
        return "bg-blue-500"
      case "foundation":
        return "bg-purple-500"
      default:
        return "bg-gray-500"
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(price)
  }

  if (loading) {
    return (
      <div className="container py-6 md:py-12">
        <div className="grid gap-1 mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Membership Offers</h1>
          <p className="text-muted-foreground">Choose the perfect plan for your fitness journey.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="container py-6 md:py-12">
      <div className="grid gap-1 mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Membership Offers</h1>
        <p className="text-muted-foreground">Choose the perfect plan for your fitness journey.</p>
      </div>

      {offers.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <p className="text-muted-foreground">No offers available at the moment.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Please check back later or contact us for more information.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer) => (
            <Card key={offer.offerID} className="relative overflow-hidden hover:shadow-lg transition-shadow">
              <div className={`absolute top-0 left-0 right-0 h-1 ${getOfferColor(offer.offerName)}`}></div>

              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{offer.offerName}</CardTitle>
                  <Badge
                    variant="secondary"
                    className={`${getOfferColor(offer.offerName)} text-white border-transparent`}
                  >
                    Popular
                  </Badge>
                </div>
                <CardDescription>Perfect for {offer.offerName.toLowerCase()} training enthusiasts</CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Price */}
                <div className="text-center">
                  <div className="text-3xl font-bold">{formatPrice(offer.price)}</div>
                  <div className="text-sm text-muted-foreground">
                    for {offer.duration} month{Number.parseInt(offer.duration) > 1 ? "s" : ""}
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm">
                      <strong>{offer.numberOfSessions}</strong> training sessions
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm">
                      <strong>{offer.duration}</strong> month{Number.parseInt(offer.duration) > 1 ? "s" : ""} duration
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm">
                      <strong>{formatPrice(offer.price / offer.numberOfSessions)}</strong> per session
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm">Flexible scheduling</span>
                  </div>
                </div>

                {/* Additional Benefits */}
                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">What's included:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Access to all equipment</li>
                    <li>• Professional coaching</li>
                    <li>• Progress tracking</li>
                    <li>• Community support</li>
                    {offer.offerName.toLowerCase() === "box" && <li>• Priority booking</li>}
                    {offer.offerName.toLowerCase() === "foundation" && <li>• Beginner-friendly classes</li>}
                  </ul>
                </div>

                {/* CTA Button */}
                <Button className="w-full" size="lg">
                  Get Started
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Additional Information */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Need Help Choosing?</CardTitle>
          <CardDescription>Our team is here to help you find the perfect membership plan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium mb-2">Contact Information</h4>
              <p className="text-sm text-muted-foreground">
                Speak with our membership specialists to find the right plan for your goals and schedule.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Flexible Options</h4>
              <p className="text-sm text-muted-foreground">
                All memberships include flexible scheduling and the ability to pause your membership when needed.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
