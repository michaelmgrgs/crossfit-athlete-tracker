"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CreditCard, Clock, Users, CheckCircle } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"
import type { Offer, OffersResponse } from "@/types/api"

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchOffers()
  }, [])

  const fetchOffers = async () => {
    try {
      setLoading(true)
      const response = await apiClient.get<OffersResponse>(
        "https://hq5dxw0b7a.execute-api.eu-north-1.amazonaws.com/getOffers",
      )

      if (response.data?.offers) {
        setOffers(response.data.offers)
      }
    } catch (error) {
      console.error("Error fetching offers:", error)
      toast({
        title: "Error",
        description: "Failed to load offers",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const getOfferColor = (index: number) => {
    const colors = ["border-blue-200 bg-blue-50", "border-green-200 bg-green-50", "border-purple-200 bg-purple-50"]
    return colors[index % colors.length]
  }

  const getOfferBadgeColor = (index: number) => {
    const colors = ["bg-blue-500", "bg-green-500", "bg-purple-500"]
    return colors[index % colors.length]
  }

  if (loading) {
    return (
      <div className="container py-6 md:py-12">
        <div className="grid gap-1 mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Membership Offers</h1>
          <p className="text-muted-foreground">Choose the perfect plan for your fitness journey</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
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
        <p className="text-muted-foreground">Choose the perfect plan for your fitness journey</p>
      </div>

      {offers.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-muted-foreground">No offers available at the moment.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer, index) => (
            <Card key={offer.offerID} className={`relative ${getOfferColor(index)} border-2`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">{offer.offerName}</CardTitle>
                  <Badge className={`${getOfferBadgeColor(index)} text-white border-transparent`}>
                    {offer.duration} month{Number.parseInt(offer.duration) > 1 ? "s" : ""}
                  </Badge>
                </div>
                <CardDescription>Perfect for your fitness goals</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "EGP",
                      minimumFractionDigits: 0,
                    }).format(offer.price)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {Math.round(offer.price / offer.numberOfSessions)} EGP per session
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">{offer.numberOfSessions} training sessions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span className="text-sm">
                      {offer.duration} month{Number.parseInt(offer.duration) > 1 ? "s" : ""} validity
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-purple-600" />
                    <span className="text-sm">Access to all group classes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-orange-600" />
                    <span className="text-sm">Flexible payment options</span>
                  </div>
                </div>

                <Button className="w-full" size="lg">
                  Choose {offer.offerName}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-12 text-center">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Need Help Choosing?</CardTitle>
            <CardDescription>Our team is here to help you find the perfect membership plan</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Contact our staff for personalized recommendations based on your fitness goals and schedule.
            </p>
            <Button variant="outline">Contact Us</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
