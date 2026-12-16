import { SENSOR_KEYS } from '../domain/sensorDomain.js';

/**
 * Optional The Things Stack (TTS) Storage Integration Adapter (SRP + LSP):
 * Fetches stored uplinks directly from TTS Storage API when VITE_TTS_ENABLED=true.
 */
export async function fetchTtsStorageUplinks({ baseUrl, appId, deviceId, apiKey, last = '24h' }) {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const url = `${cleanBase}/api/v3/as/applications/${encodeURIComponent(
    appId
  )}/devices/${encodeURIComponent(deviceId)}/packages/storage/uplink_message?last=${encodeURIComponent(last)}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'text/event-stream',
    },
  });

  if (!response.ok) {
    throw new Error(`TTS Storage API fout (${response.status})`);
  }

  const text = await response.text();
  const grouped = Object.fromEntries(SENSOR_KEYS.map((k) => [k, []]));

  const fieldMap = {
    ph: ['ph', 'pH', 'analog_in_2'],
    temp_out: ['temp_out', 'temperature_out', 'temperature_3'],
    temp_in: ['temp_in', 'temperature_in', 'temperature_4'],
    light: ['light', 'illuminance', 'illuminance_5'],
    water_level: ['water_level', 'waterLevel', 'analog_in_6', 'relative_humidity_6'],
  };

  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed = JSON.parse(trimmed);
      const result = parsed.result || parsed;
      const decoded = result?.uplink_message?.decoded_payload || {};
      const recordedAt = result?.received_at || new Date().toISOString();

      for (const [sensorKey, aliases] of Object.entries(fieldMap)) {
        for (const alias of aliases) {
          if (decoded[alias] !== undefined && !Number.isNaN(Number(decoded[alias]))) {
            grouped[sensorKey].push({
              value: Number(decoded[alias]),
              recordedAt,
            });
            break;
          }
        }
      }
    } catch {
      // Skip malformed NDJSON lines
    }
  }

  return grouped;
}
