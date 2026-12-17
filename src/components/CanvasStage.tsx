import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Columns2, Eye, Maximize2, Minus, Plus, SplitSquareHorizontal } from 'lucide-react';
import { SAMPLE_PHOTOS } from '../engine/samples';
import { renderStencilToCanvas } from '../engine/stencilEngine';
import type { StencilGrid, StencilSettings } from '../engine/types';

export type ViewMode = 'stencil' | 'split' | 'side-by-side';

interface CanvasStageProps {
  image: HTMLImageElement | null;
  imageSrc: string;
  imageName: string;
  activeSampleId: string | null;
  onSelectSample: (sampleId: string) => void;
  grid: StencilGrid | null;
  settings: StencilSettings;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  renderMs: number;
  fontReadyTick: number;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  image,
  imageSrc,
  imageName,
  activeSampleId,
  onSelectSample,
  grid,
  settings,
  viewMode,
  onViewModeChange,
  renderMs,
  fontReadyTick,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const stencilCanvasRef = useRef<HTMLCanvasElement>(null);
  const artboardRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [fitScale, setFitScale] = useState<number>(1);
  const [isFitMode, setIsFitMode] = useState<boolean>(true);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState<boolean>(false);

  // Compute responsive fit scale whenever viewport or grid dimensions change
  const recomputeFit = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp || !grid) return;
    const availW = Math.max(200, vp.clientWidth - (viewMode === 'side-by-side' ? 88 : 56));
    const availH = Math.max(200, vp.clientHeight - 56);
    const maxW = viewMode === 'side-by-side' ? availW / 2 : availW;
    const s = Math.min(maxW / grid.width, availH / grid.height, 1.35);
    setFitScale(Math.max(0.15, s));
  }, [grid, viewMode]);

  useEffect(() => {
    recomputeFit();
    const obs = new ResizeObserver(() => recomputeFit());
    if (viewportRef.current) obs.observe(viewportRef.current);
    return () => obs.disconnect();
  }, [recomputeFit]);

  const effectiveScale = isFitMode ? fitScale : zoom;

  // Render stencil onto display canvas at crisp pixel density
  useEffect(() => {
    const canvas = stencilCanvasRef.current;
    if (!canvas || !grid) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetPxWidth = Math.max(grid.width, Math.round(grid.width * effectiveScale * dpr));
    renderStencilToCanvas(canvas, grid, settings, image, Math.min(targetPxWidth, 3200));
  }, [grid, settings, image, effectiveScale, fontReadyTick]);

  // Split slider pointer handling
  useEffect(() => {
    if (!isDraggingSplit) return;
    const onMove = (e: PointerEvent) => {
      const box = artboardRef.current?.getBoundingClientRect();
      if (!box || box.width <= 0) return;
      const pct = ((e.clientX - box.left) / box.width) * 100;
      setSplitPct(Math.max(0, Math.min(100, pct)));
    };
    const onUp = () => setIsDraggingSplit(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isDraggingSplit]);

  const displayW = grid ? Math.round(grid.width * effectiveScale) : 480;
  const displayH = grid ? Math.round(grid.height * effectiveScale) : 480;

  return (
    <section className="canvas-stage">
      <div className="stage-toolbar">
        <div className="sample-strip">
          <span className="sample-label">Samples</span>
          {SAMPLE_PHOTOS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`chip ${activeSampleId === s.id ? 'active' : ''}`}
              onClick={() => onSelectSample(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="segmented" title="Comparison View Mode">
          <button
            type="button"
            className={`segmented-btn ${viewMode === 'stencil' ? 'active' : ''}`}
            onClick={() => onViewModeChange('stencil')}
          >
            <Eye size={13} />
            Stencil
          </button>
          <button
            type="button"
            className={`segmented-btn ${viewMode === 'split' ? 'active' : ''}`}
            onClick={() => onViewModeChange('split')}
          >
            <SplitSquareHorizontal size={13} />
            Split
          </button>
          <button
            type="button"
            className={`segmented-btn ${viewMode === 'side-by-side' ? 'active' : ''}`}
            onClick={() => onViewModeChange('side-by-side')}
          >
            <Columns2 size={13} />
            Side-by-Side
          </button>
        </div>

        <div className="zoom-bar">
          <button
            type="button"
            className="icon-btn"
            title="Zoom Out"
            onClick={() => {
              setIsFitMode(false);
              setZoom((z) => Math.max(0.25, +( (isFitMode ? fitScale : z) - 0.15 ).toFixed(2)));
            }}
          >
            <Minus size={14} />
          </button>
          <span className="zoom-readout">{Math.round(effectiveScale * 100)}%</span>
          <button
            type="button"
            className="icon-btn"
            title="Zoom In"
            onClick={() => {
              setIsFitMode(false);
              setZoom((z) => Math.min(3, +( (isFitMode ? fitScale : z) + 0.15 ).toFixed(2)));
            }}
          >
            <Plus size={14} />
          </button>
          <button
            type="button"
            className={`chip ${isFitMode ? 'active' : ''}`}
            onClick={() => setIsFitMode(true)}
            title="Fit to Screen"
          >
            <Maximize2 size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
            Fit
          </button>
        </div>
      </div>

      <div className="viewport-area" ref={viewportRef}>
        {grid ? (
          viewMode === 'side-by-side' ? (
            <div className="side-by-side-wrap">
              <div className="side-card">
                <span className="side-card-title">Original Photo</span>
                <div
                  className="artboard-frame checkerboard"
                  style={{ width: displayW, height: displayH }}
                >
                  <img
                    src={imageSrc}
                    alt={imageName}
                    style={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block' }}
                  />
                </div>
              </div>
              <div className="side-card">
                <span className="side-card-title">Color-Matched Letter Stencil</span>
                <div
                  className={`artboard-frame ${grid.bgColor === null ? 'checkerboard' : ''}`}
                  style={{ width: displayW, height: displayH }}
                >
                  <canvas ref={stencilCanvasRef} className="artboard-canvas" />
                </div>
              </div>
            </div>
          ) : (
            <div
              ref={artboardRef}
              className={`artboard-frame ${grid.bgColor === null ? 'checkerboard' : ''}`}
              style={{ width: displayW, height: displayH }}
            >
              <canvas ref={stencilCanvasRef} className="artboard-canvas" />

              {viewMode === 'split' && (
                <>
                  <div
                    className="split-original-layer"
                    style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                  >
                    <img src={imageSrc} alt={imageName} />
                  </div>
                  <div
                    className="split-divider"
                    style={{ left: `${splitPct}%` }}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setIsDraggingSplit(true);
                    }}
                  >
                    <div className="split-handle">↔</div>
                  </div>
                  <span className="split-tag" style={{ left: 10 }}>
                    Original
                  </span>
                  <span className="split-tag" style={{ right: 10 }}>
                    Letter Stencil
                  </span>
                </>
              )}
            </div>
          )
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            Upload or drop any photo to generate your color-matched letter stencil.
          </div>
        )}
      </div>

      <div className="stage-footer">
        <div>
          Photo: <strong style={{ color: 'var(--text-secondary)' }}>{imageName}</strong>
          {image ? ` (${image.naturalWidth} × ${image.naturalHeight}px)` : ''}
          {' · '}Tip: Drag &amp; drop or paste (Ctrl+V) any photo
        </div>
        {grid && (
          <div className="stats-group">
            <span>
              Grid:{' '}
              <strong>
                {grid.cols} × {grid.rows}
              </strong>
            </span>
            <span>
              Letters: <strong>{grid.cells.length.toLocaleString()}</strong>
            </span>
            <span>
              Matched Colors: <strong>{grid.uniqueColors.toLocaleString()}</strong>
            </span>
            <span>
              Render: <strong>{renderMs}ms</strong>
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
