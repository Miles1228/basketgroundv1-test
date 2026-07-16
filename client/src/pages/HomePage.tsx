import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Drawer,
  IconButton,
  useMediaQuery,
  useTheme,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Snackbar,
  Alert,
  Tooltip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import AddLocationAltIcon from '@mui/icons-material/AddLocationAlt';
import MapContainer from '../components/map/MapContainer';
import CourtCard from '../components/court/CourtCard';
import CourtFilter from '../components/court/CourtFilter';
import Loading from '../components/common/Loading';
import ErrorAlert from '../components/common/ErrorAlert';
import { useCourts } from '../hooks/useCourts';
import { useAuth } from '../hooks/useAuth';
import { createCourt } from '../api/courts';
import type { CourtListItem, MapBounds } from '../types';

const DRAWER_WIDTH = 380;

export default function HomePage(): JSX.Element {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { user } = useAuth();

  const [bounds, setBounds] = useState<MapBounds | null>(null);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [selectedCourtId, setSelectedCourtId] = useState<number | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  // Marking mode state
  const [markingMode, setMarkingMode] = useState(false);
  const [markingCoord, setMarkingCoord] = useState<[number, number] | null>(null);
  const [markDialogOpen, setMarkDialogOpen] = useState(false);
  const [markName, setMarkName] = useState('');
  const [markAddress, setMarkAddress] = useState('');
  const [markSubmitting, setMarkSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false, message: '', severity: 'info',
  });

  const facilitiesParam = selectedFacilities.length > 0
    ? selectedFacilities.join(',')
    : undefined;

  const { courts, loading, error, refetch } = useCourts(bounds, facilitiesParam);

  const handleBoundsChange = useCallback((newBounds: MapBounds) => {
    setBounds(newBounds);
  }, []);

  const handleMarkerClick = useCallback((court: CourtListItem) => {
    setSelectedCourtId(court.id);
  }, []);

  const handleCourtCardClick = useCallback(
    (court: CourtListItem) => {
      navigate(`/courts/${court.id}`);
    },
    [navigate],
  );

  // --- Marking mode: map click handler ---
  const handleMapClick = useCallback((lnglat: [number, number]) => {
    if (!markingMode) return;
    if (!user) {
      setSnackbar({ open: true, message: '请先登录后再标记球场', severity: 'info' });
      setMarkingMode(false);
      return;
    }
    setMarkingCoord(lnglat);
    setMarkName('');
    // Use coordinates as rough address until reverse-geocoded
    setMarkAddress(`${lnglat[0].toFixed(4)}, ${lnglat[1].toFixed(4)}`);
    setMarkDialogOpen(true);
  }, [markingMode, user]);

  const handleSubmitMark = useCallback(async () => {
    if (!markingCoord || !markName.trim()) return;
    setMarkSubmitting(true);
    try {
      await createCourt({
        name: markName.trim(),
        address: markAddress,
        latitude: markingCoord[1],
        longitude: markingCoord[0],
        facilities: '免费',
        description: '',
        imageUrl: '',
      });
      setSnackbar({ open: true, message: `「${markName.trim()}」已添加！`, severity: 'success' });
      setMarkDialogOpen(false);
      setMarkingMode(false);
      setMarkingCoord(null);
      refetch();
    } catch {
      setSnackbar({ open: true, message: '添加失败，请重试', severity: 'error' });
    } finally {
      setMarkSubmitting(false);
    }
  }, [markingCoord, markName, markAddress, refetch]);

  // Sort courts
  const sortedCourts = useMemo(() => {
    const sorted = [...courts];
    switch (sortBy) {
      case 'rating':
        sorted.sort((a, b) => (b._count?.reviews || 0) - (a._count?.reviews || 0));
        break;
      case 'favorites':
        sorted.sort((a, b) => (b._count?.favorites || 0) - (a._count?.favorites || 0));
        break;
      case 'newest':
      default:
        sorted.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }
    return sorted;
  }, [courts, sortBy]);

  const courtListContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CourtFilter
        selectedFacilities={selectedFacilities}
        onFacilitiesChange={setSelectedFacilities}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      <Box sx={{ flex: 1, overflowY: 'auto', p: 2, pt: 0 }}>
        {loading && <Loading message="搜索球场中..." />}
        {error && <ErrorAlert message={error} onRetry={refetch} />}
        {!loading && !error && sortedCourts.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              当前区域暂无球场
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              试试扩大搜索范围或点击地图右下角按钮标记野生球场
            </Typography>
          </Box>
        )}
        {!loading && !error && (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              找到 {sortedCourts.length} 个球场
            </Typography>
            <Grid container spacing={2}>
              {sortedCourts.map((court) => (
                <Grid item xs={12} key={court.id}>
                  <CourtCard
                    court={court}
                    isSelected={court.id === selectedCourtId}
                    onClick={() => handleCourtCardClick(court)}
                  />
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
      {/* Map area */}
      <Box sx={{ flex: 1, position: 'relative' }}>
        <MapContainer
          courts={courts}
          onBoundsChange={handleBoundsChange}
          onMarkerClick={handleMarkerClick}
          selectedCourtId={selectedCourtId}
          clickable={markingMode}
          onMapClick={handleMapClick}
        />

        {/* Marking mode indicator */}
        {markingMode && (
          <Chip
            label="点击地图任意位置标记球场"
            color="warning"
            sx={{
              position: 'absolute',
              top: 80,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 500,
              fontWeight: 600,
            }}
          />
        )}

        {/* Mark court button */}
        <Tooltip title={markingMode ? '取消标记' : '标记野生球场'}>
          <IconButton
            onClick={() => {
              if (!user) {
                setSnackbar({ open: true, message: '请先登录后再标记球场', severity: 'info' });
                return;
              }
              setMarkingMode((v) => !v);
            }}
            sx={{
              position: 'absolute',
              bottom: 84,
              right: 16,
              width: 48,
              height: 48,
              bgcolor: markingMode ? '#ed6c02' : 'white',
              boxShadow: 3,
              zIndex: 500,
              '&:hover': { bgcolor: markingMode ? '#e65100' : '#f5f5f5' },
            }}
          >
            <AddLocationAltIcon sx={{ color: markingMode ? 'white' : '#1976d2', fontSize: 28 }} />
          </IconButton>
        </Tooltip>

        {/* Mobile toggle */}
        {isMobile && (
          <IconButton
            onClick={() => setMobileDrawerOpen(true)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'white',
              boxShadow: 2,
              '&:hover': { bgcolor: 'white' },
            }}
          >
            <MenuIcon />
            <Chip
              label={sortedCourts.length}
              size="small"
              color="primary"
              sx={{ ml: 0.5, height: 20 }}
            />
          </IconButton>
        )}
      </Box>

      {/* Desktop sidebar */}
      {!isMobile && (
        <Box
          sx={{
            width: DRAWER_WIDTH,
            borderLeft: '1px solid',
            borderColor: 'grey.200',
            bgcolor: '#fafbfc',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Sidebar header */}
          <Box
            sx={{
              p: 2,
              pb: 1.5,
              background: 'linear-gradient(180deg, #fff 0%, #fafbfc 100%)',
              borderBottom: '1px solid',
              borderColor: 'grey.100',
            }}
          >
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
              球场列表
            </Typography>
            <Typography variant="caption" color="text.secondary">
              拖动地图探索附近球场，或点击地图标记野生球场
            </Typography>
          </Box>
          <Box sx={{ flex: 1, overflow: 'hidden' }}>
            {courtListContent}
          </Box>
        </Box>
      )}

      {/* Mobile drawer */}
      {isMobile && (
        <Drawer
          anchor="left"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          sx={{ '& .MuiDrawer-paper': { width: '85vw', maxWidth: DRAWER_WIDTH } }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 1,
              borderBottom: '1px solid',
              borderColor: 'grey.200',
            }}
          >
            <Typography variant="subtitle1" fontWeight={600}>
              球场列表
            </Typography>
            <IconButton onClick={() => setMobileDrawerOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
          {courtListContent}
        </Drawer>
      )}

      {/* Mark dialog */}
      <Dialog open={markDialogOpen} onClose={() => { setMarkDialogOpen(false); setMarkingMode(false); }} fullWidth maxWidth="xs">
        <DialogTitle>标记球场</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            坐标: {markingCoord ? `${markingCoord[0].toFixed(4)}, ${markingCoord[1].toFixed(4)}` : ''}
          </Typography>
          <TextField
            autoFocus
            fullWidth
            label="球场名称"
            placeholder="比如：小区门口野球场"
            value={markName}
            onChange={(e) => setMarkName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="大致地址（可选）"
            placeholder="比如：朝阳区某某路附近"
            value={markAddress}
            onChange={(e) => setMarkAddress(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setMarkDialogOpen(false); setMarkingMode(false); }}>取消</Button>
          <Button
            variant="contained"
            onClick={handleSubmitMark}
            disabled={!markName.trim() || markSubmitting}
          >
            {markSubmitting ? '保存中...' : '保存球场'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
