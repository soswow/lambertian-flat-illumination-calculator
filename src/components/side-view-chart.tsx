import { emitterLegendLabel } from '../lib/source-mode';
import type { SimulationParams, SimulationResult } from '../types/simulation';
import { LegendBox, LegendSwatch, ViewBody } from './layout-styles';

interface SideViewChartProps {
  result: SimulationResult;
  params: SimulationParams;
}

const CHART_WIDTH = 640;
const CHART_HEIGHT = 360;
const MARGIN = { top: 24, right: 72, bottom: 36, left: 48 };

export const SideViewChart = ({ result, params }: SideViewChartProps) => {
  const plotWidth = CHART_WIDTH - MARGIN.left - MARGIN.right;
  const plotHeight = CHART_HEIGHT - MARGIN.top - MARGIN.bottom;

  const xSpan = 5 / params.xyScale;
  const zMax = 5 / params.xyScale;

  const mapX = (value: number) => {
    return MARGIN.left + ((value + xSpan / 2) / xSpan) * plotWidth;
  };

  const mapZ = (value: number) => {
    return MARGIN.top + plotHeight - (value / zMax) * plotHeight;
  };

  const mapIrradiance = (value: number) => {
    const range = result.sideView.max - result.sideView.min || 1;
    const normalized = (value - result.sideView.min) / range;
    return MARGIN.top + plotHeight - normalized * plotHeight;
  };

  const receiverPath = Array.from(result.sideView.xReceiver)
    .map((xValue, index) => {
      const command = index === 0 ? 'M' : 'L';
      return `${command} ${mapX(xValue)} ${mapZ(0)}`;
    })
    .join(' ');

  const irradiancePath = Array.from(result.sideView.xReceiver)
    .map((xValue, index) => {
      const command = index === 0 ? 'M' : 'L';
      return `${command} ${mapX(xValue)} ${mapIrradiance(result.sideView.irradiance[index])}`;
    })
    .join(' ');

  const { primaryCenter, mirroredCenter } = result;

  const showEndMarkers = params.sourceMode === 'four-points';
  const endMarkerCount = showEndMarkers ? 2 : 0;

  return (
    <ViewBody>
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Side view of receiver and irradiance"
      >
        <rect
          x={MARGIN.left}
          y={MARGIN.top}
          width={plotWidth}
          height={plotHeight}
          fill="#0c1016"
          stroke="#2a3441"
        />

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const yPosition = MARGIN.top + plotHeight * (1 - fraction);
          return (
            <line
              key={`grid-${fraction}`}
              x1={MARGIN.left}
              y1={yPosition}
              x2={MARGIN.left + plotWidth}
              y2={yPosition}
              stroke="#1e2833"
              strokeDasharray="4 4"
            />
          );
        })}

        <path d={receiverPath} fill="none" stroke="#4da3ff" strokeWidth="3" />
        <path d={irradiancePath} fill="none" stroke="#4ade80" strokeWidth="2" opacity="0.85" />

        <line
          x1={mapX(0)}
          y1={mapZ(0)}
          x2={mapX(primaryCenter.x)}
          y2={mapZ(primaryCenter.z)}
          stroke="#888"
          strokeDasharray="6 4"
        />
        {params.showBothEmitters ? (
          <line
            x1={mapX(0)}
            y1={mapZ(0)}
            x2={mapX(mirroredCenter.x)}
            y2={mapZ(mirroredCenter.z)}
            stroke="#888"
            strokeDasharray="6 4"
          />
        ) : null}

        <circle cx={mapX(0)} cy={mapZ(0)} r="5" fill="#4da3ff" />
        <circle cx={mapX(primaryCenter.x)} cy={mapZ(primaryCenter.z)} r="5" fill="#ff5c5c" />
        {params.showBothEmitters ? (
          <circle cx={mapX(mirroredCenter.x)} cy={mapZ(mirroredCenter.z)} r="5" fill="#ff5c5c" />
        ) : null}

        {showEndMarkers
          ? Array.from({ length: endMarkerCount }).map((_, offsetIndex) => {
              return (
                <circle
                  key={`primary-${offsetIndex}`}
                  cx={mapX(primaryCenter.x)}
                  cy={mapZ(primaryCenter.z)}
                  r="4"
                  fill="#ff8888"
                />
              );
            })
          : null}

        <text x={MARGIN.left + plotWidth / 2} y={CHART_HEIGHT - 8} fill="#9aa8b8" fontSize="12" textAnchor="middle">
          X
        </text>
        <text
          x={16}
          y={MARGIN.top + plotHeight / 2}
          fill="#9aa8b8"
          fontSize="12"
          textAnchor="middle"
          transform={`rotate(-90 16 ${MARGIN.top + plotHeight / 2})`}
        >
          Z
        </text>
        <text
          x={CHART_WIDTH - 8}
          y={MARGIN.top + plotHeight / 2}
          fill="#4ade80"
          fontSize="11"
          textAnchor="middle"
          transform={`rotate(90 ${CHART_WIDTH - 8} ${MARGIN.top + plotHeight / 2})`}
        >
          Irradiance
        </text>

        {/* Irradiance axis ticks */}
        <text x={CHART_WIDTH - MARGIN.right + 6} y={MARGIN.top + 4} fill="#4ade80" fontSize="10">
          {result.sideView.max.toFixed(6)}
        </text>
        <text x={CHART_WIDTH - MARGIN.right + 6} y={MARGIN.top + plotHeight} fill="#4ade80" fontSize="10">
          {result.sideView.min.toFixed(6)}
        </text>
      </svg>

      {params.showLegend ? (
        <LegendBox>
          <div>
            <LegendSwatch color="#4da3ff" />
            Receiver surface
          </div>
          <div>
            <LegendSwatch color="#ff5c5c" />
            {emitterLegendLabel(params.sourceMode)}
          </div>
          <div>
            <LegendSwatch color="#888" />
            Reference line ({result.referenceAngleDeg.toFixed(1)}°)
          </div>
          <div>
            <LegendSwatch color="#4ade80" />
            Irradiance
          </div>
        </LegendBox>
      ) : null}
    </ViewBody>
  );
};
