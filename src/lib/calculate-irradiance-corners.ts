export const calculateIrradianceCorners = (
  xReceiver: Float64Array,
  centerX: number,
  centerZ: number,
  lineLength: number,
): Float64Array => {
  const y1 = -lineLength / 2;
  const y2 = lineLength / 2;
  const irradiance = new Float64Array(xReceiver.length);

  for (let index = 0; index < xReceiver.length; index++) {
    const receiverX = xReceiver[index];
    let total = 0;

    for (const sourceY of [y1, y2]) {
      const deltaX = receiverX - centerX;
      const deltaY = sourceY;
      const deltaZ = centerZ;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ);

      if (distance > 0) {
        total += (deltaZ / distance) / (distance * distance);
      }
    }

    irradiance[index] = total / (2 * Math.PI);
  }

  return irradiance;
};
