import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hash } from 'bcryptjs'

// POST /api/clubs/register - 社团入驻申请
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      clubName, 
      clubDescription, 
      managerName, 
      email, 
      phone, 
      password 
    } = body

    // 验证输入
    if (!clubName || !clubDescription || !managerName || !email || !phone || !password) {
      return NextResponse.json(
        { error: '请填写所有必填字段' },
        { status: 400 }
      )
    }

    // 检查邮箱是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: '该邮箱已被注册' },
        { status: 400 }
      )
    }

    // 检查社团名称是否已存在
    const existingClub = await prisma.club.findFirst({
      where: { name: clubName }
    })

    if (existingClub) {
      return NextResponse.json(
        { error: '该社团名称已被使用' },
        { status: 400 }
      )
    }

    // 哈希密码
    const hashedPassword = await hash(password, 10)

    // 生成唯一的学号（社长使用特殊格式）
    const timestamp = Date.now()
    const studentId = `MANAGER_${timestamp}`

    // 创建社长账号
    const manager = await prisma.user.create({
      data: {
        name: managerName,
        email,
        studentId,
        password: hashedPassword,
        role: 'CLUB_MANAGER',
        interests: JSON.stringify([]),
        skills: JSON.stringify([]),
      }
    })

    // 创建社团
    const club = await prisma.club.create({
      data: {
        name: clubName,
        slug: clubName.toLowerCase().replace(/\s+/g, '-'),
        description: clubDescription,
        category: 'OTHER',
        tags: JSON.stringify([]),
        requiredSkills: JSON.stringify([]),
        weeklyFrequency: 1,
        isRecruiting: true,
        memberCount: 1,
        avgWeeklyHours: 5,
        retentionRate: 0.9,
        managerId: manager.id,
      }
    })

    return NextResponse.json({
      success: true,
      club: {
        id: club.id,
        name: club.name,
        slug: club.slug,
      },
      manager: {
        id: manager.id,
        name: manager.name,
        email: manager.email,
      }
    })
  } catch (error: any) {
    console.error('社团入驻申请失败:', error)
    
    // 处理Prisma的唯一约束错误
    if (error.code === 'P2002') {
      const target = error.meta?.target?.[0]
      if (target === 'email') {
        return NextResponse.json(
          { error: '该邮箱已被注册' },
          { status: 400 }
        )
      }
    }
    
    return NextResponse.json(
      { error: '申请入驻失败，请重试' },
      { status: 500 }
    )
  }
}
