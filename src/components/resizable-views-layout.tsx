import { useCallback, useRef, type Dispatch, type PointerEvent, type ReactNode, type SetStateAction } from 'react';
import { LAYOUT_RATIO_LIMITS } from '../lib/layout-settings-storage';
import type { LayoutSettings } from '../types/layout-settings';
import {
  ResizeHandle,
  ResizableViewsRoot,
  ViewPanel,
  ViewTitle,
} from './layout-styles';

const HANDLE_SIZE_PX = 6;
const LAYOUT_PADDING_PX = 12;

interface ResizableViewsLayoutProps {
  settings: LayoutSettings;
  onSettingsChange: Dispatch<SetStateAction<LayoutSettings>>;
  sideTitle: string;
  topTitle: string;
  sceneTitle: string;
  sideView: ReactNode;
  topView: ReactNode;
  scene3D: ReactNode;
}

const clampRatio = (value: number, min: number, max: number): number => {
  return Math.min(max, Math.max(min, value));
};

export const ResizableViewsLayout = ({
  settings,
  onSettingsChange,
  sideTitle,
  topTitle,
  sceneTitle,
  sideView,
  topView,
  scene3D,
}: ResizableViewsLayoutProps) => {
  const rootRef = useRef<HTMLDivElement>(null);

  const updateSideWidthRatio = useCallback(
    (ratio: number) => {
      onSettingsChange((previous) => {
        return {
          ...previous,
          sideViewWidthRatio: clampRatio(
            ratio,
            LAYOUT_RATIO_LIMITS.sideViewWidthRatio.min,
            LAYOUT_RATIO_LIMITS.sideViewWidthRatio.max,
          ),
        };
      });
    },
    [onSettingsChange],
  );

  const updateTopHeightRatio = useCallback(
    (ratio: number) => {
      onSettingsChange((previous) => {
        return {
          ...previous,
          topRowHeightRatio: clampRatio(
            ratio,
            LAYOUT_RATIO_LIMITS.topRowHeightRatio.min,
            LAYOUT_RATIO_LIMITS.topRowHeightRatio.max,
          ),
        };
      });
    },
    [onSettingsChange],
  );

  const getLayoutRect = useCallback(() => {
    return rootRef.current?.getBoundingClientRect() ?? null;
  }, []);

  const onVerticalHandlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      const handle = event.currentTarget;
      handle.setPointerCapture(event.pointerId);
      handle.dataset.dragging = 'true';
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';

      const onMove = (moveEvent: globalThis.PointerEvent) => {
        const rect = getLayoutRect();
        if (!rect) {
          return;
        }

        const innerWidth = rect.width - LAYOUT_PADDING_PX * 2 - HANDLE_SIZE_PX;
        const ratio = (moveEvent.clientX - rect.left - LAYOUT_PADDING_PX) / innerWidth;
        updateSideWidthRatio(ratio);
      };

      const onEnd = () => {
        delete handle.dataset.dragging;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        handle.releasePointerCapture(event.pointerId);
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onEnd);
        handle.removeEventListener('pointercancel', onEnd);
      };

      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onEnd);
      handle.addEventListener('pointercancel', onEnd);
    },
    [getLayoutRect, updateSideWidthRatio],
  );

  const onHorizontalHandlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      const handle = event.currentTarget;
      handle.setPointerCapture(event.pointerId);
      handle.dataset.dragging = 'true';
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'row-resize';

      const onMove = (moveEvent: globalThis.PointerEvent) => {
        const rect = getLayoutRect();
        if (!rect) {
          return;
        }

        const innerHeight = rect.height - LAYOUT_PADDING_PX * 2 - HANDLE_SIZE_PX;
        const ratio = (moveEvent.clientY - rect.top - LAYOUT_PADDING_PX) / innerHeight;
        updateTopHeightRatio(ratio);
      };

      const onEnd = () => {
        delete handle.dataset.dragging;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        handle.releasePointerCapture(event.pointerId);
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onEnd);
        handle.removeEventListener('pointercancel', onEnd);
      };

      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onEnd);
      handle.addEventListener('pointercancel', onEnd);
    },
    [getLayoutRect, updateTopHeightRatio],
  );

  const { sideViewWidthRatio, topRowHeightRatio } = settings;
  const topRowFraction = topRowHeightRatio;
  const bottomRowFraction = 1 - topRowHeightRatio;
  const sideColumnFraction = sideViewWidthRatio;
  const topColumnFraction = 1 - sideViewWidthRatio;

  return (
    <ResizableViewsRoot
      ref={rootRef}
      style={{
        gridTemplateColumns: `minmax(140px, ${sideColumnFraction}fr) ${HANDLE_SIZE_PX}px minmax(140px, ${topColumnFraction}fr)`,
        gridTemplateRows: `minmax(160px, ${topRowFraction}fr) ${HANDLE_SIZE_PX}px minmax(200px, ${bottomRowFraction}fr)`,
      }}
    >
      <ViewPanel style={{ gridColumn: 1, gridRow: 1 }}>
        <ViewTitle>{sideTitle}</ViewTitle>
        {sideView}
      </ViewPanel>

      <ResizeHandle
        aria-label="Resize side and top views"
        data-resize-handle="vertical"
        orientation="vertical"
        style={{ gridColumn: 2, gridRow: 1 }}
        onPointerDown={onVerticalHandlePointerDown}
      />

      <ViewPanel style={{ gridColumn: 3, gridRow: 1 }}>
        <ViewTitle>{topTitle}</ViewTitle>
        {topView}
      </ViewPanel>

      <ResizeHandle
        aria-label="Resize chart and 3D views"
        data-resize-handle="horizontal"
        orientation="horizontal"
        style={{ gridColumn: '1 / -1', gridRow: 2 }}
        onPointerDown={onHorizontalHandlePointerDown}
      />

      <ViewPanel style={{ gridColumn: '1 / -1', gridRow: 3 }}>
        <ViewTitle>{sceneTitle}</ViewTitle>
        {scene3D}
      </ViewPanel>
    </ResizableViewsRoot>
  );
};
