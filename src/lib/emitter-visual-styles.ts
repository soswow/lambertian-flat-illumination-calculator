export type EmitterBarLineStyle = 'thick' | 'thin';

export const EMITTER_BAR_LINE_STYLE: Record<
  EmitterBarLineStyle,
  { topViewStrokeWidth: number; sceneLineWidth: number }
> = {
  thin: {
    topViewStrokeWidth: 0.25,
    sceneLineWidth: 0.75,
  },
  thick: {
    topViewStrokeWidth: 5,
    sceneLineWidth: 5,
  },
};
