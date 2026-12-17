export type LetterMode = 'words' | 'luminance' | 'stencil_cutout' | 'binary';

export type BackgroundMode = 'dark' | 'white' | 'paper' | 'transparent' | 'custom';

export type SizingMode = 'uniform' | 'luminance' | 'inverse_luminance';

export type CutoutMode = 'none' | 'drop_dark' | 'drop_light';

export type ColorMode = 'original' | 'quantized' | 'monochrome';

export interface FontOption {
  id: string;
  label: string;
  family: string;
  weight: string;
  charAspect: number; // width / height ratio for grid aspect fidelity
}

export const FONT_OPTIONS: FontOption[] = [
  {
    id: 'black-ops',
    label: 'Stencil Cut (Black Ops)',
    family: '"Black Ops One", Impact, sans-serif',
    weight: '400',
    charAspect: 0.72,
  },
  {
    id: 'jetbrains',
    label: 'Mono Crisp (JetBrains)',
    family: '"JetBrains Mono", monospace',
    weight: '800',
    charAspect: 0.62,
  },
  {
    id: 'space-mono',
    label: 'Editorial Mono (Space)',
    family: '"Space Mono", monospace',
    weight: '700',
    charAspect: 0.62,
  },
  {
    id: 'bebas',
    label: 'Condensed Poster (Bebas)',
    family: '"Bebas Neue", Impact, sans-serif',
    weight: '400',
    charAspect: 0.56,
  },
  {
    id: 'oswald',
    label: 'Bold Gothic (Oswald)',
    family: '"Oswald", sans-serif',
    weight: '700',
    charAspect: 0.6,
  },
  {
    id: 'playfair',
    label: 'Serif Display (Playfair)',
    family: '"Playfair Display", Georgia, serif',
    weight: '900',
    charAspect: 0.7,
  },
];

export interface StencilSettings {
  mode: LetterMode;
  customText: string;
  preserveSpaces: boolean;
  columns: number; // 24 to 220
  fontId: string;
  letterSpacing: number; // 0.8 to 1.4 multiplier
  lineHeight: number; // 0.85 to 1.35 multiplier
  sizingMode: SizingMode;
  minScale: number; // 0.25 to 1.0
  colorMode: ColorMode;
  paletteLevels: number; // 2 to 24 when quantized
  monoColor: string;
  backgroundMode: BackgroundMode;
  customBgColor: string;
  contrast: number; // -50 to 100
  brightness: number; // -50 to 50
  saturation: number; // -50 to 100
  edgeBoost: number; // 0 to 100
  cutoutMode: CutoutMode;
  cutoutThreshold: number; // 0 to 120
  underlayOpacity: number; // 0 to 0.4
  invertRamp: boolean;
  strokeWidth: number; // 0 to 2 (optional stencil outline)
}

export const DEFAULT_SETTINGS: StencilSettings = {
  mode: 'words',
  customText: 'LOVE ART ',
  preserveSpaces: false,
  columns: 96,
  fontId: 'black-ops',
  letterSpacing: 1.0,
  lineHeight: 1.0,
  sizingMode: 'uniform',
  minScale: 0.35,
  colorMode: 'original',
  paletteLevels: 8,
  monoColor: '#ffffff',
  backgroundMode: 'dark',
  customBgColor: '#12141c',
  contrast: 12,
  brightness: 4,
  saturation: 15,
  edgeBoost: 20,
  cutoutMode: 'none',
  cutoutThreshold: 24,
  underlayOpacity: 0,
  invertRamp: false,
  strokeWidth: 0,
};

export interface StencilCell {
  col: number;
  row: number;
  char: string;
  r: number;
  g: number;
  b: number;
  luminance: number; // 0..1
  scale: number; // 0..1
  opacity: number; // 0..1
}

export interface StencilGrid {
  cols: number;
  rows: number;
  cellWidth: number;
  cellHeight: number;
  width: number;
  height: number;
  cells: StencilCell[];
  bgColor: string | null; // null = transparent
  font: FontOption;
  uniqueColors: number;
}
