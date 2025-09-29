import { Router } from 'express';
import { importData, exportData } from '../controllers/import_export.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken); // Proteger todas as rotas de import/export

router.post('/import', importData);
router.get('/export', exportData);

export default router;

