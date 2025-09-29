import { PrismaClient } from '../src/generated/prisma';
import { seedPlatforms } from '../src/services/platform.service';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed...');
  await seedPlatforms();
  console.log('Seed concluído.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

