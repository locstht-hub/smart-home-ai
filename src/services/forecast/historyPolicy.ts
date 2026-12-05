import type { PowerReading } from '../../types/smartHomeServer';

const HOUR_MS = 60 * 60 * 1000;
const MIN_HISTORY_HOURS = 337;
const MAX_SAMPLE_AGE_MS = 2 * HOUR_MS;

/** Return only the newest uninterrupted PLC history suitable for inference. */
export function selectTrustedForecastHistory(
    history?: PowerReading[],
    nowMs = Date.now(),
): PowerReading[] {
    if (!history?.length) return [];

    const sorted = [...history].sort(
        (left, right) => Date.parse(left.timestamp) - Date.parse(right.timestamp),
    );
    const lastTime = Date.parse(sorted[sorted.length - 1].timestamp);
    if (!Number.isFinite(lastTime) || lastTime > nowMs + 5 * 60_000 || nowMs - lastTime > MAX_SAMPLE_AGE_MS) {
        return [];
    }

    let previousTime: number | null = null;
    let start = sorted.length;
    for (let index = sorted.length - 1; index >= 0; index -= 1) {
        const reading = sorted[index];
        const time = Date.parse(reading.timestamp);
        if (
            reading.source !== 'plc-s7-1200'
            || !Number.isFinite(time)
            || typeof reading.power_kw !== 'number'
            || !Number.isFinite(reading.power_kw)
            || reading.power_kw < 0
            || (previousTime !== null && previousTime - time !== HOUR_MS)
        ) {
            break;
        }
        start = index;
        previousTime = time;
    }

    const trusted = sorted.slice(start);
    return trusted.length >= MIN_HISTORY_HOURS ? trusted : [];
}
