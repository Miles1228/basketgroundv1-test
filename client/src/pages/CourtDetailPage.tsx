import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Container, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CourtDetail from '../components/court/CourtDetail';
import Loading from '../components/common/Loading';
import ErrorAlert from '../components/common/ErrorAlert';
import { getCourtById } from '../api/courts';
import type { CourtDetail as CourtDetailType } from '../types';

/**
 * Court detail page. Shows full court information, reviews, and images.
 */
export default function CourtDetailPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [court, setCourt] = useState<CourtDetailType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourt = async () => {
    if (!id) return;
    const courtId = parseInt(id, 10);
    if (isNaN(courtId)) {
      setError('无效的球场ID');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await getCourtById(courtId);
      if (res.code === 0) {
        setCourt(res.data);
      } else {
        setError(res.message || '获取球场信息失败');
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourt();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Loading message="加载球场信息中..." />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <ErrorAlert message={error} onRetry={fetchCourt} />
      </Container>
    );
  }

  if (!court) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h6" textAlign="center">
          球场不存在
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        返回
      </Button>
      <CourtDetail court={court} />
    </Container>
  );
}
