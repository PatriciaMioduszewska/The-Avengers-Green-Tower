import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Line } from 'react-chartjs-2';
import { useNavigate, useParams } from 'react-router-dom';
import { useTower } from '../context/TowerContext.jsx';
import { TIME_RANGES } from '../domain/sensorDomain.js';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { formatDateTimeNL, formatShortTime } from '../services/formatters.js';

/**
 * Individuele Sensorpagina – Covers US-03, US-04, US-05:
 *  - Dedicated sensor view with clear page title & 1-click return to Hoofdpagina
 *  - Prominent current value + color/text status badge
 *  - Summary KPIs: Minimum, Gemiddelde, Maximum, Laatste meting
 *  - Timeframe selector (1 uur, 24 uur, 7 dagen, 30 dagen)
 *  - Historical Chart.js line graph with min/max threshold lines for drift detection
 */
export function SensorDetailPage() {
  const { sensorKey: routeKey } = useParams();
  const navigate = useNavigate();
  const { getSensorDetail } = useTower();
  const [range, setRange] = useState('24h');

  const isTempOverview =
    routeKey === 'temperatuur' || routeKey === 'temp_out' || routeKey === 'temp_in';
  const activeKey = routeKey === 'temperatuur' ? 'temp_out' : routeKey;
  const detail = getSensorDetail(activeKey, range);

  if (!detail) {
    return (
      <Alert severity="error">
        Onbekende sensor. <Button onClick={() => navigate('/')}>Terug naar Hoofdpagina</Button>
      </Alert>
    );
  }

  const { sensor, status, stats, history } = detail;

  const chartData = {
    labels: history.map((pt) => formatShortTime(pt.recordedAt, range)),
    datasets: [
      {
        label: `${sensor.label} (${sensor.unit})`,
        data: history.map((pt) => pt.value),
        borderColor: sensor.color,
        backgroundColor: sensor.fillColor,
        borderWidth: 2.5,
        tension: 0.25,
        fill: true,
        pointRadius: history.length > 40 ? 1 : 3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'top' },
      annotation: {
        annotations: {
          okMinLine: {
            type: 'line',
            yMin: sensor.thresholds.okMin,
            yMax: sensor.thresholds.okMin,
            borderColor: '#ed6c02',
            borderWidth: 2,
            borderDash: [6, 4],
            label: {
              display: true,
              content: `Min grens (${sensor.thresholds.okMin} ${sensor.unit})`,
              position: 'start',
              backgroundColor: 'rgba(237, 108, 2, 0.85)',
            },
          },
          okMaxLine: {
            type: 'line',
            yMin: sensor.thresholds.okMax,
            yMax: sensor.thresholds.okMax,
            borderColor: '#c62828',
            borderWidth: 2,
            borderDash: [6, 4],
            label: {
              display: true,
              content: `Max grens (${sensor.thresholds.okMax} ${sensor.unit})`,
              position: 'end',
              backgroundColor: 'rgba(198, 40, 40, 0.85)',
            },
          },
        },
      },
    },
    scales: {
      x: { title: { display: true, text: 'Tijdstip' } },
      y: {
        title: { display: true, text: `${sensor.label} (${sensor.unit})` },
        suggestedMin: sensor.suggestedMin,
        suggestedMax: sensor.suggestedMax,
      },
    },
  };

  const activeRangeLabel = TIME_RANGES.find((r) => r.key === range)?.label || '';

  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 2 }}
        flexWrap="wrap"
        gap={1}
      >
        <Box>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/')}
            size="small"
            sx={{ mb: 0.5 }}
          >
            Terug naar Hoofdpagina
          </Button>
          <Typography variant="h5">{sensor.pageTitle}</Typography>
        </Box>

        <ToggleButtonGroup
          value={range}
          exclusive
          onChange={(_, val) => val && setRange(val)}
          size="small"
          color="primary"
        >
          {TIME_RANGES.map((r) => (
            <ToggleButton key={r.key} value={r.key}>
              {r.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      {isTempOverview && (
        <Tabs
          value={activeKey}
          onChange={(_, nextKey) => navigate(`/sensors/${nextKey}`)}
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Temperatuur buiten" value="temp_out" />
          <Tab label="Temperatuur binnen" value="temp_in" />
        </Tabs>
      )}

      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="caption" color="text.secondary">
                Huidige waarde
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 0.5 }}>
                <Typography variant="h4" fontWeight={700}>
                  {stats.latest ?? '-'} {sensor.unit}
                </Typography>
                <StatusBadge status={status} />
              </Box>
              <Typography variant="caption" color="text.secondary">
                Laatste meting: {formatDateTimeNL(stats.latestAt)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary">
                Minimum ({activeRangeLabel})
              </Typography>
              <Typography variant="h5" sx={{ mt: 1 }}>
                {stats.min ?? '-'} {sensor.unit}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary">
                Gemiddelde ({activeRangeLabel})
              </Typography>
              <Typography variant="h5" sx={{ mt: 1 }}>
                {stats.avg ?? '-'} {sensor.unit}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary">
                Maximum ({activeRangeLabel})
              </Typography>
              <Typography variant="h5" sx={{ mt: 1 }}>
                {stats.max ?? '-'} {sensor.unit}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Historisch verloop & grenswaarden ({activeRangeLabel})
          </Typography>
          <Box sx={{ height: 360 }}>
            <Line data={chartData} options={chartOptions} />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
