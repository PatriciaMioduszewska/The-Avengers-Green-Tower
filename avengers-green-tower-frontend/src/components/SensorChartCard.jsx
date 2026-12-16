import React from 'react';
import { Box, Card, CardActionArea, CardContent, Typography } from '@mui/material';
import { Line, Bar } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from './StatusBadge.jsx';
import { formatShortTime } from '../services/formatters.js';

/**
 * US-01, US-03, US-04:
 * Displays a sensor's overview graph (Line or Bar matching wireframe US-01),
 * latest value + unit, and color+text StatusBadge. Clicking opens the sensor's page.
 */
export function SensorChartCard({ sensor }) {
  const navigate = useNavigate();
  const series = sensor.series || [];

  const chartData = {
    labels: series.map((pt) => formatShortTime(pt.recordedAt, '1h')),
    datasets: [
      {
        label: `${sensor.label} (${sensor.unit})`,
        data: series.map((pt) => pt.value),
        borderColor: sensor.color,
        backgroundColor: sensor.fillColor,
        borderWidth: 2,
        tension: 0.3,
        fill: sensor.chartType === 'line',
        pointRadius: 2,
        borderRadius: sensor.chartType === 'bar' ? 4 : 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.parsed.y} ${sensor.unit}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { maxTicksLimit: 5, font: { size: 10 } },
        grid: { display: false },
      },
      y: {
        suggestedMin: sensor.suggestedMin,
        suggestedMax: sensor.suggestedMax,
        ticks: { maxTicksLimit: 4, font: { size: 10 } },
      },
    },
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea onClick={() => navigate(`/sensors/${sensor.key}`)} sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                {sensor.label}
              </Typography>
              <Typography variant="h5" color="text.primary" sx={{ lineHeight: 1.2 }}>
                {sensor.latest ? `${sensor.latest.value} ${sensor.unit}` : 'Geen data'}
              </Typography>
            </Box>
            <StatusBadge status={sensor.status} />
          </Box>

          <Box sx={{ height: 155, mt: 1 }}>
            {sensor.chartType === 'bar' ? (
              <Bar data={chartData} options={options} />
            ) : (
              <Line data={chartData} options={options} />
            )}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
