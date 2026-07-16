import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Avatar, Rating, Paper, Divider } from '@mui/material';
import type { Review } from '../../types';
import { listReviews } from '../../api/reviews';
import { formatDate } from '../../utils/format';
import Loading from '../common/Loading';
import ErrorAlert from '../common/ErrorAlert';

interface ReviewListProps {
  courtId: number;
}

/**
 * List of reviews for a court.
 */
export default function ReviewList({ courtId }: ReviewListProps): JSX.Element {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listReviews(courtId);
      if (res.code === 0) {
        setReviews(res.data);
      } else {
        setError(res.message || '获取评论失败');
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [courtId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  if (loading) return <Loading message="加载评论中..." />;
  if (error) return <ErrorAlert message={error} onRetry={fetchReviews} />;

  if (reviews.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'grey.50' }}>
        <Typography variant="body2" color="text.secondary">
          暂无评论，成为第一个评论的人吧！
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {reviews.map((review, index) => (
        <Box key={review.id}>
          {index > 0 && <Divider sx={{ my: 2 }} />}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Avatar
              sx={{
                width: 40,
                height: 40,
                bgcolor: 'primary.main',
                fontSize: 16,
              }}
            >
              {review.user.nickname.charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 0.5,
                }}
              >
                <Typography variant="subtitle2" fontWeight={600}>
                  {review.user.nickname}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(review.createdAt)}
                </Typography>
              </Box>
              <Rating value={review.rating} size="small" readOnly sx={{ mb: 0.5 }} />
              <Typography variant="body2" color="text.secondary">
                {review.content}
              </Typography>
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
