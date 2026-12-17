import {
  FONT_OPTIONS,
  type FontOption,
  type StencilCell,
  type StencilGrid,
  type StencilSettings,
} from './types';

// Pure letters density ramp ordered from heaviest visual ink density to lightest
const LETTERS_DENSITY_RAMP = 'MWNBHQKDAEXVCTILJYZFSrvcil+:-. ';
const STENCIL_DENSITY_RAMP = 'MWBHKEAXVCTILJ+:- ';

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function resolveBackgroundColor(settings: StencilSettings): string | null {
  switch (settings.backgroundMode) {
    case 'dark':
      return '#0b0d12';
    case 'white':
      return '#ffffff';
    case 'paper':
      return '#f6f1e7';
    case 'transparent':
      return null;
    case 'custom':
      return settings.customBgColor || '#0b0d12';
  }
}

export function getFontOption(fontId: string): FontOption {
  return FONT_OPTIONS.find((f) => f.id === fontId) ?? FONT_OPTIONS[0];
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function adjustColor(
  r: number,
  g: number,
  b: number,
  contrast: number,
  brightness: number,
  saturation: number
): [number, number, number] {
  // Brightness (-50..50 -> -100..100 offset)
  const bOffset = brightness * 2.0;
  // Contrast (-50..100)
  const cFactor = (259 * (contrast * 2.0 + 255)) / (255 * (259 - contrast * 2.0));

  let nr = clamp(cFactor * (r + bOffset - 128) + 128, 0, 255);
  let ng = clamp(cFactor * (g + bOffset - 128) + 128, 0, 255);
  let nb = clamp(cFactor * (b + bOffset - 128) + 128, 0, 255);

  // Saturation (-50..100 -> factor 0.5..2.0)
  if (saturation !== 0) {
    const satFactor = 1 + saturation / 100;
    const gray = 0.299 * nr + 0.587 * ng + 0.114 * nb;
    nr = clamp(gray + (nr - gray) * satFactor, 0, 255);
    ng = clamp(gray + (ng - gray) * satFactor, 0, 255);
    nb = clamp(gray + (nb - gray) * satFactor, 0, 255);
  }

  return [Math.round(nr), Math.round(ng), Math.round(nb)];
}

function quantizeChannel(val: number, levels: number): number {
  if (levels <= 1) return 128;
  const step = 255 / (levels - 1);
  return Math.round(Math.round(val / step) * step);
}

function computeLuminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function buildStencilGrid(
  image: HTMLImageElement | HTMLCanvasElement,
  settings: StencilSettings
): StencilGrid {
  const imgW = image instanceof HTMLImageElement ? image.naturalWidth : image.width;
  const imgH = image instanceof HTMLImageElement ? image.naturalHeight : image.height;
  const safeW = Math.max(1, imgW);
  const safeH = Math.max(1, imgH);

  const font = getFontOption(settings.fontId);
  const cols = clamp(Math.round(settings.columns), 16, 260);

  // Character cell geometry preserving source image aspect ratio
  const baseCellHeight = 20;
  const cellWidth = baseCellHeight * font.charAspect * settings.letterSpacing;
  const cellHeight = baseCellHeight * settings.lineHeight;

  const targetCanvasWidth = cols * cellWidth;
  const targetCanvasHeight = targetCanvasWidth * (safeH / safeW);
  const rows = Math.max(8, Math.round(targetCanvasHeight / cellHeight));
  const width = Math.round(cols * cellWidth);
  const height = Math.round(rows * cellHeight);

  // Sample image onto exact (cols x rows) offscreen grid with high quality averaging
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = cols;
  sampleCanvas.height = rows;
  const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!sCtx) {
    throw new Error('Could not acquire 2D canvas context for image sampling.');
  }
  sCtx.imageSmoothingEnabled = true;
  sCtx.imageSmoothingQuality = 'high';
  sCtx.drawImage(image, 0, 0, cols, rows);

  const { data } = sCtx.getImageData(0, 0, cols, rows);

  // Precompute raw adjusted luminance map for Sobel edge boost
  const rawLuma = new Float32Array(cols * rows);
  const adjRgb = new Uint8ClampedArray(cols * rows * 4);

  for (let i = 0; i < cols * rows; i++) {
    const idx = i * 4;
    const alpha = data[idx + 3] / 255;
    // Composite transparent pixels over chosen background (or black if transparent)
    const r0 = data[idx];
    const g0 = data[idx + 1];
    const b0 = data[idx + 2];

    const [ar, ag, ab] = adjustColor(
      r0,
      g0,
      b0,
      settings.contrast,
      settings.brightness,
      settings.saturation
    );

    adjRgb[idx] = ar;
    adjRgb[idx + 1] = ag;
    adjRgb[idx + 2] = ab;
    adjRgb[idx + 3] = Math.round(alpha * 255);
    rawLuma[i] = computeLuminance(ar, ag, ab);
  }

  // Optional edge detection for sharper facial/object details
  const edgeStrength = settings.edgeBoost / 100;
  const edges = new Float32Array(cols * rows);
  if (edgeStrength > 0) {
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const tl = rawLuma[(y - 1) * cols + (x - 1)];
        const tc = rawLuma[(y - 1) * cols + x];
        const tr = rawLuma[(y - 1) * cols + (x + 1)];
        const ml = rawLuma[y * cols + (x - 1)];
        const mr = rawLuma[y * cols + (x + 1)];
        const bl = rawLuma[(y + 1) * cols + (x - 1)];
        const bc = rawLuma[(y + 1) * cols + x];
        const br = rawLuma[(y + 1) * cols + (x + 1)];

        const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        edges[y * cols + x] = clamp(Math.sqrt(gx * gx + gy * gy), 0, 1);
      }
    }
  }

  // Prepare custom text stream
  let wordStream = settings.customText || 'STENCIL ';
  if (!settings.preserveSpaces) {
    wordStream = wordStream.replace(/\s+/g, '');
  }
  if (wordStream.length === 0) {
    wordStream = 'STENCIL';
  }

  const [monoR, monoG, monoB] = hexToRgb(settings.monoColor);
  const bgColor = resolveBackgroundColor(settings);
  const isLightBg =
    settings.backgroundMode === 'white' ||
    settings.backgroundMode === 'paper' ||
    (settings.backgroundMode === 'custom' &&
      computeLuminance(...hexToRgb(settings.customBgColor)) > 0.55);

  // Determine per-channel quantization levels from total target palette granularity
  const quantLevels = Math.max(2, Math.round(Math.cbrt(settings.paletteLevels * 4)));
  const colorSet = new Set<string>();
  const cells: StencilCell[] = [];

  let charCursor = 0;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      const idx = i * 4;
      const alpha = adjRgb[idx + 3] / 255;

      // Skip fully transparent source pixels
      if (alpha < 0.08) {
        if (settings.mode === 'words' && settings.preserveSpaces) {
          charCursor++;
        }
        continue;
      }

      let r = adjRgb[idx];
      let g = adjRgb[idx + 1];
      let b = adjRgb[idx + 2];
      const luma = rawLuma[i];
      const edge = edges[i];

      // Cutout filter: drop solid dark or light background pixels
      const luma255 = luma * 255;
      if (settings.cutoutMode === 'drop_dark' && luma255 < settings.cutoutThreshold) {
        if (settings.mode === 'words' && settings.preserveSpaces) charCursor++;
        continue;
      }
      if (settings.cutoutMode === 'drop_light' && luma255 > 255 - settings.cutoutThreshold) {
        if (settings.mode === 'words' && settings.preserveSpaces) charCursor++;
        continue;
      }

      // Color mode resolution
      if (settings.colorMode === 'quantized' || settings.mode === 'stencil_cutout') {
        const levels = settings.mode === 'stencil_cutout' ? Math.min(quantLevels, 5) : quantLevels;
        r = quantizeChannel(r, levels);
        g = quantizeChannel(g, levels);
        b = quantizeChannel(b, levels);
      } else if (settings.colorMode === 'monochrome') {
        r = monoR;
        g = monoG;
        b = monoB;
      }

      // Apply subtle edge boost to luminance / color pop so contours stand out
      const effectiveLuma = clamp(
        luma + (isLightBg ? -edge * edgeStrength * 0.35 : edge * edgeStrength * 0.35),
        0,
        1
      );

      if (edgeStrength > 0 && edge > 0.15 && settings.colorMode !== 'monochrome') {
        const boost = 1 + edge * edgeStrength * 0.25;
        r = clamp(Math.round(r * boost), 0, 255);
        g = clamp(Math.round(g * boost), 0, 255);
        b = clamp(Math.round(b * boost), 0, 255);
      }

      // Choose character based on mode
      let char = 'A';
      if (settings.mode === 'words') {
        char = wordStream[charCursor % wordStream.length];
        charCursor++;
        if (char === ' ') {
          continue;
        }
      } else if (settings.mode === 'binary') {
        char = effectiveLuma > 0.5 ? '1' : '0';
      } else {
        const ramp =
          settings.mode === 'stencil_cutout' ? STENCIL_DENSITY_RAMP : LETTERS_DENSITY_RAMP;
        // On dark background, bright pixels get dense heavy letters; on light background, dark pixels get heavy letters
        let t = isLightBg ? effectiveLuma : 1 - effectiveLuma;
        if (settings.invertRamp) {
          t = 1 - t;
        }
        const rampIdx = clamp(Math.floor(t * (ramp.length - 1)), 0, ramp.length - 1);
        char = ramp[rampIdx];
        if (char === ' ') {
          continue;
        }
      }

      // Determine letter scale
      let scale = 1.0;
      if (settings.sizingMode === 'luminance') {
        const factor = isLightBg ? 1 - effectiveLuma : effectiveLuma;
        scale = settings.minScale + (1 - settings.minScale) * factor;
      } else if (settings.sizingMode === 'inverse_luminance') {
        const factor = isLightBg ? effectiveLuma : 1 - effectiveLuma;
        scale = settings.minScale + (1 - settings.minScale) * factor;
      }

      // Slight edge emphasis in scale
      if (edgeStrength > 0 && settings.sizingMode !== 'uniform') {
        scale = clamp(scale + edge * edgeStrength * 0.15, settings.minScale, 1.08);
      }

      colorSet.add(`${r},${g},${b}`);
      cells.push({
        col,
        row,
        char,
        r,
        g,
        b,
        luminance: effectiveLuma,
        scale,
        opacity: alpha,
      });
    }
  }

  return {
    cols,
    rows,
    cellWidth,
    cellHeight,
    width,
    height,
    cells,
    bgColor,
    font,
    uniqueColors: colorSet.size,
  };
}

