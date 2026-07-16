import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import Header from './Header';

/**
 * Global layout wrapper with Header and content area.
 */
export default function Layout(): JSX.Element {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
