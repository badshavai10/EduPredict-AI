import { prisma } from '../src/lib/prisma';

async function main() {
  const demoUsers = [
    {
      email: 'admin@demo.com',
      name: 'Demo Admin',
      role: 'ADMIN' as const,
      passwordHash: 'demo1234',
    },
    {
      email: 'teacher@demo.com',
      name: 'Demo Teacher',
      role: 'TEACHER' as const,
      passwordHash: 'demo1234',
    },
    {
      email: 'student@demo.com',
      name: 'Demo Student',
      role: 'STUDENT' as const,
      passwordHash: 'demo1234',
    },
  ];

  for (const user of demoUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name, role: user.role },
      create: user,
    });
  }

  console.log('Seeded demo RBAC accounts: admin@demo.com, teacher@demo.com, student@demo.com');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
