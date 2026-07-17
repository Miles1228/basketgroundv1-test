import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  IconButton,
  TextField,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  InputAdornment,
  Snackbar,
  Alert,
} from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import AMapLoader from '@amap/amap-jsapi-loader';
import {
  AMAP_KEY,
  AMAP_SECURITY_KEY,
  AMAP_VERSION,
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
} from '../../utils/constants';
import type { MapBounds, CourtListItem } from '../../types';

interface SearchResult {
  name: string;
  address: string;
  lng: number;
  lat: number;
  id: string;
}

interface MapContainerProps {
  courts: CourtListItem[];
  onBoundsChange: (bounds: MapBounds) => void;
  onMarkerClick: (court: CourtListItem) => void;
  selectedCourtId?: number | null;
  center?: [number, number];
  onMapClick?: (lnglat: [number, number]) => void;
  clickable?: boolean;
}

export default function MapContainer({
  courts,
  onBoundsChange,
  onMarkerClick,
  selectedCourtId,
  center,
  onMapClick,
  clickable = false,
}: MapContainerProps): JSX.Element {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const amapModuleRef = useRef<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const markersRef = useRef<Map<number, unknown>>(new Map());
  const userMarkerRef = useRef<unknown>(null);
  const autoCompleteRef = useRef<unknown>(null);
  const placeSearchRef = useRef<unknown>(null);

  // Search state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Snackbar state
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' | 'info' }>({
    open: false,
    message: '',
    severity: 'info',
  });

  // --- Geolocation: center map on user's current position ---
  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      setSnackbar({ open: true, message: '浏览器不支持定位功能', severity: 'error' });
      return;
    }

    setSnackbar({ open: true, message: '正在获取您的位置...', severity: 'info' });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const map = mapInstanceRef.current as {
          setZoomAndCenter?: (zoom: number, center: [number, number]) => void;
          setCenter?: (c: [number, number]) => void;
          setZoom?: (z: number) => void;
          add?: (overlay: unknown) => void;
          remove?: (overlays: unknown[]) => void;
        };
        if (!map) return;

        // Remove previous user marker
        if (userMarkerRef.current) {
          map.remove?.([userMarkerRef.current]);
        }

        // Add a blue dot marker for user location
        const AMap = amapModuleRef.current;
        if (AMap) {
          const Marker = AMap.Marker as new (opts: Record<string, unknown>) => unknown;
          const circleMarker = new (Marker as new (opts: Record<string, unknown>) => unknown)({
            position: [longitude, latitude],
            zIndex: 100,
            offset: [-12, -12],
            content: `<div style="
              width:24px;height:24px;
              background:#1976d2;
              border:3px solid white;
              border-radius:50%;
              box-shadow:0 0 8px rgba(25,118,210,0.6);
              animation:pulse 2s infinite;
            "></div>`,
          });
          map.add?.(circleMarker);
          userMarkerRef.current = circleMarker;
        }

        // Center & zoom
        map.setZoomAndCenter?.(15, [longitude, latitude]);
        setSnackbar({ open: true, message: '已定位到您的位置', severity: 'success' });
      },
      (err) => {
        let msg = '定位失败';
        if (err.code === 1) msg = '定位权限被拒绝，请在浏览器设置中允许定位';
        else if (err.code === 2) msg = '无法获取位置信息';
        else if (err.code === 3) msg = '定位超时，请重试';
        setSnackbar({ open: true, message: msg, severity: 'error' });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }, []);

  // --- Search: handle keyword input ---
  const handleSearchInput = useCallback(
    (value: string) => {
      setSearchKeyword(value);
      if (!value.trim()) {
        setSearchResults([]);
        setShowSearchResults(false);
        return;
      }
      const autoComplete = autoCompleteRef.current as { search?: (keyword: string, cb: (status: string, result: unknown) => void) => void } | null;
      if (autoComplete?.search) {
        autoComplete.search(value, (_status: string, result: unknown) => {
          const r = result as { tips?: Array<{ name: string; district: string; location?: { lng: number; lat: number }; id: string }> };
          const tips = r?.tips?.filter((t) => t.location) || [];
          setSearchResults(
            tips.map((t) => ({
              name: t.name,
              address: t.district || '',
              lng: t.location!.lng,
              lat: t.location!.lat,
              id: t.id,
            })),
          );
          setShowSearchResults(tips.length > 0);
        });
      }
    },
    [],
  );

  const handleSelectSearchResult = useCallback(
    (result: SearchResult) => {
      const map = mapInstanceRef.current as {
        setZoomAndCenter?: (zoom: number, center: [number, number]) => void;
      };
      map?.setZoomAndCenter?.(15, [result.lng, result.lat]);
      setSearchKeyword(result.name);
      setShowSearchResults(false);
    },
    [],
  );

  const clearSearch = useCallback(() => {
    setSearchKeyword('');
    setSearchResults([]);
    setShowSearchResults(false);
  }, []);

  // Initialize AMap
  useEffect(() => {
    let cancelled = false;

    const initMap = async () => {
      try {
        (window as unknown as Record<string, unknown>)._AMapSecurityConfig = {
          securityJsCode: AMAP_SECURITY_KEY,
        };

        const loadOptions: Record<string, unknown> = {
          key: AMAP_KEY,
          version: AMAP_VERSION,
          plugins: ['AMap.AutoComplete', 'AMap.PlaceSearch'],
        };
        if (AMAP_SECURITY_KEY) {
          loadOptions.securityJsCode = AMAP_SECURITY_KEY;
        }

        const AMap = await AMapLoader.load(loadOptions as Parameters<typeof AMapLoader.load>[0]);

        if (cancelled || !mapRef.current) return;

        amapModuleRef.current = AMap as unknown as Record<string, unknown>;

        const map = new AMap.Map(mapRef.current, {
          center: center || DEFAULT_CENTER,
          zoom: DEFAULT_ZOOM,
          resizeEnable: true,
        });

        mapInstanceRef.current = map as unknown;

        // Init AutoComplete for search
        const AutoComplete = (AMap as unknown as Record<string, unknown>).AutoComplete as new (opts: Record<string, unknown>) => unknown;
        if (AutoComplete) {
          autoCompleteRef.current = new (AutoComplete as new (opts: Record<string, unknown>) => unknown)({
            city: '全国',
            citylimit: false,
          });
        }

        // Init PlaceSearch for detailed search
        const PlaceSearch = (AMap as unknown as Record<string, unknown>).PlaceSearch as new (opts: Record<string, unknown>) => unknown;
        if (PlaceSearch) {
          placeSearchRef.current = new (PlaceSearch as new (opts: Record<string, unknown>) => unknown)({
            city: '全国',
            pageSize: 5,
          });
        }

        // Handle bounds change
        map.on('moveend', () => {
          const bounds = map.getBounds();
          const sw = bounds.getSouthWest();
          const ne = bounds.getNorthEast();
          onBoundsChange({
            sw_lat: sw.lat,
            sw_lng: sw.lng,
            ne_lat: ne.lat,
            ne_lng: ne.lng,
          });
        });

        // Trigger initial bounds
        const initialBounds = map.getBounds();
        const sw = initialBounds.getSouthWest();
        const ne = initialBounds.getNorthEast();
        onBoundsChange({
          sw_lat: sw.lat,
          sw_lng: sw.lng,
          ne_lat: ne.lat,
          ne_lng: ne.lng,
        });

        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setError('地图加载失败，请刷新页面重试');
          setLoading(false);
        }
      }
    };

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { destroy?: () => void }).destroy?.();
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Bind/unbind map click handler when clickable changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const mapObj = map as { on?: (event: string, cb: unknown) => void; off?: (event: string, cb: unknown) => void };

    const clickHandler = (e: { lnglat: { lng: number; lat: number } }) => {
      onMapClick?.([e.lnglat.lng, e.lnglat.lat]);
    };

    if (clickable && onMapClick) {
      mapObj.on?.('click', clickHandler);
    }

    return () => {
      if (clickable && onMapClick) {
        mapObj.off?.('click', clickHandler);
      }
    };
  }, [clickable, onMapClick]);

  // Update center when prop changes
  useEffect(() => {
    if (mapInstanceRef.current && center) {
      const map = mapInstanceRef.current as { setCenter?: (c: [number, number]) => void };
      map.setCenter?.(center);
    }
  }, [center]);

  // Update markers when courts change
  const updateMarkers = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const AMapMap = map as {
      add?: (overlay: unknown) => void;
      remove?: (overlays: unknown[]) => void;
    };

    // Clear existing markers (but keep user location marker)
    const existingMarkers = Array.from(markersRef.current.values());
    if (existingMarkers.length > 0) {
      AMapMap.remove?.(existingMarkers);
    }
    markersRef.current.clear();

    // Add new markers
    const AMap = amapModuleRef.current;
    if (!AMap) return;

    courts.forEach((court) => {
      const Marker = AMap.Marker as new (opts: Record<string, unknown>) => unknown;
      if (!Marker) return;

      const marker = new (Marker as new (opts: Record<string, unknown>) => unknown)({
        position: [court.longitude, court.latitude],
        title: court.name,
      });

      (marker as { on: (event: string, cb: () => void) => void }).on('click', () => {
        onMarkerClick(court);
      });

      AMapMap.add?.(marker);
      markersRef.current.set(court.id, marker);
    });
  }, [courts, onMarkerClick]);

  useEffect(() => {
    updateMarkers();
  }, [updateMarkers]);

  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          bgcolor: '#f5f5f5',
        }}
      >
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      {loading && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(255,255,255,0.8)',
            zIndex: 1000,
          }}
        >
          <CircularProgress />
          <Typography sx={{ ml: 2 }}>地图加载中...</Typography>
        </Box>
      )}

      {/* --- Search bar --- */}
      <Paper
        elevation={3}
        sx={{
          position: 'absolute',
          top: 12,
          left: 12,
          right: isMobile() ? 12 : 'auto',
          width: { xs: 'auto', md: 320 },
          zIndex: 500,
          borderRadius: 2,
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="搜索地点..."
          value={searchKeyword}
          onChange={(e) => handleSearchInput(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: searchKeyword ? (
              <InputAdornment position="end">
                <IconButton size="small" onClick={clearSearch}>
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
        />

        {/* Search results dropdown */}
        {showSearchResults && searchResults.length > 0 && (
          <List dense sx={{ maxHeight: 280, overflowY: 'auto' }}>
            {searchResults.map((r) => (
              <ListItemButton key={r.id} onClick={() => handleSelectSearchResult(r)}>
                <ListItemText primary={r.name} secondary={r.address} />
              </ListItemButton>
            ))}
          </List>
        )}
      </Paper>

      {/* --- Locate Me button --- */}
      <IconButton
        onClick={handleLocateMe}
        sx={{
          position: 'absolute',
          bottom: 24,
          right: 16,
          width: 48,
          height: 48,
          bgcolor: 'white',
          boxShadow: 3,
          zIndex: 500,
          '&:hover': { bgcolor: '#f5f5f5' },
        }}
      >
        <MyLocationIcon sx={{ color: '#1976d2', fontSize: 28 }} />
      </IconButton>

      {/* Snackbar for feedback messages */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </Box>
  );
}

/** Helper: detect mobile for responsive search bar width */
function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 900;
}
