export const calculateIrradiancePoint = (
  xReceiver: Float64Array,
  centerX: number,
  centerZ: number,
): Float64Array => {
  const irradiance = new Float64Array(xReceiver.length);

  for (let index = 0; index < xReceiver.length; index++) {
    const receiverX = xReceiver[index];
    const deltaX = receiverX - centerX;
    const deltaY = 0;
    const deltaZ = centerZ;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ);

    if (distance > 0) {
      irradiance[index] = (deltaZ / distance) / (distance * distance * Math.PI);
    }
  }

  return irradiance;
};
