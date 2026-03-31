import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// 模拟申请数据
let MOCK_APPLICATIONS: any[] = [
  {
    id: "app1",
    userId: "user123",
    clubId: "1",
    status: "INTERVIEW",
    formData: {},
    interviewTime: new Date("2024-09-10T14:00:00"),
    createdAt: new Date("2024-09-01"),
    updatedAt: new Date("2024-09-05"),
    club: {
      id: "1",
      name: "计算机协会",
      logo: null,
      category: "TECHNOLOGY",
      tags: ["编程", "开源"],
      weeklyFrequency: 8,
      requiredSkills: ["编程基础"],
    },
  },
]

// GET /api/applications - 获取申请列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const clubId = searchParams.get('clubId')

    let applications = [...MOCK_APPLICATIONS]
    
    if (userId) {
      applications = applications.filter(app => app.userId === userId)
    }
    
    if (clubId) {
      applications = applications.filter(app => app.clubId === clubId)
    }

    return NextResponse.json(applications)
  } catch (error) {
    console.error('获取申请列表失败:', error)
    return NextResponse.json(
      { error: '获取申请列表失败' },
      { status: 500 }
    )
  }
}

// POST /api/applications - 创建申请
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, clubId, formData } = body

    // 检查是否已申请
    const existing = MOCK_APPLICATIONS.find(
      app => app.userId === userId && app.clubId === clubId
    )

    if (existing) {
      return NextResponse.json(
        { error: '你已经申请过该社团了' },
        { status: 400 }
      )
    }

    const newApplication = {
      id: `app${Date.now()}`,
      userId,
      clubId,
      status: "PENDING",
      formData: formData || {},
      interviewTime: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      club: {
        id: clubId,
        name: "计算机协会",
        logo: null,
        category: "TECHNOLOGY",
        tags: ["编程", "开源"],
        weeklyFrequency: 8,
        requiredSkills: ["编程基础"],
      },
    }

    MOCK_APPLICATIONS.push(newApplication)

    return NextResponse.json(newApplication)
  } catch (error) {
    console.error('创建申请失败:', error)
    return NextResponse.json(
      { error: '创建申请失败' },
      { status: 500 }
    )
  }
}
