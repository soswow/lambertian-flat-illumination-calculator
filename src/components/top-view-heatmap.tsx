import { useEffect, useRef } from 'react';
import { viridisColor } from '../lib/viridis';
import { EMITTER_BAR_LINE_STYLE } from '../lib/emitter-visual-styles';
import type { IrradianceGrid, SimulationParams, SourceMode } from '../types/simulation';
import { ColorBar, ColorBarLabels, HeatmapFit, HeatmapSquare, ViewBody } from './layout-styles';

interface TopViewHeatmapProps {
  grid: IrradianceGrid;
  params: SimulationParams;
  title: string;
}

export const TopViewHeatmap = ({ grid, params, title }: TopViewHeatmapProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    const size = grid.samplePoints;
    const imageData = context.createImageData(size, size);
    const range = grid.max - grid.min || 1;

    for (let row = 0; row < size; row++) {
      for (let column = 0; column < size; column++) {
        const index = row * size + column;
        const normalized = (grid.values[index] - grid.min) / range;
        const color = viridisColor(normalized);
        const match = color.match(/\d+/g);
        if (!match) {
          continue;
        }

        const pixelIndex = index * 4;
        imageData.data[pixelIndex] = Number(match[0]);
        imageData.data[pixelIndex + 1] = Number(match[1]);
        imageData.data[pixelIndex + 2] = Number(match[2]);
        imageData.data[pixelIndex + 3] = 255;
      }
    }

    context.putImageData(imageData, 0, 0);
  }, [grid]);

  return (
    <ViewBody>
      <HeatmapFit>
        <HeatmapSquare>
          <canvas
            ref={canvasRef}
            width={grid.samplePoints}
            height={grid.samplePoints}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              imageRendering: 'pixelated',
            }}
            aria-label={title}
          />
          <TopViewOverlay params={params} />
        </HeatmapSquare>
      </HeatmapFit>
      <ColorBar />
      <ColorBarLabels>
        <span>{grid.max.toFixed(6)}</span>
        <span>{grid.min.toFixed(6)}</span>
      </ColorBarLabels>
    </ViewBody>
  );
};

interface TopViewOverlayProps {
  params: SimulationParams;
}

const TopViewOverlay = ({ params }: TopViewOverlayProps) => {
  const halfWidth = params.receiverHalfWidth;
  const margin = 1.2;

  const toPercentX = (value: number) => {
    return ((value / (halfWidth * margin) + 1) / 2) * 100;
  };

  const toPercentY = (value: number) => {
    return ((1 - value / (halfWidth * margin)) / 2) * 100;
  };

  const corners = [
    [-halfWidth, -halfWidth],
    [halfWidth, -halfWidth],
    [halfWidth, halfWidth],
    [-halfWidth, halfWidth],
    [-halfWidth, -halfWidth],
  ];

  const receiverPath = corners
    .map(([xValue, yValue], index) => {
      const command = index === 0 ? 'M' : 'L';
      return `${command} ${toPercentX(xValue)} ${toPercentY(yValue)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      <path
        d={receiverPath}
        fill="none"
        stroke="#4da3ff"
        strokeWidth="0.6"
        vectorEffect="non-scaling-stroke"
      />
      <EmitterOverlay sourceMode={params.sourceMode} params={params} toPercentX={toPercentX} toPercentY={toPercentY} />
    </svg>
  );
};

interface EmitterOverlayProps {
  sourceMode: SourceMode;
  params: SimulationParams;
  toPercentX: (value: number) => number;
  toPercentY: (value: number) => number;
}

const EmitterOverlay = ({
  sourceMode,
  params,
  toPercentX,
  toPercentY,
}: EmitterOverlayProps) => {
  const { lineLength, showBothEmitters } = params;
  const halfLine = lineLength / 2;

  // Centers are computed in parent simulation; we derive X from angle/distance for overlay only.
  const refAngleRad = ((90 + params.angleDeg) * Math.PI) / 180;
  const centerX = params.distance * Math.cos(refAngleRad);
  const mirroredX = -centerX;

  const renderBarLine = (xPosition: number, key: string, style: 'thick' | 'thin') => {
    return (
      <line
        key={key}
        x1={toPercentX(xPosition)}
        y1={toPercentY(-halfLine)}
        x2={toPercentX(xPosition)}
        y2={toPercentY(halfLine)}
        stroke="#ff5c5c"
        strokeWidth={EMITTER_BAR_LINE_STYLE[style].topViewStrokeWidth}
        vectorEffect="non-scaling-stroke"
      />
    );
  };

  const renderCenterPoint = (xPosition: number, key: string) => {
    return (
      <circle
        key={key}
        cx={toPercentX(xPosition)}
        cy={toPercentY(0)}
        r="1.2"
        fill="#ff5c5c"
      />
    );
  };

  const renderEndPoints = (xPosition: number, keyPrefix: string) => {
    return [-halfLine, halfLine].map((yPosition, index) => {
      return (
        <circle
          key={`${keyPrefix}-${index}`}
          cx={toPercentX(xPosition)}
          cy={toPercentY(yPosition)}
          r="1.2"
          fill="#ff5c5c"
        />
      );
    });
  };

  return (
    <>
      {sourceMode === 'light-bars' ? (
        <>
          {renderBarLine(centerX, 'primary-line', 'thick')}
          {showBothEmitters ? renderBarLine(mirroredX, 'mirrored-line', 'thick') : null}
        </>
      ) : null}
      {sourceMode === 'four-points' ? (
        <>
          {renderBarLine(centerX, 'primary-bar', 'thin')}
          {showBothEmitters ? renderBarLine(mirroredX, 'mirrored-bar', 'thin') : null}
          {renderEndPoints(centerX, 'primary-point')}
          {showBothEmitters ? renderEndPoints(mirroredX, 'mirrored-point') : null}
        </>
      ) : null}
      {sourceMode === 'two-points' ? (
        <>
          {renderCenterPoint(centerX, 'primary-center')}
          {showBothEmitters ? renderCenterPoint(mirroredX, 'mirrored-center') : null}
        </>
      ) : null}
    </>
  );
};
