import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import sampleData from './sample-data';
// Better Auth's scrypt hasher, the same one sign-up uses
import { hashPassword } from 'better-auth/crypto';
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
    await prisma.verification.deleteMany();
    await prisma.user.deleteMany();

    await prisma.product.createMany({ data: sampleData.products });

    for (const { password, ...user } of sampleData.users) {
      // Seeded users skip email verification. The password lives on the
      // credential Account row (accountId = user id), as Better Auth expects.
      const created = await prisma.user.create({
        data: { ...user, emailVerified: true },
      });
      await prisma.account.create({
        data: {
          accountId: created.id,
          providerId: 'credential',
          userId: created.id,
          password: await hashPassword(password),
        },
      });
    }

    console.log('Database seeded successfully!');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
