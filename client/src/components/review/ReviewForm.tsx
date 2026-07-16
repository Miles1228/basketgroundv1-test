import { useState } from 'react';
import { Box, TextField, Button, Typography, Alert, Rating } from '@mui/material';
import type { Review } from '../../types';
import { createReview } from '../../api/reviews';

interface ReviewFormProps {
  courtId: number;
  onReviewCreated?: (review: Review) => void;
}

/**
 * Form for submitting a review with rating and text content.
 */
export default function ReviewForm({
  courtId,
  onReviewCreated,
}: ReviewFormProps): JSX.Element {
  const [rating, setRating] = useState<number>(0);
  const [content, setContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating === 0) {
      setError('请选择评分');
      return;
    }
    if (!content.trim()) {
      setError('请输入评论内容');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createReview(courtId, {
        rating,
        content: content.trim(),
      });
      if (res.code === 0) {
        setSuccess(true);
        setRating(0);
        setContent('');
        onReviewCreated?.(res.data);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(res.message || '提交失败');
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mb: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 1 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 1 }}>
          评论发表成功！
        </Alert>
      )}

      <Typography variant="subtitle2" gutterBottom>
        我的评分
      </Typography>
      <Rating
        value={rating}
        onChange={(_e, newValue) => setRating(newValue || 0)}
        size="large"
        sx={{ mb: 1 }}
      />

      <TextField
        label="评论内容"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        fullWidth
        multiline
        rows={3}
        placeholder="分享你的打球体验..."
        sx={{ mb: 1 }}
      />

      <Button
        type="submit"
        variant="contained"
        disabled={submitting}
      >
        {submitting ? '提交中...' : '发表评论'}
      </Button>
    </Box>
  );
}
