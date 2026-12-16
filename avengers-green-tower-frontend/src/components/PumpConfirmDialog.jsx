import React from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

/**
 * US-02: Explicit confirmation dialog before toggling the 12V water pump.
 */
export function PumpConfirmDialog({ open, nextState, onCancel, onConfirm }) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        Waterpomp {nextState ? 'inschakelen' : 'uitschakelen'}?
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          Weet je zeker dat je de 12V-waterpomp wilt{' '}
          <strong>{nextState ? 'AAN zetten' : 'UIT zetten'}</strong>? Deze actie wordt direct
          vastgelegd in het gebeurtenissenlogboek.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel}>Annuleren</Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color={nextState ? 'primary' : 'error'}
          autoFocus
        >
          Bevestigen
        </Button>
      </DialogActions>
    </Dialog>
  );
}
