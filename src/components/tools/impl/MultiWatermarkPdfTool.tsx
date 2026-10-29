import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { downloadBlob, suggestFilename } from "@/lib/format";
import {
  getPageCount,
  multiWatermarkPdf,
  parseRanges,
  type WatermarkFont,
  type WatermarkLayer,
  type WatermarkPosition,
} from "@/lib/tools/lib/pdf-ops";

const FONTS: { value: WatermarkFont; label: string }[] = [
  { value: "Helvetica", label: "Helvetica" },
  { value: "HelveticaBold", label: "Helvetica Bold" },
  { value: "TimesRoman", label: "Times Roman" },
  { value: "Courier", label: "Courier" },
];

const POSITIONS: { value: WatermarkPosition; label: string }[] = [
  { value: "top-left", label: "Top left" },
  { value: "top-center", label: "Top center" },
  { value: "top-right", label: "Top right" },
  { value: "middle-left", label: "Middle left" },
  { value: "center", label: "Center" },
  { value: "middle-right", label: "Middle right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right", label: "Bottom right" },
];

let seq = 0;
function newLayer(partial: Partial<WatermarkLayer> = {}): WatermarkLayer {
  seq += 1;
  const id = `wm-${Date.now()}-${seq}`;
  return {
    text: "CONFIDENTIAL",
    font: "HelveticaBold",
    size: 48,
    opacity: 0.2,
    rotation: 45,
    color: "#5A7BFF",
    position: "center",
    tiled: false,
    tileGap: 60,
    ...partial,
    id,
  };
}

