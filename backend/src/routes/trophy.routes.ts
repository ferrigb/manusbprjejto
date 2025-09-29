import { Router } from 'express';
import { createTrophy, updateTrophy, markTrophy } from '../controllers/trophy.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken); // Proteger todas as rotas de troféus

router.post('/jogos/:gameId/trofeus', createTrophy);
router.put('/trofeus/:id', updateTrophy);
router.post('/trofeus/:id/marcar', markTrophy);

export default router;

