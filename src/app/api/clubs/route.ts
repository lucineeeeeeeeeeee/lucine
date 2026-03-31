import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET /api/clubs - 获取社团列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const managerId = searchParams.get('managerId')

    const where: any = {}
    
    // 按管理者ID筛选
    if (managerId) {
      where.managerId = managerId
    }
    
    // 按分类筛选
    if (category && category !== 'ALL') {
      where.category = category
    }
    
    // 按搜索关键词筛选
    if (search) {
      const searchLower = search.toLowerCase()
      where.OR = [
        { name: { contains: searchLower, mode: 'insensitive' } },
        { description: { contains: searchLower, mode: 'insensitive' } }
      ]
    }

    // 从数据库获取社团列表
    const clubs = await prisma.club.findMany({
      where,
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        }
      }
    })

    // 转换数据格式
    const clubsData = clubs.map(club => ({
      id: club.id,
      name: club.name,
      slug: club.slug,
      description: club.description,
      category: club.category,
      tags: club.tags ? JSON.parse(club.tags) : [],
      weeklyFrequency: club.weeklyFrequency,
      requiredSkills: club.requiredSkills ? JSON.parse(club.requiredSkills) : [],
      memberCount: club.memberCount,
      avgWeeklyHours: club.avgWeeklyHours,
      retentionRate: club.retentionRate,
      isRecruiting: club.isRecruiting,
      manager: club.manager,
    }))

    return NextResponse.json(clubsData)
  } catch (error) {
    console.error('获取社团列表失败:', error)
    return NextResponse.json(
      { error: '获取社团列表失败' },
      { status: 500 }
    )
  }
}