export function MultiWatermarkPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [layers, setLayers] = useState<WatermarkLayer[]>([newLayer()]);
  const [allPages, setAllPages] = useState(true);
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [previewing, setPreviewing] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!file) return;
    getPageCount(file)
      .then((n) => !cancelled && setPageCount(n))
      .catch(() => !cancelled && setPageCount(null));
    return () => {
      cancelled = true;
    };
  }, [file]);

  const targetPages = useMemo(() => {
    if (allPages) return [] as number[];
    return parseRanges(range, pageCount ?? 10_000).flat();
  }, [allPages, range, pageCount]);

  // Live preview: watermark the file and render the first affected page.
  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setPreviewing(true);
      setPreviewError(null);
      try {
        const bytes = await multiWatermarkPdf(file, layers, targetPages);
        if (cancelled) return;
        const { pdfjs } = await import("@/lib/pdfjs");
        const doc = await pdfjs.getDocument({ data: bytes.slice(0) }).promise;
        const pageNo = Math.min(targetPages[0] ?? 1, doc.numPages);
        const page = await doc.getPage(pageNo);
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        const base = page.getViewport({ scale: 1 });
        const scale = Math.min(900 / base.width, 2);
        const viewport = page.getViewport({ scale });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext("2d")!;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport } as never).promise;
      } catch (e) {
        if (!cancelled)
          setPreviewError(e instanceof Error ? e.message : "Couldn't build the preview.");
      } finally {
        if (!cancelled) setPreviewing(false);
      }
    }, 450);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [file, layers, targetPages]);

  function update(id: string, patch: Partial<WatermarkLayer>) {
    setLayers((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setPageCount(null);
  }

  async function go() {
    if (!file) return;
    const active = layers.filter((l) => l.text.trim());
    if (active.length === 0) {
      setError("Add at least one watermark with some text.");
      return;
    }
    if (!allPages && targetPages.length === 0) {
      setError("Enter a valid page range, e.g. 1-3, 5.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const bytes = await multiWatermarkPdf(file, active, targetPages);
      setResult(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file)
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        pageCount={pageCount}
        filename={suggestFilename(file.name, "Watermarked", "pdf")}
        previewBlob={result}
        onBack={() => setResult(null)}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      />
    );
  if (busy) return <ProgressPanel label="Applying watermarks..." />;

  if (!file)
    return (
      <div className="space-y-4">
        {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
        <FileDropzone
          accept="application/pdf"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop a PDF here or click to upload"
          hint="Watermarks are applied in your browser — the file is never uploaded"
        />
      </div>
    );

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <div className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{file.name}</p>
              {pageCount !== null && (
                <p className="text-xs text-muted-foreground">{pageCount} pages</p>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={reset}>
              Change file
            </Button>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Apply to</legend>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Pages to watermark">
              <Button
                type="button"
                size="sm"
                variant={allPages ? "default" : "outline"}
                className="rounded-full"
                aria-pressed={allPages}
                onClick={() => setAllPages(true)}
              >
                All pages
              </Button>
              <Button
                type="button"
                size="sm"
                variant={!allPages ? "default" : "outline"}
                className="rounded-full"
                aria-pressed={!allPages}
                onClick={() => setAllPages(false)}
              >
                Page range
              </Button>
            </div>
            {!allPages && (
              <div className="space-y-1.5 pt-1">
                <Label htmlFor="mw-range">Pages</Label>
                <Input
                  id="mw-range"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  placeholder="e.g. 1-3, 5, 8"
                />
              </div>
            )}
          </fieldset>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Watermarks ({layers.length})</p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={() =>
                  setLayers((l) => [
                    ...l,
                    newLayer({ text: "DRAFT", rotation: 0, position: "bottom-right", size: 24 }),
                  ])
                }
              >
                <Plus className="h-4 w-4 mr-1.5" aria-hidden="true" /> Add watermark
              </Button>
            </div>

            {layers.map((l, i) => (
              <div key={l.id} className="rounded-xl border bg-background p-3 sm:p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-muted-foreground">Watermark {i + 1}</p>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="min-h-9 min-w-9"
                      aria-label={`Duplicate watermark ${i + 1}`}
                      onClick={() => setLayers((prev) => [...prev, newLayer(l)])}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="min-h-9 min-w-9"
                      aria-label={`Remove watermark ${i + 1}`}
                      disabled={layers.length === 1}
                      onClick={() => setLayers((prev) => prev.filter((x) => x.id !== l.id))}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`${l.id}-text`}>Text</Label>
                  <Input
                    id={`${l.id}-text`}
                    value={l.text}
                    onChange={(e) => update(l.id, { text: e.target.value })}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`${l.id}-font`}>Font</Label>
                    <select
                      id={`${l.id}-font`}
                      value={l.font}
                      onChange={(e) => update(l.id, { font: e.target.value as WatermarkFont })}
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    >
                      {FONTS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`${l.id}-position`}>Position</Label>
                    <select
                      id={`${l.id}-position`}
                      value={l.position}
                      disabled={l.tiled}
                      onChange={(e) =>
                        update(l.id, { position: e.target.value as WatermarkPosition })
                      }
                      className="h-10 w-full rounded-md border bg-background px-3 text-sm disabled:opacity-50"
                    >
                      {POSITIONS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`${l.id}-size`}>Font size</Label>
                    <Input
                      id={`${l.id}-size`}
                      type="number"
                      min={6}
                      max={300}
                      value={l.size}
                      onChange={(e) =>
                        update(l.id, {
                          size: Math.min(300, Math.max(6, Number(e.target.value) || 48)),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`${l.id}-rotation`}>Rotation (°)</Label>
                    <Input
                      id={`${l.id}-rotation`}
                      type="number"
                      min={0}
                      max={359}
                      value={l.rotation}
                      onChange={(e) => update(l.id, { rotation: Number(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`${l.id}-opacity`}>Opacity %</Label>
                    <Input
                      id={`${l.id}-opacity`}
                      type="number"
                      min={2}
                      max={100}
                      value={Math.round(l.opacity * 100)}
                      onChange={(e) =>
                        update(l.id, {
                          opacity: Math.min(
                            1,
                            Math.max(0.02, (Number(e.target.value) || 20) / 100),
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`${l.id}-color`}>Colour</Label>
                    <Input
                      id={`${l.id}-color`}
                      type="color"
                      value={l.color}
                      onChange={(e) => update(l.id, { color: e.target.value })}
                      className="h-10 p-1"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-3">
                  <Button
                    type="button"
                    size="sm"
                    variant={l.tiled ? "default" : "outline"}
                    className="rounded-full"
                    aria-pressed={l.tiled}
                    onClick={() => update(l.id, { tiled: !l.tiled })}
                  >
                    {l.tiled ? "Tiled pattern on" : "Tile across page"}
                  </Button>
                  {l.tiled && (
                    <div className="space-y-1.5">
                      <Label htmlFor={`${l.id}-gap`}>Tile spacing (pt)</Label>
                      <Input
                        id={`${l.id}-gap`}
                        type="number"
                        min={0}
                        max={400}
                        value={l.tileGap}
                        onChange={(e) =>
                          update(l.id, {
                            tileGap: Math.min(400, Math.max(0, Number(e.target.value) || 0)),
                          })
                        }
                        className="w-36"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <Button className="w-full rounded-full" onClick={go}>
            Apply {layers.length} watermark{layers.length === 1 ? "" : "s"}
          </Button>
        </div>

        <div className="rounded-2xl border bg-card p-4 sm:p-5 shadow-soft lg:sticky lg:top-24 h-fit">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Live preview</p>
            <span className="text-xs text-muted-foreground" role="status" aria-live="polite">
              {previewing ? "Updating…" : "Page " + Math.max(1, targetPages[0] ?? 1)}
            </span>
          </div>
          <div className="mt-3 overflow-hidden rounded-xl border bg-muted/30">
            <canvas
              ref={canvasRef}
              className="w-full h-auto"
              aria-label="Preview of the watermarked page"
            />
          </div>
          {previewError && <p className="mt-3 text-sm text-destructive">{previewError}</p>}
        </div>
      </div>
    </div>
  );
}
