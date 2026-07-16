import { Router, Response, NextFunction } from 'express';
import { AuthRequest, success } from '../types';
import { requireAuth } from '../middleware/auth';
import * as reviewService from '../services/reviewService';

const router = Router({ mergeParams: true });

// GET /api/courts/:courtId/reviews
router.get(
  '/',
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const courtId = parseInt(req.params.courtId, 10);
      if (isNaN(courtId)) {
        res.status(400).json({ code: 1001, data: null, message: '无效的球场ID' });
        return;
      }
      const reviews = await reviewService.listReviews(courtId);
      res.json(success(reviews, 'ok'));
    } catch (err) {
      next(err);
    }
  },
);

// POST /api/courts/:courtId/reviews
router.post(
  '/',
  requireAuth,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const courtId = parseInt(req.params.courtId, 10);
      if (isNaN(courtId)) {
        res.status(400).json({ code: 1001, data: null, message: '无效的球场ID' });
        return;
      }
      const data = reviewService.createReviewSchema.parse(req.body);
      const review = await reviewService.createReview(
        courtId,
        req.user!.userId,
        data,
      );
      res.status(201).json(success(review, '评论发表成功'));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
