# LetterStencil Studio — Photo to Color-Matched Letter Stencil

**LetterStencil Studio** is a fast, privacy-first web application that converts any uploaded photo into a full **color-matched letter stencil** — forming your image out of custom words, names, quotes, or luminance-mapped typography while preserving the original photo's exact colors, contours, and proportions. Every stencil can be previewed live and downloaded as a **high-resolution PNG** (up to 4K), an **infinitely scalable vector SVG**, or **plain text**.

![LetterStencil Studio Dashboard](docs/images/studio-dashboard.png)

---

## Key Features

- **Photo-to-Letter Stencil Conversion**: Upload any image (`PNG`, `JPG`, `WebP`, `SVG`), drag-and-drop anywhere in the studio, paste directly from clipboard (`Ctrl+V`), or test instantly with built-in sample artworks (`Prism Portrait`, `Alpine Sunset`, `Botanical Pop`).
- **True Original Color Matching**: Samples each grid cell with high-quality area averaging so every letter matches the exact `(R, G, B)` color of the original photo, with optional Contrast, Saturation, Brightness, and Sobel Edge Sharpness controls.
- **4 Typographic Stencil Modes**:
  - **Custom Words**: Fill the entire photo with repeating words, names, or phrases.
  - **Density Letters**: Map pixel brightness to a curated typographic ink-weight ramp.
  - **Stencil Cutout**: Bold street-stencil font paired with posterized ink layers and backdrop removal.
  - **Binary (`0` / `1`)**: Classic digital binary portrait matrix.
- **6 Built-In Display & Stencil Fonts**: `Black Ops One` (Stencil Cut), `JetBrains Mono`, `Space Mono`, `Bebas Neue`, `Oswald`, and `Playfair Display`.
- **Interactive Comparison Views**: Switch seamlessly between **Stencil**, draggable **Split Compare** (Original vs. Stencil), and **Side-by-Side** modes with responsive Fit/Zoom controls.
- **Print-Ready & Vector Exports**:
  - **PNG Export**: `1600px`, `2400px`, or `4K (3840px)` width, including **transparent background** support.
  - **SVG Export**: Pure vector `<text>` elements with exact hex colors and styling for Illustrator, Figma, laser cutting, or large-format print.
  - **Clipboard Text Export**: Copy the full character grid as plain text.

---

## How It Works

![Photo-to-Letter Stencil Pipeline](docs/images/stencil-pipeline.svg)

1. **Aspect-Preserving Grid Sampling**: Calculates cell width and height using each typeface's `charAspect` (`width / height`) so the rendered letter mosaic never stretches or squashes your photo.
2. **Color & Edge Enhancement**: Applies brightness, contrast, and saturation adjustments plus an optional 3×3 Sobel gradient edge detector (`edgeBoost`) so eyes, contours, and fine details remain crisp in letters.
3. **Letter & Cutout Mapping**: Assigns characters from your custom word stream or luminance density ramp, optionally scaling letter size by tone (`Bright = Big` / `Dark = Big`) and masking out solid dark or light backdrops.
4. **Canvas & Vector Rendering**: Draws crisp glyphs onto high-DPI HTML5 `<canvas>` for live preview & PNG export, or serializes exact `<text>` coordinates into standalone `.svg` files.

![Stencil Modes Showcase](docs/images/stencil-modes-showcase.svg)

---

## Project Structure

```text
.
├── docs/
│   ├── ARCHITECTURE.md               # Deep technical breakdown of the engine & components
│   ├── USER_GUIDE.md                 # Complete guide to modes, controls & exports
│   └── images/
│       ├── studio-dashboard.png      # Live LetterStencil Studio UI screenshot
│       ├── stencil-pipeline.svg      # 4-stage photo-to-letter pipeline diagram
│       └── stencil-modes-showcase.svg# Visual overview of letter modes & exports
├── src/
│   ├── components/
│   │   ├── CanvasStage.tsx           # Interactive viewport, Split/Side-by-Side compare, Zoom
│   │   └── Inspector.tsx             # Right-hand studio controls, presets & export bar
│   ├── engine/
│   │   ├── samples.ts                # Built-in sample SVG photos & quick style presets
│   │   ├── stencilEngine.ts          # Core sampling, Sobel edge boost, Canvas & SVG exporters
│   │   └── types.ts                  # TypeScript interfaces, font registry & default settings
│   ├── App.tsx                       # App state, file upload/drop/paste, font loading, downloads
│   ├── index.css                     # Dark studio design system & responsive layout
│   └── main.tsx                      # React 19 entry point
├── index.html                        # App shell & Google Fonts imports
├── package.json                      # Dependencies & Vite/TypeScript scripts
├── start-stencil-studio.bat          # One-click Windows launcher (starts Vite & opens browser)
├── tsconfig.json                     # TypeScript project references
├── tsconfig.app.json                 # App TypeScript compiler config
├── tsconfig.node.json                # Vite config TypeScript settings
└── vite.config.ts                    # Vite + React bundler configuration
```

---

## Quick Start

### Prerequisites
- **Node.js** `v18+` (tested on `v22.14.0`) and **npm**

### Run Locally
```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```
Then open `http://localhost:5173/` in your browser.

### Windows One-Click Launcher
Double-click `start-stencil-studio.bat` in the project root — it automatically installs dependencies if needed, starts the local Vite server, and opens `http://localhost:5173/` in your default browser.

### Production Build
```bash
npm run build
```
Outputs the optimized static bundle into `dist/`.

---

## Documentation

- **[Architecture & Engine Guide](docs/ARCHITECTURE.md)** — Detailed explanation of the sampling math, Sobel edge detection, color quantization, and Canvas/SVG export pipeline.
- **[User Guide](docs/USER_GUIDE.md)** — Walkthrough of every control, preset, comparison view, and export option.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6
- **Rendering & Export**: Native HTML5 2D Canvas API + Pure XML SVG Generator
- **Icons & Typography**: Lucide React + Google Fonts (`Black Ops One`, `JetBrains Mono`, `Space Mono`, `Bebas Neue`, `Oswald`, `Playfair Display`, `Inter`)
