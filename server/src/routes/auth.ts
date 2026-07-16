import { Router, Response, NextFunction } from 'express';
import { AuthRequest, success } from '../types';
import { requireAuth } from '../middleware/auth';
import * as authService from '../services/authService';

const router = Router();

// POST /api/auth/register
router.post(
  '/register',
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = authService.registerSchema.parse(req.body);
      const result = await authService.register(
        data.email,
        data.password,
        data.nickname,
      );
      res.status(201).json(success(result, '注册成功'));
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/auth/login
router.post(
  '/login',
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = authService.loginSchema.parse(req.body);
      const result = await authService.login(data.email, data.password);
      res.json(success(result, '登录成功'));
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/auth/me
router.get(
  '/me',
  requireAuth,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = await authService.getMe(req.user!.userId);
      res.json(success(user, 'ok'));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
