import type { StencilSettings } from './types';

export interface SamplePhoto {
  id: string;
  label: string;
  dataUrl: string;
  suggestedText: string;
}

export interface StencilPreset {
  id: string;
  name: string;
  description: string;
  patch: Partial<StencilSettings>;
}

export const STENCIL_PRESETS: StencilPreset[] = [
  {
    id: 'true-word-mosaic',
    name: 'True-Color Word',
    description: 'Your words in exact original photo colors',
    patch: {
      mode: 'words',
      fontId: 'black-ops',
      sizingMode: 'uniform',
      colorMode: 'original',
      backgroundMode: 'dark',
      contrast: 12,
      saturation: 18,
      edgeBoost: 20,
      cutoutMode: 'none',
      underlayOpacity: 0,
    },
  },
  {
    id: 'luminance-portrait',
    name: 'Typographic Portrait',
    description: 'Density-mapped letters with adaptive sizing',
    patch: {
      mode: 'luminance',
      fontId: 'jetbrains',
      sizingMode: 'luminance',
      minScale: 0.35,
      colorMode: 'original',
      backgroundMode: 'dark',
      contrast: 18,
      saturation: 12,
      edgeBoost: 30,
      cutoutMode: 'none',
      underlayOpacity: 0,
    },
  },
  {
    id: 'stencil-cutout',
    name: 'Street Stencil',
    description: 'Bold stencil font with posterized ink layers',
    patch: {
      mode: 'stencil_cutout',
      fontId: 'black-ops',
      sizingMode: 'luminance',
      minScale: 0.42,
      colorMode: 'quantized',
      paletteLevels: 6,
      backgroundMode: 'paper',
      contrast: 26,
      saturation: 25,
      edgeBoost: 35,
      cutoutMode: 'drop_light',
      cutoutThreshold: 22,
      underlayOpacity: 0,
    },
  },
  {
    id: 'white-gallery',
    name: 'Gallery Print',
    description: 'Crisp full-color words on pure white',
    patch: {
      mode: 'words',
      fontId: 'bebas',
      sizingMode: 'inverse_luminance',
      minScale: 0.45,
      colorMode: 'original',
      backgroundMode: 'white',
      contrast: 15,
      saturation: 22,
      edgeBoost: 25,
      cutoutMode: 'none',
      underlayOpacity: 0,
    },
  },
];

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'prism-portrait',
    label: 'Prism Portrait',
    suggestedText: 'VISION ART ',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#141833"/>
            <stop offset="50%" stop-color="#281642"/>
            <stop offset="100%" stop-color="#0b1d2e"/>
          </linearGradient>
          <radialGradient id="glow1" cx="50%" cy="42%" r="45%">
            <stop offset="0%" stop-color="#ff6b6b" stop-opacity="0.85"/>
            <stop offset="45%" stop-color="#feca57" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#141833" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="faceL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ff9f43"/>
            <stop offset="50%" stop-color="#ff6b6b"/>
            <stop offset="100%" stop-color="#ee5253"/>
          </linearGradient>
          <linearGradient id="faceR" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#48dbfb"/>
            <stop offset="55%" stop-color="#0abde3"/>
            <stop offset="100%" stop-color="#5f27cd"/>
          </linearGradient>
          <linearGradient id="crown" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#ff6b6b"/>
            <stop offset="50%" stop-color="#feca57"/>
            <stop offset="100%" stop-color="#1dd1a1"/>
          </linearGradient>
        </defs>
        <rect width="600" height="720" fill="url(#bg1)"/>
        <rect width="600" height="720" fill="url(#glow1)"/>
        <circle cx="300" cy="300" r="220" fill="none" stroke="#ff9ff3" stroke-width="10" opacity="0.45"/>
        <circle cx="300" cy="300" r="185" fill="none" stroke="#48dbfb" stroke-width="6" opacity="0.6"/>
        <!-- Shoulders -->
        <path d="M90 720 C110 555, 195 495, 300 495 C405 495, 490 555, 510 720 Z" fill="#1dd1a1"/>
        <path d="M300 495 C405 495, 490 555, 510 720 L300 720 Z" fill="#5f27cd"/>
        <!-- Neck -->
        <rect x="258" y="425" width="84" height="100" rx="24" fill="#f368e0"/>
        <!-- Head silhouette split -->
        <path d="M180 280 C180 170, 235 125, 300 125 L300 455 C235 455, 180 390, 180 280 Z" fill="url(#faceL)"/>
        <path d="M300 125 C365 125, 420 170, 420 280 C420 390, 365 455, 300 455 Z" fill="url(#faceR)"/>
        <!-- Hair / Crown -->
        <path d="M165 265 C155 145, 225 85, 300 85 C375 85, 445 145, 435 265 C415 205, 365 175, 300 175 C235 175, 185 205, 165 265 Z" fill="url(#crown)"/>
        <!-- Sunglasses / Eyes -->
        <rect x="198" y="255" width="90" height="52" rx="16" fill="#101322" stroke="#feca57" stroke-width="6"/>
        <rect x="312" y="255" width="90" height="52" rx="16" fill="#101322" stroke="#48dbfb" stroke-width="6"/>
        <line x1="288" y1="278" x2="312" y2="278" stroke="#ffffff" stroke-width="6"/>
        <circle cx="235" cy="278" r="10" fill="#ff9f43"/>
        <circle cx="350" cy="278" r="10" fill="#1dd1a1"/>
        <!-- Nose & Mouth -->
        <polygon points="300,295 284,352 316,352" fill="#ffffff" opacity="0.28"/>
        <path d="M254 390 Q300 422 346 390" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'sunset-peaks',
    label: 'Alpine Sunset',
    suggestedText: 'HORIZON ',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 540">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#191654"/>
            <stop offset="45%" stop-color="#b24592"/>
            <stop offset="78%" stop-color="#f15f79"/>
            <stop offset="100%" stop-color="#ffba5a"/>
          </linearGradient>
          <radialGradient id="sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff7ae"/>
            <stop offset="60%" stop-color="#ff9f43"/>
            <stop offset="100%" stop-color="#ff6b6b" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="720" height="540" fill="url(#sky)"/>
        <circle cx="360" cy="250" r="145" fill="url(#sun)"/>
        <circle cx="360" cy="250" r="82" fill="#ffeaa7"/>
        <!-- Back Mountains -->
        <polygon points="0,390 140,210 290,390" fill="#5f27cd"/>
        <polygon points="190,390 385,175 565,390" fill="#341f97"/>
        <polygon points="440,390 610,220 720,360 720,390" fill="#574b90"/>
        <!-- Front Mountains -->
        <polygon points="-20,460 190,265 400,460" fill="#1e272e"/>
        <polygon points="190,265 265,338 220,355 190,320 155,345" fill="#ff9f43" opacity="0.85"/>
        <polygon points="290,460 525,240 740,460" fill="#0f172a"/>
        <polygon points="525,240 595,308 550,328 518,295" fill="#48dbfb" opacity="0.75"/>
        <!-- Lake reflection -->
        <rect x="0" y="425" width="720" height="115" fill="#0c2461"/>
        <ellipse cx="360" cy="468" rx="160" ry="18" fill="#ff9f43" opacity="0.75"/>
        <ellipse cx="360" cy="498" rx="105" ry="10" fill="#ffeaa7" opacity="0.7"/>
        <ellipse cx="360" cy="522" rx="60" ry="6" fill="#ff6b6b" opacity="0.65"/>
      </svg>
    `),
  },
  {
    id: 'botanical-bloom',
    label: 'Botanical Pop',
    suggestedText: 'BLOOM ',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
        <defs>
          <radialGradient id="bgB" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stop-color="#0a3d62"/>
            <stop offset="100%" stop-color="#071321"/>
          </radialGradient>
        </defs>
        <rect width="600" height="600" fill="url(#bgB)"/>
        <!-- Leaves -->
        <path d="M300 420 C170 430, 110 340, 150 265 C225 280, 275 340, 300 420 Z" fill="#1dd1a1"/>
        <path d="M300 420 C430 430, 490 340, 450 265 C375 280, 325 340, 300 420 Z" fill="#10ac84"/>
        <rect x="288" y="340" width="24" height="230" rx="12" fill="#00d2d3"/>
        <!-- Petals -->
        <g transform="translate(300,260)">
          <ellipse cx="0" cy="-95" rx="46" ry="88" fill="#ff6b6b"/>
          <ellipse cx="0" cy="-95" rx="46" ry="88" fill="#ff9f43" transform="rotate(45)"/>
          <ellipse cx="0" cy="-95" rx="46" ry="88" fill="#feca57" transform="rotate(90)"/>
          <ellipse cx="0" cy="-95" rx="46" ry="88" fill="#ff9ff3" transform="rotate(135)"/>
          <ellipse cx="0" cy="-95" rx="46" ry="88" fill="#f368e0" transform="rotate(180)"/>
          <ellipse cx="0" cy="-95" rx="46" ry="88" fill="#ff6b6b" transform="rotate(225)"/>
          <ellipse cx="0" cy="-95" rx="46" ry="88" fill="#ff9f43" transform="rotate(270)"/>
          <ellipse cx="0" cy="-95" rx="46" ry="88" fill="#feca57" transform="rotate(315)"/>
          <circle cx="0" cy="0" r="64" fill="#222f3e" stroke="#ffffff" stroke-width="8"/>
          <circle cx="0" cy="0" r="38" fill="#48dbfb"/>
          <circle cx="0" cy="0" r="16" fill="#ffeaa7"/>
        </g>
      </svg>
    `),
  },
];
