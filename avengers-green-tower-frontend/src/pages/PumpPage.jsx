import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTower } from '../context/TowerContext.jsx';
import { PumpControlCard } from '../components/PumpControlCard.jsx';
import { formatDateTimeNL } from '../services/formatters.js';

export function PumpPage() {
  const { pump, togglePump, eventLogs } = useTower();
  const pumpLogs = eventLogs.filter((item) => item.eventType === 'Pompactie');

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Pump – Handmatige Pompbediening
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={5}>
          <PumpControlCard pump={pump} onToggleConfirmed={togglePump} />
        </Grid>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recente pompacties
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Tijdstip</strong></TableCell>
                    <TableCell><strong>Actie</strong></TableCell>
                    <TableCell><strong>Uitvoerder</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pumpLogs.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{formatDateTimeNL(row.createdAt)}</TableCell>
                      <TableCell>{row.description}</TableCell>
                      <TableCell>{row.actor}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
