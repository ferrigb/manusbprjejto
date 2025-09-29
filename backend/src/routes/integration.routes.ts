import { Router } from 'express';
import { connectIntegration, syncIntegration } from '../controllers/integration.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken); // Proteger todas as rotas de integração

router.post('/connect', connectIntegration);
router.post('/sync/:id', syncIntegration);

export default router;

