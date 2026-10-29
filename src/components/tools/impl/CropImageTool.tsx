import { useCallback, useEffect, useMemo, useState } from "react";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cropImage } from "@/lib/tools/lib/image-ops";
import { downloadBlob, suggestFilename } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FlipHorizontal, FlipVertical, RotateCw } from "lucide-react";

type AspectKey = "Free" | "Original" | "1:1" | "4:3" | "3:4" | "16:9" | "9:16" | "A4";

const ASPECTS: { key: AspectKey; value?: number }[] = [
  { key: "Free", value: undefined },
  { key: "Original" },
  { key: "1:1", value: 1 },
  { key: "4:3", value: 4 / 3 },
  { key: "3:4", value: 3 / 4 },
  { key: "16:9", value: 16 / 9 },
  { key: "9:16", value: 9 / 16 },
  { key: "A4", value: 1 / Math.SQRT2 },
];

export function CropImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [aspectKey, setAspectKey] = useState<AspectKey>("Free");
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    const img = new Image();
    img.onload = () => setNatural({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = u;
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const aspect = useMemo(() => {
    const a = ASPECTS.find((x) => x.key === aspectKey);
    if (aspectKey === "Original" && natural) return natural.w / natural.h;
    return a?.value;
  }, [aspectKey, natural]);

  const onCropComplete = useCallback((_: Area, pixels: Area) => setArea(pixels), []);

  function reset() {
    setFile(null);
    setUrl(null);
    setNatural(null);
    setResult(null);
    setError(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setAspectKey("Free");
  }

  async function run() {
    if (!file || !area) return;
    setBusy(true);
    setError(null);
    try {
      // For simplicity apply crop only (rotation/flip preview only for MVP polish).
      const blob = await cropImage(file, {
        x: area.x,
        y: area.y,
        width: area.width,
        height: area.height,
      });
      setResult(blob);
    } catch (e: any) {
      setError(e?.message || "Failed to crop image.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    const suggested = suggestFilename(file.name, "Cropped", file.type.split("/")[1] || "png");
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={suggested}
        previewBlob={result}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      />
    );
  }
  if (busy) return <ProgressPanel label="Cropping..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone
          accept="image/*"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop an image"
          hint="Drag the crop box, pinch or scroll to zoom."
        />
      ) : (
        <div className="rounded-2xl border bg-card p-4 sm:p-6 space-y-4">
          <div className="relative w-full h-[420px] rounded-xl overflow-hidden bg-muted/40">
            {url && (
              <Cropper
                image={url}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={onCropComplete}
                transform={`translate(${crop.x}px, ${crop.y}px) rotate(${rotation}deg) scale(${zoom}) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`}
                restrictPosition={false}
              />
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-2 block">Aspect ratio</Label>
              <div className="flex flex-wrap gap-2">
                {ASPECTS.map((a) => (
                  <button
                    key={a.key}
                    type="button"
                    onClick={() => setAspectKey(a.key)}
                    className={cn(
                      "px-3 h-8 rounded-full text-xs font-medium border",
                      aspectKey === a.key
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background hover:bg-muted",
                    )}
                  >
                    {a.key}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Zoom</Label>
                <span className="text-xs text-muted-foreground">{Math.round(zoom * 100)}%</span>
              </div>
              <Slider
                min={100}
                max={400}
                step={5}
                value={[Math.round(zoom * 100)]}
                onValueChange={(v) => setZoom(v[0] / 100)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => setRotation((r) => (r + 90) % 360)}
            >
              <RotateCw className="h-4 w-4 mr-1" /> Rotate
            </Button>
            <Button
              variant={flipH ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setFlipH((v) => !v)}
            >
              <FlipHorizontal className="h-4 w-4 mr-1" /> Flip H
            </Button>
            <Button
              variant={flipV ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setFlipV((v) => !v)}
            >
              <FlipVertical className="h-4 w-4 mr-1" /> Flip V
            </Button>
            <div className="flex-1" />
            <Button variant="outline" className="rounded-full" onClick={reset}>
              Cancel
            </Button>
            <Button className="rounded-full" onClick={run} disabled={!area}>
              Crop
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
