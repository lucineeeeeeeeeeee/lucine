import { NextRequest, NextResponse } from 'next/server'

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
    user: { id: "user123", name: "小明", studentId: "2024001", major: "计算机科学", grade: "大一" },
    club: { id: "1", name: "计算机协会" },
  },
]

// PATCH /api/applications/[id] - 更新申请状态
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, interviewTime } = body

    const applicationIndex = MOCK_APPLICATIONS.findIndex(app => app.id === params.id)
    
    if (applicationIndex === -1) {
      return NextResponse.json(
        { error: '申请不存在' },
        { status: 404 }
      )
    }

    MOCK_APPLICATIONS[applicationIndex] = {
      ...MOCK_APPLICATIONS[applicationIndex],
      status,
      interviewTime: interviewTime ? new Date(interviewTime) : undefined,
      updatedAt: new Date(),
    }

    return NextResponse.json(MOCK_APPLICATIONS[applicationIndex])
  } catch (error) {
    console.error('更新申请状态失败:', error)
    return NextResponse.json(
      { error: '更新申请状态失败' },
      { status: 500 }
    )
  }
}

// DELETE /api/applications/[id] - 删除申请
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const index = MOCK_APPLICATIONS.findIndex(app => app.id === params.id)
    if (index > -1) {
      MOCK_APPLICATIONS.splice(index, 1)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('删除申请失败:', error)
    return NextResponse.json(
      { error: '删除申请失败' },
      { status: 500 }
    )
  }
}
