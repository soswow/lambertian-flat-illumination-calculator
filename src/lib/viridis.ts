// Approximate matplotlib viridis colormap (256 steps).
const VIRIDIS_STOPS: Array<[number, number, number]> = [
  [68, 1, 84],
  [59, 82, 139],
  [33, 145, 140],
  [94, 201, 98],
  [253, 231, 37],
];

const interpolateChannel = (value: number, channelIndex: 0 | 1 | 2): number => {
  const scaled = value * (VIRIDIS_STOPS.length - 1);
  const lowerIndex = Math.floor(scaled);
  const upperIndex = Math.min(lowerIndex + 1, VIRIDIS_STOPS.length - 1);
  const fraction = scaled - lowerIndex;
  const lower = VIRIDIS_STOPS[lowerIndex][channelIndex];
  const upper = VIRIDIS_STOPS[upperIndex][channelIndex];
  return Math.round(lower + (upper - lower) * fraction);
};

export const viridisColor = (normalizedValue: number): string => {
  const clamped = Math.max(0, Math.min(1, normalizedValue));
  const red = interpolateChannel(clamped, 0);
  const green = interpolateChannel(clamped, 1);
  const blue = interpolateChannel(clamped, 2);
  return `rgb(${red}, ${green}, ${blue})`;
};

export const viridisRgb = (normalizedValue: number): [number, number, number] => {
  const clamped = Math.max(0, Math.min(1, normalizedValue));
  return [
    interpolateChannel(clamped, 0),
    interpolateChannel(clamped, 1),
    interpolateChannel(clamped, 2),
  ];
};
