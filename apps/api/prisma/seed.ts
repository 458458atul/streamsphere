import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Direct Neon URL use kar rahe hain taaki koi environment variable error na aaye
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://neondb_owner:npg_A91rtDfLdQuU@ep-nameless-river-bdbv64lo-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    }
  }
});

async function main() {
  console.log('Starting seeding...');

  // 1. User Banao (Password: password123)
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      passwordHash,
      name: 'Test User',
      role: 'ADMIN',
    },
  });
  console.log('User created/updated:', user.email);

  // 2. Content Banao
  const content = await prisma.content.upsert({
    where: { id: '0e6ab54b-e9dc-46d1-8c97-4a4b9fa97bef' },
    update: {},
    create: {
      id: '0e6ab54b-e9dc-46d1-8c97-4a4b9fa97bef', // Fixed ID for test
      title: 'Inception',
      type: 'MOVIE',
      releaseYear: 2010,
    },
  });
  console.log('Content created/updated:', content.title);

  // 3. Subscription Banao (Future Date)
  const futureDate = new Date();
  futureDate.setFullYear(futureDate.getFullYear() + 1);

  const subscription = await prisma.subscription.create({
    data: {
      userId: user.id,
      plan: 'PREMIUM',
      status: 'ACTIVE',
      endDate: futureDate,
    },
  });
  console.log('Subscription created for user:', user.id);

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });