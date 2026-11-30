// Must be the first import: '@/lib/encrypt' reads ENCRYPTION_KEY on load.
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import sampleData from './sample-data';
import { hash } from '@/lib/encrypt';
import { describeTarget, getSeedBlockReason } from './guard';

async function main() {
  const blocked = getSeedBlockReason(process.env);
  if (blocked) {
    console.error(
      `Refusing to seed: ${blocked}. The seed wipes products, users, ` +
        'accounts and sessions, so it never runs against production.'
    );
    process.exit(1);
  }

  console.log(`Seeding ${describeTarget(process.env)}...`);

  const prisma = new PrismaClient();
  try {
    await prisma.product.deleteMany();
    await prisma.account.deleteMany();
    await prisma.session.deleteMany();
    await prisma.verificationToken.deleteMany();
    await prisma.user.deleteMany();

    await prisma.product.createMany({ data: sampleData.products });
    const users = [];
    for (const user of sampleData.users) {
      users.push({ ...user, password: await hash(user.password) });
    }
    await prisma.user.createMany({ data: users });

    console.log('Database seeded successfully!');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
