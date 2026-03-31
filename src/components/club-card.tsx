"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Heart, Clock, Users } from "lucide-react"
import { cn } from "@/lib/utils"

interface ClubCardProps {
  id: string
  name: string
  category: string
  logo: string
  tags: string[]
  matchScore?: number
  memberCount: number
  avgWeeklyHours: number
  isRecruiting: boolean
  className?: string
  showMatch?: boolean
}

export function ClubCard({
  id,
  name,
  category,
  logo,
  tags,
  matchScore,
  memberCount,
  avgWeeklyHours,
  isRecruiting,
  className,
  showMatch = false,
}: ClubCardProps) {
  return (
    <Card className={cn("overflow-hidden transition-shadow hover:shadow-lg", className)}>
      <div className="relative h-32 bg-gradient-to-br from-primary/20 to-primary/5">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center text-2xl font-bold text-primary">
            {name.slice(0, 1)}
          </div>
        </div>
        {showMatch && matchScore !== undefined && (
          <div className="absolute top-3 right-3">
            <Badge variant="default" className="bg-green-500">
              {matchScore}% 匹配
            </Badge>
          </div>
        )}
        {!isRecruiting && (
          <div className="absolute top-3 left-3">
            <Badge variant="secondary">招新结束</Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-lg">{name}</h3>
            <p className="text-sm text-muted-foreground">{category}</p>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Heart className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-1 mb-3">
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        {showMatch && matchScore !== undefined && (
          <div className="mb-3">
            <Progress value={matchScore} className="h-2" />
          </div>
        )}

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {memberCount}人
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {avgWeeklyHours}h/周
          </div>
        </div>

        <Link href={`/clubs/${id}`} className="block">
          <Button className="w-full" variant={isRecruiting ? "default" : "outline"}>
            查看详情
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
