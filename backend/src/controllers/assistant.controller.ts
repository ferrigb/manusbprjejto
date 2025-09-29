import { Request, Response } from 'express';
import { PrismaClient } from '../generated/prisma';
import { getAssistantSuggestions } from '../services/assistant.service';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  userId?: string;
}

export const getSuggestions = async (req: AuthRequest, res: Response) => {
  const { jogo_id, trofeu_id } = req.query;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  try {
    const suggestions = await getAssistantSuggestions(userId, jogo_id as string, trofeu_id as string);
    res.status(200).json(suggestions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar sugestões do assistente.' });
  }
};

