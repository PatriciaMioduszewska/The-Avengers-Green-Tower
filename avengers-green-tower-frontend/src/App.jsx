import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Alert, Box, CircularProgress, CssBaseline, ThemeProvider } from '@mui/material';
import { appTheme } from './theme/theme.js';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import { TowerProvider } from './context/TowerContext.jsx';
import { SidebarLayout } from './components/SidebarLayout.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { SensorDetailPage } from './pages/SensorDetailPage.jsx';
import { PumpPage } from './pages/PumpPage.jsx';
import { LogbookPage } from './pages/LogbookPage.jsx';

function AppRoutes() {
  const { loading, error } = useAuth();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 4, maxWidth: 600, mx: 'auto' }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <TowerProvider>
      <SidebarLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/sensors/:sensorKey" element={<SensorDetailPage />} />
          <Route path="/pump" element={<PumpPage />} />
          <Route path="/logboek" element={<LogbookPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SidebarLayout>
    </TowerProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
