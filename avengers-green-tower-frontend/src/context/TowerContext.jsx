import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SENSOR_DEFINITIONS,
  SENSOR_KEYS,
  TIME_RANGES,
  computeSensorStats,
  evaluateReading,
} from '../domain/sensorDomain.js';
import { createInitialTowerState, generateSimulatedReading } from '../services/seedGenerator.js';
import { storageRepository } from '../services/storageRepository.js';
import { fetchTtsStorageUplinks } from '../services/ttsStorageAdapter.js';
import { exportMeasurementsToCsv } from '../services/csvExporter.js';
import { useAuth } from '../auth/AuthContext.jsx';

const TowerContext = createContext(null);

export function TowerProvider({ children }) {
  const { username } = useAuth();
  const [towerState, setTowerState] = useState(() => {
    return storageRepository.load() || createInitialTowerState();
  });
  const [ttsStatus, setTtsStatus] = useState(null);

  // Persist changes automatically in localStorage
  useEffect(() => {
    storageRepository.save(towerState);
  }, [towerState]);

  // Optional live sync from The Things Stack Storage API if configured in .env
  const syncFromTts = useCallback(async () => {
    const enabled = import.meta.env.VITE_TTS_ENABLED === 'true';
    const apiKey = import.meta.env.VITE_TTS_API_KEY;
    if (!enabled || !apiKey) return;

    try {
      const incoming = await fetchTtsStorageUplinks({
        baseUrl: import.meta.env.VITE_TTS_BASE_URL || 'https://eu1.cloud.thethings.network',
        appId: import.meta.env.VITE_TTS_APP_ID,
        deviceId: import.meta.env.VITE_TTS_DEVICE_ID,
        apiKey,
        last: '24h',
      });

      setTowerState((prev) => {
        const merged = { ...prev.measurements };
        for (const key of SENSOR_KEYS) {
          if (incoming[key]?.length > 0) {
            merged[key] = incoming[key];
          }
        }
        return { ...prev, measurements: merged };
      });
      setTtsStatus({ type: 'success', text: 'Live gesynchroniseerd met The Things Stack' });
    } catch (err) {
      setTtsStatus({ type: 'warning', text: err.message });
    }
  }, []);

  useEffect(() => {
    syncFromTts();
  }, [syncFromTts]);

  // US-02: Toggle water pump with confirmation & automatic logbook registration
  const togglePump = useCallback(
    (nextIsOn) => {
      const actor = username || 'gebruiker 1';
      const nowIso = new Date().toISOString();

      setTowerState((prev) => {
        const target = typeof nextIsOn === 'boolean' ? nextIsOn : !prev.pump.isOn;
        const newLog = {
          id: Date.now(),
          eventType: 'Pompactie',
          description: target ? `Pomp aan (${actor})` : `Pomp uit (${actor})`,
          actor,
          sensorKey: null,
          createdAt: nowIso,
        };

        return {
          ...prev,
          pump: { isOn: target, updatedBy: actor, updatedAt: nowIso },
          eventLogs: [newLog, ...prev.eventLogs],
        };
      });
    },
    [username]
  );

  // Simulate incoming TTS reading (great for live demo & US-06 usability testing)
  const simulateReading = useCallback((forceAnomaly = false) => {
    setTowerState((prev) => {
      const nextTick = generateSimulatedReading(prev.measurements, forceAnomaly);
      const updatedMeasurements = { ...prev.measurements };
      const newLogs = [];

      for (const key of SENSOR_KEYS) {
        const def = SENSOR_DEFINITIONS[key];
        const point = nextTick[key];
        updatedMeasurements[key] = [...(prev.measurements[key] || []), point];

        const { status, direction } = evaluateReading(key, point.value);
        if (status !== 'OK') {
          newLogs.push({
            id: Date.now() + Math.random(),
            eventType: 'Melding',
            description: `${def.label} waarde buiten bereik: ${point.value} ${def.unit} (${direction}, grenswaarde ${def.thresholds.okMin} - ${def.thresholds.okMax} ${def.unit})`,
            actor: 'Systeem',
            sensorKey: key,
            createdAt: point.recordedAt,
          });
        }
      }

      return {
        ...prev,
        measurements: updatedMeasurements,
        eventLogs: [...newLogs, ...prev.eventLogs],
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    storageRepository.clear();
    setTowerState(createInitialTowerState());
  }, []);

  const exportCsv = useCallback(
    (range = '24h') => {
      exportMeasurementsToCsv(towerState.measurements, range);
    },
    [towerState.measurements]
  );

  // Derived view models for Dashboard (US-01, US-04, US-06)
  const dashboardSensors = useMemo(() => {
    return SENSOR_KEYS.map((key) => {
      const def = SENSOR_DEFINITIONS[key];
      const all = towerState.measurements[key] || [];
      const recent = all.slice(-12);
      const latest = recent[recent.length - 1] || null;
      const evaluation = evaluateReading(key, latest?.value);

      return {
        ...def,
        latest,
        status: evaluation.status,
        direction: evaluation.direction,
        series: recent,
      };
    });
  }, [towerState.measurements]);

  const activeAlerts = useMemo(() => {
    return dashboardSensors
      .filter((s) => s.status !== 'OK')
      .map((s) => ({
        sensorKey: s.key,
        label: s.label,
        value: s.latest?.value ?? null,
        unit: s.unit,
        status: s.status,
        direction: s.direction,
        thresholds: s.thresholds,
      }));
  }, [dashboardSensors]);

  const getSensorDetail = useCallback(
    (sensorKey, rangeKey = '24h') => {
      const def = SENSOR_DEFINITIONS[sensorKey];
      if (!def) return null;

      const rangeDef = TIME_RANGES.find((r) => r.key === rangeKey) || TIME_RANGES[1];
      const cutoff = Date.now() - rangeDef.ms;
      const history = (towerState.measurements[sensorKey] || []).filter(
        (pt) => new Date(pt.recordedAt).getTime() >= cutoff
      );

      const stats = computeSensorStats(sensorKey, history);
      const evaluation = evaluateReading(sensorKey, stats.latest);

      return {
        sensor: def,
        range: rangeKey,
        status: evaluation.status,
        direction: evaluation.direction,
        stats,
        history,
      };
    },
    [towerState.measurements]
  );

  const value = useMemo(
    () => ({
      sensors: dashboardSensors,
      activeAlerts,
      pump: towerState.pump,
      eventLogs: towerState.eventLogs,
      ttsStatus,
      togglePump,
      simulateReading,
      resetDemoData,
      exportCsv,
      getSensorDetail,
    }),
    [
      dashboardSensors,
      activeAlerts,
      towerState.pump,
      towerState.eventLogs,
      ttsStatus,
      togglePump,
      simulateReading,
      resetDemoData,
      exportCsv,
      getSensorDetail,
    ]
  );

  return <TowerContext.Provider value={value}>{children}</TowerContext.Provider>;
}

export function useTower() {
  const ctx = useContext(TowerContext);
  if (!ctx) throw new Error('useTower moet binnen TowerProvider worden gebruikt');
  return ctx;
}
