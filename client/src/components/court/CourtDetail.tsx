import {
  Box,
  Typography,
  Chip,
  Divider,
  Button,
  Avatar,
  Paper,
} from '@mui/material';
import PlaceIcon from '@mui/icons-material/Place';
import PersonIcon from '@mui/icons-material/Person';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useState, useEffect } from 'react';
import type { CourtDetail, Review } from '../../types';
import { parseFacilities, formatDateTime, calcAverageRating } from '../../utils/format';
import { FACILITY_COLORS } from '../../utils/constants';
import ReviewList from '../review/ReviewList';
import ReviewForm from '../review/ReviewForm';
import { useAuth } from '../../hooks/useAuth';
import apiClient from '../../api/client';
import { listReviews } from '../../api/reviews';

interface CourtDetailProps {
  court: CourtDetail;
  onFavoriteToggle?: (isFavorited: boolean) => void;
  onReviewCreated?: (review: Review) => void;
}

/**
 * Full detail panel for a basketball court.
 */
export default function CourtDetail({
  court,
  onFavoriteToggle,
  onReviewCreated,
}: CourtDetailProps): JSX.Element {
  const { isAuthenticated } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteId, setFavoriteId] = useState<number | null>(null);
  const [avgRating, setAvgRating] = useState<number>(0);
  const facilities = parseFacilities(court.facilities);

  // Check if court is already favorited on mount
  useEffect(() => {
    if (!isAuthenticated) return;
    const checkFavorite = async () => {
      try {
        const res = await apiClient.get('/favorites');
        if (res.data.code === 0) {
          const favs = res.data.data as Array<{ id: number; courtId: number }>;
          const match = favs.find((f) => f.courtId === court.id);
          if (match) {
            setIsFavorited(true);
            setFavoriteId(match.id);
          }
        }
      } catch {
        // silently fail
      }
    };
    checkFavorite();
  }, [isAuthenticated, court.id]);

  // Fetch real average rating from reviews
  useEffect(() => {
    const fetchRating = async () => {
      try {
        const res = await listReviews(court.id);
        if (res.code === 0 && res.data.length > 0) {
          const ratings = res.data.map((r) => r.rating);
          setAvgRating(calcAverageRating(ratings));
        }
      } catch {
        // silently fail
      }
    };
    fetchRating();
  }, [court.id]);

  const handleFavorite = async () => {
    if (!isAuthenticated) return;
    try {
      if (isFavorited) {
        // Use courtId-based endpoint for unfavorite
        await apiClient.delete(`/favorites/court/${court.id}`);
        setIsFavorited(false);
        setFavoriteId(null);
        onFavoriteToggle?.(false);
      } else {
        const res = await apiClient.post('/favorites', { courtId: court.id });
        setIsFavorited(true);
        if (res.data.code === 0) {
          setFavoriteId(res.data.data?.id || null);
        }
        onFavoriteToggle?.(true);
      }
    } catch {
      // silently fail
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            {court.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <PlaceIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              {court.address}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              发布于 {formatDateTime(court.createdAt)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main' }}>
              <PersonIcon sx={{ fontSize: 16 }} />
            </Avatar>
            <Typography variant="body2" color="text.secondary">
              由 {court.creator.nickname} 添加
            </Typography>
          </Box>
        </Box>
        <Button
          variant="outlined"
          color={isFavorited ? 'error' : 'primary'}
          startIcon={isFavorited ? <FavoriteIcon /> : <FavoriteBorderIcon />}
          onClick={handleFavorite}
          disabled={!isAuthenticated}
          sx={{ flexShrink: 0 }}
        >
          {isFavorited ? '已收藏' : '收藏'} ({court._count.favorites})
        </Button>
      </Box>

      {/* Facilities */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
          场地设施
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {facilities.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              sx={{
                bgcolor: FACILITY_COLORS[tag] || '#9e9e9e',
                color: 'white',
              }}
            />
          ))}
          {facilities.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              暂无设施信息
            </Typography>
          )}
        </Box>
      </Box>

      {/* Description */}
      {court.description && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            球场简介
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {court.description}
          </Typography>
        </Box>
      )}

      {/* Images */}
      {court.images.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            球场图片 ({court.images.length})
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 1 }}>
            {court.images.map((img) => (
              <Box
                key={img.id}
                component="img"
                src={img.url}
                alt={`${court.name} 图片`}
                sx={{
                  width: 200,
                  height: 150,
                  objectFit: 'cover',
                  borderRadius: 1,
                  flexShrink: 0,
                }}
              />
            ))}
          </Box>
        </Box>
      )}

      <Divider sx={{ my: 2 }} />

      {/* Reviews */}
      <Typography variant="h6" fontWeight={600} gutterBottom>
        用户评价 ({court._count.reviews}){' '}
        {avgRating > 0 && (
          <Typography component="span" color="warning.main">
            {'★'.repeat(Math.round(avgRating))} {avgRating.toFixed(1)}
          </Typography>
        )}
      </Typography>

      {isAuthenticated && (
        <ReviewForm courtId={court.id} onReviewCreated={onReviewCreated} />
      )}

      <ReviewList courtId={court.id} />
    </Paper>
  );
}
