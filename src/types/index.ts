// 类型定义

export type ApplicationStatus = 'PENDING' | 'REVIEWING' | 'INTERVIEW' | 'ACCEPTED' | 'REJECTED' | 'CONFIRMED'
export type ClubCategory = 'ACADEMIC' | 'ARTS' | 'SPORTS' | 'TECHNOLOGY' | 'SOCIAL' | 'VOLUNTEER' | 'MEDIA' | 'ENTREPRENEURSHIP' | 'OTHER'
export type UserRole = 'STUDENT' | 'CLUB_MANAGER' | 'ADMIN'

export interface ClubWithMatch extends ClubSummary {
  matchScore: number
}

export interface ClubSummary {
  id: string
  name: string
  slug: string
  description: string
  logo: string | null
  coverImage: string | null
  category: ClubCategory
  tags: string[]
  weeklyFrequency: number
  memberCount: number
  avgWeeklyHours: number
  retentionRate: number
  isRecruiting: boolean
  requiredSkills: string[]
}

export interface ClubDetail extends ClubSummary {
  videoUrl: string | null
  requiredSkills: string[]
  departments: Department[]
  reviews: ReviewWithUser[]
  events: ClubEvent[]
  manager: {
    id: string
    name: string | null
  }
}

export interface Department {
  id: string
  name: string
  description: string | null
}

export interface ReviewWithUser {
  id: string
  rating: number
  content: string | null
  tags: string[]
  isAnonymous: boolean
  createdAt: Date
  user: {
    name: string | null
    major: string | null
    grade: string | null
  }
}

export interface ClubEvent {
  id: string
  title: string
  description: string | null
  startTime: Date
  endTime: Date
  location: string | null
  maxCapacity: number | null
  registered: number
}

export interface ApplicationWithClub {
  id: string
  status: ApplicationStatus
  formData: any
  interviewTime: Date | null
  createdAt: Date
  updatedAt: Date
  club: ClubSummary
}

export interface NotificationItem {
  id: string
  type: string
  title: string
  content: string
  isRead: boolean
  createdAt: Date
  data: any
}

export interface UserProfile {
  id: string
  email: string
  name: string | null
  studentId: string | null
  avatar: string | null
  role: UserRole
  interests: string[]
  skills: string[]
  weeklyHours: number | null
  goals: string | null
  major: string | null
  grade: string | null
}

export interface ApplicationStats {
  total: number
  pending: number
  interviewing: number
  accepted: number
  rejected: number
}

export interface ClubAnalytics {
  funnel: {
    views: number
    applications: number
    interviews: number
    accepted: number
    conversionRate: number
  }
  applicantDemographics: {
    majors: Record<string, number>
    grades: Record<string, number>
    skills: Record<string, number>
  }
  reviewStats: {
    averageRating: number
    totalReviews: number
    tagCloud: Record<string, number>
  }
}

export interface KanbanApplication {
  id: string
  status: ApplicationStatus
  createdAt: Date
  interviewTime: Date | null
  user: {
    id: string
    name: string | null
    studentId: string | null
    major: string | null
    grade: string | null
    interests: string[]
    skills: string[]
  }
  matchScore: number
}
