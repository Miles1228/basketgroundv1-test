import { Box, Typography, Chip } from '@mui/material';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import type { CourtListItem } from '../../types';
import { parseFacilities } from '../../utils/format';
import { FACILITY_COLORS } from '../../utils/constants';

interface CourtMarkerProps {
  court: CourtListItem;
  isSelected?: boolean;
  onClick?: () => void;
}

/**
 * Info window content for a court marker on the map.
 */
export default function CourtMarker({
  court,
  isSelected = false,
  onClick,
}: CourtMarkerProps): JSX.Element {
  const facilities = parseFacilities(court.facilities);

  return (
    <Box
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        minWidth: 200,
        maxWidth: 260,
        p: 1,
        bgcolor: isSelected ? 'primary.50' : 'white',
        borderRadius: 1,
        border: isSelected ? '2px solid' : '1px solid',
        borderColor: isSelected ? 'primary.main' : 'grey.300',
        transition: 'all 0.2s',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
        <SportsBasketballIcon sx={{ fontSize: 16, color: 'primary.main' }} />
        <Typography variant="subtitle2" fontWeight={600} noWrap>
          {court.name}
        </Typography>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
        {court.address}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {facilities.slice(0, 4).map((tag) => (
          <Chip
            key={tag}
            label={tag}
            size="small"
            sx={{
              height: 18,
              fontSize: 10,
              bgcolor: FACILITY_COLORS[tag] || '#9e9e9e',
              color: 'white',
            }}
          />
        ))}
        {facilities.length > 4 && (
          <Typography variant="caption" color="text.secondary">
            +{facilities.length - 4}
          </Typography>
        )}
      </Box>
      <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          ⭐ {court._count?.reviews || 0} 评价
        </Typography>
        <Typography variant="caption" color="text.secondary">
          ❤️ {court._count?.favorites || 0} 收藏
        </Typography>
      </Box>
    </Box>
  );
}
