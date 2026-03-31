import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hash } from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, studentId, password } = body

    // 验证输入
    if (!name || !email || !studentId || !password) {
      return NextResponse.json(
        { error: '请填写所有必填字段' },
        { status: 400 }
      )
    }

    // 检查邮箱是否已存在
    const existingUserByEmail = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUserByEmail) {
      return NextResponse.json(
        { error: '该邮箱已被注册' },
        { status: 400 }
      )
    }

    // 检查学号是否已存在
    const existingUserByStudentId = await prisma.user.findUnique({
      where: { studentId }
    })

    if (existingUserByStudentId) {
      return NextResponse.json(
        { error: '该学号已被注册' },
        { status: 400 }
      )
    }

    // 哈希密码
    const hashedPassword = await hash(password, 10)

    // 创建用户
    const user = await prisma.user.create({
      data: {
        name,
        email,
        studentId,
        password: hashedPassword,
        role: 'STUDENT',
        interests: JSON.stringify([]),
        skills: JSON.stringify([])
      }
    })

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    })
  } catch (error: any) {
    console.error('注册失败:', error)
    
    // 处理Prisma的唯一约束错误
    if (error.code === 'P2002') {
      const target = error.meta?.target?.[0]
      if (target === 'email') {
        return NextResponse.json(
          { error: '该邮箱已被注册' },
          { status: 400 }
        )
      }
      if (target === 'studentId') {
        return NextResponse.json(
          { error: '该学号已被注册' },
          { status: 400 }
        )
      }
    }
    
    return NextResponse.json(
      { error: '注册失败，请重试' },
      { status: 500 }
    )
  }
}
