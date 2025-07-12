// Session related types
export interface Session {
  id: number
  name: string
  date: string
  time: string
  location: string
  coach: string
  description?: string
  movements?: SessionMovement[]
}

export interface SessionMovement {
  name: string
  reps: number
  rounds: number
}

export interface ClassItem {
  ClassId: number
  ClassName: string
  ClassTime: string
  ClassDateGroup: string
  Coach: string
  Place: string
  Moves?: MoveItem[]
}

export interface MoveItem {
  MoveName: string
  Reps?: number
  rounds?: number
}

// User Move related types
export interface UserMove {
  userId: string
  sessionId: number
  moveName: string
  weight: number
  reps: number
  rounds: number
  date: string
}

export interface UserMoveSubmission {
  userId: string
  sessionId: number
  moveName: string
  weight: number
  reps: number
  rounds: number
}

// Subscription related types
export interface SubscriptionInfo {
  userId: string
  planName: string
  startDate: string
  endDate: string
  totalSessions: number
  usedSessions: number
  remainingSessions: number
  status: "active" | "expired" | "cancelled"
}

export interface AttendanceRecord {
  userId: string
  sessionId: number
  date: string
  sessionName: string
}

// Offer related types
export interface Offer {
  offerID: string
  offerName: string
  price: number
  numberOfSessions: number
  duration: string
}

export interface OffersResponse {
  offers: Offer[]
}

// Move related types
export interface Move {
  MoveName: string
}

export interface MovesResponse {
  moves: Move[]
}

export interface AddMoveRequest {
  moveName: string
}

// Attendance related types
export interface AttendanceRequest {
  userId: string
  classId: number
}

// Subscription creation types
export type PaymentMethod = "cash" | "instapay" | "pos"

export interface CreateSubscriptionRequest {
  userId: string
  offerId: string
  paymentMethod: PaymentMethod
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

// Classes response type
export interface ClassesResponse {
  classes: ClassItem[]
}
