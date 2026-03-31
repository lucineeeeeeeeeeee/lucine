"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Sparkles, 
  ChevronRight, 
  ChevronLeft,
  Check,
  Clock,
  Target,
  Heart
} from "lucide-react"

const INTEREST_TAGS = [
  "编程", "人工智能", "开源", "Web开发", "数据分析",
  "摄影", "绘画", "设计", "音乐", "舞蹈",
  "篮球", "足球", "羽毛球", "游泳", "健身",
  "文学", "历史", "哲学", "心理学", "经济学",
  "公益", "志愿", "环保", "支教", "社区服务",
  "创业", "演讲", "辩论", "领导力", "团队协作"
]

const SKILL_TAGS = [
  "Python", "JavaScript", "Java", "C++", "React",
  "Photoshop", "Illustrator", "视频剪辑", "摄影", "写作",
  "演讲", "组织管理", "团队协作", "项目管理", "数据分析",
  "英语口语", "日语", "韩语", "其他外语",
  "乐器演奏", "绘画", "舞蹈", "体育运动"
]

const WEEKLY_HOURS_OPTIONS = [
  { value: 5, label: "5小时以内", description: "轻松参与，兼顾学业" },
  { value: 10, label: "5-10小时", description: "适度投入，有所收获" },
  { value: 15, label: "10-15小时", description: "积极参与，深入体验" },
  { value: 20, label: "15小时以上", description: "全心投入，追求卓越" },
]

const GOALS_OPTIONS = [
  "提升专业技能",
  "结交志同道合的朋友",
  "丰富课余生活",
  "锻炼组织管理能力",
  "为简历增加经历",
  "探索新的兴趣领域",
  "服务社会，回馈校园",
  "其他"
]

export default function OnboardingPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [profile, setProfile] = useState({
    interests: [] as string[],
    skills: [] as string[],
    weeklyHours: 10,
    goals: [] as string[],
    major: "",
    grade: "",
  })

  // 检查用户是否已登录
  useEffect(() => {
    if (!session?.user) {
      router.push('/login')
    }
  }, [session, router])

  const totalSteps = 4
  const progress = (step / totalSteps) * 100

  const toggleInterest = (tag: string) => {
    setProfile((prev) => ({
      ...prev,
      interests: prev.interests.includes(tag)
        ? prev.interests.filter((t) => t !== tag)
        : [...prev.interests, tag].slice(0, 8),
    }))
  }

  const toggleSkill = (tag: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.includes(tag)
        ? prev.skills.filter((t) => t !== tag)
        : [...prev.skills, tag].slice(0, 8),
    }))
  }

  const toggleGoal = (goal: string) => {
    setProfile((prev) => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter((g) => g !== goal)
        : [...prev.goals, goal].slice(0, 3),
    }))
  }

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1)
    } else {
      handleComplete()
    }
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      // 保存用户画像到数据库
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          interests: profile.interests,
          skills: profile.skills,
          weeklyHours: profile.weeklyHours,
          goals: profile.goals,
          major: profile.major,
          grade: profile.grade
        })
      })
      
      if (response.ok) {
        setLoading(false)
        router.push("/match")
      } else {
        throw new Error('保存失败')
      }
    } catch (error) {
      console.error('保存用户画像失败:', error)
      setLoading(false)
      // 即使保存失败，也继续跳转到匹配页面
      router.push("/match")
    }
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return profile.interests.length >= 3
      case 2:
        return profile.skills.length >= 2
      case 3:
        return true
      case 4:
        return profile.goals.length >= 1
      default:
        return true
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">完善兴趣画像</span>
          </div>
          <div className="w-32">
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <AnimatePresence mode="wait">
          {/* Step 1: Interests */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card>
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">你对什么感兴趣？</CardTitle>
                  <CardDescription>
                    选择你最感兴趣的领域（至少选3个，最多8个）
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {INTEREST_TAGS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleInterest(tag)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          profile.interests.includes(tag)
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {tag}
                        {profile.interests.includes(tag) && (
                          <Check className="inline-block ml-1 h-3 w-3" />
                        )}
                      </button>
                    ))}
                  </div>
                  <p className="text-center text-sm text-muted-foreground mt-6">
                    已选择 {profile.interests.length}/8
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Skills */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card>
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">你有什么技能？</CardTitle>
                  <CardDescription>
                    选择你掌握的技能（至少选2个，最多8个）
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {SKILL_TAGS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleSkill(tag)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          profile.skills.includes(tag)
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {tag}
                        {profile.skills.includes(tag) && (
                          <Check className="inline-block ml-1 h-3 w-3" />
                        )}
                      </button>
                    ))}
                  </div>
                  <p className="text-center text-sm text-muted-foreground mt-6">
                    已选择 {profile.skills.length}/8
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Time Commitment */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card>
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Clock className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">每周可投入多少时间？</CardTitle>
                  <CardDescription>
                    这有助于我们推荐适合你的社团
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {WEEKLY_HOURS_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setProfile({ ...profile, weeklyHours: option.value })}
                        className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                          profile.weeklyHours === option.value
                            ? "border-primary bg-primary/5"
                            : "border-muted hover:border-muted-foreground/30"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold">{option.label}</div>
                            <div className="text-sm text-muted-foreground">
                              {option.description}
                            </div>
                          </div>
                          {profile.weeklyHours === option.value && (
                            <Check className="h-5 w-5 text-primary" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 4: Goals */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card>
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">加入社团的目标？</CardTitle>
                  <CardDescription>
                    选择你最希望达成的目标（至少选1个，最多3个）
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {GOALS_OPTIONS.map((goal) => (
                      <button
                        key={goal}
                        onClick={() => toggleGoal(goal)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          profile.goals.includes(goal)
                            ? "bg-primary text-primary-foreground shadow-md"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                        }`}
                      >
                        {goal}
                        {profile.goals.includes(goal) && (
                          <Check className="inline-block ml-1 h-3 w-3" />
                        )}
                      </button>
                    ))}
                  </div>
                  <p className="text-center text-sm text-muted-foreground mt-6">
                    已选择 {profile.goals.length}/3
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 1}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            上一步
          </Button>
          <Button
            onClick={handleNext}
            disabled={!canProceed() || loading}
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
            ) : step === totalSteps ? (
              <>
                完成
                <Sparkles className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                下一步
                <ChevronRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
