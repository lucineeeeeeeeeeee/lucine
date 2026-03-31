const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('查询数据库中的用户数据...');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        studentId: true,
        interests: true,
        skills: true,
        weeklyHours: true,
        goals: true,
        role: true
      }
    });
    
    console.log('找到的用户数量:', users.length);
    console.log('用户数据:', users);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('查询数据库失败:', error);
    await prisma.$disconnect();
  }
}

checkUsers();