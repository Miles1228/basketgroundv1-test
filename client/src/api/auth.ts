import apiClient from './client';
import type { ApiResponse, LoginData, User } from '../types';

/**
 * Register a new user.
 */
export async function register(data: {
  email: string;
  password: string;
  nickname: string;
}): Promise<ApiResponse<LoginData>> {
  const res = await apiClient.post('/auth/register', data);
  return res.data;
}

/**
 * Login with email and password.
 */
export async function login(data: {
  email: string;
  password: string;
}): Promise<ApiResponse<LoginData>> {
  const res = await apiClient.post('/auth/login', data);
  return res.data;
}

/**
 * Get current user profile.
 */
export async function getMe(): Promise<ApiResponse<User>> {
  const res = await apiClient.get('/auth/me');
  return res.data;
}
