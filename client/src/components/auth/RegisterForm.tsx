import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Link as MuiLink,
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Registration form with email, password, and nickname fields.
 */
export default function RegisterForm(): JSX.Element {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [nickname, setNickname] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nickname.trim()) {
      setError('请输入昵称');
      return;
    }
    if (nickname.trim().length > 20) {
      setError('昵称最多20个字符');
      return;
    }
    if (!email.trim()) {
      setError('请输入邮箱地址');
      return;
    }
    if (password.length < 6) {
      setError('密码最少6位');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    setLoading(true);
    try {
      await register(email.trim(), password, nickname.trim());
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: 400,
        mx: 'auto',
        p: 4,
        bgcolor: 'white',
        borderRadius: 2,
        boxShadow: 1,
      }}
    >
      <Typography variant="h5" fontWeight={700} textAlign="center" gutterBottom>
        注册
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        textAlign="center"
        sx={{ mb: 3 }}
      >
        加入篮球场分享社区
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <TextField
        label="昵称"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        fullWidth
        required
        sx={{ mb: 2 }}
        placeholder="给自己取个名字（1-20字符）"
        inputProps={{ maxLength: 20 }}
      />

      <TextField
        label="邮箱"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        fullWidth
        required
        sx={{ mb: 2 }}
        placeholder="请输入邮箱地址"
      />

      <TextField
        label="密码"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        fullWidth
        required
        sx={{ mb: 2 }}
        placeholder="至少6位密码"
        helperText="密码最少6位"
      />

      <TextField
        label="确认密码"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        fullWidth
        required
        sx={{ mb: 3 }}
        placeholder="再次输入密码"
      />

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        disabled={loading}
        sx={{ mb: 2 }}
      >
        {loading ? '注册中...' : '注册'}
      </Button>

      <Typography variant="body2" textAlign="center" color="text.secondary">
        已有账号？{' '}
        <MuiLink component={Link} to="/login">
          立即登录
        </MuiLink>
      </Typography>
    </Box>
  );
}
