import styled from '@emotion/styled';

export const AppShell = styled.div`
  min-height: 100vh;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0f1419;
  color: #e8edf2;
  font-family: 'Segoe UI', system-ui, sans-serif;
`;

export const Header = styled.header`
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #2a3441;

  h1 {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 600;
  }

  p {
    margin: 0.35rem 0 0;
    color: #9aa8b8;
    font-size: 0.9rem;
  }
`;

export const MainLayout = styled.main`
  flex: 1;
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 0;
  min-height: 0;

  @media (max-width: 1100px) {
    grid-template-columns: 1fr;
  }
`;

export const ControlsColumn = styled.aside`
  border-right: 1px solid #2a3441;
  overflow-y: auto;
  max-height: calc(100vh - 80px);

  @media (max-width: 1100px) {
    border-right: none;
    border-bottom: 1px solid #2a3441;
    max-height: none;
  }
`;

export const ViewsColumn = styled.section`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
`;

export const ResizableViewsRoot = styled.div`
  flex: 1;
  display: grid;
  min-height: 0;
  padding: 0.75rem;
  gap: 0;

  @media (max-width: 900px) {
    display: flex;
    flex-direction: column;
    overflow: auto;
    gap: 0.75rem;

    [data-resize-handle] {
      display: none;
    }
  }
`;

export const ResizeHandle = styled.div<{ orientation: 'horizontal' | 'vertical' }>`
  flex-shrink: 0;
  background: #2a3441;
  transition: background 0.15s;
  z-index: 2;
  touch-action: none;

  ${(props) => {
    if (props.orientation === 'vertical') {
      return `
        width: 6px;
        cursor: col-resize;
        margin: 0 -1px;
      `;
    }

    return `
      height: 6px;
      cursor: row-resize;
      margin: -1px 0;
    `;
  }}

  &:hover,
  &[data-dragging='true'] {
    background: #4da3ff;
  }
`;

export const ViewPanel = styled.div`
  background: #151b23;
  border: 1px solid #2a3441;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;

  @media (max-width: 900px) {
    min-height: 280px;
    flex-shrink: 0;
  }
`;

export const ViewTitle = styled.h2`
  margin: 0;
  padding: 0.65rem 0.85rem;
  font-size: 0.85rem;
  font-weight: 600;
  border-bottom: 1px solid #2a3441;
  background: #1a222c;
`;

export const ViewBody = styled.div`
  flex: 1;
  position: relative;
  min-height: 0;
`;

export const HeatmapFit = styled.div`
  position: absolute;
  inset: 0;
  container-type: size;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const HeatmapSquare = styled.div`
  position: relative;
  aspect-ratio: 1;
  width: min(100cqw, 100cqh);
  height: auto;
`;

export const ControlsPanelRoot = styled.div`
  padding: 1rem 1.25rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const ControlGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;

  label {
    font-size: 0.8rem;
    color: #b8c4d0;
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
  }

  input[type='range'] {
    width: 100%;
    accent-color: #4da3ff;
  }

  input[type='range']:disabled {
    opacity: 0.45;
  }
`;

export const ModeToggle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;

  button {
    width: 100%;
    padding: 0.55rem 0.75rem;
    border-radius: 6px;
    border: 1px solid #3a4654;
    background: #1a222c;
    color: #e8edf2;
    cursor: pointer;
    font-size: 0.82rem;
    text-align: left;

    &[data-active='true'] {
      background: #2563eb;
      border-color: #2563eb;
    }
  }
`;

export const CheckboxRow = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #c8d4e0;
  cursor: pointer;
`;

export const ResetButton = styled.button`
  margin-top: 0.25rem;
  padding: 0.6rem 1rem;
  border-radius: 6px;
  border: 1px solid #c4a035;
  background: #3d3520;
  color: #f5e6a8;
  cursor: pointer;
  font-size: 0.9rem;

  &:hover {
    background: #4a4028;
  }
`;

export const ColorBar = styled.div`
  position: absolute;
  right: 0.5rem;
  top: 0.5rem;
  bottom: 2rem;
  width: 14px;
  border: 1px solid #3a4654;
  border-radius: 3px;
  background: linear-gradient(
    to top,
    rgb(68, 1, 84),
    rgb(59, 82, 139),
    rgb(33, 145, 140),
    rgb(94, 201, 98),
    rgb(253, 231, 37)
  );
`;

export const ColorBarLabels = styled.div`
  position: absolute;
  right: 1.35rem;
  top: 0.5rem;
  bottom: 2rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 0.65rem;
  color: #9aa8b8;
`;

export const LegendBox = styled.div`
  position: absolute;
  top: 0.5rem;
  right: 2.5rem;
  background: rgba(15, 20, 25, 0.85);
  border: 1px solid #3a4654;
  border-radius: 4px;
  padding: 0.4rem 0.55rem;
  font-size: 0.7rem;
  line-height: 1.5;
`;

export const LegendSwatch = styled.span<{ color: string }>`
  display: inline-block;
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 50%;
  background: ${(props) => props.color};
  margin-right: 0.35rem;
  vertical-align: middle;
`;
