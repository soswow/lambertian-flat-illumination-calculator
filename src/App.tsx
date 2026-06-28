import { useEffect, useMemo, useState } from 'react';
import { ControlsPanel } from './components/controls-panel';
import {
  AppShell,
  ControlsColumn,
  Header,
  MainLayout,
  ViewBody,
  ViewGrid,
  ViewPanel,
  ViewPanelWide,
  ViewTitle,
  ViewsColumn,
} from './components/layout-styles';
import { Scene3D } from './components/scene-3d';
import { SideViewChart } from './components/side-view-chart';
import { TopViewHeatmap } from './components/top-view-heatmap';
import { runSimulation } from './lib/run-simulation';
import {
  loadSimulationParams,
  saveSimulationParams,
} from './lib/simulation-params-storage';
import { SOURCE_MODE_LABELS, usesContrastRatioTitle } from './lib/source-mode';
import type { SimulationParams } from './types/simulation';

const App = () => {
  const [params, setParams] = useState<SimulationParams>(() => {
    return loadSimulationParams();
  });

  useEffect(() => {
    saveSimulationParams(params);
  }, [params]);

  const result = useMemo(() => {
    return runSimulation(params);
  }, [params]);

  const modeLabel = SOURCE_MODE_LABELS[params.sourceMode];
  const sideTitle = `Side view — ${modeLabel} at ${params.angleDeg.toFixed(1)}°`;

  const topTitle = usesContrastRatioTitle(params.sourceMode)
    ? `Top view (contrast ratio: ${result.contrastRatioPercent.toFixed(6)}%)`
    : `Top view (diff: ${result.topViewDiff.toFixed(6)})`;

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
          <ControlsPanel params={params} onChange={setParams} />
        </ControlsColumn>

        <ViewsColumn>
          <ViewGrid>
            <ViewPanel>
              <ViewTitle>{sideTitle}</ViewTitle>
              <SideViewChart result={result} params={params} />
            </ViewPanel>

            <ViewPanel>
              <ViewTitle>{topTitle}</ViewTitle>
              <TopViewHeatmap grid={result.topView} params={params} title={topTitle} />
            </ViewPanel>

            <ViewPanelWide>
              <ViewTitle>3D view — drag to orbit, scroll to zoom, right-drag to pan</ViewTitle>
              <ViewBody>
                <Scene3D result={result} params={params} />
              </ViewBody>
            </ViewPanelWide>
          </ViewGrid>
        </ViewsColumn>
      </MainLayout>
    </AppShell>
  );
};

export default App;
