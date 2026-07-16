import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

/**
 * Format a date string to relative time or absolute format.
 * Examples: "3分钟前", "2小时前", "2024-03-15"
 */
export function formatDate(dateStr: string): string {
  const date = dayjs(dateStr);
  const now = dayjs();
  const diffDays = now.diff(date, 'day');

  if (diffDays < 1) {
    return date.fromNow();
  }
  if (diffDays < 7) {
    return `${diffDays}天前`;
  }
  return date.format('YYYY-MM-DD');
}

/**
 * Format a date string to full datetime.
 */
export function formatDateTime(dateStr: string): string {
  return dayjs(dateStr).format('YYYY-MM-DD HH:mm');
}

/**
 * Render star rating as a string of ★ and ☆.
 */
export function renderStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

/**
 * Calculate average rating from a list of ratings.
 */
export function calcAverageRating(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, r) => acc + r, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

/**
 * Split facilities string into an array.
 */
export function parseFacilities(facilities: string): string[] {
  if (!facilities) return [];
  return facilities.split('、').map((f) => f.trim()).filter(Boolean);
}
