import { Request, Response } from 'express';
import { PrismaClient } from '../generated/prisma';
import multer from 'multer';
import csv from 'csv-parser';
import { Readable } from 'stream';

const prisma = new PrismaClient();

interface AuthRequest extends Request {
  userId?: string;
}

const upload = multer();

export const importData = async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { format } = req.query; // 'json' or 'csv'

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'Nenhum arquivo enviado.' });
  }

  if (format !== 'json' && format !== 'csv') {
    return res.status(400).json({ message: 'Formato de importação inválido. Use "json" ou "csv".' });
  }

  try {
    const importLog = await prisma.importLog.create({
      data: {
        usuario_id: userId,
        tipo: format === 'json' ? 'json' : 'csv',
        arquivo_url: 'N/A', // Em um cenário real, o arquivo seria armazenado em S3
        status: 'pendente',
      },
    });

    const fileContent = req.file.buffer.toString('utf8');

    if (format === 'json') {
      const data = JSON.parse(fileContent);
      // Lógica para processar o JSON e salvar no banco de dados
      // Exemplo: data.jogos.forEach(async (jogo: any) => { ... })
      console.log('Importando dados JSON:', data);
    } else if (format === 'csv') {
      const results: any[] = [];
      const stream = Readable.from([fileContent]);
      stream.pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
          // Lógica para processar o CSV e salvar no banco de dados
          // Exemplo: results.forEach(async (row: any) => { ... })
          console.log('Importando dados CSV:', results);
        });
    }

    await prisma.importLog.update({
      where: { id: importLog.id },
      data: { status: 'ok', detalhes: 'Importação simulada com sucesso.' },
    });

    res.status(200).json({ message: 'Importação iniciada com sucesso.', importLogId: importLog.id });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao importar dados.', error: error.message });
  }
};

export const exportData = async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { format } = req.query; // 'json' or 'csv'

  if (!userId) {
    return res.status(401).json({ message: 'Usuário não autenticado.' });
  }

  if (format !== 'json' && format !== 'csv') {
    return res.status(400).json({ message: 'Formato de exportação inválido. Use "json" ou "csv".' });
  }

  try {
    const user = await prisma.usuario.findUnique({
      where: { id: userId },
      include: {
        jogos: {
          include: {
            plataforma: true,
            trofeus: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }

    const exportData = {
      usuario: { nome: user.nome, email: user.email },
      jogos: user.jogos.map(jogo => ({
        titulo: jogo.titulo,
        plataforma: jogo.plataforma.nome,
        nota_pessoal: jogo.nota_pessoal,
        concluido: jogo.concluido,
        progresso_percent: jogo.progresso_percent,
        trofeus: jogo.trofeus.map(trofeu => ({
          nome: trofeu.nome,
          tipo: trofeu.tipo,
          obtido: trofeu.obtido,
          data_obtencao: trofeu.data_obtencao?.toISOString().split('T')[0],
        })),
      })),
    };

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=platinum_tracker_export.json');
      return res.status(200).send(JSON.stringify(exportData, null, 2));
    } else if (format === 'csv') {
      // Implementação simplificada para CSV. Em um cenário real, seria mais complexo.
      let csvContent = 'Titulo,Plataforma,Nota Pessoal,Concluido,Progresso,Trofeu,Tipo Trofeu,Obtido,Data Obtencao\n';
      exportData.jogos.forEach(jogo => {
        if (jogo.trofeus.length > 0) {
          jogo.trofeus.forEach(trofeu => {
            csvContent += `"${jogo.titulo}","${jogo.plataforma}",${jogo.nota_pessoal || ''},${jogo.concluido},${jogo.progresso_percent},"${trofeu.nome}","${trofeu.tipo}",${trofeu.obtido},${trofeu.data_obtencao || ''}\n`;
          });
        } else {
          csvContent += `"${jogo.titulo}","${jogo.plataforma}",${jogo.nota_pessoal || ''},${jogo.concluido},${jogo.progresso_percent},,,\n`;
        }
      });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=platinum_tracker_export.csv');
      return res.status(200).send(csvContent);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao exportar dados.' });
  }
};

