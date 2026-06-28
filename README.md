# Lambertian Flat Illumination Calculator

Interactive web application for studying **irradiance** (light falling onto a surface) from Lambertian emitters onto a flat receiver. The app runs entirely in the browser, recalculates in real time as parameters change, and provides side, top, and interactive 3D views.

This document is written to be **self-contained**: an engineer or agent working only from this repository should be able to understand the physics, geometry, UI behavior, code layout, and extension points without any external context.

---

## Table of contents

1. [Purpose and use cases](#purpose-and-use-cases)
2. [High-level behavior](#high-level-behavior)
3. [Coordinate system](#coordinate-system)
4. [Physical model](#physical-model)
5. [Geometry: receiver and emitters](#geometry-receiver-and-emitters)
6. [Light source models (three modes)](#light-source-models-three-modes)
7. [Simulation parameters](#simulation-parameters)
8. [Views and visualization](#views-and-visualization)
9. [Derived metrics in the UI](#derived-metrics-in-the-ui)
10. [Numerical methods and sampling](#numerical-methods-and-sampling)
11. [Software architecture](#software-architecture)
12. [Source file reference](#source-file-reference)
13. [Data types](#data-types)
14. [Runtime data flow](#runtime-data-flow)
15. [3D scene coordinate mapping](#3d-scene-coordinate-mapping)
16. [Development setup](#development-setup)
17. [Extending the project](#extending-the-project)
18. [Known limitations and edge cases](#known-limitations-and-edge-cases)

---

## Purpose and use cases

The calculator models a **flat square receiver** lying in the horizontal plane, illuminated by one or two **Lambertian light sources** positioned above it. Lambertian sources emit diffusely; their apparent brightness falls off with the cosine of the emission angle and with the inverse square of distance.

Typical questions this tool helps answer:

- How uniform is irradiance across the receiver for a given emitter angle and distance?
- What is the **contrast ratio** (max − min relative to max) on the receiver for different source configurations?
- How does approximating a bar-shaped emitter as **two corner points** vs a **continuous line** vs a **single center point** change the predicted illumination pattern?
- How does enabling a **mirrored second emitter** on the opposite side of the receiver affect combined irradiance?

The app is exploratory and interactive: sliders and toggles update all views immediately.

---

## High-level behavior

1. User selects a **light source model** (4 point sources, 2 light bars, or 2 point sources).
2. User adjusts geometry and display parameters via the control panel.
3. `runSimulation(params)` computes:
   - Emitter center positions in 3D
   - A 1D irradiance profile along the receiver X axis (side view)
   - A 2D irradiance grid on the receiver plane (top view / 3D texture)
   - Summary statistics for panel titles
4. React re-renders three views from the `SimulationResult`.

Switching source model **resets all parameters** to that mode's defaults (see [Simulation parameters](#simulation-parameters)).

---

## Coordinate system

All simulation math uses a right-handed coordinate system:

| Axis | Meaning |
|------|---------|
| **X** | Horizontal, left (−) to right (+) on the receiver |
| **Y** | Horizontal, front (−) to back (+), perpendicular to X on the receiver plane |
| **Z** | Vertical height above the receiver; **Z = 0 is the receiver surface** |

### Receiver

- Flat square in the **XY plane** at **Z = 0**
- Centered at the origin **(0, 0, 0)**
- Extends from **−a** to **+a** in both X and Y, where **a = `receiverHalfWidth`**
- Total receiver size is **(2a) × (2a)**

### Emitters

Each emitter has a **center point** `(x_c, z_c)` in the XZ plane (side elevation). The physical bar or point arrangement extends along the **Y axis** through that center:

- Bar endpoints are at **Y = ±lineLength / 2**
- Center point sources sit at **Y = 0**

There are two emitter **centers**:

- **Primary** — placed using angle and distance (see below)
- **Mirrored** — same Z, negated X: `(-x_c, z_c)`

When **Both emitters** is enabled, contributions from primary and mirrored sources are **summed**. When disabled, only the primary emitter is used.

### Side view vs top view vs 3D

| View | What you see |
|------|--------------|
| **Side view** | X–Z plane: receiver as a horizontal line at Z = 0, emitters as points, reference lines from origin to emitter centers, irradiance curve overlaid |
| **Top view** | X–Y plane looking down: receiver square, heatmap of irradiance, emitter markers (points or bars) |
| **3D view** | Full scene; receiver textured with the heatmap; orbit / zoom / pan |

The side view **cannot** show separation along Y (bars extend into the screen). End-point markers in side view for 4-point mode are drawn at the emitter center XZ position as a visual hint only.

---

## Physical model

### Single Lambertian point source

For one point source at `(x_s, y_s, z_s)` and a receiver sample at `(x_r, y_r, 0)`:

```
Δx = x_r − x_s
Δy = y_r − y_s   (implementation varies slightly by mode — see Numerical methods)
Δz = z_s         (receiver is always at z = 0)

r = sqrt(Δx² + Δy² + Δz²)

contribution = (Δz / r) / r²     if r > 0, else 0
```

The `(Δz / r)` factor is **cos θ** (angle between surface normal +Z and the ray from source to receiver). The `1/r²` is inverse-square falloff.

Final irradiance includes the Lambertian normalization **1/π**:

```
E = contribution / π
```

Units are **arbitrary** throughout the app (not calibrated to physical watts/m²).

### Superposition

Multiple sources **add linearly**. There is no inter-reflection, occlusion (except r = 0 guard), or absorption.

---

## Geometry: receiver and emitters

### Emitter center placement

Controlled by **`angleDeg`** (emitter angle) and **`distance`** (center-to-center distance).

```
referenceAngleDeg = 90° + angleDeg
referenceAngleRad = referenceAngleDeg in radians

x_c = distance × cos(referenceAngleRad)
z_c = distance × sin(referenceAngleRad)

mirrored: x_m = −x_c, z_m = z_c
```

**Positive `angleDeg`** tilts the emitter **upward** (increasing Z). The dashed **reference line** in the side view is drawn from receiver origin `(0, 0)` to each emitter center, labeled with `referenceAngleDeg`.

The receiver center is always at the origin. **`distance`** is the straight-line distance from receiver center to emitter center in the XZ plane.

### Bar length

**`lineLength`** is the total extent of each bar along Y:

- Endpoints at `Y = −lineLength/2` and `Y = +lineLength/2`
- Only applies to **4 point sources** and **2 light bars** modes
- Ignored (slider disabled) in **2 point sources** mode

---

## Light source models (three modes)

The mode is stored as `sourceMode` with these values:

| `sourceMode` | UI label | Description |
|--------------|----------|-------------|
| `'four-points'` | 4 point sources | Each bar replaced by **two** Lambertian point sources at its endpoints |
| `'light-bars'` | 2 light bars | Each bar is a **continuous Lambertian line**, integrated numerically |
| `'two-points'` | 2 point sources | Each bar replaced by **one** Lambertian point at the bar center (Y = 0) |

With **Both emitters** on, each mode doubles its source count (primary + mirrored).

### Mode: `four-points` (4 point sources)

**Intent:** Approximate two physical light bars by placing discrete point sources at the four bar corners (when both emitters enabled).

**Source positions (primary bar):**

```
(x_c, −lineLength/2, z_c)
(x_c, +lineLength/2, z_c)
```

Mirrored bar uses `x_m` instead of `x_c`. Up to **4 sources** total.

**Side view calculation** (`calculateIrradianceCorners`):

- For each sample X on the receiver, sum contributions from both endpoint points of one bar
- Divide by **`2π`** (two points × 1/π each, combined)

**Top view calculation** (`calcIrradiancePoints`):

- 100×100 grid on the receiver
- Sum all point sources, each contributing `/π`

### Mode: `light-bars` (2 light bars)

**Intent:** Treat each bar as a uniform Lambertian line source along Y.

**Side view** (`calculateIrradianceLinesSide`):

- Sample **25 points** evenly along Y from `−lineLength/2` to `+lineLength/2`
- For each receiver X, sum point contributions along the line
- Divide by **`π × 25`**

**Top view** (`calcTopDownLines`):

- 100×100 receiver grid
- For each grid cell, sum over **100 samples** along each bar's Y extent
- Divide by **`π × 100`** per bar integration (mirrored bar added if enabled)

**Side view distance note:** For line integration, `Δy = −y_sample` (sign convention matches the original study implementation).

### Mode: `two-points` (2 point sources)

**Intent:** Simplest model — one point per bar at its center.

**Source positions:**

```
(x_c, 0, z_c)   and optionally   (x_m, 0, z_m)
```

**Side view** (`calculateIrradiancePoint`):

- Standard single-point formula, `/π`

**Top view** (`calcIrradiancePoints`):

- Same as four-points top view but with only 1–2 source points

**`lineLength` has no effect** in this mode.

---

## Simulation parameters

All parameters live in `SimulationParams` (`src/types/simulation.ts`).

| Parameter | Type | Range / values | Description |
|-----------|------|----------------|-------------|
| `sourceMode` | `'four-points' \| 'light-bars' \| 'two-points'` | — | Active light source model |
| `angleDeg` | number | −90 … 90 | Emitter tilt angle (degrees). Positive = tilted up |
| `receiverHalfWidth` | number | 0.1 … 2.0 | Half-width **a** of square receiver |
| `distance` | number | 0.5 … 8.0 | Distance from receiver center to emitter center |
| `xyScale` | number | 0.1 … 10.0 | Side view zoom: larger value = more zoomed in |
| `irradianceMax` | number | 0.01 … 1.0 | Manual color scale maximum (disabled when auto scale on) |
| `irradianceMin` | number | 0 … 0.15 | Manual color scale minimum (disabled when auto scale on) |
| `lineLength` | number | 0 … 6 | Total bar length along Y (slider disabled in two-points mode) |
| `showLegend` | boolean | — | Show legend overlay on side view |
| `showBothEmitters` | boolean | — | Include mirrored emitter at −X |
| `autoScale` | boolean | — | Auto-fit irradiance color scale to data (+10% padding) |

### Defaults and persistence

One shared parameter set applies to every source mode. Switching mode only changes `sourceMode`; all slider and checkbox values stay as they are.

**`DEFAULT_SIMULATION_PARAMS`** (also used by **Reset** and first-time load):

```
sourceMode: four-points
angleDeg: −30, receiverHalfWidth: 1.0, distance: 4.0, xyScale: 3.5
irradianceMax: 0.039, irradianceMin: 0.031, lineLength: 4
showLegend: false, showBothEmitters: true, autoScale: true
```

`MODE_DEFAULTS` in `simulation.ts` documents historical per-mode examples only; the UI does not load them when changing mode.

Settings are persisted in `localStorage` under the key `lambertian-simulation-params` and restored on load. Invalid or missing fields fall back to `DEFAULT_SIMULATION_PARAMS`.

Panel split ratios (`sideViewWidthRatio`, `topRowHeightRatio`) are stored under `lambertian-layout-settings`.

---

## Views and visualization

### Resizable view layout (`resizable-views-layout.tsx`)

The side view, top view, and 3D view share a resizable grid:

- **Vertical drag handle** between side and top views adjusts their relative width
- **Horizontal drag handle** between the top row and 3D view adjusts the height of the chart row vs. the 3D panel

Split ratios are clamped and saved to `localStorage`. On viewports under 900px wide the panels stack vertically and resize handles are hidden.

### Control panel (`controls-panel.tsx`)

Left sidebar with:

- Three stacked buttons for source model selection
- Range sliders for numeric parameters
- Checkboxes for legend, both emitters, auto scale
- Reset button

Sliders for min/max irradiance are **disabled** when `autoScale` is true, but still show the live auto-computed range. Turning auto scale off keeps those values as the manual scale.

### Side view (`side-view-chart.tsx`)

SVG chart showing:

- **Blue** thick line — receiver surface along X at Z = 0
- **Red** dots — emitter center(s) in XZ
- **Gray dashed** lines — reference lines from origin to emitter centers
- **Green** curve — irradiance along receiver X (right axis scale shown via tick labels)

Axis limits (side view geometry only):

```
xSpan = 5 / xyScale
zMax  = 5 / xyScale
x in [−xSpan/2, +xSpan/2]
z in [0, zMax]
```

Irradiance Y scale uses `sideView.min` / `sideView.max` from auto or manual scale.

### Top view (`top-view-heatmap.tsx`)

- Canvas renders 100×100 heatmap using **viridis** colormap (`src/lib/viridis.ts`)
- Color bar on the right with min/max labels
- SVG overlay: blue receiver outline, red emitter markers
  - **4 point sources:** dots at bar endpoints
  - **2 light bars:** red line segments along Y through each center X
  - **2 point sources:** single dot at Y = 0 per emitter

Plot limits extend to **±1.2 × receiverHalfWidth** in X and Y.

### 3D view (`scene-3d.tsx`)

Built with **Three.js** via `@react-three/fiber` and `@react-three/drei`.

Contains:

- Ground grid
- Receiver plane with **DataTexture** colored from top-view irradiance (viridis)
- Blue outline of receiver
- Gray dashed reference lines to emitter centers
- Red point spheres or red line segments for sources (mode-dependent)
- **OrbitControls:** left-drag orbit, scroll zoom, right-drag pan

Camera default position: `(6, 5, 6)` looking toward `(0, 1.5, 0)`.

---

## Derived metrics in the UI

### Contrast ratio (top view title)

Used for all source modes:

```
contrastRatioPercent = (rawMax − rawMin) / rawMax × 100
```

Where `rawMin` / `rawMax` are the top-view grid extrema before display padding.

### Diff (top view title)

Also shown for all modes:

- If `autoScale`: top-view display `max − min` (includes padding)
- Else: `irradianceMax − irradianceMin`

Displayed as: `Top view (contrast ratio: X.XXXXXX%, diff: X.XXXXXX)`

### Auto scale padding

When `autoScale` is true, each view fits its own data independently:

```
span = dataMax − dataMin
padding = 10% × span
displayMin = dataMin − padding
displayMax = dataMax + padding
```

Side and top views may use slightly different ranges under auto scale. The min/max sliders show the **top view** auto range. Turning auto scale off copies that range into the manual sliders; the top view should look unchanged.

---

## Numerical methods and sampling

| Computation | Sample count | Notes |
|-------------|--------------|-------|
| Side view X profile | 100 points | Evenly from −a to +a |
| Top view grid | 100 × 100 | Evenly spaced in X and Y |
| Line bar side integration | 25 points along Y | `light-bars` only |
| Line bar top integration | 100 points along Y | Per bar, per grid cell |

**Division-by-zero:** All paths skip contribution when `r === 0`.

**Four-points side view Δy:** Uses `Δy = y_source` directly (endpoint Y coordinate), not `y_r − y_s`.

**Light-bars side view Δy:** Uses `Δy = −y_sample`.

These conventions are intentional and must be preserved if refactoring.

---

## Software architecture

```
lambertian-flat-illumination-calculator/
├── index.html              # Vite entry HTML
├── package.json
├── tsconfig.json / tsconfig.app.json
├── vite.config.ts
├── .nvmrc                  # Node 24
├── README.md               # This file
└── src/
    ├── main.tsx            # React root mount
    ├── App.tsx             # Layout, state, wires controls → simulation → views
    ├── index.css           # Global reset
    ├── types/
    │   └── simulation.ts   # Params, results, defaults, mode constants
    ├── lib/                # Pure computation (no React)
    │   ├── run-simulation.ts              # Orchestrator — start here for logic
    │   ├── emitter-geometry.ts            # Center positions, point source lists
    │   ├── calc-irradiance-points.ts      # Top view: arbitrary point sources
    │   ├── calculate-irradiance-corners.ts # Side view: 4-point mode
    │   ├── calculate-irradiance-lines.ts  # Side + top: light bar mode
    │   ├── calculate-irradiance-point.ts  # Side view: 2-point mode
    │   ├── source-mode.ts                 # Mode labels and capability flags
    │   └── viridis.ts                     # Colormap for heatmaps
    └── components/
        ├── controls-panel.tsx    # All user inputs
        ├── side-view-chart.tsx   # SVG side elevation
        ├── top-view-heatmap.tsx  # Canvas heatmap + SVG overlay
        ├── scene-3d.tsx          # Three.js 3D scene
        └── layout-styles.ts      # Emotion styled layout primitives
```

### Tech stack

| Layer | Choice |
|-------|--------|
| UI framework | React 19 |
| Language | TypeScript |
| Bundler | Vite 8 |
| Styling | Emotion (`@emotion/styled`) |
| 3D | Three.js, `@react-three/fiber`, `@react-three/drei` |
| Lint | oxlint |

### Design principles

- **Pure simulation in `src/lib/`** — no React imports; easy to test or reuse
- **Single orchestrator** — `runSimulation(params)` returns everything views need
- **Memoized in App** — `useMemo(() => runSimulation(params), [params])`
- **Mode capability flags** — `source-mode.ts` centralizes which modes use line length, point markers, etc.

---

## Source file reference

### `run-simulation.ts`

**Entry point for all physics output.** Given `SimulationParams`, returns `SimulationResult`.

Pipeline:

1. `computeEmitterCenters(angleDeg, distance)`
2. `buildPointSourcesForMode(...)` — used for top view in point modes and 3D markers
3. Compute `sideView.irradiance` via mode-specific function
4. Sum primary + mirrored if `showBothEmitters`
5. Compute top view grid via `calcTopDownLines` (bars) or `calcIrradiancePoints` (points)
6. Apply display scale via `summarizeGrid`
7. Compute `contrastRatioPercent` and `topViewDiff`

### `emitter-geometry.ts`

- `computeEmitterCenters` — primary/mirrored centers and reference angle
- `buildFourPointSources` — 2 or 4 endpoint sources
- `buildTwoPointSources` — 1 or 2 center sources
- `buildPointSourcesForMode` — dispatches by mode

### Irradiance calculators

| File | Used when |
|------|-----------|
| `calculate-irradiance-corners.ts` | Side view, `four-points` |
| `calculate-irradiance-lines.ts` | Side + top view, `light-bars` |
| `calculate-irradiance-point.ts` | Side view, `two-points` |
| `calc-irradiance-points.ts` | Top view, `four-points` and `two-points` |

### `source-mode.ts`

Helper flags consumed by UI:

```typescript
usesLineLength(mode)          // four-points, light-bars
usesPointMarkers(mode)        // four-points, two-points (3D spheres)
formatTopViewTitle(percent, diff) // Top panel title for all modes
SOURCE_MODE_LABELS[mode]      // Human-readable names
```

### Components

| Component | Responsibility |
|-----------|----------------|
| `App.tsx` | State holder, title strings, wires controls to views |
| `resizable-views-layout.tsx` | Draggable split layout for side, top, and 3D panels |
| `controls-panel.tsx` | Mutate `SimulationParams`, mode switching with defaults |
| `side-view-chart.tsx` | SVG geometry + irradiance polyline |
| `top-view-heatmap.tsx` | Canvas pixel fill + SVG emitter overlay |
| `scene-3d.tsx` | WebGL scene, texture upload, OrbitControls |

---

## Data types

### `SimulationParams`

Full input state — see [Simulation parameters](#simulation-parameters).

### `SimulationResult`

```typescript
{
  primaryCenter: { x, z }
  mirroredCenter: { x, z }
  referenceAngleDeg: number
  pointSources: PointSource[]     // For 3D markers and point-mode top view
  sideView: {
    xReceiver: Float64Array       // 100 X samples
    irradiance: Float64Array      // Irradiance at each X
    min, max: number              // Display scale
  }
  topView: {
    x, y, values: Float64Array   // Flattened 100×100 grid
    samplePoints: 100
    min, max: number
  }
  contrastRatioPercent: number
  topViewDiff: number
}
```

### `PointSource`

```typescript
{ x, y, z, intensity?: number }  // intensity defaults to 1
```

Grid arrays store rows in **row-major order**: index = row × samplePoints + column, where row corresponds to Y and column to X.

---

## Runtime data flow

```
User adjusts control
       ↓
setParams(new SimulationParams)   [App.tsx state]
       ↓
useMemo → runSimulation(params)   [src/lib/run-simulation.ts]
       ↓
SimulationResult
       ↓
┌──────────────────┬─────────────────────┬─────────────────┐
│ SideViewChart    │ TopViewHeatmap      │ Scene3D         │
│ (sideView)       │ (topView)           │ (topView texture│
│                  │                     │  + pointSources)│
└──────────────────┴─────────────────────┴─────────────────┘
```

No server or WebSocket — simulation parameters persist in `localStorage` across page reloads.

---

## 3D scene coordinate mapping

Simulation uses **Z-up** for height. Three.js uses **Y-up**. The 3D component maps:

```
Three.js X = simulation X
Three.js Y = simulation Z   (height)
Three.js Z = simulation Y   (bar extent direction)
```

Examples:

- Receiver sample `(x_r, y_r, 0)` → plane point `(x_r, 0, y_r)` after rotation
- Point source `(x_s, y_s, z_s)` → sphere at `[x_s, z_s, y_s]`
- Bar from `(x_c, −L/2, z_c)` to `(x_c, +L/2, z_c)` → line from `[x_c, z_c, −L/2]` to `[x_c, z_c, +L/2]`

The receiver mesh is an XZ-aligned plane rotated `−π/2` around X so it lies horizontal with normal +Y (Three.js up).

---

## Development setup

### Requirements

- **Node.js ≥ 22.12** (see `package.json` engines and `.nvmrc` — Node 24 recommended)
- npm

Vite 8 fails on older Node versions and may fail to load native bindings if Node and `node_modules` were installed under different versions. If build errors mention `@rolldown/binding`, run:

```bash
rm -rf node_modules package-lock.json
nvm use
npm install
```

### Install

```bash
cd lambertian-flat-illumination-calculator
nvm use
npm install
```

### Development server

```bash
npm run dev
```

Opens at `http://localhost:5173/` by default.

### Production build

```bash
npm run build    # Output: dist/
npm run preview  # Serve dist/ locally
```

### Lint

```bash
npm run lint
```

### Deploy to GitHub Pages

The app is published from the `gh-pages` branch to:

https://soswow.github.io/lambertian-flat-illumination-calculator

One-time GitHub setup: **Settings → Pages → Deploy from branch → `gh-pages` → `/ (root)`**.

Deploy a new build:

```bash
npm run deploy
```

This runs `npm run build`, then pushes the contents of `dist/` to the `gh-pages` branch.

---

## Extending the project

### Adding a new source mode

1. Add a new literal to `SourceMode` in `types/simulation.ts`
2. Add defaults to `MODE_DEFAULTS` and `LINE_LENGTH_SLIDER_MAX` if needed
3. Add label and flags in `source-mode.ts`
4. Implement geometry in `emitter-geometry.ts` if needed
5. Add irradiance functions in `src/lib/`
6. Branch in `run-simulation.ts` for side and top view paths
7. Update `controls-panel.tsx` button list
8. Update visual overlays in `top-view-heatmap.tsx`, `side-view-chart.tsx`, `scene-3d.tsx`

### Adding a new parameter

1. Add field to `SimulationParams` and all default objects
2. Use it in `run-simulation.ts` or geometry
3. Add slider/checkbox in `controls-panel.tsx`
4. Document in this README

### Testing simulation in isolation

Import and call directly:

```typescript
import { runSimulation } from './lib/run-simulation';
import { FOUR_POINTS_DEFAULTS } from './types/simulation';

const result = runSimulation({
  ...FOUR_POINTS_DEFAULTS,
  angleDeg: -45,
});

console.log(result.topView.values[0]);
```

No test suite exists yet; pure functions in `src/lib/` are straightforward to unit test.

### Performance notes

Top view for `light-bars` is the heaviest path: 100 × 100 × 100 integrations per bar. Runs fine in browser for interactive use. If perf becomes an issue, consider Web Workers or reducing sample counts via constants in the calculator files.

---

## Known limitations and edge cases

1. **Arbitrary units** — No absolute radiometric calibration; compare patterns relatively.
2. **No occlusion** — Sources shine through each other; only `r = 0` is guarded.
3. **Flat receiver only** — No tilted or curved receivers.
4. **Side view hides Y extent** — Bars extend along Y; side view shows projection onto XZ.
5. **`lineLength = 0`** — In bar modes, all sample points collapse to center; numerically equivalent to a point source but normalization divisors still apply (25 or 100), so amplitude may differ from `two-points` mode.
6. **Mirrored emitter** — Simple X negation; no independent control of mirrored angle or distance.
7. **Single primary intensity** — `PointSource.intensity` exists in types but UI always uses 1.
8. **StrictMode double mount** — React StrictMode may double-invoke effects in development; harmless for this app.

---

## Quick reference: which file to edit

| Goal | File |
|------|------|
| Change physics / math | `src/lib/*.ts`, especially `run-simulation.ts` |
| Change default slider values | `src/types/simulation.ts` |
| Change UI layout / styling | `src/components/layout-styles.ts`, `App.tsx` |
| Change 3D appearance | `src/components/scene-3d.tsx` |
| Change heatmap colors | `src/lib/viridis.ts` |
| Change slider ranges | `src/components/controls-panel.tsx` |

---

## License

Private hobby project.
