import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { AppError, ErrorCode, ApiResponse } from '../types';

/**
 * Global error handling middleware.
 * Catches all unhandled errors and returns a unified API response.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error('[Error]', err.message);

  // Known application errors
  if (err instanceof AppError) {
    const response: ApiResponse<null> = {
      code: err.code,
      data: null,
      message: err.message,
    };
    res.status(err.statusCode).json(response);
    return;
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    const messages = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    const response: ApiResponse<null> = {
      code: ErrorCode.VALIDATION_ERROR,
      data: null,
      message: `参数校验失败: ${messages}`,
    };
    res.status(400).json(response);
    return;
  }

  // Prisma known request errors
  if (err instanceof PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = (err.meta?.target as string[]) || [];
      const response: ApiResponse<null> = {
        code: ErrorCode.EMAIL_EXISTS,
        data: null,
        message: `${target.join(', ')} 已存在`,
      };
      res.status(409).json(response);
      return;
    }

    if (err.code === 'P2025') {
      const response: ApiResponse<null> = {
        code: ErrorCode.NOT_FOUND,
        data: null,
        message: '请求的资源不存在',
      };
      res.status(404).json(response);
      return;
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    const response: ApiResponse<null> = {
      code: ErrorCode.UNAUTHORIZED,
      data: null,
      message: '认证令牌无效或已过期',
    };
    res.status(401).json(response);
    return;
  }

  // Multer file size error
  if (err.message === 'File too large') {
    const response: ApiResponse<null> = {
      code: ErrorCode.VALIDATION_ERROR,
      data: null,
      message: '文件大小不能超过 5MB',
    };
    res.status(400).json(response);
    return;
  }

  // Unknown errors
  const response: ApiResponse<null> = {
    code: ErrorCode.INTERNAL_ERROR,
    data: null,
    message: '服务器内部错误',
  };
  res.status(500).json(response);
}
