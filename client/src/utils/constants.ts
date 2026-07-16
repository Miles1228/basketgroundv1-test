/** API base URL (proxied through Vite in development) */
export const API_BASE_URL = '/api';

/** AMap (高德地图) JS API Key */
export const AMAP_KEY = 'a33b1be69a78bef3bf87274fcb2323aa';
export const AMAP_SECURITY_KEY = '85613a4302787326561ea15c3921f705';

/** AMap JS API version */
export const AMAP_VERSION = '2.0';

/** Default map center (Beijing) */
export const DEFAULT_CENTER: [number, number] = [116.404, 39.915];

/** Default map zoom level */
export const DEFAULT_ZOOM = 12;

/** Bounds change debounce delay (ms) */
export const BOUNDS_DEBOUNCE_MS = 300;

/** Maximum image upload size (bytes) */
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/** Allowed image types */
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Maximum images per court */
export const MAX_IMAGES_PER_COURT = 5;

/** Facility tags available for filtering */
export const FACILITY_TAGS = [
  '灯光',
  '免费',
  '塑胶地板',
  '水泥地',
  '室内',
  '有篮网',
] as const;

/** Facility tag colors for display */
export const FACILITY_COLORS: Record<string, string> = {
  '灯光': '#f59e0b',
  '免费': '#10b981',
  '塑胶地板': '#3b82f6',
  '水泥地': '#6b7280',
  '室内': '#8b5cf6',
  '有篮网': '#ec4899',
};

/** JWT localStorage key */
export const TOKEN_KEY = 'basketball_court_token';
