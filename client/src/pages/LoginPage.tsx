import { Box } from '@mui/material';
import { Navigate } from 'react-router-dom';
import LoginForm from '../components/auth/LoginForm';
import { useAuth } from '../hooks/useAuth';

/**
 * Login page. Redirects to home if already authenticated.
 */
export default function LoginPage(): JSX.Element {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <Box />;
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'grey.100',
        p: 2,
      }}
    >
      <LoginForm />
    </Box>
  );
}
