import type { EmitterCenter, PointSource, SourceMode } from '../types/simulation';

const degreesToRadians = (degrees: number): number => {
  return (degrees * Math.PI) / 180;
};

export const computeEmitterCenters = (
  angleDeg: number,
  distance: number,
): { primary: EmitterCenter; mirrored: EmitterCenter; referenceAngleDeg: number } => {
  const referenceAngleDeg = 90 + angleDeg;
  const referenceAngleRad = degreesToRadians(referenceAngleDeg);
  const xCenter = distance * Math.cos(referenceAngleRad);
  const zCenter = distance * Math.sin(referenceAngleRad);

  return {
    primary: { x: xCenter, z: zCenter },
    mirrored: { x: -xCenter, z: zCenter },
    referenceAngleDeg,
  };
};

export const buildFourPointSources = (
  primary: EmitterCenter,
  mirrored: EmitterCenter,
  lineLength: number,
  showBothEmitters: boolean,
): PointSource[] => {
  const yOffsets = [-lineLength / 2, lineLength / 2];
  const sources: PointSource[] = [];

  for (const yOffset of yOffsets) {
    sources.push({ x: primary.x, y: yOffset, z: primary.z });
  }

  if (showBothEmitters) {
    for (const yOffset of yOffsets) {
      sources.push({ x: mirrored.x, y: yOffset, z: mirrored.z });
    }
  }

  return sources;
};

export const buildTwoPointSources = (
  primary: EmitterCenter,
  mirrored: EmitterCenter,
  showBothEmitters: boolean,
): PointSource[] => {
  const sources: PointSource[] = [{ x: primary.x, y: 0, z: primary.z }];

  if (showBothEmitters) {
    sources.push({ x: mirrored.x, y: 0, z: mirrored.z });
  }

  return sources;
};

export const buildPointSourcesForMode = (
  sourceMode: SourceMode,
  primary: EmitterCenter,
  mirrored: EmitterCenter,
  lineLength: number,
  showBothEmitters: boolean,
): PointSource[] => {
  if (sourceMode === 'two-points') {
    return buildTwoPointSources(primary, mirrored, showBothEmitters);
  }

  return buildFourPointSources(primary, mirrored, lineLength, showBothEmitters);
};
