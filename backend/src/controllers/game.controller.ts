import { Request, Response } from 'express';
import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  userId?: string;
}

export const createGame = async (req: AuthRequest, res: Response) => {
  const { titulo, plataforma_id, capa_url, nota_pessoal, concluido, progresso_percent } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  if (!titulo || !plataforma_id) {
    return res.status(400).json({ message: 'Título e ID da plataforma são obrigatórios.' });
  }

  try {
    const game = await prisma.jogo.create({
      data: {
        usuario_id: userId,
        titulo,
        plataforma_id: parseInt(plataforma_id),
        capa_url,
        nota_pessoal: nota_pessoal ? parseFloat(nota_pessoal) : undefined,
        concluido: concluido || false,
        progresso_percent: progresso_percent ? parseFloat(progresso_percent) : 0,
      },
    });
    res.status(201).json(game);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao criar jogo.' });
  }
};

export const getGames = async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { plataforma, q, sort, pagina } = req.query;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  try {
    const games = await prisma.jogo.findMany({
      where: {
        usuario_id: userId,
        ...(plataforma && { plataforma: { slug: String(plataforma) } }),
        ...(q && { titulo: { contains: String(q), mode: 'insensitive' } }),
      },
      include: { plataforma: true, trofeus: true },
      orderBy: {
        ...(sort === 'titulo' && { titulo: 'asc' }),
        ...(sort === 'progresso' && { progresso_percent: 'desc' }),
        criado_em: 'desc',
      },
    });
    res.status(200).json(games);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar jogos.' });
  }
};

export const getGameById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  try {
    const game = await prisma.jogo.findUnique({
      where: { id, usuario_id: userId },
      include: { plataforma: true, trofeus: true },
    });

    if (!game) {
      return res.status(404).json({ message: 'Jogo não encontrado.' });
    }
    res.status(200).json(game);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar jogo.' });
  }
};

export const updateGame = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.userId;
  const { titulo, plataforma_id, capa_url, nota_pessoal, concluido, progresso_percent } = req.body;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  try {
    const game = await prisma.jogo.update({
      where: { id, usuario_id: userId },
      data: {
        titulo,
        plataforma_id: plataforma_id ? parseInt(plataforma_id) : undefined,
        capa_url,
        nota_pessoal: nota_pessoal ? parseFloat(nota_pessoal) : undefined,
        concluido,
        progresso_percent: progresso_percent ? parseFloat(progresso_percent) : undefined,
      },
    });
    res.status(200).json(game);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Jogo não encontrado ou não pertence ao usuário.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar jogo.' });
  }
};

export const deleteGame = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  try {
    await prisma.jogo.delete({
      where: { id, usuario_id: userId },
    });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Jogo não encontrado ou não pertence ao usuário.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao deletar jogo.' });
  }
};

