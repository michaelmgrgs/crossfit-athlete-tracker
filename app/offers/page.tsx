"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Check, Star, Zap, Crown } from "lucide-react"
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

  const getOfferIcon = (offerName: string) => {
    const name = offerName.toLowerCase()
    if (name.includes("foundation")) return <Star className="h-6 w-6" />
    if (name.includes("boot")) return <Zap className="h-6 w-6" />
    if (name.includes("box")) return <Crown className="h-6 w-6" />
    return <Check className="h-6 w-6" />
  }

  const getOfferColor = (index: number) => {
    const colors = [
      "border-blue-200 bg-blue-50",
      "border-green-200 bg-green-50",
      "border-purple-200 bg-purple-50",
      "border-orange-200 bg-orange-50",
    ]
    return colors[index % colors.length]
  }

  const getOfferBadgeColor = (index: number) => {
    const colors = ["bg-blue-500", "bg-green-500", "bg-purple-500", "bg-orange-500"]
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
              <CardContent className="p-6">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="space-y-2">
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
      <div className="grid gap-1 mb-8 text-center">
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
            <Card key={offer.offerID} className={`relative overflow-hidden ${getOfferColor(index)}`}>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-lg ${getOfferBadgeColor(index)} text-white`}>
                    {getOfferIcon(offer.offerName)}
                  </div>
                  {index === 1 && (
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                      Popular
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-xl">{offer.offerName}</CardTitle>
                <CardDescription className="text-sm">
                  Perfect for{" "}
                  {offer.offerName.toLowerCase().includes("foundation") ? "beginners" : "dedicated athletes"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="text-3xl font-bold">
                    ${offer.price}
                    <span className="text-sm font-normal text-muted-foreground">
                      /{offer.duration} month{Number.parseInt(offer.duration) > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ${(offer.price / offer.numberOfSessions).toFixed(2)} per session
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-600" />
                    <span className="text-sm">{offer.numberOfSessions} training sessions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-600" />
                    <span className="text-sm">{offer.duration} month validity</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Access to all equipment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Professional coaching</span>
                  </div>
                  {offer.offerName.toLowerCase().includes("box") && (
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="text-sm">Priority booking</span>
                    </div>
                  )}
                </div>

                <Button className="w-full" variant={index === 1 ? "default" : "outline"}>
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
            <CardDescription>Contact our team for personalized recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline">Contact Support</Button>
              <Button>Schedule Consultation</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
