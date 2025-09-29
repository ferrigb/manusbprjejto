import { Router } from 'express';
import { createGame, getGames, getGameById, updateGame, deleteGame } from '../controllers/game.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken); // Proteger todas as rotas de jogos

router.post('/', createGame);
router.get('/', getGames);
router.get('/:id', getGameById);
router.put('/:id', updateGame);
router.delete('/:id', deleteGame);

export default router;

