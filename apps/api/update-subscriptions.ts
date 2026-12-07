import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Sabhi users ko nikaalein
  const users = await prisma.user.findMany();
  
  // 1 saal aage ki date set karein
  const futureDate = new Date();
  futureDate.setFullYear(futureDate.getFullYear() + 1);

  console.log('Updating subscriptions for all users to:', futureDate);

  for (const user of users) {
    // Check karein ki user ki subscription hai ya nahi
    const existingSub = await prisma.subscription.findFirst({
      where: { userId: user.id }
    });

    if (existingSub) {
      // Agar hai toh update karein
      await prisma.subscription.update({
        where: { id: existingSub.id },
        data: {
          status: 'ACTIVE',
          endDate: futureDate
        }
      });
      console.log(`Updated subscription for ${user.email}`);
    } else {
      // Agar nahi hai toh nayi banayein
      await prisma.subscription.create({
        data: {
          userId: user.id,
          plan: 'PREMIUM',
          status: 'ACTIVE',
          endDate: futureDate
        }
      });
      console.log(`Created new subscription for ${user.email}`);
    }
  }

  console.log('All subscriptions updated successfully!');
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());