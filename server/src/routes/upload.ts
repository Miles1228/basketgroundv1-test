import { Router, Response, NextFunction } from 'express';
import { AuthRequest, success } from '../types';
import { requireAuth } from '../middleware/auth';
import { upload } from '../middleware/upload';
import * as uploadService from '../services/uploadService';

const router = Router();

// POST /api/upload
router.post(
  '/',
  requireAuth,
  upload.single('file'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        res.status(400).json({
          code: 1001,
          data: null,
          message: '请选择要上传的文件',
        });
        return;
      }

      const courtId = req.body.courtId
        ? parseInt(req.body.courtId, 10)
        : undefined;

      if (courtId) {
        const image = await uploadService.uploadCourtImage(
          courtId,
          req.user!.userId,
          req.file,
        );
        res.status(201).json(success(image, '图片上传成功'));
      } else {
        // Simple file upload without court association
        const url = `/uploads/${req.file.filename}`;
        res.status(201).json(success({ url }, '文件上传成功'));
      }
    } catch (err) {
      next(err);
    }
  },
);

export default router;
