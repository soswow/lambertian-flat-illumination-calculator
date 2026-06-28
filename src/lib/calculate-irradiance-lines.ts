const SIDE_VIEW_LINE_SAMPLES = 25;
const TOP_VIEW_LINE_SAMPLES = 100;

export const calculateIrradianceLinesSide = (
  xReceiver: Float64Array,
  centerX: number,
  centerZ: number,
  lineLength: number,
): Float64Array => {
  const irradiance = new Float64Array(xReceiver.length);
  const yPoints = new Float64Array(SIDE_VIEW_LINE_SAMPLES);

  for (let pointIndex = 0; pointIndex < SIDE_VIEW_LINE_SAMPLES; pointIndex++) {
    yPoints[pointIndex] =
      -lineLength / 2 + (pointIndex / (SIDE_VIEW_LINE_SAMPLES - 1)) * lineLength;
  }

  for (let receiverIndex = 0; receiverIndex < xReceiver.length; receiverIndex++) {
    const receiverX = xReceiver[receiverIndex];
    let sum = 0;

    for (let pointIndex = 0; pointIndex < SIDE_VIEW_LINE_SAMPLES; pointIndex++) {
      const sourceY = yPoints[pointIndex];
      const deltaX = receiverX - centerX;
      const deltaY = -sourceY;
      const deltaZ = centerZ;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ);

      if (distance > 0) {
        sum += (deltaZ / distance) / (distance * distance);
      }
    }

    irradiance[receiverIndex] = sum / (Math.PI * SIDE_VIEW_LINE_SAMPLES);
  }

  return irradiance;
};

export const calcTopDownLines = (
  centerX: number,
  centerZ: number,
  mirroredCenterX: number,
  mirroredCenterZ: number,
  receiverHalfWidth: number,
  lineLength: number,
  showBothEmitters: boolean,
  samplePoints = TOP_VIEW_LINE_SAMPLES,
): { x: Float64Array; y: Float64Array; values: Float64Array } => {
  const count = samplePoints * samplePoints;
  const x = new Float64Array(count);
  const y = new Float64Array(count);
  const values = new Float64Array(count);

  const yPoints = new Float64Array(samplePoints);
  for (let pointIndex = 0; pointIndex < samplePoints; pointIndex++) {
    yPoints[pointIndex] =
      -lineLength / 2 + (pointIndex / (samplePoints - 1)) * lineLength;
  }

  let index = 0;
  for (let row = 0; row < samplePoints; row++) {
    const sampleY =
      -receiverHalfWidth + (row / (samplePoints - 1)) * (2 * receiverHalfWidth);
    for (let column = 0; column < samplePoints; column++) {
      const sampleX =
        -receiverHalfWidth + (column / (samplePoints - 1)) * (2 * receiverHalfWidth);
      x[index] = sampleX;
      y[index] = sampleY;

      let total = 0;

      for (let linePointIndex = 0; linePointIndex < samplePoints; linePointIndex++) {
        const sourceY = yPoints[linePointIndex];
        const deltaX = sampleX - centerX;
        const deltaY = sampleY - sourceY;
        const deltaZ = centerZ;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ);

        if (distance > 0) {
          total += (deltaZ / distance) / (distance * distance);
        }
      }

      if (showBothEmitters) {
        for (let linePointIndex = 0; linePointIndex < samplePoints; linePointIndex++) {
          const sourceY = yPoints[linePointIndex];
          const deltaX = sampleX - mirroredCenterX;
          const deltaY = sampleY - sourceY;
          const deltaZ = mirroredCenterZ;
          const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ);

          if (distance > 0) {
            total += (deltaZ / distance) / (distance * distance);
          }
        }
      }

      values[index] = total / (Math.PI * samplePoints);
      index += 1;
    }
  }

  return { x, y, values };
};
