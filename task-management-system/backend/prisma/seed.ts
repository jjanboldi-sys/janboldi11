import { PrismaClient, Role, TaskStatus, Priority } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const day = 24 * 60 * 60 * 1000;
const inDays = (n: number) => new Date(Date.now() + n * day);

async function upsertUser(name: string, email: string, password: string, role: Role) {
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { name, email, passwordHash, role },
  });
}

async function main() {
  const admin = await upsertUser('Admin', 'admin@example.com', 'Admin123!', Role.ADMIN);
  const user1 = await upsertUser('User 1', 'user1@example.com', 'UserPass123!', Role.USER);
  const user2 = await upsertUser('User 2', 'user2@example.com', 'UserPass123!', Role.USER);

  if ((await prisma.task.count()) > 0) {
    console.log('Tasks already exist, skipping task seed.');
    return;
  }

  const S = TaskStatus;
  const P = Priority;
  const tasks = [
    { title: 'Login page хөгжүүлэх', status: S.TODO, priority: P.HIGH, due: inDays(5), to: user1.id, by: admin.id },
    { title: 'REST API холбох', status: S.IN_PROGRESS, priority: P.MEDIUM, due: inDays(7), to: user2.id, by: admin.id },
    { title: 'Database schema', status: S.DONE, priority: P.LOW, due: inDays(-3), to: user1.id, by: admin.id },
    { title: 'JWT guard бичих', status: S.IN_PROGRESS, priority: P.HIGH, due: inDays(2), to: user1.id, by: admin.id },
    { title: 'Dashboard статистик', status: S.TODO, priority: P.MEDIUM, due: inDays(10), to: user2.id, by: user1.id },
    { title: 'Swagger документ', status: S.TODO, priority: P.LOW, due: inDays(-2), to: user2.id, by: admin.id },
    { title: 'README бичих', status: S.DONE, priority: P.MEDIUM, due: inDays(-1), to: user1.id, by: user1.id },
    { title: 'Task filter, pagination', status: S.IN_PROGRESS, priority: P.HIGH, due: inDays(4), to: user2.id, by: user2.id },
    { title: 'Тест, алдаа засвар', status: S.TODO, priority: P.MEDIUM, due: inDays(14), to: null, by: admin.id },
    { title: 'Demo бэлтгэх', status: S.TODO, priority: P.HIGH, due: inDays(20), to: user1.id, by: user2.id },
  ];

  for (const t of tasks) {
    await prisma.task.create({
      data: {
        title: t.title,
        description: `${t.title} — жишээ даалгавар`,
        status: t.status,
        priority: t.priority,
        dueDate: t.due,
        assignedToId: t.to,
        createdById: t.by,
      },
    });
  }
  console.log('Seed done: 3 users, ' + tasks.length + ' tasks.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
