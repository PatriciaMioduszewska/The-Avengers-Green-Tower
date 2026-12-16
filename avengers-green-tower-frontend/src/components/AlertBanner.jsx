import React, { useState } from 'react';
import { Alert, AlertTitle, Button, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';

/**
 * US-06: Dismissible, non-blocking top alert banner when a sensor reading exceeds bounds.
 */
export function AlertBanner({ alerts = [] }) {
  const [dismissed, setDismissed] = useState([]);
  const navigate = useNavigate();

  const visible = alerts.filter((a) => !dismissed.includes(`${a.sensorKey}-${a.value}`));
  if (visible.length === 0) return null;

  return (
    <Stack spacing={1} sx={{ mb: 2 }}>
      {visible.map((alert) => {
        const key = `${alert.sensorKey}-${alert.value}`;
        return (
          <Alert
            key={key}
            severity={alert.status === 'Kritiek' ? 'error' : 'warning'}
            variant="filled"
            onClose={() => setDismissed((prev) => [...prev, key])}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => navigate(`/sensors/${alert.sensorKey}`)}
              >
                Bekijk sensor
              </Button>
            }
          >
            <AlertTitle sx={{ mb: 0, fontWeight: 700 }}>
              {alert.label}: {alert.status} ({alert.direction})
            </AlertTitle>
            Gemeten waarde: <strong>{alert.value} {alert.unit}</strong> (optimaal:{' '}
            {alert.thresholds.okMin} – {alert.thresholds.okMax} {alert.unit})
          </Alert>
        );
      })}
    </Stack>
  );
}
