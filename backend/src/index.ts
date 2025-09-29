import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import gameRoutes from './routes/game.routes';
import trophyRoutes from './routes/trophy.routes';
import integrationRoutes from './routes/integration.routes';
import platformRoutes from './routes/platform.routes';
import assistantRoutes from './routes/assistant.routes';
import importExportRoutes from './routes/import_export.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Platinum Tracker Backend is running!');
});

// Rotas de autenticação
app.use('/api/v1/auth', authRoutes);
// Rotas de jogos
app.use('/api/v1/jogos', gameRoutes);
// Rotas de troféus
app.use('/api/v1', trophyRoutes);
// Rotas de integração
app.use('/api/v1/integracoes', integrationRoutes);
// Rotas de plataforma
app.use('/api/v1/plataformas', platformRoutes);
// Rotas do assistente
app.use('/api/v1/assistente', assistantRoutes);
// Rotas de importação/exportação
app.use('/api/v1', importExportRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

