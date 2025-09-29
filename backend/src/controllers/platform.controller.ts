import { Request, Response } from 'express';
import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();

export const getPlatforms = async (req: Request, res: Response) => {
  try {
    const platforms = await prisma.plataforma.findMany();
    res.status(200).json(platforms);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar plataformas.' });
  }
};

