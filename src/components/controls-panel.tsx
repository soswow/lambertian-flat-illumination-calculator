import { useCallback } from 'react';
import { SOURCE_MODE_LABELS, usesLineLength } from '../lib/source-mode';
import type { SimulationParams, SourceMode } from '../types/simulation';
import {
  LINE_LENGTH_MAX,
  MODE_DEFAULTS,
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

export const ControlsPanel = ({ params, onChange }: ControlsPanelProps) => {
  const patch = useCallback(
    (partial: Partial<SimulationParams>) => {
      onChange({ ...params, ...partial });
    },
    [onChange, params],
  );

  const setMode = (sourceMode: SourceMode) => {
    onChange({
      ...MODE_DEFAULTS[sourceMode],
      sourceMode,
    });
  };

  const reset = () => {
    onChange(MODE_DEFAULTS[params.sourceMode]);
  };

  const lineLengthMax = LINE_LENGTH_MAX[params.sourceMode];
  const lineLengthEnabled = usesLineLength(params.sourceMode);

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
        value={params.irradianceMax}
        min={0.01}
        max={1}
        step={0.001}
        disabled={params.autoScale}
        onChange={(irradianceMax) => {
          patch({ irradianceMax });
        }}
      />

      <SliderControl
        label="Min irradiance"
        value={params.irradianceMin}
        min={0}
        max={0.15}
        step={0.001}
        disabled={params.autoScale}
        onChange={(irradianceMin) => {
          patch({ irradianceMin });
        }}
      />

      <SliderControl
        label="Bar length"
        value={params.lineLength}
        min={0}
        max={lineLengthMax ?? 0}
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
            patch({ autoScale: event.target.checked });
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
