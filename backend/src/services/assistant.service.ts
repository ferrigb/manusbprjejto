import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();

export const getAssistantSuggestions = async (userId: string, gameId?: string, trophyId?: string) => {
  // Lógica para gerar sugestões de troféus faltantes, mini-guides, rotas otimizadas, etc.
  // Esta é uma implementação simplificada.

  let suggestions: any[] = [];

  if (gameId) {
    const game = await prisma.jogo.findUnique({
      where: { id: gameId, usuario_id: userId },
      include: { trofeus: true },
    });

    if (game) {
      const missingTrophies = game.trofeus.filter(trophy => !trophy.obtido);
      if (missingTrophies.length > 0) {
        suggestions.push({
          type: 'missing_trophies',
          title: `Troféus Faltantes para ${game.titulo}`,
          content: missingTrophies.map(t => t.nome).join(', '),
          priority: 'high',
        });

        // Gerar um mini-guide para o primeiro troféu faltante (exemplo)
        const firstMissingTrophy = missingTrophies[0];
        suggestions.push({
          type: 'mini_guide',
          title: `Mini-Guia: ${firstMissingTrophy.nome}`,
          content: `Para obter o troféu \'${firstMissingTrophy.nome}\' em ${game.titulo}, você precisa... (lógica de IA ou template aqui)`, // Placeholder para IA
          priority: 'medium',
        });
      }
    }
  } else {
    // Sugestões gerais se nenhum jogo for especificado
    suggestions.push({
      type: 'general_tip',
      title: 'Dica Geral',
      content: 'Conecte suas contas de jogos para sincronizar seu progresso automaticamente!',
      priority: 'low',
    });
  }

  return suggestions;
};

