/**
 * Single Responsibility (SRP) & Open/Closed Principle (OCP):
 * Pure domain definitions, threshold rules, and summary statistics for all 5 sensors.
 * Adding a new sensor here automatically extends the dashboard, detail pages, alerts, and CSV export.
 */
export const SENSOR_DEFINITIONS = {
  ph: {
    key: 'ph',
    label: 'pH',
    pageTitle: 'pH Sensor',
    unit: 'pH',
    chartType: 'line',
    color: '#2e7d32',
    fillColor: 'rgba(46, 125, 50, 0.14)',
    thresholds: { okMin: 5.5, okMax: 6.5, warnMin: 5.0, warnMax: 7.0 },
    suggestedMin: 4.5,
    suggestedMax: 8.0,
    decimals: 2,
  },
  temp_out: {
    key: 'temp_out',
    label: 'Temperatuur buiten',
    pageTitle: 'Temperatuur buiten',
    unit: '°C',
    chartType: 'line',
    color: '#0277bd',
    fillColor: 'rgba(2, 119, 189, 0.14)',
    thresholds: { okMin: 18.0, okMax: 26.0, warnMin: 14.0, warnMax: 30.0 },
    suggestedMin: 10,
    suggestedMax: 34,
    decimals: 1,
  },
  temp_in: {
    key: 'temp_in',
    label: 'Temperatuur binnen',
    pageTitle: 'Temperatuur binnen',
    unit: '°C',
    chartType: 'line',
    color: '#00838f',
    fillColor: 'rgba(0, 131, 143, 0.14)',
    thresholds: { okMin: 18.0, okMax: 24.0, warnMin: 15.0, warnMax: 27.0 },
    suggestedMin: 12,
    suggestedMax: 30,
    decimals: 1,
  },
  light: {
    key: 'light',
    label: 'Licht',
    pageTitle: 'Licht Sensor',
    unit: 'lux',
    chartType: 'line',
    color: '#f9a825',
    fillColor: 'rgba(249, 168, 37, 0.18)',
    thresholds: { okMin: 400, okMax: 1200, warnMin: 200, warnMax: 1600 },
    suggestedMin: 0,
    suggestedMax: 1800,
    decimals: 0,
  },
  water_level: {
    key: 'water_level',
    label: 'Water Niveau',
    pageTitle: 'Water Niveau',
    unit: '%',
    chartType: 'bar',
    color: '#1565c0',
    fillColor: 'rgba(21, 101, 192, 0.65)',
    thresholds: { okMin: 40, okMax: 90, warnMin: 20, warnMax: 95 },
    suggestedMin: 0,
    suggestedMax: 100,
    decimals: 0,
  },
};

export const SENSOR_KEYS = Object.keys(SENSOR_DEFINITIONS);

export const TIME_RANGES = [
  { key: '1h', label: '1 uur', ms: 60 * 60 * 1000 },
  { key: '24h', label: '24 uur', ms: 24 * 60 * 60 * 1000 },
  { key: '7d', label: '7 dagen', ms: 7 * 24 * 60 * 60 * 1000 },
  { key: '30d', label: '30 dagen', ms: 30 * 24 * 60 * 60 * 1000 },
];

/**
 * Evaluates a numeric sensor reading against its configured thresholds (US-04 & US-06).
 */
export function evaluateReading(sensorKey, value) {
  const def = SENSOR_DEFINITIONS[sensorKey];
  if (!def || value === null || value === undefined || Number.isNaN(Number(value))) {
    return { status: 'Kritiek', direction: 'geen data' };
  }

  const { okMin, okMax, warnMin, warnMax } = def.thresholds;
  if (value >= okMin && value <= okMax) {
    return { status: 'OK', direction: null };
  }
  if (value < warnMin) {
    return { status: 'Kritiek', direction: 'te laag' };
  }
  if (value > warnMax) {
    return { status: 'Kritiek', direction: 'te hoog' };
  }
  if (value < okMin) {
    return { status: 'Waarschuwing', direction: 'te laag' };
  }
  return { status: 'Waarschuwing', direction: 'te hoog' };
}

/**
 * Calculates Min, Average, Max, and Latest statistics for a sensor series (US-03).
 */
export function computeSensorStats(sensorKey, series = []) {
  const def = SENSOR_DEFINITIONS[sensorKey];
  if (!def || series.length === 0) {
    return { min: null, avg: null, max: null, latest: null, latestAt: null };
  }

  const values = series.map((item) => item.value);
  const latestItem = series[series.length - 1];
  const sum = values.reduce((acc, v) => acc + v, 0);

  return {
    min: Number(Math.min(...values).toFixed(def.decimals)),
    avg: Number((sum / values.length).toFixed(def.decimals)),
    max: Number(Math.max(...values).toFixed(def.decimals)),
    latest: Number(latestItem.value.toFixed(def.decimals)),
    latestAt: latestItem.recordedAt,
  };
}
