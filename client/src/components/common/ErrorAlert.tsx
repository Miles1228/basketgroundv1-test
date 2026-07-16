import { Alert, Button, Box } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

interface ErrorAlertProps {
  message: string;
  onRetry?: () => void;
}

/**
 * Error display component with optional retry button.
 */
export default function ErrorAlert({
  message,
  onRetry,
}: ErrorAlertProps): JSX.Element {
  return (
    <Box sx={{ py: 3 }}>
      <Alert
        severity="error"
        action={
          onRetry && (
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={onRetry}
            >
              重试
            </Button>
          )
        }
      >
        {message}
      </Alert>
    </Box>
  );
}
