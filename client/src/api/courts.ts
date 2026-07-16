import apiClient from './client';
import type { ApiResponse, CourtListItem, CourtDetail, MapBounds, CourtFormData } from '../types';

/**
 * List courts within map bounds, with optional facility filter.
 */
export async function listCourts(params: {
  sw_lat?: number;
  sw_lng?: number;
  ne_lat?: number;
  ne_lng?: number;
  facilities?: string;
}): Promise<ApiResponse<CourtListItem[]>> {
  const res = await apiClient.get('/courts', { params });
  return res.data;
}

/**
 * Get court detail by ID.
 */
export async function getCourtById(id: number): Promise<ApiResponse<CourtDetail>> {
  const res = await apiClient.get(`/courts/${id}`);
  return res.data;
}

/**
 * Create a new court.
 */
export async function createCourt(data: CourtFormData): Promise<ApiResponse<CourtListItem>> {
  const res = await apiClient.post('/courts', data);
  return res.data;
}

/**
 * List courts by bounds (convenience wrapper).
 */
export async function listCourtsByBounds(
  bounds: MapBounds,
  facilities?: string,
): Promise<ApiResponse<CourtListItem[]>> {
  return listCourts({
    sw_lat: bounds.sw_lat,
    sw_lng: bounds.sw_lng,
    ne_lat: bounds.ne_lat,
    ne_lng: bounds.ne_lng,
    facilities,
  });
}
