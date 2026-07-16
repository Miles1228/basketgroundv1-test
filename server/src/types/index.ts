import { Request } from 'express';

/** JWT payload */
export interface JwtPayload {
  userId: number;
  email: string;
}

/** Extended Request with authenticated user */
export interface AuthRequest extends Request {
  user?: JwtPayload;
}

/** Unified API response */
export interface ApiResponse<T = unknown> {
  code: number;
  data: T;
  message: string;
}

/** Error codes */
export enum ErrorCode {
  SUCCESS = 0,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  INTERNAL_ERROR = 500,
  VALIDATION_ERROR = 1001,
  EMAIL_EXISTS = 1002,
  INVALID_CREDENTIALS = 1003,
}

/** Create success response */
export function success<T>(data: T, message: string = 'ok'): ApiResponse<T> {
  return { code: ErrorCode.SUCCESS, data, message };
}

/** Create error response */
export function error(code: ErrorCode, message: string): ApiResponse<null> {
  return { code, data: null, message };
}

/** AppError class for throwing HTTP errors */
export class AppError extends Error {
  public code: ErrorCode;
  public statusCode: number;

  constructor(code: ErrorCode, message: string, statusCode?: number) {
    super(message);
    this.code = code;
    this.statusCode = statusCode || code;
  }
}
