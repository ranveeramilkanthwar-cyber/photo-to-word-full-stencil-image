import React from 'react';
import {
  Copy,
  Download,
  FileCode2,
  Palette,
  RotateCcw,
  Scissors,
  Sparkles,
  Type,
} from 'lucide-react';
import { STENCIL_PRESETS } from '../engine/samples';
import {
  FONT_OPTIONS,
  type BackgroundMode,
  type ColorMode,
  type CutoutMode,
  type LetterMode,
  type SizingMode,
  type StencilSettings,
} from '../engine/types';

export type ExportScale = 1600 | 2400 | 3840;

interface InspectorProps {
  settings: StencilSettings;
  onChange: (patch: Partial<StencilSettings>) => void;
  onReset: () => void;
  exportResolution: ExportScale;
  onExportResolutionChange: (res: ExportScale) => void;
  onDownloadPng: () => void;
  onDownloadSvg: () => void;
  onCopyText: () => void;
  canExport: boolean;
}

const MODE_OPTIONS: { id: LetterMode; label: string }[] = [
  { id: 'words', label: 'Custom Words' },
  { id: 'luminance', label: 'Density Letters' },
  { id: 'stencil_cutout', label: 'Stencil Cutout' },
  { id: 'binary', label: 'Binary 0/1' },
];

const COLOR_OPTIONS: { id: ColorMode; label: string }[] = [
  { id: 'original', label: 'Original Colors' },
  { id: 'quantized', label: 'Ink Layers' },
  { id: 'monochrome', label: 'Single Ink' },
];

const SIZING_OPTIONS: { id: SizingMode; label: string }[] = [
  { id: 'uniform', label: 'Uniform' },
  { id: 'luminance', label: 'Bright = Big' },
  { id: 'inverse_luminance', label: 'Dark = Big' },
];

const BG_SWATCHES: { id: BackgroundMode; label: string; bg: string; fg: string }[] = [
  { id: 'dark', label: 'Dark', bg: '#0b0d12', fg: '#e2e8f0' },
  { id: 'white', label: 'White', bg: '#ffffff', fg: '#0f172a' },
  { id: 'paper', label: 'Paper', bg: '#f6f1e7', fg: '#292524' },
  { id: 'transparent', label: 'Clear', bg: 'transparent', fg: '#cbd5e1' },
  { id: 'custom', label: 'Pick', bg: 'linear-gradient(135deg,#ec4899,#6366f1)', fg: '#ffffff' },
];

const CUTOUT_OPTIONS: { id: CutoutMode; label: string }[] = [
  { id: 'none', label: 'Full Frame' },
  { id: 'drop_dark', label: 'Drop Dark' },
  { id: 'drop_light', label: 'Drop Light' },
];

