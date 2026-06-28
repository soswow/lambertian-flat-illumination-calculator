import {
  DEFAULT_SIMULATION_PARAMS,
  LINE_LENGTH_SLIDER_MAX,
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

const parseAutoScale = (value: unknown): boolean => {
  if (value === undefined) {
    return true;
  }

  return typeof value === 'boolean' ? value : true;
};

const parseSimulationParams = (value: unknown): SimulationParams => {
  if (!value || typeof value !== 'object') {
    return DEFAULT_SIMULATION_PARAMS;
  }

  const record = value as Record<string, unknown>;
  const sourceMode = isSourceMode(record.sourceMode)
    ? record.sourceMode
    : DEFAULT_SIMULATION_PARAMS.sourceMode;

  return {
    sourceMode,
    angleDeg: clampNumber(record.angleDeg, DEFAULT_SIMULATION_PARAMS.angleDeg, -90, 90),
    receiverHalfWidth: clampNumber(
      record.receiverHalfWidth,
      DEFAULT_SIMULATION_PARAMS.receiverHalfWidth,
      0.1,
      2,
    ),
    distance: clampNumber(record.distance, DEFAULT_SIMULATION_PARAMS.distance, 0.5, 8),
    xyScale: clampNumber(record.xyScale, DEFAULT_SIMULATION_PARAMS.xyScale, 0.1, 10),
    irradianceMax: clampNumber(
      record.irradianceMax,
      DEFAULT_SIMULATION_PARAMS.irradianceMax,
      0.01,
      1,
    ),
    irradianceMin: clampNumber(
      record.irradianceMin,
      DEFAULT_SIMULATION_PARAMS.irradianceMin,
      0,
      0.15,
    ),
    lineLength: clampNumber(
      record.lineLength,
      DEFAULT_SIMULATION_PARAMS.lineLength,
      0,
      LINE_LENGTH_SLIDER_MAX,
    ),
    showLegend: parseBoolean(record.showLegend, DEFAULT_SIMULATION_PARAMS.showLegend),
    showBothEmitters: parseBoolean(
      record.showBothEmitters,
      DEFAULT_SIMULATION_PARAMS.showBothEmitters,
    ),
    autoScale: parseAutoScale(record.autoScale),
  };
};

export const loadSimulationParams = (): SimulationParams => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return DEFAULT_SIMULATION_PARAMS;
    }

    return parseSimulationParams(JSON.parse(raw) as unknown);
  } catch {
    return DEFAULT_SIMULATION_PARAMS;
  }
};

export const saveSimulationParams = (params: SimulationParams): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  } catch {
    // Ignore quota errors and private browsing restrictions.
  }
};
