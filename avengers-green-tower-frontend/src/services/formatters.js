export function formatDateTimeNL(isoString) {
  if (!isoString) return '-';
  return new Date(isoString).toLocaleString('nl-NL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortTime(isoString, range = '24h') {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (range === '1h' || range === '24h') {
    return date.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit' });
}
