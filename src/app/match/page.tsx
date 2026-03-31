"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence, PanInfo } from "framer-motion"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Heart, 
  X, 
  Info, 
  Users, 
  Clock, 
  ChevronLeft,
  ChevronRight,
  Star,
  CheckCircle
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ClubWithMatch } from "@/types"
import Link from "next/link"

// 模拟当前用户ID
const CURRENT_USER_ID = "user123"

export default function MatchPage() {
  const router = useRouter()
  const [clubs, setClubs] = useState<ClubWithMatch[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showDetails, setShowDetails] = useState(false)
  const [matched, setMatched] = useState(false)

  useEffect(() => {
    fetchClubs()
  }, [])

  const fetchClubs = async () => {
    try {
      const response = await fetch(`/api/match?userId=${CURRENT_USER_ID}`)
      const data = await response.json()
      
      // 确保数据是数组
      if (Array.isArray(data)) {
        setClubs(data)
      } else {
        console.error("API返回的数据不是数组:", data)
        setClubs([])
      }
      setLoading(false)
    } catch (error) {
      console.error("获取推荐社团失败:", error)
      setClubs([])
      setLoading(false)
    }
  }

  const handleSwipe = useCallback(async (direction: "left" | "right") => {
    if (currentIndex >= clubs.length) return

    const currentClub = clubs[currentIndex]
    
    // 记录用户行为
    try {
      await fetch("/api/match/behavior", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: CURRENT_USER_ID,
          clubId: currentClub.id,
          action: direction === "right" ? "LIKE" : "SKIP",
        }),
      })
    } catch (error) {
      console.error("记录行为失败:", error)
    }

    if (direction === "right") {
      // 右滑喜欢 - 高匹配度时显示匹配动画
      if (currentClub.matchScore >= 80) {
        setMatched(true)
        setTimeout(() => setMatched(false), 2000)
      }
    }

    setDirection(direction === "right" ? 1 : -1)
    setCurrentIndex((prev) => prev + 1)
    setShowDetails(false)
  }, [currentIndex, clubs])

  const handleDragEnd = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const threshold = 100
      if (info.offset.x > threshold) {
        handleSwipe("right")
      } else if (info.offset.x < -threshold) {
        handleSwipe("left")
      }
    },
    [handleSwipe]
  )

  const handleApply = async () => {
    if (currentIndex >= clubs.length) return
    const currentClub = clubs[currentIndex]
    
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: CURRENT_USER_ID,
          clubId: currentClub.id,
        }),
      })

      if (response.ok) {
        router.push(`/clubs/${currentClub.id}?applied=true`)
      }
    } catch (error) {
      console.error("申请失败:", error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (currentIndex >= clubs.length) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4">
        <div className="max-w-md mx-auto h-screen flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-12 h-12 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">已浏览完所有推荐</h2>
          <p className="text-muted-foreground mb-6">
            你可以去浏览更多社团，或者完善个人画像获得更精准的推荐
          </p>
          <div className="flex gap-4">
            <Link href="/clubs">
              <Button variant="outline">浏览全部社团</Button>
            </Link>
            <Link href="/profile">
              <Button>完善个人画像</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const currentClub = clubs[currentIndex]

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">智能匹配</h1>
          <div className="w-10" />
        </div>
      </header>

      {/* Match Animation */}
      <AnimatePresence>
        {matched && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          >
            <div className="bg-white rounded-2xl p-8 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-primary mb-2">超级匹配!</h2>
              <p className="text-muted-foreground">你和 {currentClub.name} 的匹配度高达 {currentClub.matchScore}%</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card Stack */}
      <div className="container mx-auto px-4 py-8 max-w-md">
        <div className="relative h-[600px]">
          <AnimatePresence mode="popLayout">
            {clubs.slice(currentIndex, currentIndex + 3).map((club, index) => (
              <motion.div
                key={club.id}
                layout
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{
                  scale: 1 - index * 0.05,
                  opacity: 1 - index * 0.2,
                  y: index * 10,
                  zIndex: clubs.length - index,
                }}
                exit={{
                  x: direction > 0 ? 300 : -300,
                  opacity: 0,
                  rotate: direction > 0 ? 30 : -30,
                }}
                drag={index === 0 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.8}
                onDragEnd={index === 0 ? handleDragEnd : undefined}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className={cn(
                  "absolute inset-0 cursor-grab active:cursor-grabbing",
                  index !== 0 && "pointer-events-none"
                )}
              >
                <Card className="h-full overflow-hidden bg-white shadow-xl">
                  {/* Cover Image */}
                  <div className="relative h-48 bg-gradient-to-br from-primary/30 via-primary/10 to-background">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-24 h-24 rounded-2xl bg-white shadow-lg flex items-center justify-center text-4xl font-bold text-primary">
                        {club.name.slice(0, 1)}
                      </div>
                    </div>
                    {/* Match Badge */}
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-green-500 text-white text-lg px-3 py-1">
                        {club.matchScore}% 匹配
                      </Badge>
                    </div>
                    {/* Category Badge */}
                    <div className="absolute top-4 left-4">
                      <Badge variant="secondary">
                        {club.category}
                      </Badge>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-2xl font-bold">{club.name}</h2>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {club.description}
                        </p>
                      </div>
                    </div>

                    {/* Match Progress */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">匹配度</span>
                        <span className="font-medium text-green-600">{club.matchScore}%</span>
                      </div>
                      <Progress value={club.matchScore} className="h-2" />
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {club.tags.slice(0, 4).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {club.memberCount}人
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {club.avgWeeklyHours}h/周
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4" />
                        {Math.round(club.retentionRate * 100)}%留存
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => setShowDetails(!showDetails)}
                      >
                        <Info className="h-4 w-4 mr-2" />
                        {showDetails ? "收起" : "详情"}
                      </Button>
                      <Button 
                        className="flex-1"
                        onClick={handleApply}
                      >
                        立即申请
                      </Button>
                    </div>

                    {/* Expanded Details */}
                    {showDetails && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t"
                      >
                        <h3 className="font-semibold mb-2">社团介绍</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          {club.description}
                        </p>
                        
                        <h3 className="font-semibold mb-2">所需技能</h3>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {club.requiredSkills.map((skill) => (
                            <Badge key={skill} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>

                        <Link href={`/clubs/${club.id}`}>
                          <Button variant="link" className="p-0">
                            查看完整详情 <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </Link>
                      </motion.div>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-6 mt-8">
          <Button
            size="lg"
            variant="outline"
            className="rounded-full w-16 h-16 border-2 border-red-200 hover:bg-red-50 hover:border-red-300"
            onClick={() => handleSwipe("left")}
          >
            <X className="h-8 w-8 text-red-500" />
          </Button>
          <Button
            size="lg"
            className="rounded-full w-16 h-16 bg-green-500 hover:bg-green-600"
            onClick={() => handleSwipe("right")}
          >
            <Heart className="h-8 w-8" />
          </Button>
        </div>

        {/* Tips */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          左滑跳过，右滑喜欢，点击详情了解更多
        </p>
      </div>
    </div>
  )
}
