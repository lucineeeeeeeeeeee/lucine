import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// PUT /api/profile - 更新用户画像
export async function PUT(request: NextRequest) {
  try {
    // 获取当前用户会话
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '用户未登录' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      interests,
      skills,
      weeklyHours,
      goals,
      major,
      grade
    } = body

    // 更新用户画像
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        interests: JSON.stringify(interests || []),
        skills: JSON.stringify(skills || []),
        weeklyHours,
        goals: goals ? JSON.stringify(goals) : undefined,
        major,
        grade
      }
    })

    return NextResponse.json({
      success: true,
      user: updatedUser
    })
  } catch (error) {
    console.error('更新用户画像失败:', error)
    return NextResponse.json(
      { error: '更新用户画像失败' },
      { status: 500 }
    )
  }
}

// GET /api/profile - 获取用户画像
export async function GET(request: NextRequest) {
  try {
    // 获取当前用户会话
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '用户未登录' },
        { status: 401 }
      )
    }

    // 获取用户画像
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        interests: true,
        skills: true,
        weeklyHours: true,
        goals: true,
        major: true,
        grade: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      ...user,
      interests: user.interests === null || user.interests === undefined 
        ? null 
        : (typeof user.interests === 'string' ? JSON.parse(user.interests) : []),
      skills: user.skills === null || user.skills === undefined 
        ? null 
        : (typeof user.skills === 'string' ? JSON.parse(user.skills) : []),
      goals: user.goals === null || user.goals === undefined 
        ? null 
        : (typeof user.goals === 'string' ? JSON.parse(user.goals) : [])
    })
  } catch (error) {
    console.error('获取用户画像失败:', error)
    return NextResponse.json(
      { error: '获取用户画像失败' },
      { status: 500 }
    )
  }
}