export interface Move {
  Reps: number
  MoveName: string
  rounds?: number
}

export interface UpcomingClass {
  Coach: string
  ClassName: string
  Moves: Move[]
  ClassId: number
  Place: string
  ClassDateGroup: string
  ClassTime: string
}

export interface PastClass {
  Coach: string
  ClassName: string
  Moves: Move[]
  ClassId: number
  Place: string
  ClassDateGroup: string
  ClassTime: string
  attended?: boolean
  weightsRecorded?: boolean
}

export interface UpcomingClassesResponse {
  upcomingClasses: UpcomingClass[]
}

export interface PastClassesResponse {
  pastClasses: PastClass[]
}

// User movement types
export interface UserMove {
  UserID: string
  Date: string
  waight: number // Note: API uses 'waight' not 'weight'
  Reps: number
  rounds?: number
  MoveName: string
  type?: string
  MoveID?: string
}

export interface UserMovesResponse {
  moves: UserMove[]
}

export interface SubmitMoveData {
  MoveName: string
  Reps: number
  Weight: number
  rounds?: number
}

export interface SubmitMovesRequest {
  userId: string
  date: string
  moves: SubmitMoveData[]
}

// Subscription types
export interface UserSubscription {
  category: string
  UserId: string
  EndDate: string
  classes: number
  StartDate: string
}

export interface UserSubscriptionResponse {
  subscriptions: UserSubscription[]
}

// Attendance types
export interface UserAttendance {
  ClassId: number
  UserId: string
}

export interface UserAttendanceResponse {
  classes: UserAttendance[]
}

// Union type for all classes
export type ClassSession = UpcomingClass | PastClass
