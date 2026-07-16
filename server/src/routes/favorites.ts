import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest, success, AppError, ErrorCode } from '../types';
import { requireAuth } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

// GET /api/favorites
router.get(
  '/',
  requireAuth,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const favorites = await prisma.favorite.findMany({
        where: { userId: req.user!.userId },
        include: {
          court: {
            include: {
              _count: {
                select: {
                  reviews: true,
                  favorites: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json(success(favorites, 'ok'));
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/favorites
router.post(
  '/',
  requireAuth,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { courtId } = req.body;
      if (!courtId || typeof courtId !== 'number') {
        throw new AppError(ErrorCode.VALIDATION_ERROR, '请提供有效的球场ID');
      }

      // Check if court exists
      const court = await prisma.court.findUnique({
        where: { id: courtId },
      });
      if (!court) {
        throw new AppError(ErrorCode.NOT_FOUND, '球场不存在');
      }

      // Check if already favorited
      const existing = await prisma.favorite.findUnique({
        where: {
          userId_courtId: {
            userId: req.user!.userId,
            courtId,
          },
        },
      });

      if (existing) {
        // Already favorited, return existing
        res.json(success(existing, '已收藏'));
        return;
      }

      const favorite = await prisma.favorite.create({
        data: {
          userId: req.user!.userId,
          courtId,
        },
      });

      res.status(201).json(success(favorite, '收藏成功'));
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/favorites/court/:courtId
router.delete(
  '/court/:courtId',
  requireAuth,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const courtId = parseInt(req.params.courtId, 10);
      if (isNaN(courtId)) {
        res.status(400).json({
          code: 1001,
          data: null,
          message: '无效的球场ID',
        });
        return;
      }

      const favorite = await prisma.favorite.findUnique({
        where: {
          userId_courtId: {
            userId: req.user!.userId,
            courtId,
          },
        },
      });

      if (!favorite) {
        throw new AppError(ErrorCode.NOT_FOUND, '收藏不存在');
      }

      await prisma.favorite.delete({ where: { id: favorite.id } });

      res.json(success(null, '取消收藏成功'));
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/favorites/:id
router.delete(
  '/:id',
  requireAuth,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({
          code: 1001,
          data: null,
          message: '无效的收藏ID',
        });
        return;
      }

      const favorite = await prisma.favorite.findUnique({ where: { id } });
      if (!favorite) {
        throw new AppError(ErrorCode.NOT_FOUND, '收藏不存在');
      }

      if (favorite.userId !== req.user!.userId) {
        throw new AppError(ErrorCode.FORBIDDEN, '无权删除他人的收藏');
      }

      await prisma.favorite.delete({ where: { id } });

      res.json(success(null, '取消收藏成功'));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
