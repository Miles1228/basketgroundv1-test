import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Rating,
  CardActionArea,
} from '@mui/material';
import PlaceIcon from '@mui/icons-material/Place';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import type { CourtListItem } from '../../types';
import { parseFacilities } from '../../utils/format';
import { FACILITY_COLORS } from '../../utils/constants';

interface CourtCardProps {
  court: CourtListItem;
  isSelected?: boolean;
  onClick?: () => void;
}

export default function CourtCard({
  court,
  isSelected = false,
  onClick,
}: CourtCardProps): JSX.Element {
  const facilities = parseFacilities(court.facilities);

  return (
    <Card
      sx={{
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        border: isSelected ? '2.5px solid' : '1.5px solid',
        borderColor: isSelected ? 'primary.main' : 'transparent',
        '&:hover': {
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          transform: 'translateY(-3px)',
        },
        overflow: 'hidden',
      }}
    >
      <CardActionArea onClick={onClick} sx={{ display: 'block' }}>
        {/* Cover */}
        <Box
          sx={{
            height: 120,
            position: 'relative',
            background: court.imageUrl
              ? `url(${court.imageUrl}) center/cover`
              : 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 50%, #fdba74 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {!court.imageUrl && (
            <SportsBasketballIcon
              sx={{ fontSize: 52, color: 'rgba(249,115,22,0.25)' }}
            />
          )}
          {/* Count badges */}
          <Box sx={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 0.5 }}>
            {court._count?.reviews ? (
              <Chip
                icon={<ChatBubbleOutlineIcon sx={{ fontSize: 13, color: 'white' }} />}
                label={court._count.reviews}
                size="small"
                sx={{
                  height: 22,
                  fontSize: 11,
                  bgcolor: 'rgba(0,0,0,0.45)',
                  color: 'white',
                  backdropFilter: 'blur(4px)',
                }}
              />
            ) : null}
            {court._count?.favorites ? (
              <Chip
                icon={<FavoriteIcon sx={{ fontSize: 13, color: 'white' }} />}
                label={court._count.favorites}
                size="small"
                sx={{
                  height: 22,
                  fontSize: 11,
                  bgcolor: 'rgba(0,0,0,0.45)',
                  color: 'white',
                  backdropFilter: 'blur(4px)',
                }}
              />
            ) : null}
          </Box>
        </Box>

        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
          {/* Name */}
          <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ mb: 0.3 }}>
            {court.name}
          </Typography>

          {/* Address */}
          <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 0.8 }}>
            <PlaceIcon sx={{ fontSize: 13, color: 'text.disabled', mr: 0.3, mt: 0.3 }} />
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.4 }}>
              {court.address}
            </Typography>
          </Box>

          {/* Facilities */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.4, mb: 0.8 }}>
            {facilities.slice(0, 3).map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                sx={{
                  height: 20,
                  fontSize: 10,
                  fontWeight: 600,
                  bgcolor: FACILITY_COLORS[tag] || '#9e9e9e',
                  color: 'white',
                }}
              />
            ))}
            {facilities.length > 3 && (
              <Chip
                label={`+${facilities.length - 3}`}
                size="small"
                sx={{ height: 20, fontSize: 10, fontWeight: 600 }}
              />
            )}
          </Box>

          {/* Rating */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Rating value={0} size="small" readOnly sx={{ fontSize: 16 }} />
            <Typography variant="caption" color="text.disabled">
              暂无评分
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