export const Inspector: React.FC<InspectorProps> = ({
  settings,
  onChange,
  onReset,
  exportResolution,
  onExportResolutionChange,
  onDownloadPng,
  onDownloadSvg,
  onCopyText,
  canExport,
}) => {
  return (
    <aside className="inspector">
      <div className="inspector-scroll">
        {/* Quick Style Presets */}
        <div className="section-card">
          <div className="section-header">
            <div className="section-title">
              <Sparkles size={14} color="#818cf8" />
              Quick Presets
            </div>
            <button
              type="button"
              className="chip"
              onClick={onReset}
              title="Reset all settings to defaults"
            >
              <RotateCcw size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
              Reset
            </button>
          </div>
          <div className="preset-grid">
            {STENCIL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="preset-btn"
                onClick={() => onChange(preset.patch)}
              >
                <strong>{preset.name}</strong>
                <span>{preset.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Letters & Typography */}
        <div className="section-card">
          <div className="section-header">
            <div className="section-title">
              <Type size={14} color="#38bdf8" />
              Letters &amp; Stencil Font
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">Letter Pattern Mode</span>
            <div className="pill-grid">
              {MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`pill-option ${settings.mode === opt.id ? 'active' : ''}`}
                  onClick={() => onChange({ mode: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {settings.mode === 'words' && (
            <div className="control-group">
              <div className="control-row">
                <label className="control-label" htmlFor="stencil-words-input">
                  Custom Words / Name / Phrase
                </label>
                <label
                  className="control-label"
                  style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={settings.preserveSpaces}
                    onChange={(e) => onChange({ preserveSpaces: e.target.checked })}
                  />
                  Spaces
                </label>
              </div>
              <input
                id="stencil-words-input"
                type="text"
                className="text-input"
                value={settings.customText}
                placeholder="Type any word, name, or quote..."
                onChange={(e) => onChange({ customText: e.target.value })}
              />
            </div>
          )}

          {(settings.mode === 'luminance' || settings.mode === 'stencil_cutout') && (
            <label className="toggle-row">
              <span className="control-label">Invert Letter Density Ramp</span>
              <input
                type="checkbox"
                checked={settings.invertRamp}
                onChange={(e) => onChange({ invertRamp: e.target.checked })}
              />
            </label>
          )}

          <div className="control-group">
            <label className="control-label" htmlFor="font-select">
              Stencil Typeface
            </label>
            <select
              id="font-select"
              className="select-input"
              value={settings.fontId}
              onChange={(e) => onChange({ fontId: e.target.value })}
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <div className="control-row">
              <span className="control-label">Letter Grid Detail (Columns)</span>
              <span className="control-value">{settings.columns} cols</span>
            </div>
            <input
              type="range"
              min={24}
              max={220}
              step={2}
              value={settings.columns}
              onChange={(e) => onChange({ columns: Number(e.target.value) })}
            />
          </div>

          <div className="control-group">
            <span className="control-label">Letter Size Dynamics</span>
            <div className="pill-grid-3">
              {SIZING_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`pill-option ${settings.sizingMode === opt.id ? 'active' : ''}`}
                  onClick={() => onChange({ sizingMode: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {settings.sizingMode !== 'uniform' && (
            <div className="control-group">
              <div className="control-row">
                <span className="control-label">Min Letter Scale</span>
                <span className="control-value">{Math.round(settings.minScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={0.9}
                step={0.05}
                value={settings.minScale}
                onChange={(e) => onChange({ minScale: Number(e.target.value) })}
              />
            </div>
          )}

          <div className="control-group">
            <div className="control-row">
              <span className="control-label">Letter Spacing / Line Height</span>
              <span className="control-value">
                {settings.letterSpacing.toFixed(2)}× / {settings.lineHeight.toFixed(2)}×
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <input
                type="range"
                min={0.8}
                max={1.4}
                step={0.05}
                title="Horizontal letter spacing"
                value={settings.letterSpacing}
                onChange={(e) => onChange({ letterSpacing: Number(e.target.value) })}
              />
              <input
                type="range"
                min={0.85}
                max={1.35}
                step={0.05}
                title="Vertical line height"
                value={settings.lineHeight}
                onChange={(e) => onChange({ lineHeight: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {/* Color Matching & Image Tuning */}
        <div className="section-card">
          <div className="section-header">
            <div className="section-title">
              <Palette size={14} color="#f472b6" />
              Color Matching &amp; Backdrop
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">Color Mode</span>
            <div className="pill-grid-3">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`pill-option ${settings.colorMode === opt.id ? 'active' : ''}`}
                  onClick={() => onChange({ colorMode: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {settings.colorMode === 'quantized' && (
            <div className="control-group">
              <div className="control-row">
                <span className="control-label">Stencil Color Depth</span>
                <span className="control-value">{settings.paletteLevels} tones</span>
              </div>
              <input
                type="range"
                min={2}
                max={24}
                step={1}
                value={settings.paletteLevels}
                onChange={(e) => onChange({ paletteLevels: Number(e.target.value) })}
              />
            </div>
          )}

          {settings.colorMode === 'monochrome' && (
            <div className="control-row">
              <span className="control-label">Single Ink Color</span>
              <div className="color-picker-wrap">
                <span className="control-value">{settings.monoColor.toUpperCase()}</span>
                <input
                  type="color"
                  value={settings.monoColor}
                  onChange={(e) => onChange({ monoColor: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="control-group">
            <span className="control-label">Canvas Background</span>
            <div className="bg-swatches">
              {BG_SWATCHES.map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  className={`bg-swatch ${sw.id === 'transparent' ? 'checkerboard' : ''} ${
                    settings.backgroundMode === sw.id ? 'active' : ''
                  }`}
                  style={{
                    background: sw.id === 'transparent' ? undefined : sw.bg,
                    color: sw.fg,
                  }}
                  onClick={() => onChange({ backgroundMode: sw.id })}
                >
                  {sw.label}
                </button>
              ))}
            </div>
          </div>

          {settings.backgroundMode === 'custom' && (
            <div className="control-row">
              <span className="control-label">Custom Background</span>
              <div className="color-picker-wrap">
                <span className="control-value">{settings.customBgColor.toUpperCase()}</span>
                <input
                  type="color"
                  value={settings.customBgColor}
                  onChange={(e) => onChange({ customBgColor: e.target.value })}
                />
              </div>
            </div>
          )}

          <div className="control-group">
            <div className="control-row">
              <span className="control-label">Contrast</span>
              <span className="control-value">
                {settings.contrast > 0 ? `+${settings.contrast}` : settings.contrast}
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={80}
              step={2}
              value={settings.contrast}
              onChange={(e) => onChange({ contrast: Number(e.target.value) })}
            />
          </div>

          <div className="control-group">
            <div className="control-row">
              <span className="control-label">Color Saturation</span>
              <span className="control-value">
                {settings.saturation > 0 ? `+${settings.saturation}%` : `${settings.saturation}%`}
              </span>
            </div>
            <input
              type="range"
              min={-50}
              max={100}
              step={5}
              value={settings.saturation}
              onChange={(e) => onChange({ saturation: Number(e.target.value) })}
            />
          </div>

          <div className="control-group">
            <div className="control-row">
              <span className="control-label">Brightness</span>
              <span className="control-value">
                {settings.brightness > 0 ? `+${settings.brightness}` : settings.brightness}
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              step={2}
              value={settings.brightness}
              onChange={(e) => onChange({ brightness: Number(e.target.value) })}
            />
          </div>

          <div className="control-group">
            <div className="control-row">
              <span className="control-label">Edge Detail Sharpness</span>
              <span className="control-value">{settings.edgeBoost}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={settings.edgeBoost}
              onChange={(e) => onChange({ edgeBoost: Number(e.target.value) })}
            />
          </div>
        </div>

        {/* Stencil Cutout & Finish */}
        <div className="section-card">
          <div className="section-header">
            <div className="section-title">
              <Scissors size={14} color="#34d399" />
              Cutout &amp; Finish
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">Backdrop Cutout Mask</span>
            <div className="pill-grid-3">
              {CUTOUT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`pill-option ${settings.cutoutMode === opt.id ? 'active' : ''}`}
                  onClick={() => onChange({ cutoutMode: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {settings.cutoutMode !== 'none' && (
            <div className="control-group">
              <div className="control-row">
                <span className="control-label">Cutout Threshold</span>
                <span className="control-value">{settings.cutoutThreshold}</span>
              </div>
              <input
                type="range"
                min={5}
                max={110}
                step={2}
                value={settings.cutoutThreshold}
                onChange={(e) => onChange({ cutoutThreshold: Number(e.target.value) })}
              />
            </div>
          )}

          <div className="control-group">
            <div className="control-row">
              <span className="control-label">Letter Outline Halo</span>
              <span className="control-value">{settings.strokeWidth.toFixed(1)}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.25}
              value={settings.strokeWidth}
              onChange={(e) => onChange({ strokeWidth: Number(e.target.value) })}
            />
          </div>

          <div className="control-group">
            <div className="control-row">
              <span className="control-label">Original Photo Ghost Bleed</span>
              <span className="control-value">{Math.round(settings.underlayOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={0.4}
              step={0.02}
              value={settings.underlayOpacity}
              onChange={(e) => onChange({ underlayOpacity: Number(e.target.value) })}
            />
          </div>
        </div>
      </div>

      {/* Export Footer */}
      <div className="export-bar">
        <div className="control-row">
          <span className="control-label">PNG Export Width</span>
          <div className="segmented">
            {([1600, 2400, 3840] as ExportScale[]).map((res) => (
              <button
                key={res}
                type="button"
                className={`segmented-btn ${exportResolution === res ? 'active' : ''}`}
                onClick={() => onExportResolutionChange(res)}
                style={{ height: 24, padding: '0 8px', fontSize: 11 }}
              >
                {res === 3840 ? '4K' : `${res}px`}
              </button>
            ))}
          </div>
        </div>

        <div className="export-row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canExport}
            onClick={onDownloadPng}
          >
            <Download size={14} />
            Download PNG
          </button>
          <button
            type="button"
            className="btn btn-emerald"
            disabled={!canExport}
            onClick={onDownloadSvg}
          >
            <FileCode2 size={14} />
            Download SVG
          </button>
        </div>

        <button
          type="button"
          className="btn"
          disabled={!canExport}
          onClick={onCopyText}
          style={{ width: '100%' }}
        >
          <Copy size={13} />
          Copy Stencil Letters as Text
        </button>
      </div>
    </aside>
  );
};
