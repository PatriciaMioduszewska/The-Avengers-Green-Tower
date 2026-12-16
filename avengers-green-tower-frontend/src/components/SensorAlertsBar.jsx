import React from 'react';
import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

/**
 * US-06: Bottom status summary bar matching wireframe US-06
 * ("Alle sensoren: OK" or clickable warning/critical chips linking to the sensor).
 */
export function SensorAlertsBar({ alerts = [] }) {
  const navigate = useNavigate();

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
            Meldingenstatus:
          </Typography>
          {alerts.length === 0 ? (
            <Chip label="Alle sensoren: OK" color="success" sx={{ fontWeight: 700 }} />
          ) : (
            alerts.map((a) => (
              <Chip
                key={a.sensorKey}
                label={`${a.label}: ${a.status} (${a.value} ${a.unit} - ${a.direction})`}
                color={a.status === 'Kritiek' ? 'error' : 'warning'}
                onClick={() => navigate(`/sensors/${a.sensorKey}`)}
                clickable
                sx={{ fontWeight: 700 }}
              />
            ))
          )}
          <Box sx={{ flexGrow: 1 }} />
          <Typography variant="caption" color="text.secondary">
            Klik op een sensor of melding om details te bekijken
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
