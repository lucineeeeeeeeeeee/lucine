"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  Sparkles,
  SlidersHorizontal
} from "lucide-react"
import { ClubCard } from "@/components/club-card"
import { ClubWithMatch } from "@/types"

const CATEGORIES = [
  { value: "ALL", label: "全部" },
  { value: "TECHNOLOGY", label: "科技" },
  { value: "ARTS", label: "艺术" },
  { value: "SPORTS", label: "体育" },
  { value: "ACADEMIC", label: "学术" },
  { value: "SOCIAL", label: "社交" },
  { value: "VOLUNTEER", label: "志愿" },
]

// 模拟当前用户ID
const CURRENT_USER_ID = "user123"

export default function ClubsPage() {
  const [clubs, setClubs] = useState<ClubWithMatch[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("ALL")
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchClubs()
  }, [selectedCategory, searchQuery])

  const fetchClubs = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.append("userId", CURRENT_USER_ID)
      if (selectedCategory !== "ALL") {
        params.append("category", selectedCategory)
      }
      if (searchQuery) {
        params.append("search", searchQuery)
      }

      const response = await fetch(`/api/clubs?${params.toString()}`)
      const data = await response.json()
      setClubs(data)
    } catch (error) {
      console.error("获取社团列表失败:", error)
    } finally {
      setLoading(false)
    }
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
          <h1 className="text-lg font-semibold">浏览社团</h1>
          <Link href="/match">
            <Button variant="ghost" size="sm" className="gap-1">
              <Sparkles className="h-4 w-4 text-primary" />
              智能匹配
            </Button>
          </Link>
        </div>
      </header>

      {/* Search and Filter */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索社团名称、标签..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setShowFilters(!showFilters)}
            className={showFilters ? "bg-muted" : ""}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Category Tabs */}
        <Tabs
          value={selectedCategory}
          onValueChange={setSelectedCategory}
          className="mb-6"
        >
          <TabsList className="w-full justify-start overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <TabsTrigger
                key={cat.value}
                value={cat.value}
                className="flex-shrink-0"
              >
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            共找到 <span className="font-medium text-foreground">{clubs.length}</span> 个社团
          </p>
          {!searchQuery && selectedCategory === "ALL" && (
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" />
              已按匹配度排序
            </Badge>
          )}
        </div>

        {/* Club Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-80 bg-muted rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : clubs.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-lg font-medium mb-2">没有找到符合条件的社团</h3>
            <p className="text-muted-foreground mb-4">
              试试其他关键词或分类
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("")
                setSelectedCategory("ALL")
              }}
            >
              清除筛选
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clubs.map((club) => (
              <ClubCard
                key={club.id}
                id={club.id}
                name={club.name}
                category={club.category}
                logo={club.logo || ""}
                tags={club.tags}
                matchScore={club.matchScore}
                memberCount={club.memberCount}
                avgWeeklyHours={club.avgWeeklyHours}
                isRecruiting={club.isRecruiting}
                showMatch={!searchQuery && selectedCategory === "ALL"}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
