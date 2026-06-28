import type { SourceMode } from '../types/simulation';

export const SOURCE_MODE_LABELS: Record<SourceMode, string> = {
  'four-points': '4 point sources',
  'light-bars': '2 light bars',
  'two-points': '2 point sources',
};

export const usesLineLength = (sourceMode: SourceMode): boolean => {
  return sourceMode === 'four-points' || sourceMode === 'light-bars';
};

export const usesPointMarkers = (sourceMode: SourceMode): boolean => {
  return sourceMode === 'four-points' || sourceMode === 'two-points';
};

export const formatTopViewTitle = (
  contrastRatioPercent: number,
  topViewDiff: number,
): string => {
  return `Top view (contrast ratio: ${contrastRatioPercent.toFixed(6)}%, diff: ${topViewDiff.toFixed(6)})`;
};

export const emitterLegendLabel = (sourceMode: SourceMode): string => {
  return SOURCE_MODE_LABELS[sourceMode];
};
