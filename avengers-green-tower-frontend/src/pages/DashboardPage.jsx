import React from 'react';
import { Alert, Box, Grid, Typography } from '@mui/material';
import { useTower } from '../context/TowerContext.jsx';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { SensorChartCard } from '../components/SensorChartCard.jsx';
import { PumpControlCard } from '../components/PumpControlCard.jsx';
import { SensorAlertsBar } from '../components/SensorAlertsBar.jsx';

/**
 * Hoofdpagina – Covers US-01, US-02, US-04, US-06:
 *  - All 5 sensor graphs in one overview grid without horizontal scrolling
 *  - Prominent latest value + color/text status badge
 *  - Dismissible, non-blocking threshold alert banner + bottom alert status bar
 *  - Direct pump control card with confirmation dialog
 */
export function DashboardPage() {
  const { sensors, activeAlerts, pump, togglePump, ttsStatus } = useTower();

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Hoofdpagina – Systeemoverzicht
      </Typography>

      {ttsStatus && (
        <Alert severity={ttsStatus.type} sx={{ mb: 2 }}>
          {ttsStatus.text}
        </Alert>
      )}

      <AlertBanner alerts={activeAlerts} />

      <Grid container spacing={2}>
        {sensors.map((sensor) => (
          <Grid item xs={12} sm={6} lg={4} key={sensor.key}>
            <SensorChartCard sensor={sensor} />
          </Grid>
        ))}

        <Grid item xs={12} sm={6} lg={4}>
          <PumpControlCard pump={pump} onToggleConfirmed={togglePump} />
        </Grid>
      </Grid>

      <SensorAlertsBar alerts={activeAlerts} />
    </Box>
  );
}
