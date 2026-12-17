# Architecture & Technical Documentation

This document explains how **LetterStencil Studio** converts any raster or vector image into a color-matched letter stencil entirely inside the browser, along with a file-by-file breakdown of the repository.

---

## System Overview

![Photo-to-Letter Stencil Pipeline](images/stencil-pipeline.svg)

All image processing happens **100% client-side** using the browser's HTML5 Canvas 2D API — no photos are ever uploaded to a remote server.

---

## Core Engine (`src/engine/stencilEngine.ts`)

### 1. Aspect-Ratio-Preserving Grid Calculation
Letters are naturally taller than they are wide. Each font in `FONT_OPTIONS` (`src/engine/types.ts`) defines a calibrated `charAspect` (`width / height`, e.g., `0.72` for `Black Ops One`, `0.62` for `JetBrains Mono`, `0.56` for `Bebas Neue`):

```ts
const baseCellHeight = 20;
const cellWidth = baseCellHeight * font.charAspect * settings.letterSpacing;
const cellHeight = baseCellHeight * settings.lineHeight;
const targetCanvasWidth = cols * cellWidth;
const targetCanvasHeight = targetCanvasWidth * (safeH / safeW);
const rows = Math.max(8, Math.round(targetCanvasHeight / cellHeight));
```

This guarantees that the resulting `(cols × rows)` letter grid matches the exact aspect ratio of the original photo.

### 2. Area-Averaged Color Sampling
Instead of point-sampling single pixels (which introduces moiré and color noise), `buildStencilGrid()` draws the source image onto an offscreen `(cols × rows)` canvas with `imageSmoothingEnabled = true` and `imageSmoothingQuality = 'high'`. Each cell pixel in `getImageData()` represents the box-averaged color of that photo region.

### 3. Color Adjustment & Quantization
For every cell, `adjustColor()` applies:
- **Brightness** (`-40` to `+40`)
- **Contrast** (`-40` to `+80`) using standard contrast factor scaling around `128`
- **Saturation** (`-50%` to `+100%`) by interpolating against perceptual luminance (`0.299R + 0.587G + 0.114B`)

Depending on `settings.colorMode`:
- `original`: Keeps the exact adjusted RGB values.
- `quantized`: Snaps each RGB channel into discrete stencil ink levels (`paletteLevels` from `2` to `24`) for a screenprint / street-stencil look.
- `monochrome`: Renders all glyphs in a single user-selected ink color (`monoColor`).

### 4. Sobel Edge Detail Enhancement (`edgeBoost`)
When `edgeBoost > 0`, a 3×3 Sobel convolution kernel runs over the luminance grid (`rawLuma`) to compute gradient magnitude `sqrt(gx² + gy²)`. Cells along high-contrast contours (eyes, hairlines, silhouettes) receive subtle luminance and color emphasis so features stay legible even at lower column counts.

### 5. Character & Scale Assignment
- **Custom Words (`words`)**: Streams `settings.customText` cyclically across visible cells (optionally preserving spaces).
- **Density Letters (`luminance`)**: Maps effective luminance to `MWNBHQKDAEXVCTILJYZFSrvcil+:-. ` (pure typographic characters ordered from heaviest to lightest ink weight), adapting automatically to light vs. dark backgrounds.
- **Stencil Cutout (`stencil_cutout`)**: Uses a high-impact condensed character ramp (`MWBHKEAXVCTILJ+:- `) with quantized ink layers.
- **Binary (`binary`)**: Maps luminance above/below `0.5` to `1` and `0`.

Cells can also be filtered out by alpha transparency (`alpha < 0.08`) or backdrop cutout thresholds (`drop_dark` / `drop_light`), and scaled dynamically (`uniform`, `luminance`, or `inverse_luminance`).

### 6. Dual Output Renderers
- **`renderStencilToCanvas()`**: Renders the `StencilGrid` at any target pixel width (`1600px`, `2400px`, `3840px`) for crisp live preview and PNG download. Groups consecutive font-size strings to minimize `ctx.font` state changes.
- **`exportStencilToSvg()`**: Serializes every cell as an XML `<text>` element with exact `(x, y)` coordinates, `font-size`, and hex `fill` color — producing infinitely scalable vector artwork.
- **`exportStencilToText()`**: Outputs a plain-text newline-delimited character matrix for clipboard copying.

---

## Module & File Breakdown

| File | Responsibility |
| :--- | :--- |
| `src/engine/types.ts` | Defines `StencilSettings`, `StencilGrid`, `StencilCell`, `FONT_OPTIONS`, and `DEFAULT_SETTINGS`. |
| `src/engine/stencilEngine.ts` | Image sampling, Sobel edge detection, color quantization, Canvas renderer, SVG & text exporters. |
| `src/engine/samples.ts` | Built-in SVG sample images (`Prism Portrait`, `Alpine Sunset`, `Botanical Pop`) and `STENCIL_PRESETS`. |
| `src/components/CanvasStage.tsx` | Responsive canvas stage, Fit/Zoom bar, `Stencil` / `Split` / `Side-by-Side` view modes, and telemetry footer. |
| `src/components/Inspector.tsx` | Control sidebar for presets, typography, color matching, backdrop swatches, cutout masks, and export actions. |
| `src/App.tsx` | Top-level state, file upload, window drag-and-drop, `Ctrl+V` clipboard paste, Google Font readiness (`document.fonts`), and download triggers. |
| `src/index.css` | Dark studio theme tokens, checkerboard transparency backing, split-slider styling, and responsive breakpoints. |
| `start-stencil-studio.bat` | Windows launcher script that starts Vite on port `5173` and opens the browser. |
