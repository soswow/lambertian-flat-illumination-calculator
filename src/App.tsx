import { useEffect, useMemo, useState } from 'react';
import { ControlsPanel } from './components/controls-panel';
import {
  AppShell,
  ControlsColumn,
  Header,
  MainLayout,
  ViewBody,
  ViewsColumn,
} from './components/layout-styles';
import { ResizableViewsLayout } from './components/resizable-views-layout';
import { Scene3D } from './components/scene-3d';
import { SideViewChart } from './components/side-view-chart';
import { TopViewHeatmap } from './components/top-view-heatmap';
import {
  loadLayoutSettings,
  saveLayoutSettings,
} from './lib/layout-settings-storage';
import { runSimulation } from './lib/run-simulation';
import {
  loadSimulationParams,
  saveSimulationParams,
} from './lib/simulation-params-storage';
import { SOURCE_MODE_LABELS, formatTopViewTitle } from './lib/source-mode';
import type { LayoutSettings } from './types/layout-settings';
import type { SimulationParams } from './types/simulation';

const App = () => {
  const [params, setParams] = useState<SimulationParams>(() => {
    return loadSimulationParams();
  });

  const [layoutSettings, setLayoutSettings] = useState<LayoutSettings>(() => {
    return loadLayoutSettings();
  });

  useEffect(() => {
    saveSimulationParams(params);
  }, [params]);

  useEffect(() => {
    saveLayoutSettings(layoutSettings);
  }, [layoutSettings]);

  const result = useMemo(() => {
    return runSimulation(params);
  }, [params]);

  const modeLabel = SOURCE_MODE_LABELS[params.sourceMode];
  const sideTitle = `Side view — ${modeLabel} at ${params.angleDeg.toFixed(1)}°`;

  const topTitle = formatTopViewTitle(result.contrastRatioPercent, result.topViewDiff);

  return (
    <AppShell>
      <Header>
        <h1>Lambertian Flat Illumination Calculator</h1>
        <p>
          Interactive study of irradiance on a flat receiver from Lambertian emitters — 4 point
          sources, 2 light bars, or 2 point sources — with side, top, and pan/zoomable 3D views.
        </p>
      </Header>

      <MainLayout>
        <ControlsColumn>
          <ControlsPanel
            params={params}
            computedIrradianceRange={{
              min: result.topView.min,
              max: result.topView.max,
            }}
            onChange={setParams}
          />
        </ControlsColumn>

        <ViewsColumn>
          <ResizableViewsLayout
            settings={layoutSettings}
            onSettingsChange={setLayoutSettings}
            sideTitle={sideTitle}
            topTitle={topTitle}
            sceneTitle="3D view — drag to orbit, scroll to zoom, right-drag to pan"
            sideView={<SideViewChart result={result} params={params} />}
            topView={<TopViewHeatmap grid={result.topView} params={params} title={topTitle} />}
            scene3D={
              <ViewBody>
                <Scene3D result={result} params={params} />
              </ViewBody>
            }
          />
        </ViewsColumn>
      </MainLayout>
    </AppShell>
  );
};

export default App;
