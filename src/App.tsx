import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileCode2, ImagePlus, UploadCloud } from 'lucide-react';
import { CanvasStage, type ViewMode } from './components/CanvasStage';
import { Inspector, type ExportScale } from './components/Inspector';
import { SAMPLE_PHOTOS } from './engine/samples';
import {
  buildStencilGrid,
  exportStencilToSvg,
  exportStencilToText,
  getFontOption,
  renderStencilToCanvas,
} from './engine/stencilEngine';
import { DEFAULT_SETTINGS, type StencilGrid, type StencilSettings } from './engine/types';

function stripExtension(filename: string): string {
  return filename.replace(/\.[^.]+$/, '') || 'stencil';
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function App(): React.ReactElement {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [settings, setSettings] = useState<StencilSettings>(DEFAULT_SETTINGS);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_PHOTOS[0].dataUrl);
  const [imageName, setImageName] = useState<string>(SAMPLE_PHOTOS[0].label);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(SAMPLE_PHOTOS[0].id);

  const [viewMode, setViewMode] = useState<ViewMode>('stencil');
  const [exportResolution, setExportResolution] = useState<ExportScale>(2400);
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [fontReadyTick, setFontReadyTick] = useState<number>(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Wait for Google Fonts to finish loading and trigger canvas refresh
  useEffect(() => {
    let active = true;
    const font = getFontOption(settings.fontId);
    const load = async () => {
      try {
        await document.fonts.ready;
        await document.fonts.load(`${font.weight} 24px ${font.family}`);
      } catch {
        // Fallback fonts still work if offline
      }
      if (active) {
        setFontReadyTick((n) => n + 1);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [settings.fontId]);

  // Decode image whenever imageSrc changes
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setImage(img);
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        showToast('Could not decode this image file.');
      }
    };
    img.src = imageSrc;
    return () => {
      cancelled = true;
    };
  }, [imageSrc, showToast]);

  // Cleanup any previous object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const loadFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        showToast('Please select a valid image file (PNG, JPG, WebP, SVG).');
        return;
      }
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(file);
      objectUrlRef.current = nextUrl;
      setActiveSampleId(null);
      setImageName(file.name);
      setImageSrc(nextUrl);
      showToast(`Loaded "${file.name}"`);
    },
    [showToast]
  );

  const handleSelectSample = useCallback((sampleId: string) => {
    const sample = SAMPLE_PHOTOS.find((s) => s.id === sampleId);
    if (!sample) return;
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setActiveSampleId(sample.id);
    setImageName(sample.label);
    setImageSrc(sample.dataUrl);
  }, []);

  // Clipboard paste support (Ctrl+V an image)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            loadFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [loadFile]);

  // Global drag-and-drop support
  useEffect(() => {
    let dragCounter = 0;
    const onDragEnter = (e: DragEvent) => {
      e.preventDefault();
      dragCounter++;
      if (e.dataTransfer?.types.includes('Files')) {
        setIsDraggingFile(true);
      }
    };
    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
    };
    const onDragLeave = (e: DragEvent) => {
      e.preventDefault();
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) {
        setIsDraggingFile(false);
      }
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter = 0;
      setIsDraggingFile(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        loadFile(file);
      }
    };
    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [loadFile]);

  const updateSettings = useCallback((patch: Partial<StencilSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    showToast('Settings reset to defaults');
  }, [showToast]);

  // Build stencil grid + measure render timing
  const { grid, renderMs } = useMemo<{ grid: StencilGrid | null; renderMs: number }>(() => {
    if (!image) return { grid: null, renderMs: 0 };
    const t0 = performance.now();
    const built = buildStencilGrid(image, settings);
    const dt = Math.max(1, Math.round(performance.now() - t0));
    return { grid: built, renderMs: dt };
  }, [image, settings]);

  const handleDownloadPng = useCallback(() => {
    if (!grid) return;
    const offscreen = document.createElement('canvas');
    renderStencilToCanvas(offscreen, grid, settings, image, exportResolution);
    offscreen.toBlob((blob) => {
      if (!blob) {
        showToast('PNG export failed.');
        return;
      }
      const base = stripExtension(imageName);
      triggerBlobDownload(blob, `${base}-letter-stencil-${exportResolution}px.png`);
      showToast(`Downloaded PNG (${offscreen.width} × ${offscreen.height}px)`);
    }, 'image/png');
  }, [grid, settings, image, exportResolution, imageName, showToast]);

  const handleDownloadSvg = useCallback(() => {
    if (!grid) return;
    const svg = exportStencilToSvg(grid, settings);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const base = stripExtension(imageName);
    triggerBlobDownload(blob, `${base}-letter-stencil.svg`);
    showToast('Downloaded vector SVG stencil');
  }, [grid, settings, imageName, showToast]);

  const handleCopyText = useCallback(async () => {
    if (!grid) return;
    const text = exportStencilToText(grid);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied letter stencil grid to clipboard');
    } catch {
      showToast('Clipboard blocked — try SVG or PNG download.');
    }
  }, [grid, showToast]);

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div className="brand-title">
            <strong>LetterStencil Studio</strong>
            <span>Photo to Color-Matched Letter Stencil</span>
          </div>
        </div>

        <div className="header-center">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) loadFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus size={15} />
            Upload Photo
          </button>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn"
            disabled={!grid}
            onClick={handleDownloadPng}
            title={`Download ${exportResolution}px PNG`}
          >
            <Download size={14} />
            PNG ({exportResolution === 3840 ? '4K' : `${exportResolution}px`})
          </button>
          <button
            type="button"
            className="btn btn-emerald"
            disabled={!grid}
            onClick={handleDownloadSvg}
            title="Download scalable vector SVG"
          >
            <FileCode2 size={14} />
            SVG
          </button>
        </div>
      </header>

      <main className="studio-body">
        <CanvasStage
          image={image}
          imageSrc={imageSrc}
          imageName={imageName}
          activeSampleId={activeSampleId}
          onSelectSample={handleSelectSample}
          grid={grid}
          settings={settings}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          renderMs={renderMs}
          fontReadyTick={fontReadyTick}
        />

        <Inspector
          settings={settings}
          onChange={updateSettings}
          onReset={resetSettings}
          exportResolution={exportResolution}
          onExportResolutionChange={setExportResolution}
          onDownloadPng={handleDownloadPng}
          onDownloadSvg={handleDownloadSvg}
          onCopyText={handleCopyText}
          canExport={Boolean(grid)}
        />
      </main>

      {isDraggingFile && (
        <div className="drop-overlay">
          <div className="drop-overlay-box">
            <UploadCloud size={44} color="#818cf8" />
            <strong style={{ fontSize: 18 }}>Drop your photo here</strong>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Converts instantly into a color-matched letter stencil
            </span>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
