"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Users, CheckCircle, Clock, XCircle } from "lucide-react"

export default function ApplicationsPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 检查用户是否已登录
  useEffect(() => {
    if (!session?.user) {
      router.push('/login')
    }
  }, [session, router])

  // 获取用户的社团申请
  useEffect(() => {
    const fetchApplications = async () => {
      if (!session?.user?.id) return

      try {
        setLoading(true)
        const response = await fetch(`/api/applications?userId=${session.user.id}`)
        if (response.ok) {
          const data = await response.json()
          setApplications(data)
        } else {
          throw new Error('获取申请列表失败')
        }
      } catch (err) {
        console.error('获取申请列表失败:', err)
        setError('获取申请列表失败')
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [session?.user?.id])

  // 获取申请状态的显示文本
  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return '审核中'
      case 'APPROVED':
        return '已通过'
      case 'REJECTED':
        return '已拒绝'
      default:
        return '未知状态'
    }
  }

  // 获取申请状态的样式
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'APPROVED':
        return 'bg-green-100 text-green-800'
      case 'REJECTED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // 获取申请状态的图标
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="h-4 w-4" />
      case 'APPROVED':
        return <CheckCircle className="h-4 w-4" />
      case 'REJECTED':
        return <XCircle className="h-4 w-4" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">我的社团申请</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 页面标题 */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-2">我的社团申请</h1>
            <p className="text-muted-foreground">查看和管理你的社团申请</p>
          </div>

          {/* 加载状态 */}
          {loading ? (
            <div className="h-96 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">获取申请列表失败</h2>
              <p className="text-muted-foreground mb-6">{error}</p>
              <Button onClick={() => window.location.reload()}>
                重试
              </Button>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">还没有申请任何社团</h2>
              <p className="text-muted-foreground mb-6">去浏览社团并申请加入吧</p>
              <Button asChild>
                <a href="/clubs">浏览社团</a>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <Card key={app.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{app.club?.name || '未知社团'}</CardTitle>
                        <CardDescription>
                          申请时间: {new Date(app.createdAt).toLocaleString('zh-CN')}
                        </CardDescription>
                      </div>
                      <Badge className={getStatusStyle(app.status)}>
                        {getStatusIcon(app.status)}
                        <span className="ml-1">{getStatusText(app.status)}</span>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h3 className="font-medium mb-2">社团信息</h3>
                        <p className="text-muted-foreground text-sm mb-2">
                          {app.club?.description || '无描述'}
                        </p>
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">申请信息</h3>
                        <p className="text-muted-foreground text-sm">
                          申请理由: {app.reason || '无'}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-end gap-2">
                      <Button asChild variant="outline" size="sm">
                        <a href={`/clubs/${app.club?.slug || app.clubId}`}>
                          查看社团
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}