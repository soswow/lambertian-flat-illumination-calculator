import {
  FOUR_POINTS_DEFAULTS,
  LINE_LENGTH_MAX,
  MODE_DEFAULTS,
  type SimulationParams,
  type SourceMode,
} from '../types/simulation';

const STORAGE_KEY = 'lambertian-simulation-params';

const SOURCE_MODES: SourceMode[] = ['four-points', 'light-bars', 'two-points'];

const isSourceMode = (value: unknown): value is SourceMode => {
  return typeof value === 'string' && SOURCE_MODES.includes(value as SourceMode);
};

const clampNumber = (value: unknown, fallback: number, min: number, max: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
};

const parseBoolean = (value: unknown, fallback: boolean): boolean => {
  return typeof value === 'boolean' ? value : fallback;
};

const parseSimulationParams = (value: unknown): SimulationParams => {
  if (!value || typeof value !== 'object') {
    return FOUR_POINTS_DEFAULTS;
  }

  const record = value as Record<string, unknown>;
  const sourceMode = isSourceMode(record.sourceMode)
    ? record.sourceMode
    : FOUR_POINTS_DEFAULTS.sourceMode;
  const defaults = MODE_DEFAULTS[sourceMode];
  const lineLengthMax = LINE_LENGTH_MAX[sourceMode] ?? defaults.lineLength;

  return {
    sourceMode,
    angleDeg: clampNumber(record.angleDeg, defaults.angleDeg, -90, 90),
    receiverHalfWidth: clampNumber(record.receiverHalfWidth, defaults.receiverHalfWidth, 0.1, 2),
    distance: clampNumber(record.distance, defaults.distance, 0.5, 8),
    xyScale: clampNumber(record.xyScale, defaults.xyScale, 0.1, 10),
    irradianceMax: clampNumber(record.irradianceMax, defaults.irradianceMax, 0.01, 1),
    irradianceMin: clampNumber(record.irradianceMin, defaults.irradianceMin, 0, 0.15),
    lineLength: clampNumber(record.lineLength, defaults.lineLength, 0, lineLengthMax),
    showLegend: parseBoolean(record.showLegend, defaults.showLegend),
    showBothEmitters: parseBoolean(record.showBothEmitters, defaults.showBothEmitters),
    autoScale: parseBoolean(record.autoScale, defaults.autoScale),
  };
};

export const loadSimulationParams = (): SimulationParams => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return FOUR_POINTS_DEFAULTS;
    }

    return parseSimulationParams(JSON.parse(raw) as unknown);
  } catch {
    return FOUR_POINTS_DEFAULTS;
  }
};

export const saveSimulationParams = (params: SimulationParams): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  } catch {
    // Ignore quota errors and private browsing restrictions.
  }
};
