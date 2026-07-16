import { Box, Chip, Typography, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { FACILITY_TAGS, FACILITY_COLORS } from '../../utils/constants';

interface CourtFilterProps {
  selectedFacilities: string[];
  onFacilitiesChange: (facilities: string[]) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

/**
 * Filter and sort controls for the court list.
 */
export default function CourtFilter({
  selectedFacilities,
  onFacilitiesChange,
  sortBy,
  onSortChange,
}: CourtFilterProps): JSX.Element {
  const toggleFacility = (facility: string) => {
    if (selectedFacilities.includes(facility)) {
      onFacilitiesChange(selectedFacilities.filter((f) => f !== facility));
    } else {
      onFacilitiesChange([...selectedFacilities, facility]);
    }
  };

  const clearAll = () => {
    onFacilitiesChange([]);
  };

  return (
    <Box sx={{ p: 2, pt: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <FilterListIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
        <Typography variant="body2" fontWeight={600} color="text.secondary">
          设施筛选
        </Typography>
        {selectedFacilities.length > 0 && (
          <Chip
            label="清除"
            size="small"
            onDelete={clearAll}
            onClick={clearAll}
            color="primary"
            variant="outlined"
            sx={{ ml: 'auto', fontSize: 11, height: 22 }}
          />
        )}
      </Box>

      {/* Facility tags */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1.5 }}>
        {FACILITY_TAGS.map((tag) => {
          const isSelected = selectedFacilities.includes(tag);
          return (
            <Chip
              key={tag}
              label={tag}
              onClick={() => toggleFacility(tag)}
              variant={isSelected ? 'filled' : 'outlined'}
              size="small"
              sx={{
                bgcolor: isSelected ? FACILITY_COLORS[tag] : undefined,
                color: isSelected ? 'white' : undefined,
                borderColor: FACILITY_COLORS[tag],
              }}
            />
          );
        })}
      </Box>

      {/* Sort */}
      <FormControl size="small" sx={{ minWidth: 140 }}>
        <InputLabel>排序方式</InputLabel>
        <Select
          value={sortBy}
          label="排序方式"
          onChange={(e) => onSortChange(e.target.value)}
        >
          <MenuItem value="newest">最新添加</MenuItem>
          <MenuItem value="rating">评价最多</MenuItem>
          <MenuItem value="favorites">收藏最多</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
}
