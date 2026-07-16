import apiClient from './client';
import type { ApiResponse } from '../types';

interface UploadResult {
  url: string;
  id?: number;
  courtId?: number;
}

/**
 * Upload an image file.
 * If courtId is provided, associates the image with a court.
 */
export async function uploadImage(
  file: File,
  courtId?: number,
): Promise<ApiResponse<UploadResult>> {
  const formData = new FormData();
  formData.append('file', file);
  if (courtId) {
    formData.append('courtId', String(courtId));
  }

  const res = await apiClient.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
}
