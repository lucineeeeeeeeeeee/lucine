import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('开始创建种子数据...')

  // 创建用户
  const adminPassword = await hash('admin123', 10)
  const userPassword = await hash('user123', 10)

  const admin = await prisma.user.create({
    data: {
      email: 'admin@university.edu.cn',
      name: '系统管理员',
      studentId: 'ADMIN001',
      password: adminPassword,
      role: 'ADMIN',
      interests: JSON.stringify(['管理', '技术']),
      skills: JSON.stringify(['组织管理', '数据分析']),
      weeklyHours: 10,
    },
  })

  const manager1 = await prisma.user.create({
    data: {
      email: 'manager1@university.edu.cn',
      name: '张社长',
      studentId: '2021001',
      password: userPassword,
      role: 'CLUB_MANAGER',
      interests: JSON.stringify(['编程', '开源', '技术分享']),
      skills: JSON.stringify(['JavaScript', 'Python', '项目管理']),
      weeklyHours: 15,
      major: '计算机科学',
      grade: '大三',
    },
  })

  const manager2 = await prisma.user.create({
    data: {
      email: 'manager2@university.edu.cn',
      name: '李社长',
      studentId: '2021002',
      password: userPassword,
      role: 'CLUB_MANAGER',
      interests: JSON.stringify(['摄影', '设计', '艺术创作']),
      skills: JSON.stringify(['摄影', 'Photoshop', '视频剪辑']),
      weeklyHours: 12,
      major: '视觉传达',
      grade: '大三',
    },
  })

  const manager3 = await prisma.user.create({
    data: {
      email: 'manager3@university.edu.cn',
      name: '王社长',
      studentId: '2021003',
      password: userPassword,
      role: 'CLUB_MANAGER',
      interests: JSON.stringify(['篮球', '运动', '健身']),
      skills: JSON.stringify(['篮球', '体能训练', '团队管理']),
      weeklyHours: 20,
      major: '体育教育',
      grade: '大四',
    },
  })

  const student1 = await prisma.user.create({
    data: {
      email: 'student1@university.edu.cn',
      name: '小明',
      studentId: '2024001',
      password: userPassword,
      role: 'STUDENT',
      interests: JSON.stringify(['编程', '人工智能', '开源']),
      skills: JSON.stringify(['Python', '机器学习', '数据分析']),
      weeklyHours: 10,
      major: '计算机科学',
      grade: '大一',
      goals: '想加入技术社团提升编程能力',
    },
  })

  const student2 = await prisma.user.create({
    data: {
      email: 'student2@university.edu.cn',
      name: '小红',
      studentId: '2024002',
      password: userPassword,
      role: 'STUDENT',
      interests: JSON.stringify(['摄影', '旅行', '设计']),
      skills: JSON.stringify(['摄影', 'Lightroom']),
      weeklyHours: 8,
      major: '新闻传播',
      grade: '大一',
      goals: '想学习专业摄影技巧',
    },
  })

  const student3 = await prisma.user.create({
    data: {
      email: 'student3@university.edu.cn',
      name: '小刚',
      studentId: '2024003',
      password: userPassword,
      role: 'STUDENT',
      interests: JSON.stringify(['篮球', '运动', '健身']),
      skills: JSON.stringify(['篮球']),
      weeklyHours: 15,
      major: '工商管理',
      grade: '大一',
      goals: '想加入篮球队锻炼体能',
    },
  })

  console.log('用户创建完成')

  // 创建社团
  const techClub = await prisma.club.create({
    data: {
      name: '计算机协会',
      slug: 'computer-club',
      description: '致力于推广计算机技术，定期举办编程分享会、技术沙龙和编程竞赛。我们欢迎所有对编程感兴趣的同学加入！',
      category: 'TECHNOLOGY',
      tags: JSON.stringify(['编程', '开源', '技术分享', '算法', 'Web开发']),
      weeklyFrequency: 8,
      requiredSkills: JSON.stringify(['编程基础', '逻辑思维']),
      avgWeeklyHours: 6,
      retentionRate: 0.85,
      memberCount: 120,
      isRecruiting: true,
      managerId: manager1.id,
      departments: {
        create: [
          { name: '技术部', description: '负责技术分享和项目开发' },
          { name: '宣传部', description: '负责活动宣传和推广' },
          { name: '外联部', description: '负责对外合作和赞助' },
        ],
      },
    },
  })

  const photoClub = await prisma.club.create({
    data: {
      name: '摄影协会',
      slug: 'photography-club',
      description: '用镜头记录美好瞬间，定期组织外拍活动、摄影培训和作品展览。无论你是摄影小白还是资深玩家，都能在这里找到乐趣！',
      category: 'ARTS',
      tags: JSON.stringify(['摄影', '艺术创作', '后期处理', '外拍']),
      weeklyFrequency: 6,
      requiredSkills: JSON.stringify(['摄影基础']),
      avgWeeklyHours: 5,
      retentionRate: 0.78,
      memberCount: 80,
      isRecruiting: true,
      managerId: manager2.id,
      departments: {
        create: [
          { name: '摄影部', description: '负责摄影活动组织' },
          { name: '后期部', description: '负责照片后期处理' },
          { name: '模特部', description: '负责人像摄影模特' },
        ],
      },
    },
  })

  const basketballClub = await prisma.club.create({
    data: {
      name: '篮球社',
      slug: 'basketball-club',
      description: '热爱篮球，追求卓越！每周固定训练，定期参加校内外比赛。在这里，你可以提升球技、结交球友、感受团队的力量！',
      category: 'SPORTS',
      tags: JSON.stringify(['篮球', '运动', '健身', '比赛']),
      weeklyFrequency: 12,
      requiredSkills: JSON.stringify(['篮球基础', '体能']),
      avgWeeklyHours: 10,
      retentionRate: 0.72,
      memberCount: 60,
      isRecruiting: true,
      managerId: manager3.id,
      departments: {
        create: [
          { name: '男队', description: '男子篮球队' },
          { name: '女队', description: '女子篮球队' },
          { name: '后勤部', description: '负责训练后勤支持' },
        ],
      },
    },
  })

  const musicClub = await prisma.club.create({
    data: {
      name: '吉他协会',
      slug: 'guitar-club',
      description: '用音乐连接心灵，从零基础到弹唱达人。定期举办音乐分享会、草坪音乐节，让音乐成为你大学生活的一部分！',
      category: 'ARTS',
      tags: JSON.stringify(['音乐', '吉他', '弹唱', '演出']),
      weeklyFrequency: 5,
      requiredSkills: JSON.stringify(['音乐基础']),
      avgWeeklyHours: 4,
      retentionRate: 0.80,
      memberCount: 100,
      isRecruiting: true,
      managerId: manager1.id,
      departments: {
        create: [
          { name: '教学部', description: '负责吉他教学' },
          { name: '演出部', description: '负责组织演出活动' },
        ],
      },
    },
  })

  const volunteerClub = await prisma.club.create({
    data: {
      name: '志愿者协会',
      slug: 'volunteer-club',
      description: '奉献爱心，服务社会。组织各类志愿服务活动，包括支教、环保、敬老等。在这里，你可以用行动温暖他人！',
      category: 'VOLUNTEER',
      tags: JSON.stringify(['志愿', '公益', '支教', '环保', '服务']),
      weeklyFrequency: 4,
      requiredSkills: JSON.stringify(['责任心', '沟通能力']),
      avgWeeklyHours: 3,
      retentionRate: 0.75,
      memberCount: 200,
      isRecruiting: true,
      managerId: manager2.id,
      departments: {
        create: [
          { name: '支教部', description: '负责支教活动' },
          { name: '环保部', description: '负责环保活动' },
          { name: '社区部', description: '负责社区服务' },
        ],
      },
    },
  })

  console.log('社团创建完成')

  // 创建评价
  await prisma.review.createMany({
    data: [
      {
        userId: student1.id,
        clubId: techClub.id,
        rating: 5,
        content: '社团氛围特别好，学长学姐很耐心，学到了很多编程技巧！',
        tags: JSON.stringify(['氛围好', '能学到东西', '学长学姐nice']),
        isAnonymous: false,
      },
      {
        userId: student2.id,
        clubId: photoClub.id,
        rating: 5,
        content: '摄影活动组织得很棒，认识了很多志同道合的朋友',
        tags: JSON.stringify(['活动丰富', '氛围好', '交到朋友']),
        isAnonymous: true,
      },
      {
        userId: student3.id,
        clubId: basketballClub.id,
        rating: 4,
        content: '训练强度适中，教练很专业，体能提升明显',
        tags: JSON.stringify(['专业', '体能提升', '训练合理']),
        isAnonymous: false,
      },
      {
        userId: student1.id,
        clubId: photoClub.id,
        rating: 4,
        content: '后期处理课程很实用，推荐！',
        tags: JSON.stringify(['实用', '课程好']),
        isAnonymous: true,
      },
    ],
  })

  console.log('评价创建完成')

  // 创建活动
  await prisma.clubEvent.createMany({
    data: [
      {
        clubId: techClub.id,
        title: '编程入门体验课',
        description: '零基础编程入门，带你写出第一个程序',
        startTime: new Date('2024-09-15T14:00:00'),
        endTime: new Date('2024-09-15T16:00:00'),
        location: '计算机楼 301',
        maxCapacity: 30,
      },
      {
        clubId: photoClub.id,
        title: '校园风光摄影外拍',
        description: '一起探索校园美景，学习构图技巧',
        startTime: new Date('2024-09-20T15:00:00'),
        endTime: new Date('2024-09-20T18:00:00'),
        location: '图书馆前集合',
        maxCapacity: 20,
      },
      {
        clubId: basketballClub.id,
        title: '新生篮球体验赛',
        description: '欢迎新生参加，感受篮球魅力',
        startTime: new Date('2024-09-18T16:00:00'),
        endTime: new Date('2024-09-18T18:00:00'),
        location: '体育馆篮球场',
        maxCapacity: 50,
      },
    ],
  })

  console.log('活动创建完成')

  // 创建申请
  await prisma.application.createMany({
    data: [
      {
        userId: student1.id,
        clubId: techClub.id,
        status: 'INTERVIEW',
        interviewTime: new Date('2024-09-10T14:00:00'),
      },
      {
        userId: student2.id,
        clubId: photoClub.id,
        status: 'PENDING',
      },
      {
        userId: student3.id,
        clubId: basketballClub.id,
        status: 'ACCEPTED',
      },
    ],
  })

  console.log('申请创建完成')

  // 创建收藏
  await prisma.favorite.createMany({
    data: [
      { userId: student1.id, clubId: photoClub.id },
      { userId: student2.id, clubId: techClub.id },
      { userId: student3.id, clubId: volunteerClub.id },
    ],
  })

  console.log('收藏创建完成')

  // 创建通知
  await prisma.notification.createMany({
    data: [
      {
        userId: student1.id,
        type: 'INTERVIEW',
        title: '面试通知',
        content: '你申请的计算机协会已安排面试，请准时参加',
        data: JSON.stringify({ clubId: techClub.id }),
      },
      {
        userId: student3.id,
        type: 'ACCEPTED',
        title: '录取通知',
        content: '恭喜你被篮球社录取！请在个人中心确认入社',
        data: JSON.stringify({ clubId: basketballClub.id }),
      },
    ],
  })

  console.log('通知创建完成')
  console.log('种子数据创建完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
