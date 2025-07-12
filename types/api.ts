export interface Session {
  ClassId: number
  ClassName: string
  ClassTime: string
  Coach: string
  Place: string
  Moves?: Movement[]
}

export interface Movement {
  MoveId: number
  MoveName: string
  Reps?: number
  Rounds?: number
  Weight?: number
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
  movementName: string
}

export interface Subscription {
  id: string
  userId: string
  planName: string
  sessionsTotal: number
  sessionsUsed: number
  startDate: string
  endDate: string
  status: "active" | "expired" | "cancelled"
}

export interface User {
  id: string
  username: string
  email: string
  name: string
  role: "member" | "coach" | "employee"
  birthDate?: string
  gender?: string
}

// New API interfaces for the requested features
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

export interface AttendanceRequest {
  userId: string
  classId: number
}

export interface CreateSubscriptionRequest {
  userId: string
  offerId: string
  paymentMethod: PaymentMethod
}

export type PaymentMethod = "cash" | "instapay" | "pos"

export interface MoveResponse {
  moves: Array<{
    MoveName: string
  }>
}

export interface AddMoveRequest {
  moveName: string
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}
