import type { PointSource } from '../types/simulation';

export const calcIrradiancePoints = (
  pointSources: PointSource[],
  receiverHalfWidth: number,
  samplePoints = 100,
): { x: Float64Array; y: Float64Array; values: Float64Array } => {
  const count = samplePoints * samplePoints;
  const x = new Float64Array(count);
  const y = new Float64Array(count);
  const values = new Float64Array(count);

  let index = 0;
  for (let row = 0; row < samplePoints; row++) {
    const sampleY =
      -receiverHalfWidth + (row / (samplePoints - 1)) * (2 * receiverHalfWidth);
    for (let column = 0; column < samplePoints; column++) {
      const sampleX =
        -receiverHalfWidth + (column / (samplePoints - 1)) * (2 * receiverHalfWidth);
      x[index] = sampleX;
      y[index] = sampleY;

      let irradiance = 0;
      for (const source of pointSources) {
        const intensity = source.intensity ?? 1;
        const deltaX = sampleX - source.x;
        const deltaY = sampleY - source.y;
        const deltaZ = source.z;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ);

        if (distance > 0) {
          irradiance += (intensity * (deltaZ / distance)) / (distance * distance);
        }
      }

      values[index] = irradiance / Math.PI;
      index += 1;
    }
  }

  return { x, y, values };
};
