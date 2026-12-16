import { SENSOR_DEFINITIONS, SENSOR_KEYS, TIME_RANGES, evaluateReading } from '../domain/sensorDomain.js';

/**
 * Single Responsibility (SRP):
 * Exports filtered sensor telemetry to a downloadable CSV file (US-07).
 */
export function exportMeasurementsToCsv(measurementsBySensor, rangeKey = '24h') {
  const rangeDef = TIME_RANGES.find((r) => r.key === rangeKey) || TIME_RANGES[1];
  const cutoff = Date.now() - rangeDef.ms;

  const lines = ['tijdstip,sensor,waarde,eenheid,status'];

  for (const key of SENSOR_KEYS) {
    const def = SENSOR_DEFINITIONS[key];
    const items = (measurementsBySensor[key] || []).filter(
      (pt) => new Date(pt.recordedAt).getTime() >= cutoff
    );

    for (const pt of items) {
      const { status } = evaluateReading(key, pt.value);
      lines.push(`${pt.recordedAt},${def.label},${pt.value},${def.unit},${status}`);
    }
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `avengers-green-tower-${rangeKey}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
