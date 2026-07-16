import { useState, useEffect, useCallback, useRef } from 'react';
import type { CourtListItem, MapBounds } from '../types';
import { listCourtsByBounds } from '../api/courts';
import { BOUNDS_DEBOUNCE_MS } from '../utils/constants';

/**
 * Hook to fetch courts based on map bounds.
 * Debounces requests to avoid excessive API calls during map panning.
 */
export function useCourts(bounds: MapBounds | null, facilities?: string) {
  const [courts, setCourts] = useState<CourtListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchCourts = useCallback(
    async (b: MapBounds, f?: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await listCourtsByBounds(b, f);
        if (res.code === 0) {
          setCourts(res.data);
        } else {
          setError(res.message || '获取球场列表失败');
        }
      } catch (err) {
        setError('网络错误，请稍后重试');
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!bounds) return;

    // Debounce: clear existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      fetchCourts(bounds, facilities);
    }, BOUNDS_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [bounds, facilities, fetchCourts]);

  return { courts, loading, error, refetch: () => bounds && fetchCourts(bounds, facilities) };
}
