import React from 'react';
import { Chip } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

/**
 * US-04: Always combines Color + Icon + Text (OK / Waarschuwing / Kritiek)
 * for colorblind accessibility (ISO/IEC 25010 Usability).
 */
const STATUS_MAP = {
  OK: {
    color: 'success',
    icon: <CheckCircleOutlineIcon fontSize="small" />,
    label: 'OK',
  },
  Waarschuwing: {
    color: 'warning',
    icon: <WarningAmberIcon fontSize="small" />,
    label: 'Waarschuwing',
  },
  Kritiek: {
    color: 'error',
    icon: <ErrorOutlineIcon fontSize="small" />,
    label: 'Kritiek',
  },
};

export function StatusBadge({ status = 'OK', size = 'small' }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.Kritiek;
  return (
    <Chip
      icon={cfg.icon}
      label={cfg.label}
      color={cfg.color}
      size={size}
      sx={{ fontWeight: 700 }}
    />
  );
}
