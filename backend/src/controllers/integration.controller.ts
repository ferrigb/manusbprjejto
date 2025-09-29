import { Request, Response } from 'express';
import { PrismaClient } from '../generated/prisma';
import { PlatformIntegrationService } from '../services/integrations/platform.interface';
import { XboxService } from '../services/integrations/xbox.service';
import { PsnService } from '../services/integrations/psn.service';
import { SteamService } from '../services/integrations/steam.service';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  userId?: string;
}

export const connectIntegration = async (req: AuthRequest, res: Response) => {
  const { tipo, provider_user_id, access_token, refresh_token } = req.body;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  if (!tipo || !provider_user_id || !access_token) {
    return res.status(400).json({ message: 'Tipo, ID do provedor e access token são obrigatórios.' });
  }

  try {
    const integration = await prisma.integracao.create({
      data: {
        usuario_id: userId,
        tipo,
        provider_user_id,
        access_token,
        refresh_token,
      },
    });
    res.status(201).json({ message: 'Integração conectada com sucesso.', integration });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao conectar integração.' });
  }
};

export const syncIntegration = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.userId;

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  try {
    const integration = await prisma.integracao.findUnique({
      where: { id, usuario_id: userId },
    });

    if (!integration) {
      return res.status(404).json({ message: 'Integração não encontrada ou não pertence ao usuário.' });
    }

    let platformService: PlatformIntegrationService | null = null;

    switch (integration.tipo) {
      case 'xbox':
        platformService = new XboxService();
        break;
      case 'psn':
        platformService = new PsnService();
        break;
      case 'steam':
        platformService = new SteamService();
        break;
      default:
        return res.status(400).json({ message: 'Tipo de integração não suportado.' });
    }

    if (platformService) {
      const { games } = await platformService.getGamesAndAchievements(integration.provider_user_id, integration.access_token);
      console.log(`Dados sincronizados para ${integration.tipo}:`, games);

      for (const gameData of games) {
        const platform = await prisma.plataforma.findUnique({ where: { slug: gameData.platform.toLowerCase() } });
        if (!platform) {
          console.warn(`Plataforma ${gameData.platform} não encontrada no banco de dados. Pulando jogo ${gameData.title}.`);
          continue;
        }

        const game = await prisma.jogo.upsert({
          where: { id: gameData.id || '' }, // Assumindo que gameData.id virá da API externa, ou geraremos um UUID
          update: {
            titulo: gameData.title,
            plataforma_id: platform.id,
            capa_url: gameData.coverUrl || null,
            nota_pessoal: gameData.personalScore || null,
            concluido: gameData.completed || false,
            progresso_percent: gameData.progressPercent || 0,
            atualizado_em: new Date(),
          },
          create: {
            id: gameData.id || undefined, // Se a API não fornecer ID, Prisma gerará um UUID
            usuario_id: userId,
            titulo: gameData.title,
            plataforma_id: platform.id,
            capa_url: gameData.coverUrl || null,
            nota_pessoal: gameData.personalScore || null,
            concluido: gameData.completed || false,
            progresso_percent: gameData.progressPercent || 0,
          },
        });

        if (gameData.achievements && gameData.achievements.length > 0) {
          for (const achievementData of gameData.achievements) {
            await prisma.trofeu.upsert({
              where: { id: achievementData.id || '' }, // Assumindo que achievementData.id virá da API externa, ou geraremos um UUID
              update: {
                nome: achievementData.name,
                tipo: achievementData.type,
                descricao: achievementData.description || null,
                pontos: achievementData.points || 0,
                obtido: achievementData.obtained || false,
                data_obtencao: achievementData.obtainedDate ? new Date(achievementData.obtainedDate) : null,
              },
              create: {
                id: achievementData.id || undefined,
                jogo_id: game.id,
                nome: achievementData.name,
                tipo: achievementData.type,
                descricao: achievementData.description || null,
                pontos: achievementData.points || 0,
                obtido: achievementData.obtained || false,
                data_obtencao: achievementData.obtainedDate ? new Date(achievementData.obtainedDate) : null,
              },
            });
          }
        }
      }
    }

    const updatedIntegration = await prisma.integracao.update({
      where: { id },
      data: {
        ultimo_sync: new Date(),
      },
    });

    res.status(200).json({ message: 'Sincronização concluída com sucesso.', integration: updatedIntegration });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao sincronizar integração.' });
  }
};

