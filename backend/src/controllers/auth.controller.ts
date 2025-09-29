import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';
const BCRYPT_SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10');

export const register = async (req: Request, res: Response) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ message: 'Todos os campos são obrigatórios.' });
  }

  try {
    const hashedPassword = await bcrypt.hash(senha, BCRYPT_SALT_ROUNDS);
    const user = await prisma.usuario.create({
      data: {
        nome,
        email,
        senha_hash: hashedPassword,
      },
    });
    res.status(201).json({ message: 'Usuário registrado com sucesso.', userId: user.id });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'E-mail já cadastrado.' });
    }
    console.error(error);
    res.status(500).json({ message: 'Erro ao registrar usuário.' });
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
  }

  try {
    const user = await prisma.usuario.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(senha, user.senha_hash))) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1h' });
    res.status(200).json({ message: 'Login bem-sucedido.', token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao fazer login.' });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  // Implementação futura: enviar e-mail com link de recuperação
  res.status(501).json({ message: 'Funcionalidade de recuperação de senha não implementada.' });
};

export const resetPassword = async (req: Request, res: Response) => {
  // Implementação futura: redefinir senha com base no token de recuperação
  res.status(501).json({ message: 'Funcionalidade de redefinição de senha não implementada.' });
};

