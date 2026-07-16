import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import config from '../config';
import { AppError, ErrorCode, JwtPayload } from '../types';

const prisma = new PrismaClient();

// Validation schemas
export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码最少6位'),
  nickname: z.string().min(1, '昵称不能为空').max(20, '昵称最多20个字符'),
});

export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '密码不能为空'),
});

function generateToken(userId: number, email: string): string {
  const payload: JwtPayload = { userId, email };
  return jwt.sign(payload, config.jwtSecret, { expiresIn: '7d' });
}

export async function register(
  email: string,
  password: string,
  nickname: string,
) {
  // Check if email already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(ErrorCode.EMAIL_EXISTS, '该邮箱已注册');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      nickname,
    },
    select: {
      id: true,
      email: true,
      nickname: true,
      avatarUrl: true,
      createdAt: true,
    },
  });

  const token = generateToken(user.id, user.email);

  return { user, token };
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError(ErrorCode.INVALID_CREDENTIALS, '邮箱或密码错误');
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new AppError(ErrorCode.INVALID_CREDENTIALS, '邮箱或密码错误');
  }

  const token = generateToken(user.id, user.email);

  return {
    user: {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    },
    token,
  };
}

export async function getMe(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      nickname: true,
      avatarUrl: true,
      createdAt: true,
      _count: {
        select: {
          courts: true,
          reviews: true,
          favorites: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError(ErrorCode.NOT_FOUND, '用户不存在');
  }

  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
    courtsCount: user._count.courts,
    reviewsCount: user._count.reviews,
    favoritesCount: user._count.favorites,
  };
}
