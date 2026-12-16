import React, { useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  Switch,
  Typography,
} from '@mui/material';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import { PumpConfirmDialog } from './PumpConfirmDialog.jsx';
import { formatDateTimeNL } from '../services/formatters.js';

/**
 * US-02: Direct pump toggle card on Hoofdscherm (and /pump) without leaving the dashboard.
 */
export function PumpControlCard({ pump, onToggleConfirmed }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingState, setPendingState] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const isOn = Boolean(pump?.isOn);

  const handleSwitchClick = () => {
    setPendingState(!isOn);
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    onToggleConfirmed(pendingState);
    setConfirmOpen(false);
    setFeedback(`Pomp staat nu ${pendingState ? 'AAN' : 'UIT'}.`);
  };

  return (
    <>
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <WaterDropIcon color={isOn ? 'primary' : 'disabled'} />
              <Typography variant="h6">Pump</Typography>
            </Box>
            <Chip
              label={isOn ? 'AAN' : 'UIT'}
              color={isOn ? 'success' : 'default'}
              sx={{ fontWeight: 700 }}
            />
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 1.5,
              borderRadius: 2,
              bgcolor: isOn ? 'rgba(46, 125, 50, 0.08)' : 'rgba(0, 0, 0, 0.03)',
              mb: 1.5,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Handmatige bediening (12V relais)
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={isOn}
                  onChange={handleSwitchClick}
                  color="success"
                  inputProps={{ 'aria-label': 'Pomp aan of uit schakelen' }}
                />
              }
              label={isOn ? 'Aan' : 'Uit'}
              sx={{ m: 0 }}
            />
          </Box>

          <Typography variant="caption" color="text.secondary" display="block">
            Laatst gewijzigd: {formatDateTimeNL(pump?.updatedAt)} door{' '}
            <strong>{pump?.updatedBy || '-'}</strong>
          </Typography>

          {feedback && (
            <Alert severity="success" sx={{ mt: 1.5, py: 0 }} onClose={() => setFeedback(null)}>
              {feedback}
            </Alert>
          )}
        </CardContent>
      </Card>

      <PumpConfirmDialog
        open={confirmOpen}
        nextState={pendingState}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
      />
    </>
  );
}
