import { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Avatar,
  Paper,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Tabs,
  Tab,
  Chip,
} from '@mui/material';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import FavoriteIcon from '@mui/icons-material/Favorite';
import RateReviewIcon from '@mui/icons-material/RateReview';
import { useAuth } from '../hooks/useAuth';
import { getMe } from '../api/auth';
import apiClient from '../api/client';
import type { Favorite, User } from '../types';
import Loading from '../components/common/Loading';
import ErrorAlert from '../components/common/ErrorAlert';
import { formatDate, parseFacilities } from '../utils/format';
import { FACILITY_COLORS } from '../utils/constants';

interface TabPanelProps {
  children: React.ReactNode;
  value: number;
  index: number;
}

function TabPanel({ children, value, index }: TabPanelProps): JSX.Element {
  return (
    <Box role="tabpanel" hidden={value !== index} sx={{ py: 2 }}>
      {value === index && children}
    </Box>
  );
}

/**
 * Profile page. Shows user info, favorites, and contributions.
 */
export default function ProfilePage(): JSX.Element {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState<number>(0);

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const [userRes, favRes] = await Promise.all([
        getMe(),
        apiClient.get('/favorites'),
      ]);
      if (userRes.code === 0) {
        setUser(userRes.data);
      }
      if (favRes.data.code === 0) {
        setFavorites(favRes.data.data);
      }
    } catch {
      setError('加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfile();
    }
  }, [isAuthenticated]);

  if (authLoading) return <Box />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Loading message="加载个人信息中..." />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <ErrorAlert message={error} onRetry={fetchProfile} />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      {/* Profile header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              bgcolor: 'primary.main',
              fontSize: 28,
            }}
          >
            {user?.nickname?.charAt(0) || 'U'}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h5" fontWeight={700}>
              {user?.nickname}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.email}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              注册时间: {user?.createdAt ? formatDate(user.createdAt) : '-'}
            </Typography>
          </Box>
        </Box>

        {/* Stats */}
        <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" fontWeight={700} color="primary.main">
              {user?.courtsCount || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              贡献球场
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" fontWeight={700} color="primary.main">
              {user?.reviewsCount || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              评论
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h6" fontWeight={700} color="primary.main">
              {favorites.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              收藏
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(_e, newValue) => setTabValue(newValue)}
          variant="fullWidth"
        >
          <Tab icon={<FavoriteIcon />} label="我的收藏" />
          <Tab icon={<RateReviewIcon />} label="我的评论" />
        </Tabs>
      </Paper>

      {/* Favorites tab */}
      <TabPanel value={tabValue} index={0}>
        {favorites.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <SportsBasketballIcon sx={{ fontSize: 48, color: 'grey.300' }} />
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
              还没有收藏任何球场
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/')}
              sx={{ mt: 2 }}
            >
              去发现球场
            </Button>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {favorites.map((fav) => {
              const facilities = parseFacilities(fav.court.facilities);
              return (
                <Grid item xs={12} sm={6} key={fav.id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { boxShadow: 3 },
                    }}
                    onClick={() => navigate(`/courts/${fav.court.id}`)}
                  >
                    <CardMedia
                      sx={{ height: 120 }}
                      image={fav.court.imageUrl || undefined}
                    >
                      {!fav.court.imageUrl && (
                        <Box
                          sx={{
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: 'grey.200',
                          }}
                        >
                          <SportsBasketballIcon
                            sx={{ fontSize: 40, color: 'grey.400' }}
                          />
                        </Box>
                      )}
                    </CardMedia>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={600} noWrap>
                        {fav.court.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                        sx={{ mb: 1 }}
                      >
                        {fav.court.address}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {facilities.slice(0, 3).map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: 10,
                              bgcolor: FACILITY_COLORS[tag] || '#9e9e9e',
                              color: 'white',
                            }}
                          />
                        ))}
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                        收藏于 {formatDate(fav.createdAt)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </TabPanel>

      {/* Reviews tab */}
      <TabPanel value={tabValue} index={1}>
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <RateReviewIcon sx={{ fontSize: 48, color: 'grey.300' }} />
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            我的评论将在球场详情页中展示
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/')}
            sx={{ mt: 2 }}
          >
            去看看球场
          </Button>
        </Box>
      </TabPanel>
    </Container>
  );
}
