export type SourceMode = 'four-points' | 'light-bars' | 'two-points';

export interface SimulationParams {
  sourceMode: SourceMode;
  angleDeg: number;
  receiverHalfWidth: number;
  distance: number;
  xyScale: number;
  irradianceMax: number;
  irradianceMin: number;
  lineLength: number;
  showLegend: boolean;
  showBothEmitters: boolean;
  autoScale: boolean;
}

export interface EmitterCenter {
  x: number;
  z: number;
}

export interface PointSource {
  x: number;
  y: number;
  z: number;
  intensity?: number;
}

export interface IrradianceGrid {
  x: Float64Array;
  y: Float64Array;
  values: Float64Array;
  samplePoints: number;
  min: number;
  max: number;
}

export interface SideViewIrradiance {
  xReceiver: Float64Array;
  irradiance: Float64Array;
  min: number;
  max: number;
}

export interface SimulationResult {
  primaryCenter: EmitterCenter;
  mirroredCenter: EmitterCenter;
  referenceAngleDeg: number;
  pointSources: PointSource[];
  sideView: SideViewIrradiance;
  topView: IrradianceGrid;
  contrastRatioPercent: number;
  topViewDiff: number;
}

export const FOUR_POINTS_DEFAULTS: SimulationParams = {
  sourceMode: 'four-points',
  angleDeg: -30,
  receiverHalfWidth: 1.0,
  distance: 4.0,
  xyScale: 3.5,
  irradianceMax: 0.039,
  irradianceMin: 0.031,
  lineLength: 4,
  showLegend: false,
  showBothEmitters: true,
  autoScale: true,
};

export const LIGHT_BARS_DEFAULTS: SimulationParams = {
  sourceMode: 'light-bars',
  angleDeg: -27.5,
  receiverHalfWidth: 1.0,
  distance: 4.0,
  xyScale: 3.5,
  irradianceMax: 0.039,
  irradianceMin: 0.031,
  lineLength: 0.5,
  showLegend: false,
  showBothEmitters: true,
  autoScale: false,
};

export const TWO_POINTS_DEFAULTS: SimulationParams = {
  sourceMode: 'two-points',
  angleDeg: -30,
  receiverHalfWidth: 1.0,
  distance: 4.0,
  xyScale: 3.5,
  irradianceMax: 0.039,
  irradianceMin: 0.031,
  lineLength: 0,
  showLegend: false,
  showBothEmitters: true,
  autoScale: true,
};

export const MODE_DEFAULTS: Record<SourceMode, SimulationParams> = {
  'four-points': FOUR_POINTS_DEFAULTS,
  'light-bars': LIGHT_BARS_DEFAULTS,
  'two-points': TWO_POINTS_DEFAULTS,
};

/** Single default used on first load, reset, and as fallback when parsing localStorage. */
export const DEFAULT_SIMULATION_PARAMS: SimulationParams = {
  ...FOUR_POINTS_DEFAULTS,
  autoScale: true,
};

export const LINE_LENGTH_SLIDER_MAX = 6;
