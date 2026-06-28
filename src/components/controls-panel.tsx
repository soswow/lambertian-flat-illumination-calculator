import { useCallback } from 'react';
import { SOURCE_MODE_LABELS, usesLineLength } from '../lib/source-mode';
import type { SimulationParams, SourceMode } from '../types/simulation';
import {
  DEFAULT_SIMULATION_PARAMS,
  LINE_LENGTH_SLIDER_MAX,
} from '../types/simulation';
import {
  CheckboxRow,
  ControlGroup,
  ControlsPanelRoot,
  ModeToggle,
  ResetButton,
} from './layout-styles';

interface ControlsPanelProps {
  params: SimulationParams;
  computedIrradianceRange: { min: number; max: number };
  onChange: (next: SimulationParams) => void;
}

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  format?: (value: number) => string;
  onChange: (value: number) => void;
}

const SliderControl = ({
  label,
  value,
  min,
  max,
  step,
  disabled = false,
  format = (next) => next.toFixed(2),
  onChange,
}: SliderControlProps) => {
  return (
    <ControlGroup>
      <label>
        <span>{label}</span>
        <span>{format(value)}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
      />
    </ControlGroup>
  );
};

const SOURCE_MODES: SourceMode[] = ['four-points', 'light-bars', 'two-points'];

export const ControlsPanel = ({
  params,
  computedIrradianceRange,
  onChange,
}: ControlsPanelProps) => {
  const patch = useCallback(
    (partial: Partial<SimulationParams>) => {
      onChange({ ...params, ...partial });
    },
    [onChange, params],
  );

  const setMode = (sourceMode: SourceMode) => {
    patch({ sourceMode });
  };

  const reset = () => {
    onChange(DEFAULT_SIMULATION_PARAMS);
  };

  const lineLengthEnabled = usesLineLength(params.sourceMode);
  const irradianceMin = params.autoScale
    ? computedIrradianceRange.min
    : params.irradianceMin;
  const irradianceMax = params.autoScale
    ? computedIrradianceRange.max
    : params.irradianceMax;

  return (
    <ControlsPanelRoot>
      <ControlGroup>
        <label>Light source model</label>
        <ModeToggle>
          {SOURCE_MODES.map((sourceMode) => {
            return (
              <button
                key={sourceMode}
                type="button"
                data-active={params.sourceMode === sourceMode}
                onClick={() => {
                  setMode(sourceMode);
                }}
              >
                {SOURCE_MODE_LABELS[sourceMode]}
              </button>
            );
          })}
        </ModeToggle>
      </ControlGroup>

      <SliderControl
        label="Emitter angle (deg)"
        value={params.angleDeg}
        min={-90}
        max={90}
        step={0.5}
        format={(value) => `${value.toFixed(1)}°`}
        onChange={(angleDeg) => {
          patch({ angleDeg });
        }}
      />

      <SliderControl
        label="Receiver half-width"
        value={params.receiverHalfWidth}
        min={0.1}
        max={2}
        step={0.05}
        onChange={(receiverHalfWidth) => {
          patch({ receiverHalfWidth });
        }}
      />

      <SliderControl
        label="Distance between centers"
        value={params.distance}
        min={0.5}
        max={8}
        step={0.1}
        onChange={(distance) => {
          patch({ distance });
        }}
      />

      <SliderControl
        label="X/Y scale (side view)"
        value={params.xyScale}
        min={0.1}
        max={10}
        step={0.1}
        onChange={(xyScale) => {
          patch({ xyScale });
        }}
      />

      <SliderControl
        label="Max irradiance"
        value={irradianceMax}
        min={0.01}
        max={1}
        step={0.001}
        format={(value) => value.toFixed(6)}
        disabled={params.autoScale}
        onChange={(nextIrradianceMax) => {
          patch({ irradianceMax: nextIrradianceMax });
        }}
      />

      <SliderControl
        label="Min irradiance"
        value={irradianceMin}
        min={0}
        max={0.15}
        step={0.001}
        format={(value) => value.toFixed(6)}
        disabled={params.autoScale}
        onChange={(nextIrradianceMin) => {
          patch({ irradianceMin: nextIrradianceMin });
        }}
      />

      <SliderControl
        label="Bar length"
        value={params.lineLength}
        min={0}
        max={lineLengthEnabled ? LINE_LENGTH_SLIDER_MAX : 0}
        step={0.05}
        disabled={!lineLengthEnabled}
        onChange={(lineLength) => {
          patch({ lineLength });
        }}
      />

      <CheckboxRow>
        <input
          type="checkbox"
          checked={params.showLegend}
          onChange={(event) => {
            patch({ showLegend: event.target.checked });
          }}
        />
        Show legend
      </CheckboxRow>

      <CheckboxRow>
        <input
          type="checkbox"
          checked={params.showBothEmitters}
          onChange={(event) => {
            patch({ showBothEmitters: event.target.checked });
          }}
        />
        Both emitters
      </CheckboxRow>

      <CheckboxRow>
        <input
          type="checkbox"
          checked={params.autoScale}
          onChange={(event) => {
            const autoScale = event.target.checked;
            if (autoScale) {
              patch({ autoScale: true });
              return;
            }

            patch({
              autoScale: false,
              irradianceMin: computedIrradianceRange.min,
              irradianceMax: computedIrradianceRange.max,
            });
          }}
        />
        Auto scale irradiance
      </CheckboxRow>

      <ResetButton type="button" onClick={reset}>
        Reset
      </ResetButton>
    </ControlsPanelRoot>
  );
};
