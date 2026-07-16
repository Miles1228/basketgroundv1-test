import { useState, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Alert,
  IconButton,
  SxProps,
  Theme,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import { MAX_IMAGE_SIZE, ALLOWED_IMAGE_TYPES } from '../../utils/constants';
import { uploadImage } from '../../api/upload';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  sx?: SxProps<Theme>;
}

/**
 * Image upload component with drag-and-drop support and preview.
 */
export default function ImageUpload({
  value,
  onChange,
  sx,
}: ImageUploadProps): JSX.Element {
  const [uploading, setUploading] = useState<boolean>(false);
  const [preview, setPreview] = useState<string>(value || '');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): boolean => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('不支持的文件类型，只允许 jpg、png、webp 格式');
      return false;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError('文件大小不能超过 5MB');
      return false;
    }
    return true;
  };

  const handleFileSelect = async (file: File) => {
    if (!validateFile(file)) return;

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload
    setUploading(true);
    setError(null);
    try {
      const res = await uploadImage(file);
      if (res.code === 0) {
        onChange(res.data.url);
      } else {
        setError(res.message || '上传失败');
      }
    } catch {
      setError('上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClear = () => {
    setPreview('');
    onChange('');
    setError(null);
  };

  return (
    <Box sx={sx}>
      {error && (
        <Alert severity="error" sx={{ mb: 1 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {preview ? (
        <Box sx={{ position: 'relative', display: 'inline-block' }}>
          <Box
            component="img"
            src={preview}
            alt="预览"
            sx={{
              width: 200,
              height: 150,
              objectFit: 'cover',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'grey.300',
            }}
          />
          <IconButton
            onClick={handleClear}
            size="small"
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      ) : (
        <Box
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={handleClick}
          sx={{
            border: '2px dashed',
            borderColor: 'grey.300',
            borderRadius: 1,
            p: 3,
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'border-color 0.2s',
            '&:hover': {
              borderColor: 'primary.main',
            },
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 40, color: 'grey.400', mb: 1 }} />
          <Typography variant="body2" color="text.secondary">
            {uploading ? '上传中...' : '点击或拖拽图片到此处上传'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            支持 jpg、png、webp，最大 5MB
          </Typography>
        </Box>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        style={{ display: 'none' }}
      />
    </Box>
  );
}
