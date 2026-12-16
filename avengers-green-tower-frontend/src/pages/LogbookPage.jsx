import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTower } from '../context/TowerContext.jsx';
import { formatDateTimeNL } from '../services/formatters.js';

const FILTER_TYPES = ['Alle', 'Pompactie', 'Melding'];

/**
 * US-07: Chronologisch gebeurtenissenlogboek (meldingen en pompacties met wie en wanneer)
 * inclusief filter op type.
 */
export function LogbookPage() {
  const { eventLogs } = useTower();
  const [selectedType, setSelectedType] = useState('Alle');

  const visibleLogs =
    selectedType === 'Alle'
      ? eventLogs
      : eventLogs.filter((item) => item.eventType === selectedType);

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Logboek – Gebeurtenissenoverzicht
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        {FILTER_TYPES.map((type) => (
          <Chip
            key={type}
            label={type}
            color={selectedType === type ? 'primary' : 'default'}
            variant={selectedType === type ? 'filled' : 'outlined'}
            onClick={() => setSelectedType(type)}
            clickable
          />
        ))}
      </Stack>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#f0f5f0' }}>
                <TableCell><strong>Tijdstip</strong></TableCell>
                <TableCell><strong>Type</strong></TableCell>
                <TableCell><strong>Gebeurtenis</strong></TableCell>
                <TableCell><strong>Uitvoerder / Bron</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    Geen gebeurtenissen gevonden voor dit filter.
                  </TableCell>
                </TableRow>
              ) : (
                visibleLogs.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell>{formatDateTimeNL(row.createdAt)}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={row.eventType}
                        color={row.eventType === 'Melding' ? 'warning' : 'primary'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{row.description}</TableCell>
                    <TableCell>{row.actor}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Box>
  );
}
