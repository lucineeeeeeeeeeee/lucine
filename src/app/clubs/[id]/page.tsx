"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { 
  ChevronLeft, 
  Heart, 
  Share2, 
  Users, 
  Clock, 
  Star,
  MapPin,
  Calendar,
  CheckCircle,
  TrendingUp,
  Award,
  AlertCircle
} from "lucide-react"
import { ClubDetail } from "@/types"
import { calculateMatchScore, formatDate, formatTime } from "@/lib/utils"

// 模拟当前用户ID
const CURRENT_USER_ID = "user123"

export default function ClubDetailPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [club, setClub] = useState<ClubDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [isFavorited, setIsFavorited] = useState(false)
  const [hasApplied, setHasApplied] = useState(false)
  const [matchScore, setMatchScore] = useState(0)
  const applied = searchParams.get("applied") === "true"

  useEffect(() => {
    if (params.id) {
      fetchClubDetail()
      checkApplicationStatus()
    }
  }, [params.id])

  const fetchClubDetail = async () => {
    try {
      const response = await fetch(`/api/clubs/${params.id}`)
      const data = await response.json()
      
      // 检查返回的数据是否有效
      if (!data || data.error) {
        console.error("获取社团详情失败:", data?.error || "无效的数据")
        setClub(null)
        setLoading(false)
        return
      }
      
      setClub(data)
      
      // 计算匹配度
      // 模拟用户画像
      const userProfile = {
        interests: ["编程", "人工智能", "开源"],
        skills: ["Python", "机器学习"],
        weeklyHours: 10,
      }
      
      const score = calculateMatchScore(
        userProfile,
        {
          tags: data.tags || [],
          requiredSkills: data.requiredSkills || [],
          weeklyFrequency: data.weeklyFrequency || 0,
        }
      )
      setMatchScore(score)
      setLoading(false)
    } catch (error) {
      console.error("获取社团详情失败:", error)
      setClub(null)
      setLoading(false)
    }
  }

  const checkApplicationStatus = async () => {
    try {
      const response = await fetch(`/api/applications?userId=${CURRENT_USER_ID}&clubId=${params.id}`)
      const data = await response.json()
      setHasApplied(data.length > 0)
    } catch (error) {
      console.error("检查申请状态失败:", error)
    }
  }

  const handleApply = async () => {
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: CURRENT_USER_ID,
          clubId: params.id,
        }),
      })

      if (response.ok) {
        setHasApplied(true)
      }
    } catch (error) {
      console.error("申请失败:", error)
    }
  }

  const handleFavorite = async () => {
    setIsFavorited(!isFavorited)
    // TODO: 实现收藏API调用
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!club) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">社团不存在</h2>
          <Link href="/clubs">
            <Button>返回社团列表</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/clubs">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold truncate max-w-[200px]">{club.name}</h1>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleFavorite}
            >
              <Heart
                className={`h-5 w-5 ${
                  isFavorited ? "fill-red-500 text-red-500" : ""
                }`}
              />
            </Button>
            <Button variant="ghost" size="icon">
              <Share2 className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-br from-primary/40 via-primary/20 to-background">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-28 h-28 rounded-3xl bg-white shadow-xl flex items-center justify-center text-5xl font-bold text-primary">
            {club.name ? club.name.slice(0, 1) : "?"}
          </div>
        </div>
        <div className="absolute top-4 right-4">
          <Badge className="bg-green-500 text-white text-lg px-3 py-1">
            {matchScore}% 匹配
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 -mt-8 relative z-10">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold mb-1">{club.name}</h1>
                <Badge variant="secondary">{club.category}</Badge>
              </div>
              {club.isRecruiting ? (
                <Badge className="bg-green-500">正在招新</Badge>
              ) : (
                <Badge variant="secondary">招新结束</Badge>
              )}
            </div>

            <p className="text-muted-foreground mb-6">{club.description}</p>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-muted rounded-lg">
                <Users className="h-5 w-5 mx-auto mb-1 text-primary" />
                <div className="font-semibold">{club.memberCount}</div>
                <div className="text-xs text-muted-foreground">成员</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <Clock className="h-5 w-5 mx-auto mb-1 text-primary" />
                <div className="font-semibold">{club.avgWeeklyHours}h</div>
                <div className="text-xs text-muted-foreground">周均投入</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <TrendingUp className="h-5 w-5 mx-auto mb-1 text-primary" />
                <div className="font-semibold">{Math.round(club.retentionRate * 100)}%</div>
                <div className="text-xs text-muted-foreground">成员留存</div>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {club.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              {hasApplied || applied ? (
                <Button className="flex-1" disabled>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  已申请
                </Button>
              ) : club.isRecruiting ? (
                <Button className="flex-1" onClick={handleApply}>
                  立即申请加入
                </Button>
              ) : (
                <Button className="flex-1" disabled variant="outline">
                  招新已结束
                </Button>
              )}
              <Button variant="outline" className="flex-1">
                咨询社团
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="about" className="mb-20">
          <TabsList className="w-full grid grid-cols-4">
            <TabsTrigger value="about">介绍</TabsTrigger>
            <TabsTrigger value="reviews">评价</TabsTrigger>
            <TabsTrigger value="events">活动</TabsTrigger>
            <TabsTrigger value="data">数据</TabsTrigger>
          </TabsList>

          {/* About Tab */}
          <TabsContent value="about" className="mt-4 space-y-4">
            {/* Departments */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">部门架构</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {club.departments.map((dept) => (
                    <div
                      key={dept.id}
                      className="flex items-start gap-3 p-3 bg-muted rounded-lg"
                    >
                      <Award className="h-5 w-5 text-primary mt-0.5" />
                      <div>
                        <div className="font-medium">{dept.name}</div>
                        {dept.description && (
                          <div className="text-sm text-muted-foreground">
                            {dept.description}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Required Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">所需技能</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {club.requiredSkills.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Match Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">匹配分析</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>兴趣匹配</span>
                    <span className="text-green-600">高</span>
                  </div>
                  <Progress value={85} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>时间兼容</span>
                    <span className="text-green-600">适合</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>技能匹配</span>
                    <span className="text-yellow-600">中等</span>
                  </div>
                  <Progress value={60} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews" className="mt-4 space-y-4">
            {club.reviews.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">暂无评价</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Review Stats */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold">
                          {(club.reviews.reduce((acc, r) => acc + r.rating, 0) / club.reviews.length).toFixed(1)}
                        </div>
                        <div className="text-sm text-muted-foreground">平均评分</div>
                      </div>
                      <Separator orientation="vertical" className="h-12" />
                      <div className="flex-1">
                        <div className="text-sm text-muted-foreground mb-2">
                          基于 {club.reviews.length} 条评价
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {["氛围好", "能学到东西", "活动丰富", "学长学姐nice"].map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Review List */}
                {club.reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>
                            {review.isAnonymous ? "匿" : review.user.name?.[0] || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">
                              {review.isAnonymous ? "匿名用户" : review.user.name}
                            </span>
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${
                                    i < review.rating
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {review.user.major} · {review.user.grade}
                          </p>
                          {review.content && (
                            <p className="text-sm mb-2">{review.content}</p>
                          )}
                          <div className="flex flex-wrap gap-1">
                            {review.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            )}
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events" className="mt-4 space-y-4">
            {club.events.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">暂无开放日活动</p>
                </CardContent>
              </Card>
            ) : (
              club.events.map((event) => (
                <Card key={event.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{event.title}</h3>
                        {event.description && (
                          <p className="text-sm text-muted-foreground mb-3">
                            {event.description}
                          </p>
                        )}
                        <div className="space-y-1 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {formatDate(event.startTime)}
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {formatTime(event.startTime)} - {formatTime(event.endTime)}
                          </div>
                          {event.location && (
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {event.location}
                            </div>
                          )}
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        报名
                      </Button>
                    </div>
                    {event.maxCapacity && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span>报名进度</span>
                          <span>{event.registered}/{event.maxCapacity}</span>
                        </div>
                        <Progress
                          value={(event.registered / event.maxCapacity) * 100}
                          className="h-1.5"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data" className="mt-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">招新漏斗</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>浏览</span>
                    <span>1,234人</span>
                  </div>
                  <Progress value={100} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>报名</span>
                    <span>156人 (12.6%)</span>
                  </div>
                  <Progress value={12.6} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>面试</span>
                    <span>89人 (7.2%)</span>
                  </div>
                  <Progress value={7.2} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>录取</span>
                    <span>45人 (3.6%)</span>
                  </div>
                  <Progress value={3.6} className="h-2 bg-green-100" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">往届去向</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="flex-1">互联网大厂</span>
                    <span className="font-medium">35%</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="flex-1">继续深造</span>
                    <span className="font-medium">28%</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <span className="flex-1">创业公司</span>
                    <span className="font-medium">20%</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <span className="flex-1">其他</span>
                    <span className="font-medium">17%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
