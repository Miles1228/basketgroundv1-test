import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export interface AppConfig {
  port: number;
  jwtSecret: string;
  databaseUrl: string;
  uploadDir: string;
  maxFileSize: number;
  allowedImageTypes: string[];
  maxImagesPerCourt: number;
}

function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

const config: AppConfig = {
  port: parseInt(getEnv('PORT', '3001'), 10),
  jwtSecret: getEnv('JWT_SECRET', 'default-jwt-secret-change-me'),
  databaseUrl: getEnv('DATABASE_URL', 'file:./dev.db'),
  uploadDir: path.resolve(__dirname, '../../uploads'),
  maxFileSize: 5 * 1024 * 1024, // 5MB
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxImagesPerCourt: 5,
};

export default config;
