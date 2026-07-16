import { Rating, Typography, Box } from '@mui/material';

interface StarRatingProps {
  value: number;
  readOnly?: boolean;
  onChange?: (value: number) => void;
  showLabel?: boolean;
  size?: 'small' | 'medium' | 'large';
}

/**
 * Star rating component with optional numeric label.
 */
export default function StarRating({
  value,
  readOnly = true,
  onChange,
  showLabel = true,
  size = 'medium',
}: StarRatingProps): JSX.Element {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      <Rating
        value={value}
        readOnly={readOnly}
        onChange={(_e, newValue) => onChange?.(newValue || 0)}
        size={size}
        precision={0.5}
      />
      {showLabel && (
        <Typography
          variant="body2"
          color="warning.main"
          fontWeight={600}
        >
          {value > 0 ? value.toFixed(1) : '-'}
        </Typography>
      )}
    </Box>
  );
}
