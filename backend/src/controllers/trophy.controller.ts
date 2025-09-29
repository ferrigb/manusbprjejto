import { Request, Response } from 'express';
import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  userId?: string;
}

export const createTrophy = async (req: AuthRequest, res: Response) => {
  const { gameId } = req.params;
  const { nome, tipo, descricao, pontos, obtido, data_obtencao } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  if (!nome || !tipo || !pontos) {
    return res.status(400).json({ message: 'Nome, tipo e pontos do troféu são obrigatórios.' });
  }

  try {
    const game = await prisma.jogo.findUnique({
      where: { id: gameId, usuario_id: userId },
    });

    if (!game) {
      return res.status(404).json({ message: 'Jogo não encontrado ou não pertence ao usuário.' });
    }

    const trophy = await prisma.trofeu.create({
      data: {
        jogo_id: gameId,
        nome,
        tipo,
        descricao,
        pontos: parseInt(pontos),
        obtido: obtido || false,
        data_obtencao: data_obtencao ? new Date(data_obtencao) : null,
      },
    });
    res.status(201).json(trophy);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao criar troféu.' });
  }
};

export const updateTrophy = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.userId;
  const { nome, tipo, descricao, pontos, obtido, data_obtencao } = req.body;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  try {
    const existingTrophy = await prisma.trofeu.findUnique({
      where: { id },
      include: { jogo: true },
    });

    if (!existingTrophy || existingTrophy.jogo.usuario_id !== userId) {
      return res.status(404).json({ message: 'Troféu não encontrado ou não pertence ao usuário.' });
    }

    const trophy = await prisma.trofeu.update({
      where: { id },
      data: {
        nome,
        tipo,
        descricao,
        pontos: pontos ? parseInt(pontos) : undefined,
        obtido,
        data_obtencao: data_obtencao ? new Date(data_obtencao) : null,
      },
    });
    res.status(200).json(trophy);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Troféu não encontrado.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar troféu.' });
  }
};

export const markTrophy = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { obtido, data } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  if (typeof obtido !== 'boolean') {
    return res.status(400).json({ message: 'O campo \'obtido\' deve ser um booleano.' });
  }

  try {
    const existingTrophy = await prisma.trofeu.findUnique({
      where: { id },
      include: { jogo: true },
    });

    if (!existingTrophy || existingTrophy.jogo.usuario_id !== userId) {
      return res.status(404).json({ message: 'Troféu não encontrado ou não pertence ao usuário.' });
    }

    const trophy = await prisma.trofeu.update({
      where: { id },
      data: {
        obtido,
        data_obtencao: obtido && data ? new Date(data) : null,
      },
    });
    res.status(200).json(trophy);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Troféu não encontrado.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao marcar troféu.' });
  }
};

