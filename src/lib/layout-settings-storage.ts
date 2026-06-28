import { DEFAULT_LAYOUT_SETTINGS, type LayoutSettings } from '../types/layout-settings';

const STORAGE_KEY = 'lambertian-layout-settings';

const SIDE_WIDTH_MIN = 0.15;
const SIDE_WIDTH_MAX = 0.85;
const TOP_HEIGHT_MIN = 0.2;
const TOP_HEIGHT_MAX = 0.8;

const clampRatio = (value: unknown, fallback: number, min: number, max: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, value));
};

const parseLayoutSettings = (value: unknown): LayoutSettings => {
  if (!value || typeof value !== 'object') {
    return DEFAULT_LAYOUT_SETTINGS;
  }

  const record = value as Record<string, unknown>;

  return {
    sideViewWidthRatio: clampRatio(
      record.sideViewWidthRatio,
      DEFAULT_LAYOUT_SETTINGS.sideViewWidthRatio,
      SIDE_WIDTH_MIN,
      SIDE_WIDTH_MAX,
    ),
    topRowHeightRatio: clampRatio(
      record.topRowHeightRatio,
      DEFAULT_LAYOUT_SETTINGS.topRowHeightRatio,
      TOP_HEIGHT_MIN,
      TOP_HEIGHT_MAX,
    ),
  };
};

export const loadLayoutSettings = (): LayoutSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_LAYOUT_SETTINGS;
    }

    return parseLayoutSettings(JSON.parse(raw) as unknown);
  } catch {
    return DEFAULT_LAYOUT_SETTINGS;
  }
};

export const saveLayoutSettings = (settings: LayoutSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors and private browsing restrictions.
  }
};

export const LAYOUT_RATIO_LIMITS = {
  sideViewWidthRatio: { min: SIDE_WIDTH_MIN, max: SIDE_WIDTH_MAX },
  topRowHeightRatio: { min: TOP_HEIGHT_MIN, max: TOP_HEIGHT_MAX },
} as const;
