import { calcIrradiancePoints } from './calc-irradiance-points';
import { calculateIrradianceCorners } from './calculate-irradiance-corners';
import {
  calculateIrradianceLinesSide,
  calcTopDownLines,
} from './calculate-irradiance-lines';
import { calculateIrradiancePoint } from './calculate-irradiance-point';
import {
  buildPointSourcesForMode,
  computeEmitterCenters,
} from './emitter-geometry';
import type { IrradianceGrid, SimulationParams, SimulationResult } from '../types/simulation';

const SIDE_VIEW_SAMPLES = 100;
const TOP_VIEW_SAMPLES = 100;

const buildReceiverSamples = (receiverHalfWidth: number): Float64Array => {
  const samples = new Float64Array(SIDE_VIEW_SAMPLES);
  for (let index = 0; index < SIDE_VIEW_SAMPLES; index++) {
    samples[index] =
      -receiverHalfWidth + (index / (SIDE_VIEW_SAMPLES - 1)) * (2 * receiverHalfWidth);
  }
  return samples;
};

const findValueExtents = (...valueArrays: Float64Array[]): { min: number; max: number } => {
  let minValue = Number.POSITIVE_INFINITY;
  let maxValue = Number.NEGATIVE_INFINITY;

  for (const values of valueArrays) {
    for (let index = 0; index < values.length; index++) {
      minValue = Math.min(minValue, values[index]);
      maxValue = Math.max(maxValue, values[index]);
    }
  }

  return { min: minValue, max: maxValue };
};

const computeAutoDisplayScale = (values: Float64Array): { min: number; max: number } => {
  const { min: dataMin, max: dataMax } = findValueExtents(values);
  const span = dataMax - dataMin;
  const padding = (span > 0 ? span : dataMax > 0 ? dataMax : 1) * 0.1;

  return {
    min: dataMin - padding,
    max: dataMax + padding,
  };
};

const computeViewDisplayScale = (
  values: Float64Array,
  irradianceMin: number,
  autoScale: boolean,
  irradianceMax: number,
): { min: number; max: number } => {
  if (autoScale) {
    return computeAutoDisplayScale(values);
  }

  return { min: irradianceMin, max: irradianceMax };
};

const buildTopViewGrid = (
  x: Float64Array,
  y: Float64Array,
  values: Float64Array,
  displayScale: { min: number; max: number },
): IrradianceGrid => {
  return {
    x,
    y,
    values,
    samplePoints: TOP_VIEW_SAMPLES,
    min: displayScale.min,
    max: displayScale.max,
  };
};

const sumSideContributions = (
  xReceiver: Float64Array,
  primary: Float64Array,
  mirrored: Float64Array | null,
): Float64Array => {
  const sideIrradiance = new Float64Array(xReceiver.length);

  for (let index = 0; index < xReceiver.length; index++) {
    sideIrradiance[index] = primary[index] + (mirrored ? mirrored[index] : 0);
  }

  return sideIrradiance;
};

export const runSimulation = (params: SimulationParams): SimulationResult => {
  const { primary, mirrored, referenceAngleDeg } = computeEmitterCenters(
    params.angleDeg,
    params.distance,
  );

  const xReceiver = buildReceiverSamples(params.receiverHalfWidth);
  const pointSources = buildPointSourcesForMode(
    params.sourceMode,
    primary,
    mirrored,
    params.lineLength,
    params.showBothEmitters,
  );

  let sideIrradiance: Float64Array;

  if (params.sourceMode === 'four-points') {
    const primarySide = calculateIrradianceCorners(
      xReceiver,
      primary.x,
      primary.z,
      params.lineLength,
    );
    const mirroredSide = params.showBothEmitters
      ? calculateIrradianceCorners(xReceiver, mirrored.x, mirrored.z, params.lineLength)
      : null;
    sideIrradiance = sumSideContributions(xReceiver, primarySide, mirroredSide);
  } else if (params.sourceMode === 'light-bars') {
    const primarySide = calculateIrradianceLinesSide(
      xReceiver,
      primary.x,
      primary.z,
      params.lineLength,
    );
    const mirroredSide = params.showBothEmitters
      ? calculateIrradianceLinesSide(xReceiver, mirrored.x, mirrored.z, params.lineLength)
      : null;
    sideIrradiance = sumSideContributions(xReceiver, primarySide, mirroredSide);
  } else {
    const primarySide = calculateIrradiancePoint(xReceiver, primary.x, primary.z);
    const mirroredSide = params.showBothEmitters
      ? calculateIrradiancePoint(xReceiver, mirrored.x, mirrored.z)
      : null;
    sideIrradiance = sumSideContributions(xReceiver, primarySide, mirroredSide);
  }

  let topRaw: { x: Float64Array; y: Float64Array; values: Float64Array };

  if (params.sourceMode === 'light-bars') {
    topRaw = calcTopDownLines(
      primary.x,
      primary.z,
      mirrored.x,
      mirrored.z,
      params.receiverHalfWidth,
      params.lineLength,
      params.showBothEmitters,
      TOP_VIEW_SAMPLES,
    );
  } else {
    topRaw = calcIrradiancePoints(
      pointSources,
      params.receiverHalfWidth,
      TOP_VIEW_SAMPLES,
    );
  }

  const sideDisplayScale = computeViewDisplayScale(
    sideIrradiance,
    params.irradianceMin,
    params.autoScale,
    params.irradianceMax,
  );

  const topDisplayScale = computeViewDisplayScale(
    topRaw.values,
    params.irradianceMin,
    params.autoScale,
    params.irradianceMax,
  );

  const topView = buildTopViewGrid(topRaw.x, topRaw.y, topRaw.values, topDisplayScale);

  const topExtents = findValueExtents(topRaw.values);

  const contrastRatioPercent =
    topExtents.max > 0
      ? ((topExtents.max - topExtents.min) / topExtents.max) * 100
      : 0;
  const topViewDiff = params.autoScale
    ? topDisplayScale.max - topDisplayScale.min
    : params.irradianceMax - params.irradianceMin;

  return {
    primaryCenter: primary,
    mirroredCenter: mirrored,
    referenceAngleDeg,
    pointSources,
    sideView: {
      xReceiver,
      irradiance: sideIrradiance,
      min: sideDisplayScale.min,
      max: sideDisplayScale.max,
    },
    topView,
    contrastRatioPercent,
    topViewDiff,
  };
};
