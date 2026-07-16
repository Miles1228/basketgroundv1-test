import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Box,
} from '@mui/material';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

export default function Header(): JSX.Element {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/');
  };

  const handleProfile = () => {
    handleMenuClose();
    navigate('/profile');
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        borderBottom: '1px solid',
        borderColor: 'rgba(255,255,255,0.06)',
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 56, md: 64 } }}>
        <IconButton component={Link} to="/" edge="start" sx={{ mr: 0.5 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #4f46e5 0%, #818cf8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(79,70,229,0.3)',
            }}
          >
            <SportsBasketballIcon sx={{ color: 'white', fontSize: 22 }} />
          </Box>
        </IconButton>
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{
            flexGrow: 1,
            textDecoration: 'none',
            color: 'white',
            fontWeight: 800,
            fontSize: { xs: 17, md: 19 },
            letterSpacing: '-0.3px',
          }}
        >
          Courts
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isAuthenticated ? (
            <>
              <Button
                component={Link}
                to="/add-court"
                variant="contained"
                size="small"
                sx={{
                  background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
                  boxShadow: '0 2px 12px rgba(79,70,229,0.35)',
                  '&:hover': { boxShadow: '0 4px 20px rgba(79,70,229,0.5)' },
                }}
              >
                新增球场
              </Button>
              <IconButton onClick={handleMenuOpen} size="small">
                <Avatar
                  sx={{
                    width: 34,
                    height: 34,
                    background: 'linear-gradient(135deg, #6366f1, #818cf8)',
                    color: 'white',
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {user?.nickname?.charAt(0) || 'U'}
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                PaperProps={{ sx: { borderRadius: 2, mt: 1, minWidth: 150 } }}
              >
                <MenuItem disabled>
                  <Typography variant="body2" color="text.secondary">{user?.nickname}</Typography>
                </MenuItem>
                <MenuItem onClick={handleProfile}>个人主页</MenuItem>
                <MenuItem onClick={handleLogout}>退出登录</MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Button component={Link} to="/login" size="small" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                登录
              </Button>
              <Button
                component={Link}
                to="/register"
                variant="contained"
                size="small"
                sx={{
                  background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
                  fontWeight: 700,
                }}
              >
                注册
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
