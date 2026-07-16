import { Container, Box } from '@mui/material';
import { Navigate } from 'react-router-dom';
import CourtForm from '../components/court/CourtForm';
import { useAuth } from '../hooks/useAuth';

/**
 * Add court page. Requires authentication.
 */
export default function AddCourtPage(): JSX.Element {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <Box />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <CourtForm />
    </Container>
  );
}
