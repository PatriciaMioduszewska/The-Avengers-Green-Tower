import React, { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ScienceIcon from '@mui/icons-material/Science';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import WaterIcon from '@mui/icons-material/Water';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import ListAltIcon from '@mui/icons-material/ListAlt';
import DownloadIcon from '@mui/icons-material/Download';
import SensorsIcon from '@mui/icons-material/Sensors';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SpaIcon from '@mui/icons-material/Spa';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTower } from '../context/TowerContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const DRAWER_WIDTH = 225;

// Matches wireframe navigation in 2a.2 Schermontwerp Frontend
const NAV_ITEMS = [
  { label: 'Hoofdpagina', path: '/', icon: <DashboardIcon /> },
  { label: 'pH Sensor', path: '/sensors/ph', icon: <ScienceIcon /> },
  { label: 'Temperatuur', path: '/sensors/temperatuur', icon: <ThermostatIcon /> },
  { label: 'Licht', path: '/sensors/light', icon: <WbSunnyIcon /> },
  { label: 'Water Niveau', path: '/sensors/water_level', icon: <WaterIcon /> },
  { label: 'Pump', path: '/pump', icon: <PowerSettingsNewIcon /> },
  { label: 'Logboek', path: '/logboek', icon: <ListAltIcon /> },
];

export function SidebarLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { exportCsv, simulateReading, resetDemoData } = useTower();
  const { username } = useAuth();

  const isSelected = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/sensors/temperatuur') {
      return (
        location.pathname === '/sensors/temperatuur' ||
        location.pathname === '/sensors/temp_out' ||
        location.pathname === '/sensors/temp_in'
      );
    }
    return location.pathname === path;
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{ gap: 1, bgcolor: 'primary.main', color: 'white' }}>
        <SpaIcon />
        <Typography variant="subtitle1" fontWeight={700} noWrap>
          Avengers Green Tower
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1, pt: 1 }}>
        {NAV_ITEMS.map((item) => (
          <ListItemButton
            key={item.path}
            selected={isSelected(item.path)}
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
            sx={{
              borderRadius: 1.5,
              mb: 0.5,
              '&.Mui-selected': {
                bgcolor: 'rgba(46, 125, 50, 0.14)',
                color: 'primary.dark',
                '& .MuiListItemIcon-root': { color: 'primary.main' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 500 }} />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />
      <Box sx={{ p: 2, borderTop: '1px solid #e0e7e0' }}>
        <Typography variant="caption" color="text.secondary" display="block">
          Ingelogd: <strong>{username}</strong>
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={1}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: '#ffffff',
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setMobileOpen(!mobileOpen)}
            sx={{ display: { md: 'none' } }}
            aria-label="Open navigatiemenu"
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" sx={{ flexGrow: 1 }} noWrap>
            Avengers Green Tower
          </Typography>

          <Tooltip title="Voeg een nieuwe normale sensormeting toe">
            <Button
              size="small"
              variant="outlined"
              startIcon={<SensorsIcon />}
              onClick={() => simulateReading(false)}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              Nieuwe meting
            </Button>
          </Tooltip>

          <Tooltip title="Simuleer een grensoverschrijding (US-06 test)">
            <Button
              size="small"
              variant="outlined"
              color="warning"
              startIcon={<WarningAmberIcon />}
              onClick={() => simulateReading(true)}
              sx={{ display: { xs: 'none', md: 'inline-flex' } }}
            >
              Simuleer alarm
            </Button>
          </Tooltip>

          <Tooltip title="Herstel standaard demogegevens">
            <IconButton size="small" onClick={resetDemoData} aria-label="Reset demo data">
              <RestartAltIcon />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            size="small"
            startIcon={<DownloadIcon />}
            onClick={() => exportCsv('24h')}
          >
            Exporteer CSV
          </Button>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: '64px',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
