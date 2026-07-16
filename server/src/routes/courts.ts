import { Router, Response, NextFunction } from 'express';
import { AuthRequest, success } from '../types';
import { requireAuth } from '../middleware/auth';
import * as courtService from '../services/courtService';

const router = Router();

// GET /api/courts
router.get(
  '/',
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const query = courtService.listCourtsQuerySchema.parse(req.query);
      const courts = await courtService.listCourts(query);
      res.json(success(courts, 'ok'));
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/courts/:id
router.get(
  '/:id',
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({ code: 1001, data: null, message: '无效的球场ID' });
        return;
      }
      const court = await courtService.getCourtById(id);
      res.json(success(court, 'ok'));
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/courts
router.post(
  '/',
  requireAuth,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = courtService.createCourtSchema.parse(req.body);
      const court = await courtService.createCourt(data, req.user!.userId);
      res.status(201).json(success(court, '球场创建成功'));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
