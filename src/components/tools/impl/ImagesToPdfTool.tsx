import { useEffect, useMemo, useState } from "react";
import { GripVertical, RotateCw, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  imagesToPdf,
  type PageSize,
  type FitMode,
} from "@/lib/tools/lib/images-to-pdf";
import { downloadBlob, suggestFilename } from "@/lib/format";

type Rot = 0 | 90 | 180 | 270;
interface Item {
  file: File;
  url: string;
  rotation: Rot;
}

function nextRot(r: Rot, dir: 1 | -1): Rot {
  return (((r + dir * 90) % 360 + 360) % 360) as Rot;
}

export function ImagesToPdfTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [size, setSize] = useState<PageSize>("A4");
  const [fit, setFit] = useState<FitMode>("fit");
  const [margin, setMargin] = useState(24); // points
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const total = useMemo(() => items.reduce((s, i) => s + i.file.size, 0), [items]);

  useEffect(
    () => () => items.forEach((i) => URL.revokeObjectURL(i.url)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  function addFiles(files: File[]) {
    const imgs = files.filter((f) => f.type.startsWith("image/"));
    setItems((prev) => [
      ...prev,
      ...imgs.map((f) => ({
        file: f,
        url: URL.createObjectURL(f),
        rotation: 0 as Rot,
      })),
    ]);
  }
  function rotate(i: number, dir: 1 | -1) {
    setItems((arr) =>
      arr.map((it, idx) => (idx === i ? { ...it, rotation: nextRot(it.rotation, dir) } : it)),
    );
  }
  function remove(i: number) {
    setItems((arr) => {
      const it = arr[i];
      if (it) URL.revokeObjectURL(it.url);
      return arr.filter((_, j) => j !== i);
    });
  }
  function reorder(from: number, to: number) {
    setItems((arr) => {
      const next = arr.slice();
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  }

  async function makePreview() {
    if (items.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const bytes = await imagesToPdf(
        items.map(({ file, rotation }) => ({ file, rotation })),
        { size, fit, margin, quality: 0.95 },
      );
      const blob = new Blob([bytes as any], { type: "application/pdf" });
      setResult(blob);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch (e: any) {
      setError(e?.message || "Failed to build PDF.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    items.forEach((i) => URL.revokeObjectURL(i.url));
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setItems([]);
    setResult(null);
    setPreviewUrl(null);
    setError(null);
  }

  if (result && previewUrl) {
    const suggested = items[0]
      ? suggestFilename(items[0].file.name, "Converted", "pdf")
      : "Images_Converted.pdf";
    return (
      <ResultPanel
        originalSize={total}
        outputSize={result.size}
        filename={suggested}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      >
        <div className="rounded-xl border overflow-hidden bg-muted/40">
          <object data={previewUrl} type="application/pdf" className="w-full h-[520px]">
            <div className="p-6 text-sm text-muted-foreground">
              Inline preview isn't supported here.{" "}
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="text-primary underline"
              >
                Open the PDF in a new tab
              </a>
              .
            </div>
          </object>
        </div>
      </ResultPanel>
    );
  }
  if (busy) return <ProgressPanel label="Building PDF..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      <FileDropzone
        accept="image/*"
        onFiles={addFiles}
        label="Drop images or click to browse"
        hint="JPG, PNG, and WebP. Original orientation is preserved."
      />

      {items.length > 0 && (
        <div className="rounded-2xl border bg-card p-4 space-y-5">
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <Label className="mb-2 block">Page size</Label>
              <Select value={size} onValueChange={(v) => setSize(v as PageSize)}>
                <SelectTrigger className="rounded-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A4">A4</SelectItem>
                  <SelectItem value="Letter">Letter</SelectItem>
                  <SelectItem value="Legal">Legal</SelectItem>
                  <SelectItem value="Original">Original</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-2 block">Image fit</Label>
              <Select value={fit} onValueChange={(v) => setFit(v as FitMode)}>
                <SelectTrigger className="rounded-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fit">Fit to page</SelectItem>
                  <SelectItem value="original">Original size</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <Label>Margin</Label>
                <span className="text-xs text-muted-foreground">{margin} pt</span>
              </div>
              <Slider
                min={0}
                max={72}
                step={2}
                value={[margin]}
                onValueChange={(v) => setMargin(v[0])}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 justify-between">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-xs text-muted-foreground w-12 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))}
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
            <Button className="rounded-full" onClick={makePreview}>
              Build & preview PDF
            </Button>
          </div>

          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: `repeat(auto-fill, minmax(${Math.round(140 * zoom)}px, 1fr))`,
            }}
          >
            {items.map((it, i) => (
              <div
                key={it.url}
                draggable
                onDragStart={() => setDragIdx(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIdx !== null && dragIdx !== i) reorder(dragIdx, i);
                  setDragIdx(null);
                }}
                className="group relative rounded-xl border bg-background overflow-hidden"
              >
                <div className="aspect-[3/4] bg-muted/40 flex items-center justify-center overflow-hidden">
                  <img
                    src={it.url}
                    alt={`Page ${i + 1} preview`}
                    className="max-w-full max-h-full object-contain transition-transform"
                    style={{ transform: `rotate(${it.rotation}deg)` }}
                  />
                </div>
                <div className="absolute top-1.5 left-1.5 rounded-full bg-background/80 backdrop-blur px-2 py-0.5 text-xs font-medium">
                  {i + 1}
                </div>
                <div className="absolute top-1.5 right-1.5 flex gap-1">
                  <button
                    onClick={() => rotate(i, -1)}
                    className="grid h-7 w-7 place-items-center rounded-full bg-background/90 hover:bg-background border shadow-sm"
                    aria-label={`Rotate page ${i + 1} left`}
                    title="Rotate left"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => rotate(i, 1)}
                    className="grid h-7 w-7 place-items-center rounded-full bg-background/90 hover:bg-background border shadow-sm"
                    aria-label={`Rotate page ${i + 1} right`}
                    title="Rotate right"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => remove(i)}
                    className="grid h-7 w-7 place-items-center rounded-full bg-background/90 hover:bg-destructive hover:text-destructive-foreground border shadow-sm"
                    aria-label={`Delete page ${i + 1}`}
                    title="Delete page"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="absolute bottom-1.5 left-1.5 rounded-full bg-background/80 backdrop-blur p-1 cursor-grab">
                  <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}