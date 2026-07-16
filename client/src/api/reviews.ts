import apiClient from './client';
import type { ApiResponse, Review } from '../types';

/**
 * List reviews for a court.
 */
export async function listReviews(
  courtId: number,
): Promise<ApiResponse<Review[]>> {
  const res = await apiClient.get(`/courts/${courtId}/reviews`);
  return res.data;
}

/**
 * Create a review for a court.
 */
export async function createReview(
  courtId: number,
  data: { rating: number; content: string },
): Promise<ApiResponse<Review>> {
  const res = await apiClient.post(`/courts/${courtId}/reviews`, data);
  return res.data;
}
