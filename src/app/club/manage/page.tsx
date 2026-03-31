"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  ChevronLeft,
  LayoutDashboard,
  Users,
  BarChart3,
  Settings,
  MoreHorizontal,
  Calendar,
  MessageSquare,
  Filter,
  Search,
  Clock,
  CheckCircle,
  XCircle,
  UserCheck,
  Download,
  LogOut
} from "lucide-react"
import { formatDate, calculateMatchScore } from "@/lib/utils"

const COLUMNS = [
  { id: "PENDING", title: "待审核", color: "bg-yellow-100 border-yellow-300" },
  { id: "REVIEWING", title: "初筛中", color: "bg-blue-100 border-blue-300" },
  { id: "INTERVIEW", title: "面试", color: "bg-purple-100 border-purple-300" },
  { id: "ACCEPTED", title: "录取", color: "bg-green-100 border-green-300" },
  { id: "REJECTED", title: "拒绝", color: "bg-red-100 border-red-300" },
]

export default function ClubManagePageWrapper() {
  return (
    <Suspense fallback={<div className="h-96 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>}>
      <ClubManagePage />
    </Suspense>
  )
}

function ClubManagePage() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()
  const clubId = searchParams.get("clubId")
  
  const [applications, setApplications] = useState<any[]>([])
  const [club, setClub] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("applications")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (session?.user) {
      fetchClubData()
      if (clubId) {
        fetchApplications()
      }
    }
  }, [clubId, session])

  const fetchClubData = async () => {
    try {
      if (clubId) {
        // 如果有 clubId，直接获取社团信息
        const response = await fetch(`/api/clubs/${clubId}`)
        const data = await response.json()
        
        if (!data.error) {
          setClub(data)
        }
      } else if (session?.user) {
        // 如果没有 clubId，根据用户获取其管理的社团
        const response = await fetch(`/api/clubs?managerId=${session.user.id}`)
        const data = await response.json()
        
        if (data && data.length > 0) {
          setClub(data[0])
        }
      }
    } catch (error) {
      console.error("获取社团信息失败:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchApplications = async () => {
    if (!clubId) {
      setLoading(false)
      return
    }
    
    try {
      const response = await fetch(`/api/applications?clubId=${clubId}`)
      const data = await response.json()
      
      // 计算每个申请者的匹配度
      const applicationsWithMatch = data.map((app: any) => ({
        ...app,
        matchScore: calculateMatchScore(
          {
            interests: app.user.interests || [],
            skills: app.user.skills || [],
            weeklyHours: app.user.weeklyHours || 10,
          },
          {
            tags: app.club?.tags || [],
            requiredSkills: app.club?.requiredSkills || [],
            weeklyFrequency: app.club?.weeklyFrequency || 5,
          }
        ),
      }))
      
      setApplications(applicationsWithMatch)
      setLoading(false)
    } catch (error) {
      console.error("获取申请列表失败:", error)
      setLoading(false)
    }
  }

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        setApplications((prev) =>
          prev.map((app) =>
            app.id === applicationId ? { ...app, status: newStatus } : app
          )
        )
      }
    } catch (error) {
      console.error("更新状态失败:", error)
    }
  }

  const handleScheduleInterview = async (applicationId: string, date: string) => {
    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "INTERVIEW",
          interviewTime: new Date(date).toISOString(),
        }),
      })

      if (response.ok) {
        fetchApplications()
      }
    } catch (error) {
      console.error("安排面试失败:", error)
    }
  }

  const getApplicationsByStatus = (status: string) => {
    return applications.filter(
      (app) =>
        app.status === status &&
        (searchQuery === "" ||
          app.user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          app.user.studentId?.includes(searchQuery))
    )
  }

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === "PENDING").length,
    interviewing: applications.filter((a) => a.status === "INTERVIEW").length,
    accepted: applications.filter((a) => a.status === "ACCEPTED").length,
    rejected: applications.filter((a) => a.status === "REJECTED").length,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg font-semibold">社团管理后台</h1>
              <p className="text-xs text-muted-foreground">{club?.name || "加载中..."}</p>
            </div>
          </div>
          <div className="flex gap-2 items-center">
            {session?.user ? (
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={session.user.image ?? undefined} />
                  <AvatarFallback>
                    {session.user.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium hidden sm:block">{session.user.name}</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="gap-1"
                  onClick={() => signOut()}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">退出</span>
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="outline" size="sm">登录</Button>
              </Link>
            )}
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              设置
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {loading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : !club ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">未找到社团信息</h2>
            <p className="text-muted-foreground mb-6">您还没有管理任何社团</p>
            <Link href="/club/register">
              <Button size="lg">
                申请入驻
              </Button>
            </Link>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="applications">
                <Users className="h-4 w-4 mr-2" />
                招新管理
              </TabsTrigger>
              <TabsTrigger value="analytics">
                <BarChart3 className="h-4 w-4 mr-2" />
                数据分析
              </TabsTrigger>
              <TabsTrigger value="settings">
                <LayoutDashboard className="h-4 w-4 mr-2" />
                社团设置
              </TabsTrigger>
            </TabsList>

            {/* Applications Tab */}
            <TabsContent value="applications" className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-5 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold">{stats.total}</div>
                    <div className="text-xs text-muted-foreground">总申请</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                    <div className="text-xs text-muted-foreground">待审核</div>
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
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
                    <div className="text-xs text-muted-foreground">已拒绝</div>
                  </CardContent>
                </Card>
              </div>

              {/* Search and Filter */}
              <div className="flex gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="搜索姓名或学号..."
                    className="w-full pl-9 pr-4 py-2 border rounded-lg"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  筛选
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  导出
                </Button>
              </div>

              {/* Kanban Board */}
              <div className="grid grid-cols-5 gap-4 overflow-x-auto pb-4">
                {COLUMNS.map((column) => (
                  <div
                    key={column.id}
                    className={`${column.color} rounded-lg border-2 border-dashed p-3 min-w-[220px]`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-sm">{column.title}</h3>
                      <Badge variant="secondary">
                        {getApplicationsByStatus(column.id).length}
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      {getApplicationsByStatus(column.id).map((app) => (
                        <motion.div
                          key={app.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white rounded-lg p-3 shadow-sm cursor-move"
                        >
                          <div className="flex items-start gap-2 mb-2">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">
                                {app.user.name?.[0] || "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm truncate">
                                {app.user.name || "未知"}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {app.user.studentId}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge
                                variant={app.matchScore >= 80 ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {app.matchScore}%
                              </Badge>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1 mb-2">
                            {app.user.major && (
                              <span className="text-xs bg-muted px-2 py-0.5 rounded">
                                {app.user.major}
                              </span>
                            )}
                            {app.user.grade && (
                              <span className="text-xs bg-muted px-2 py-0.5 rounded">
                                {app.user.grade}
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-muted-foreground mb-2">
                            申请于 {formatDate(app.createdAt)}
                          </div>

                          {app.interviewTime && (
                            <div className="flex items-center gap-1 text-xs text-purple-600 mb-2">
                              <Clock className="h-3 w-3" />
                              {formatDate(app.interviewTime)}
                            </div>
                          )}

                          {/* Quick Actions */}
                          <div className="flex gap-1 mt-2">
                            {column.id !== "ACCEPTED" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-green-600"
                                onClick={() =>
                                  handleStatusChange(
                                    app.id,
                                    column.id === "INTERVIEW"
                                      ? "ACCEPTED"
                                      : "INTERVIEW"
                                  )
                                }
                              >
                                <CheckCircle className="h-3 w-3" />
                              </Button>
                            )}
                            {column.id !== "REJECTED" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-red-600"
                                onClick={() =>
                                  handleStatusChange(app.id, "REJECTED")
                                }
                              >
                                <XCircle className="h-3 w-3" />
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" className="h-7 px-2">
                              <MessageSquare className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="ghost" className="h-7 px-2">
                              <MoreHorizontal className="h-3 w-3" />
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">招新漏斗</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>浏览社团主页</span>
                          <span>2,456人</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className="bg-primary h-2 rounded-full" style={{ width: "100%" }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>提交申请</span>
                          <span>312人 (12.7%)</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: "12.7%" }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>进入面试</span>
                          <span>156人 (6.4%)</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className="bg-purple-500 h-2 rounded-full" style={{ width: "6.4%" }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>成功录取</span>
                          <span>78人 (3.2%)</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: "3.2%" }} />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">申请者画像</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium mb-2">专业分布</h4>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs w-20">计算机科学</span>
                            <div className="flex-1 bg-muted rounded-full h-1.5">
                              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: "45%" }} />
                            </div>
                            <span className="text-xs">45%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs w-20">软件工程</span>
                            <div className="flex-1 bg-muted rounded-full h-1.5">
                              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: "28%" }} />
                            </div>
                            <span className="text-xs">28%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs w-20">电子信息</span>
                            <div className="flex-1 bg-muted rounded-full h-1.5">
                              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: "15%" }} />
                            </div>
                            <span className="text-xs">15%</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs w-20">其他</span>
                            <div className="flex-1 bg-muted rounded-full h-1.5">
                              <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: "12%" }} />
                            </div>
                            <span className="text-xs">12%</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium mb-2">年级分布</h4>
                        <div className="flex gap-2">
                          <Badge variant="secondary">大一 35%</Badge>
                          <Badge variant="secondary">大二 40%</Badge>
                          <Badge variant="secondary">大三 20%</Badge>
                          <Badge variant="secondary">大四 5%</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">评价统计</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center mb-4">
                      <div className="text-4xl font-bold text-primary">4.6</div>
                      <div className="text-sm text-muted-foreground">平均评分</div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">氛围好 (45)</Badge>
                      <Badge variant="outline">能学到东西 (38)</Badge>
                      <Badge variant="outline">学长学姐nice (32)</Badge>
                      <Badge variant="outline">活动丰富 (28)</Badge>
                      <Badge variant="outline">时间自由 (25)</Badge>
                      <Badge variant="outline">专业性强 (20)</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>基本信息</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">社团名称</label>
                      <input
                        type="text"
                        defaultValue={club?.name || ""}
                        className="w-full mt-1 p-2 border rounded"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">社团分类</label>
                      <select 
                        className="w-full mt-1 p-2 border rounded"
                        defaultValue={club?.category || "OTHER"}
                      >
                        <option value="ACADEMIC">学术</option>
                        <option value="ARTS">艺术</option>
                        <option value="SPORTS">体育</option>
                        <option value="TECHNOLOGY">科技</option>
                        <option value="SOCIAL">社交</option>
                        <option value="VOLUNTEER">志愿</option>
                        <option value="MEDIA">媒体</option>
                        <option value="ENTREPRENEURSHIP">创业</option>
                        <option value="OTHER">其他</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">社团介绍</label>
                    <textarea
                      rows={4}
                      defaultValue={club?.description || ""}
                      className="w-full mt-1 p-2 border rounded"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">社团标签</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {(() => {
                        try {
                          return club?.tags ? JSON.parse(club.tags) : []
                        } catch (error) {
                          return []
                        }
                      })().map((tag: string) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                      <Button variant="outline" size="sm">
                        + 添加
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>招新设置</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">招新状态</div>
                      <div className="text-sm text-muted-foreground">开启后学生可以申请加入</div>
                    </div>
                    <Badge className="bg-green-500">进行中</Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium">自定义报名表单</label>
                    <div className="mt-2 space-y-2">
                      <div className="p-3 bg-muted rounded flex items-center justify-between">
                        <span>为什么想加入我们？</span>
                        <Button variant="ghost" size="sm">编辑</Button>
                      </div>
                      <div className="p-3 bg-muted rounded flex items-center justify-between">
                        <span>你有什么相关经验？</span>
                        <Button variant="ghost" size="sm">编辑</Button>
                      </div>
                      <Button variant="outline" className="w-full">
                        + 添加问题
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  )
}
