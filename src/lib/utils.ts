import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// 计算匹配度分数
export function calculateMatchScore(
  userProfile: {
    interests: string[]
    skills: string[]
    weeklyHours: number
  },
  clubProfile: {
    tags: string[]
    requiredSkills: string[]
    weeklyFrequency: number
  }
): number {
  // 兴趣标签重合度 (40%)
  const interestOverlap = userProfile.interests.filter(i => 
    clubProfile.tags.some(t => t.toLowerCase() === i.toLowerCase())
  ).length
  const interestScore = userProfile.interests.length > 0
    ? (interestOverlap / Math.max(userProfile.interests.length, clubProfile.tags.length)) * 40
    : 0

  // 技能匹配 (20%)
  const skillOverlap = userProfile.skills.filter(s => 
    clubProfile.requiredSkills.some(rs => rs.toLowerCase() === s.toLowerCase())
  ).length
  const skillScore = clubProfile.requiredSkills.length > 0
    ? (skillOverlap / clubProfile.requiredSkills.length) * 20
    : 20

  // 时间兼容性 (30%)
  const timeDiff = Math.abs(userProfile.weeklyHours - clubProfile.weeklyFrequency)
  const timeScore = Math.max(0, 30 - timeDiff * 3)

  // 基础分 (10%)
  const baseScore = 10

  return Math.round(interestScore + skillScore + timeScore + baseScore)
}

// 格式化日期
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// 格式化时间
export function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  })
}
