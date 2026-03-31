"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { 
  ChevronLeft,
  User,
  Heart,
  FileText,
  Bell,
  Settings,
  LogOut,
  Clock,
  CheckCircle,
  XCircle,
  Clock3,
  UserCheck,
  Sparkles,
  ChevronRight
} from "lucide-react"
import { ApplicationWithClub, NotificationItem, UserProfile } from "@/types"
import { formatDate, calculateMatchScore } from "@/lib/utils"

// 模拟当前用户ID
const CURRENT_USER_ID = "user123"

export default function ProfilePage() {
  const [applications, setApplications] = useState<ApplicationWithClub[]>([])
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("applications")

  useEffect(() => {
    fetchUserData()
  }, [])

  const fetchUserData = async () => {
    try {
      // 获取申请列表
      const appsResponse = await fetch(`/api/applications?userId=${CURRENT_USER_ID}`)
      const appsData = await appsResponse.json()
      setApplications(appsData)

      // TODO: 获取通知和收藏
      setNotifications([
        {
          id: "1",
          type: "INTERVIEW",
          title: "面试通知",
          content: "你申请的计算机协会已安排面试，请准时参加",
          isRead: false,
          createdAt: new Date(),
          data: {},
        },
        {
          id: "2",
          type: "APPLICATION",
          title: "申请已提交",
          content: "你已成功申请加入摄影协会，请耐心等待审核",
          isRead: true,
          createdAt: new Date(Date.now() - 86400000),
          data: {},
        },
      ])

      setLoading(false)
    } catch (error) {
      console.error("获取用户数据失败:", error)
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ACCEPTED":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "REJECTED":
        return <XCircle className="h-5 w-5 text-red-500" />
      case "INTERVIEW":
        return <Clock3 className="h-5 w-5 text-purple-500" />
      case "PENDING":
        return <Clock className="h-5 w-5 text-yellow-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING":
        return "待审核"
      case "REVIEWING":
        return "初筛中"
      case "INTERVIEW":
        return "面试"
      case "ACCEPTED":
        return "已录取"
      case "REJECTED":
        return "已拒绝"
      case "CONFIRMED":
        return "已确认"
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACCEPTED":
        return "bg-green-100 text-green-700"
      case "REJECTED":
        return "bg-red-100 text-red-700"
      case "INTERVIEW":
        return "bg-purple-100 text-purple-700"
      case "PENDING":
        return "bg-yellow-100 text-yellow-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  // 模拟用户数据
  const user: UserProfile = {
    id: CURRENT_USER_ID,
    email: "student@university.edu.cn",
    name: "小明",
    studentId: "2024001",
    avatar: null,
    role: "STUDENT",
    interests: ["编程", "人工智能", "开源"],
    skills: ["Python", "机器学习", "数据分析"],
    weeklyHours: 10,
    goals: "想加入技术社团提升编程能力",
    major: "计算机科学",
    grade: "大一",
  }

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === "PENDING").length,
    interviewing: applications.filter((a) => a.status === "INTERVIEW").length,
    accepted: applications.filter((a) => a.status === "ACCEPTED").length,
  }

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
          <h1 className="text-lg font-semibold">个人中心</h1>
          <Button variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* User Info Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user.avatar || ""} />
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {user.name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-xl font-bold">{user.name}</h2>
                  <Badge variant="secondary">{user.grade}</Badge>
                </div>
                <p className="text-muted-foreground text-sm mb-2">
                  {user.studentId} · {user.major}
                </p>
                <p className="text-sm text-muted-foreground mb-3">
                  {user.goals}
                </p>
                <div className="flex flex-wrap gap-2">
                  {user.interests.map((interest) => (
                    <Badge key={interest} variant="outline" className="text-xs">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
              <Link href="/profile/edit">
                <Button variant="outline" size="sm">
                  编辑资料
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-xs text-muted-foreground">总申请</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-xs text-muted-foreground">审核中</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.interviewing}</div>
              <div className="text-xs text-muted-foreground">面试中</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.accepted}</div>
              <div className="text-xs text-muted-foreground">已录取</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="applications">
              <FileText className="h-4 w-4 mr-2" />
              我的申请
            </TabsTrigger>
            <TabsTrigger value="favorites">
              <Heart className="h-4 w-4 mr-2" />
              我的收藏
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="h-4 w-4 mr-2" />
              消息通知
              {notifications.filter((n) => !n.isRead).length > 0 && (
                <span className="ml-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {notifications.filter((n) => !n.isRead).length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Applications Tab */}
          <TabsContent value="applications" className="mt-4 space-y-4">
            {loading ? (
              <div className="h-40 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : applications.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">暂无申请</h3>
                  <p className="text-muted-foreground mb-4">
                    去浏览社团，找到适合你的社团申请加入吧
                  </p>
                  <Link href="/match">
                    <Button>
                      <Sparkles className="h-4 w-4 mr-2" />
                      开始匹配
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              applications.map((app) => (
                <Card key={app.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                        {app.club.name[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{app.club.name}</h3>
                          <Badge className={getStatusColor(app.status)}>
                            {getStatusText(app.status)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {app.club.category} · 申请于 {formatDate(app.createdAt)}
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-muted-foreground">
                            匹配度: 
                            <span className="text-green-600 font-medium ml-1">
                              {calculateMatchScore(
                                {
                                  interests: user.interests,
                                  skills: user.skills,
                                  weeklyHours: user.weeklyHours || 10,
                                },
                                {
                                  tags: app.club.tags,
                                  requiredSkills: app.club.requiredSkills,
                                  weeklyFrequency: app.club.weeklyFrequency,
                                }
                              )}%
                            </span>
                          </span>
                          {app.interviewTime && (
                            <span className="text-purple-600">
                              面试时间: {formatDate(app.interviewTime)}
                            </span>
                          )}
                        </div>
                      </div>
                      <Link href={`/clubs/${app.club.id}`}>
                        <Button variant="ghost" size="icon">
                          <ChevronRight className="h-5 w-5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Favorites Tab */}
          <TabsContent value="favorites" className="mt-4 space-y-4">
            <Card>
              <CardContent className="p-8 text-center">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">暂无收藏</h3>
                <p className="text-muted-foreground mb-4">
                  遇到感兴趣的社团可以先收藏起来
                </p>
                <Link href="/clubs">
                  <Button variant="outline">浏览社团</Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="mt-4 space-y-4">
            {notifications.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">暂无通知</h3>
                  <p className="text-muted-foreground">
                    申请状态变更时会在这里通知你
                  </p>
                </CardContent>
              </Card>
            ) : (
              notifications.map((notification) => (
                <Card
                  key={notification.id}
                  className={notification.isRead ? "opacity-70" : ""}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        notification.type === "ACCEPTED" ? "bg-green-100" :
                        notification.type === "REJECTED" ? "bg-red-100" :
                        notification.type === "INTERVIEW" ? "bg-purple-100" :
                        "bg-blue-100"
                      }`}>
                        {notification.type === "ACCEPTED" ? <CheckCircle className="h-5 w-5 text-green-600" /> :
                         notification.type === "REJECTED" ? <XCircle className="h-5 w-5 text-red-600" /> :
                         notification.type === "INTERVIEW" ? <Clock3 className="h-5 w-5 text-purple-600" /> :
                         <Bell className="h-5 w-5 text-blue-600" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{notification.title}</h3>
                          {!notification.isRead && (
                            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {notification.content}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {formatDate(notification.createdAt)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
