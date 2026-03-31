import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Users, Zap, Star } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center">
        <Badge variant="secondary" className="mb-4">智能匹配算法</Badge>
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          发现属于你的
          <span className="text-primary"> 精彩社团</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          基于兴趣、时间和技能的智能匹配，帮助你找到最适合的社团，开启丰富多彩的大学生活
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/onboarding">
            <Button size="lg" className="gap-2">
              <Search className="h-4 w-4" />
              开始匹配
            </Button>
          </Link>
          <Link href="/clubs">
            <Button size="lg" variant="outline">
              浏览所有社团
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <Zap className="h-8 w-8 text-primary mb-2" />
              <CardTitle>智能推荐</CardTitle>
              <CardDescription>
                基于兴趣、时间和技能的智能匹配算法，推荐最适合你的社团
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Users className="h-8 w-8 text-primary mb-2" />
              <CardTitle>真实评价</CardTitle>
              <CardDescription>
                查看入社成员的匿名评价，了解社团真实氛围和体验
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Star className="h-8 w-8 text-primary mb-2" />
              <CardTitle>一键报名</CardTitle>
              <CardDescription>
                预填简历自动适配申请表，实时追踪审核进度
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Stats */}
      <section className="container mx-auto px-4 py-16 border-t">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-primary">50+</div>
            <div className="text-muted-foreground">入驻社团</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary">2000+</div>
            <div className="text-muted-foreground">注册学生</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary">95%</div>
            <div className="text-muted-foreground">匹配满意度</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-primary">500+</div>
            <div className="text-muted-foreground">成功入社</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2024 社团招新智能匹配平台. 校园团委技术支持</p>
        </div>
      </footer>
    </div>
  )
}
