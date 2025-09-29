import request from 'supertest';
import express from 'express';
import authRoutes from '../routes/auth.routes';
import { PrismaClient } from '../generated/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use('/api/v1/auth', authRoutes);

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';
const BCRYPT_SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10');

describe('Auth API', () => {
  beforeAll(async () => {
    // Limpar o banco de dados antes de todos os testes
    await prisma.$connect();
    await prisma.usuario.deleteMany({});
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        nome: 'Test User',
        email: 'test@example.com',
        senha: 'password123',
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('message', 'Usuário registrado com sucesso.');
    expect(res.body).toHaveProperty('userId');

    const user = await prisma.usuario.findUnique({ where: { email: 'test@example.com' } });
    expect(user).not.toBeNull();
    expect(await bcrypt.compare('password123', user!.senha_hash)).toBe(true);
  });

  it('should not register a user with existing email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        nome: 'Another User',
        email: 'test@example.com',
        senha: 'password456',
      });
    expect(res.statusCode).toEqual(409);
    expect(res.body).toHaveProperty('message', 'E-mail já cadastrado.');
  });

  it('should login an existing user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test@example.com',
        senha: 'password123',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('message', 'Login bem-sucedido.');
    expect(res.body).toHaveProperty('token');

    const decoded: any = jwt.verify(res.body.token, JWT_SECRET);
    expect(decoded).toHaveProperty('userId');
    expect(decoded).toHaveProperty('email', 'test@example.com');
  });

  it('should not login with invalid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'test@example.com',
        senha: 'wrongpassword',
      });
    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Credenciais inválidas.');
  });
});

