import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import { AuthRequest, JwtPayload, AppError, ErrorCode } from '../types';

/**
 * Required authentication middleware.
 * Rejects the request with 401 if no valid JWT token is present.
 */
export function requireAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(ErrorCode.UNAUTHORIZED, '未提供认证令牌');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    req.user = decoded;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
    } else {
      next(new AppError(ErrorCode.UNAUTHORIZED, '认证令牌无效或已过期'));
    }
  }
}

/**
 * Optional authentication middleware.
 * Attaches user info if a valid token exists, but does not reject if missing.
 */
export function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
      req.user = decoded;
    }
  } catch {
    // Token invalid or expired — silently continue without user
  }
  next();
}
