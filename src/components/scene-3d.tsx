import { Canvas } from '@react-three/fiber';
import { Grid, Line, OrbitControls } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';
import { viridisRgb } from '../lib/viridis';
import { EMITTER_BAR_LINE_STYLE } from '../lib/emitter-visual-styles';
import type { SimulationParams, SimulationResult } from '../types/simulation';

interface Scene3DProps {
  result: SimulationResult;
  params: SimulationParams;
}

const ReceiverHeatmap = ({
  grid,
  receiverHalfWidth,
}: {
  grid: SimulationResult['topView'];
  receiverHalfWidth: number;
}) => {
  const texture = useMemo(() => {
    const size = grid.samplePoints;
    const data = new Uint8Array(size * size * 4);
    const range = grid.max - grid.min || 1;

    for (let row = 0; row < size; row++) {
      for (let column = 0; column < size; column++) {
        const dataIndex = row * size + column;
        const normalized = (grid.values[dataIndex] - grid.min) / range;
        const [red, green, blue] = viridisRgb(normalized);
        const pixelIndex = dataIndex * 4;
        data[pixelIndex] = red;
        data[pixelIndex + 1] = green;
        data[pixelIndex + 2] = blue;
        data[pixelIndex + 3] = 255;
      }
    }

    const canvasTexture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    canvasTexture.needsUpdate = true;
    canvasTexture.flipY = true;
    canvasTexture.minFilter = THREE.LinearFilter;
    canvasTexture.magFilter = THREE.LinearFilter;
    return canvasTexture;
  }, [grid]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[receiverHalfWidth * 2, receiverHalfWidth * 2]} />
      <meshStandardMaterial map={texture} side={THREE.DoubleSide} roughness={0.85} metalness={0.05} />
    </mesh>
  );
};

const ReceiverOutline = ({ receiverHalfWidth }: { receiverHalfWidth: number }) => {
  const points: [number, number, number][] = [
    [-receiverHalfWidth, 0.002, -receiverHalfWidth],
    [receiverHalfWidth, 0.002, -receiverHalfWidth],
    [receiverHalfWidth, 0.002, receiverHalfWidth],
    [-receiverHalfWidth, 0.002, receiverHalfWidth],
    [-receiverHalfWidth, 0.002, -receiverHalfWidth],
  ];

  return <Line points={points} color="#4da3ff" lineWidth={2} />;
};

const PointSourceMarkers = ({
  pointSources,
}: {
  pointSources: SimulationResult['pointSources'];
}) => {
  return (
    <>
      {pointSources.map((source, index) => {
        return (
          <mesh key={`point-${index}`} position={[source.x, source.z, source.y]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#ff5c5c" emissive="#661111" />
          </mesh>
        );
      })}
    </>
  );
};

const LineSourceMarkers = ({
  centerX,
  centerZ,
  lineLength,
  showMirrored,
  mirroredX,
  mirroredZ,
  thinBar = false,
}: {
  centerX: number;
  centerZ: number;
  lineLength: number;
  showMirrored: boolean;
  mirroredX: number;
  mirroredZ: number;
  thinBar?: boolean;
}) => {
  const halfLine = lineLength / 2;
  const barLineWidth = thinBar
    ? EMITTER_BAR_LINE_STYLE.thin.sceneLineWidth
    : EMITTER_BAR_LINE_STYLE.thick.sceneLineWidth;

  const primaryPoints: [number, number, number][] = [
    [centerX, centerZ, -halfLine],
    [centerX, centerZ, halfLine],
  ];

  const mirroredPoints: [number, number, number][] = [
    [mirroredX, mirroredZ, -halfLine],
    [mirroredX, mirroredZ, halfLine],
  ];

  return (
    <>
      <Line points={primaryPoints} color="#ff5c5c" lineWidth={barLineWidth} />
      {showMirrored ? <Line points={mirroredPoints} color="#ff5c5c" lineWidth={barLineWidth} /> : null}
    </>
  );
};

const ReferenceLines = ({
  result,
  showBoth,
}: {
  result: SimulationResult;
  showBoth: boolean;
}) => {
  const primary: [number, number, number][] = [
    [0, 0, 0],
    [result.primaryCenter.x, result.primaryCenter.z, 0],
  ];
  const mirrored: [number, number, number][] = [
    [0, 0, 0],
    [result.mirroredCenter.x, result.mirroredCenter.z, 0],
  ];

  return (
    <>
      <Line points={primary} color="#888888" dashed dashSize={0.15} gapSize={0.08} />
      {showBoth ? (
        <Line points={mirrored} color="#888888" dashed dashSize={0.15} gapSize={0.08} />
      ) : null}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#4da3ff" />
      </mesh>
    </>
  );
};

const SceneContent = ({ result, params }: Scene3DProps) => {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 8, 3]} intensity={0.9} />
      <Grid
        args={[20, 20]}
        cellSize={0.5}
        cellThickness={0.4}
        sectionSize={2}
        sectionThickness={0.8}
        fadeDistance={24}
        fadeStrength={1}
        position={[0, -0.01, 0]}
        rotation={[0, 0, 0]}
      />

      <group>
        <ReceiverHeatmap grid={result.topView} receiverHalfWidth={params.receiverHalfWidth} />
        <ReceiverOutline receiverHalfWidth={params.receiverHalfWidth} />
        <ReferenceLines result={result} showBoth={params.showBothEmitters} />

        {params.sourceMode === 'two-points' ? (
          <PointSourceMarkers pointSources={result.pointSources} />
        ) : params.sourceMode === 'four-points' ? (
          <>
            <LineSourceMarkers
              centerX={result.primaryCenter.x}
              centerZ={result.primaryCenter.z}
              mirroredX={result.mirroredCenter.x}
              mirroredZ={result.mirroredCenter.z}
              lineLength={params.lineLength}
              showMirrored={params.showBothEmitters}
              thinBar
            />
            <PointSourceMarkers pointSources={result.pointSources} />
          </>
        ) : (
          <LineSourceMarkers
            centerX={result.primaryCenter.x}
            centerZ={result.primaryCenter.z}
            mirroredX={result.mirroredCenter.x}
            mirroredZ={result.mirroredCenter.z}
            lineLength={params.lineLength}
            showMirrored={params.showBothEmitters}
          />
        )}
      </group>

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={1}
        maxDistance={30}
        target={[0, 1.5, 0]}
      />
    </>
  );
};

export const Scene3D = ({ result, params }: Scene3DProps) => {
  return (
    <Canvas
      camera={{ position: [6, 5, 6], fov: 50, near: 0.1, far: 100 }}
      style={{ width: '100%', height: '100%', background: '#0c1016' }}
      gl={{ antialias: true }}
    >
      <SceneContent result={result} params={params} />
    </Canvas>
  );
};
