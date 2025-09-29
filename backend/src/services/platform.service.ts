import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();

export const seedPlatforms = async () => {
  const platforms = [
    { slug: 'xbox', nome: 'Xbox' },
    { slug: 'psn', nome: 'PlayStation Network' },
    { slug: 'steam', nome: 'Steam' },
    { slug: 'nintendo-switch', nome: 'Nintendo Switch' },
    { slug: 'pc', nome: 'PC (Outros)' },
  ];

  for (const platform of platforms) {
    await prisma.plataforma.upsert({
      where: { slug: platform.slug },
      update: {},
      create: platform,
    });
  }
  console.log('Plataformas semeadas com sucesso!');
};

