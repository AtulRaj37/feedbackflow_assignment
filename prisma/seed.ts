import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME || 'admin@feedbackflow.dev';
  const password = process.env.ADMIN_PASSWORD || 'admin123';

  console.log('Seeding database with default admin...');

  // Check if admin already exists
  const existingAdmin = await prisma.admin.findUnique({
    where: { username },
  });

  if (existingAdmin) {
    console.log(`Admin user "${username}" already exists. Skipping seeding.`);
    return;
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12);

  // Create admin
  const admin = await prisma.admin.create({
    data: {
      username,
      passwordHash,
    },
  });

  console.log(`Successfully seeded administrator account: "${admin.username}"`);
}

main()
  .catch((e) => {
    console.error('Database seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
