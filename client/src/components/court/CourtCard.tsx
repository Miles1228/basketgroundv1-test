import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  CardActionArea,
} from '@mui/material';
import PlaceIcon from '@mui/icons-material/Place';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import type { CourtListItem } from '../../types';
import { parseFacilities } from '../../utils/format';
import { FACILITY_COLORS } from '../../utils/constants';

interface CourtCardProps {
  court: CourtListItem;
  isSelected?: boolean;
  onClick?: () => void;
}

export default function CourtCard({ court, isSelected = false, onClick }: CourtCardProps): JSX.Element {
  const facilities = parseFacilities(court.facilities);

  return (
    <Card
      sx={{
        cursor: 'pointer',
        transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
        border: isSelected ? '2px solid' : '1px solid',
        borderColor: isSelected ? 'primary.main' : 'rgba(0,0,0,0.05)',
        '&:hover': {
          boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
          transform: 'translateY(-2px)',
          borderColor: 'rgba(79,70,229,0.2)',
        },
        overflow: 'hidden',
      }}
    >
      <CardActionArea onClick={onClick} sx={{ display: 'block' }}>
        {/* Cover — minimal gradient placeholder */}
        <Box
          sx={{
            height: 100,
            position: 'relative',
            background: court.imageUrl
              ? `url(${court.imageUrl}) center/cover`
              : 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 50%, #c7d2fe 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {!court.imageUrl && (
            <SportsBasketballIcon sx={{ fontSize: 40, color: 'rgba(79,70,229,0.12)' }} />
          )}
        </Box>

        <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
          <Typography variant="subtitle2" fontWeight={700} noWrap sx={{ mb: 0.5 }}>
            {court.name}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 0.8 }}>
            <PlaceIcon sx={{ fontSize: 13, color: 'text.disabled', mr: 0.3, mt: 0.2, flexShrink: 0 }} />
            <Typography variant="caption" color="text.secondary" noWrap>
              {court.address}
            </Typography>
          </Box>

          {/* Facilities */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.4, mb: 1 }}>
            {facilities.slice(0, 3).map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                variant="outlined"
                sx={{
                  height: 22,
                  fontSize: 11,
                  fontWeight: 600,
                  borderColor: FACILITY_COLORS[tag] || '#cbd5e1',
                  color: FACILITY_COLORS[tag] || '#64748b',
                  bgcolor: `${FACILITY_COLORS[tag]}08` || '#f8fafc',
                }}
              />
            ))}
          </Box>

          {/* Stats row */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
              <ChatBubbleOutlineIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
              <Typography variant="caption" color="text.secondary">{court._count?.reviews || 0}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
              <FavoriteBorderIcon sx={{ fontSize: 13, color: 'text.disabled' }} />
              <Typography variant="caption" color="text.secondary">{court._count?.favorites || 0}</Typography>
            </Box>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
