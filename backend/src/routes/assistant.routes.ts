import { Router } from 'express';
import { getSuggestions } from '../controllers/assistant.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken); // Proteger todas as rotas do assistente

router.get('/sugestoes', getSuggestions);

export default router;

