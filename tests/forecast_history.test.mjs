import test from 'node:test';
import assert from 'node:assert/strict';
import { selectTrustedForecastHistory } from '../src/services/forecast/historyPolicy.ts';

const HOUR_MS = 60 * 60 * 1000;
const now = Date.parse('2026-09-24T12:30:00Z');

function hourlyReadings(count, source = 'plc-s7-1200') {
  const first = Date.parse('2026-09-10T12:00:00Z');
  return Array.from({ length: count }, (_, index) => ({
    timestamp: new Date(first + index * HOUR_MS).toISOString(),
    power_kw: 0.5,
    source,
  }));
}

test('forecast accepts a fresh contiguous 337-hour PLC series', () => {
  const history = hourlyReadings(337);
  assert.equal(selectTrustedForecastHistory(history, now).length, 337);
});

test('forecast rejects mock, mixed, missing, stale and gapped history', () => {
  const base = hourlyReadings(337);
  for (const [index, change] of [
    [200, { source: 'mock' }],
    [200, { source: 'mixed_hourly_agg' }],
    [200, { power_kw: null }],
    [200, { power_kw: Number.NaN }],
    [200, { timestamp: new Date(Date.parse(base[200].timestamp) + HOUR_MS).toISOString() }],
  ]) {
    const history = base.map((item, i) => i === index ? { ...item, ...change } : item);
    assert.deepEqual(selectTrustedForecastHistory(history, now), []);
  }
  assert.deepEqual(selectTrustedForecastHistory(base, now + 3 * HOUR_MS), []);
});
