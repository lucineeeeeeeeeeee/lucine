import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

// GET /api/clubs/[id] - 获取社团详情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const club = await prisma.club.findUnique({
      where: { id: params.id },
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

    if (!club) {
      return NextResponse.json(
        { error: '社团不存在' },
        { status: 404 }
      )
    }

    // 转换数据格式，确保与前端期望的格式一致
    const clubData = {
      id: club.id,
      name: club.name,
      slug: club.slug,
      description: club.description,
      logo: club.logo,
      coverImage: club.coverImage,
      videoUrl: club.videoUrl,
      category: club.category,
      tags: club.tags ? JSON.parse(club.tags) : [],
      weeklyFrequency: club.weeklyFrequency,
      requiredSkills: club.requiredSkills ? JSON.parse(club.requiredSkills) : [],
      avgWeeklyHours: club.avgWeeklyHours,
      retentionRate: club.retentionRate,
      memberCount: club.memberCount,
      isRecruiting: club.isRecruiting,
      manager: club.manager,
      departments: [], // 暂时为空，后续可以添加部门管理功能
      reviews: [], // 暂时为空，后续可以添加评价功能
      events: [], // 暂时为空，后续可以添加活动管理功能
    }

    return NextResponse.json(clubData)
  } catch (error) {
    console.error('获取社团详情失败:', error)
    return NextResponse.json(
      { error: '获取社团详情失败' },
      { status: 500 }
    )
  }
}
