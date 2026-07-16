import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Chip,
  Paper,
  Alert,
} from '@mui/material';
import { FACILITY_TAGS, FACILITY_COLORS } from '../../utils/constants';
import MapContainer from '../map/MapContainer';
import ImageUpload from '../common/ImageUpload';
import type { CourtFormData, MapBounds } from '../../types';
import { useNavigate } from 'react-router-dom';
import { createCourt } from '../../api/courts';

interface CourtFormProps {
  onSubmitSuccess?: () => void;
}

/**
 * Form component for adding a new basketball court.
 * Includes map-based location picking and facility selection.
 */
export default function CourtForm({
  onSubmitSuccess,
}: CourtFormProps): JSX.Element {
  const navigate = useNavigate();
  const [name, setName] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [facilities, setFacilities] = useState<string[]>([]);
  const [selectedFacilities, setSelectedFacilities] = useState<Set<string>>(
    new Set(),
  );
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const toggleFacility = (facility: string) => {
    const newSet = new Set(selectedFacilities);
    if (newSet.has(facility)) {
      newSet.delete(facility);
    } else {
      newSet.add(facility);
    }
    setSelectedFacilities(newSet);
    setFacilities(Array.from(newSet));
  };

  const handleMapClick = (lnglat: [number, number]) => {
    setLongitude(lnglat[0]);
    setLatitude(lnglat[1]);
  };

  const handleBoundsChange = (_bounds: MapBounds) => {
    // Not needed for court placement form
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('请输入球场名称');
      return;
    }
    if (!address.trim()) {
      setError('请输入地址');
      return;
    }
    if (latitude === null || longitude === null) {
      setError('请在地图上选择球场位置');
      return;
    }

    const data: CourtFormData = {
      name: name.trim(),
      address: address.trim(),
      latitude,
      longitude,
      description: description.trim(),
      facilities: facilities.join('、'),
      imageUrl: imageUrl.trim(),
    };

    setSubmitting(true);
    try {
      const res = await createCourt(data);
      if (res.code === 0) {
        onSubmitSuccess?.();
        navigate(`/courts/${res.data.id}`);
      } else {
        setError(res.message || '创建失败');
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedLocation =
    latitude !== null && longitude !== null
      ? ([longitude, latitude] as [number, number])
      : undefined;

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        新增篮球场
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        填写球场信息，并在地图上点击选择位置
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit}>
        {/* Map for location picking */}
        <Box sx={{ height: 300, mb: 3, borderRadius: 1, overflow: 'hidden' }}>
          <MapContainer
            courts={[]}
            onBoundsChange={handleBoundsChange}
            onMarkerClick={() => {}}
            clickable
            onMapClick={handleMapClick}
            center={selectedLocation}
          />
        </Box>
        {latitude !== null && longitude !== null && (
          <Alert severity="info" sx={{ mb: 2 }}>
            已选择坐标: ({latitude.toFixed(6)}, {longitude.toFixed(6)})
          </Alert>
        )}

        <TextField
          label="球场名称"
          value={name}
          onChange={(e) => setName(e.target.value)}
          fullWidth
          required
          sx={{ mb: 2 }}
          placeholder="例如：东单体育中心篮球场"
        />

        <TextField
          label="详细地址"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          fullWidth
          required
          sx={{ mb: 2 }}
          placeholder="例如：东城区东单北大街1号"
        />

        <TextField
          label="球场简介"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          fullWidth
          multiline
          rows={3}
          sx={{ mb: 2 }}
          placeholder="描述球场的环境、价格、人流等信息..."
        />

        {/* Facilities selection */}
        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
          场地设施
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {FACILITY_TAGS.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              onClick={() => toggleFacility(tag)}
              variant={selectedFacilities.has(tag) ? 'filled' : 'outlined'}
              color={selectedFacilities.has(tag) ? 'primary' : 'default'}
              sx={{
                bgcolor: selectedFacilities.has(tag)
                  ? FACILITY_COLORS[tag]
                  : undefined,
                color: selectedFacilities.has(tag) ? 'white' : undefined,
              }}
            />
          ))}
        </Box>

        {/* Image upload */}
        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
          球场封面图（可选）
        </Typography>
        <ImageUpload
          value={imageUrl}
          onChange={setImageUrl}
          sx={{ mb: 3 }}
        />

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={submitting}
            sx={{ flex: 1 }}
          >
            {submitting ? '提交中...' : '提交球场信息'}
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate(-1)}
          >
            取消
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
