import { SENSOR_DEFINITIONS } from '../domain/sensorDomain.js';

/**
 * Single Responsibility (SRP):
 * Generates realistic 30-day vertical farming data (mint in hydrokorrels)
 * so every chart (1u, 24u, 7d, 30d), alert, and logbook works immediately.
 */
export function createInitialTowerState() {
  const now = Date.now();
  const timestamps = [];

  // 6-hour intervals across 30 days
  for (let i = 120; i >= 4; i--) {
    timestamps.push(now - i * 6 * 60 * 60 * 1000);
  }
  // Hourly intervals across last 24 hours
  for (let i = 23; i >= 1; i--) {
    timestamps.push(now - i * 60 * 60 * 1000);
  }
  // 5-minute intervals across last 1 hour
  for (let i = 11; i >= 0; i--) {
    timestamps.push(now - i * 5 * 60 * 1000);
  }

  const generators = {
    ph: (idx, total) => {
      if (idx === total - 1) return 5.38; // Slight low pH warning to demonstrate US-04 / US-06
      const wave = Math.sin(idx / 9) * 0.35 - (idx / total) * 0.12;
      return Number((6.05 + wave).toFixed(2));
    },
    temp_out: (idx) => Number((21.4 + Math.sin(idx / 6) * 2.3).toFixed(1)),
    temp_in: (idx) => Number((20.3 + Math.cos(idx / 8) * 1.5).toFixed(1)),
    light: (idx) => Math.max(250, Math.round(780 + Math.sin(idx / 4) * 340)),
    water_level: (idx, total) => {
      if (idx === total - 1) return 68;
      const level = 78 - ((idx % 24) * 1.3);
      return Math.max(25, Math.min(92, Math.round(level)));
    },
  };

  const measurements = {};
  for (const key of Object.keys(SENSOR_DEFINITIONS)) {
    measurements[key] = timestamps.map((ts, idx) => ({
      value: generators[key](idx, timestamps.length),
      recordedAt: new Date(ts).toISOString(),
    }));
  }

  const pump = {
    isOn: false,
    updatedBy: 'gebruiker 1',
    updatedAt: new Date(now - 25 * 60 * 1000).toISOString(),
  };

  const eventLogs = [
    {
      id: 1,
      eventType: 'Melding',
      description: 'pH waarde buiten bereik: 5.38 pH (te laag, grenswaarde 5.5 - 6.5 pH)',
      actor: 'Systeem',
      sensorKey: 'ph',
      createdAt: new Date(now - 2 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      eventType: 'Pompactie',
      description: 'Pomp uit (gebruiker 1)',
      actor: 'gebruiker 1',
      sensorKey: null,
      createdAt: new Date(now - 25 * 60 * 1000).toISOString(),
    },
    {
      id: 3,
      eventType: 'Pompactie',
      description: 'Pomp aan (gebruiker 1)',
      actor: 'gebruiker 1',
      sensorKey: null,
      createdAt: new Date(now - 55 * 60 * 1000).toISOString(),
    },
  ];

  return { measurements, pump, eventLogs };
}

/**
 * Generates one realistic new sensor tick (and optionally simulates an out-of-range reading).
 */
export function generateSimulatedReading(currentMeasurements, forceAnomaly = false) {
  const nowIso = new Date().toISOString();
  const next = {};

  for (const [key, def] of Object.entries(SENSOR_DEFINITIONS)) {
    const series = currentMeasurements[key] || [];
    const prev = series[series.length - 1]?.value ?? (def.thresholds.okMin + def.thresholds.okMax) / 2;

    let value;
    if (forceAnomaly && key === 'ph') {
      value = 4.85; // Kritiek (te laag)
    } else if (forceAnomaly && key === 'water_level') {
      value = 18; // Kritiek (te laag)
    } else {
      const mid = (def.thresholds.okMin + def.thresholds.okMax) / 2;
      const span = (def.thresholds.okMax - def.thresholds.okMin) * 0.25;
      const jitter = (Math.random() - 0.5) * span;
      const pulled = prev + (mid - prev) * 0.35 + jitter;
      value = Number(pulled.toFixed(def.decimals));
    }

    next[key] = { value, recordedAt: nowIso };
  }

  return next;
}