export function renderStencilToCanvas(
  canvas: HTMLCanvasElement,
  grid: StencilGrid,
  settings: StencilSettings,
  sourceImage: HTMLImageElement | HTMLCanvasElement | null,
  targetWidth?: number
): void {
  const scaleFactor = targetWidth ? targetWidth / grid.width : 1;
  const outWidth = Math.max(1, Math.round(grid.width * scaleFactor));
  const outHeight = Math.max(1, Math.round(grid.height * scaleFactor));

  canvas.width = outWidth;
  canvas.height = outHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, outWidth, outHeight);

  // Fill background unless transparent
  if (grid.bgColor !== null) {
    ctx.fillStyle = grid.bgColor;
    ctx.fillRect(0, 0, outWidth, outHeight);
  }

  // Optional subtle ghosted photo underlay
  if (sourceImage && settings.underlayOpacity > 0) {
    ctx.save();
    ctx.globalAlpha = settings.underlayOpacity;
    ctx.drawImage(sourceImage, 0, 0, outWidth, outHeight);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const baseFontSize = grid.cellHeight * 0.96 * scaleFactor;
  const cw = grid.cellWidth * scaleFactor;
  const ch = grid.cellHeight * scaleFactor;
  const fontSpecPrefix = `${grid.font.weight} `;
  const fontSpecSuffix = `px ${grid.font.family}`;

  // Group font sizes quantized to 0.5px increments to minimize ctx.font string churn
  let lastFontStr = '';

  for (let i = 0; i < grid.cells.length; i++) {
    const cell = grid.cells[i];
    const px = (cell.col + 0.5) * cw;
    const py = (cell.row + 0.5) * ch;
    const fontSize = Math.max(3, Math.round(baseFontSize * cell.scale * 2) / 2);
    const fontStr = `${fontSpecPrefix}${fontSize}${fontSpecSuffix}`;

    if (fontStr !== lastFontStr) {
      ctx.font = fontStr;
      lastFontStr = fontStr;
    }

    const fill =
      cell.opacity < 0.99
        ? `rgba(${cell.r}, ${cell.g}, ${cell.b}, ${cell.opacity.toFixed(2)})`
        : `rgb(${cell.r}, ${cell.g}, ${cell.b})`;

    if (settings.strokeWidth > 0) {
      ctx.lineWidth = settings.strokeWidth * scaleFactor * 0.8;
      ctx.strokeStyle = grid.bgColor ?? '#000000';
      ctx.strokeText(cell.char, px, py);
    }

    ctx.fillStyle = fill;
    ctx.fillText(cell.char, px, py);
  }
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function exportStencilToSvg(grid: StencilGrid, settings: StencilSettings): string {
  const baseFontSize = grid.cellHeight * 0.96;
  const lines: string[] = [];

  lines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid.width} ${grid.height}" width="${grid.width}" height="${grid.height}">`
  );
  lines.push(
    `  <style>text { font-family: ${escapeXml(grid.font.family)}; font-weight: ${grid.font.weight}; dominant-baseline: central; text-anchor: middle; }</style>`
  );

  if (grid.bgColor !== null) {
    lines.push(`  <rect width="100%" height="100%" fill="${escapeXml(grid.bgColor)}" />`);
  }

  lines.push('  <g>');
  for (let i = 0; i < grid.cells.length; i++) {
    const cell = grid.cells[i];
    const x = ((cell.col + 0.5) * grid.cellWidth).toFixed(2);
    const y = ((cell.row + 0.5) * grid.cellHeight).toFixed(2);
    const fs = Math.max(3, baseFontSize * cell.scale).toFixed(1);
    const hex = `#${cell.r.toString(16).padStart(2, '0')}${cell.g.toString(16).padStart(2, '0')}${cell.b.toString(16).padStart(2, '0')}`;
    const opacityAttr = cell.opacity < 0.99 ? ` fill-opacity="${cell.opacity.toFixed(2)}"` : '';
    const strokeAttr =
      settings.strokeWidth > 0
        ? ` stroke="${escapeXml(grid.bgColor ?? '#000000')}" stroke-width="${(settings.strokeWidth * 0.8).toFixed(2)}"`
        : '';

    lines.push(
      `    <text x="${x}" y="${y}" font-size="${fs}" fill="${hex}"${opacityAttr}${strokeAttr}>${escapeXml(cell.char)}</text>`
    );
  }
  lines.push('  </g>');
  lines.push('</svg>');

  return lines.join('\n');
}

export function exportStencilToText(grid: StencilGrid): string {
  const matrix: string[][] = Array.from({ length: grid.rows }, () =>
    Array.from({ length: grid.cols }, () => ' ')
  );
  for (const cell of grid.cells) {
    if (cell.row >= 0 && cell.row < grid.rows && cell.col >= 0 && cell.col < grid.cols) {
      matrix[cell.row][cell.col] = cell.char;
    }
  }
  return matrix.map((row) => row.join('')).join('\n');
}
