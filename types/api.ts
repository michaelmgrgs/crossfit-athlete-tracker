export interface Session {
  id: number
  name: string
  date: string
  time: string
  coach: string
  location: string
  movements: Movement[]
  attendees?: number
  maxAttendees?: number
}

export interface Movement {
  id: number
  name: string
  reps: number
  rounds: number
  weight?: number
  notes?: string
}

export interface UserMove {
  id: number
  userId: string
  sessionId: number
  movementId: number
  weight: number
  reps: number
  rounds: number
  date: string
}

export interface User {
  id: string
  username: string
  email: string
  name?: string
  family_name?: string
  role?: string
  subscription?: Subscription
}

export interface Subscription {
  id: string
  userId: string
  offerId: string
  startDate: string
  endDate: string
  sessionsRemaining: number
  totalSessions: number
  status: "active" | "expired" | "paused"
}

// New API interfaces
export interface Offer {
  offerID: string
  offerName: string
  numberOfSessions: number
  price: number
  duration: string
}

export interface OffersResponse {
  offers: Offer[]
}

export interface Move {
  MoveName: string
}

export interface MovesResponse {
  moves: Move[]
}

export interface AttendanceRequest {
  userId: string
  classId: number
}

export interface AddMoveRequest {
  moveName: string
}

export interface CreateSubscriptionRequest {
  userId: string
  offerId: string
  paymentMethod: "instapay" | "cash" | "pos"
}

export type PaymentMethod = "instapay" | "cash" | "pos"

export interface ApiResponse<T> {
  data?: T
  error?: string
  success?: boolean
}
