import { useEffect, useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { compressImage, compressImageToTargetSize } from "@/lib/tools/lib/image-ops";
import { downloadBlob, formatBytes, stripExt } from "@/lib/format";

type Mode = "quality" | "target";
type Unit = "KB" | "MB";

const PRESETS: { label: string; bytes: number }[] = [
  { label: "50 KB", bytes: 50 * 1024 },
  { label: "100 KB", bytes: 100 * 1024 },
  { label: "200 KB", bytes: 200 * 1024 },
  { label: "500 KB", bytes: 500 * 1024 },
  { label: "1 MB", bytes: 1024 * 1024 },
  { label: "2 MB", bytes: 2 * 1024 * 1024 },
  { label: "5 MB", bytes: 5 * 1024 * 1024 },
];

export function ImageCompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>("quality");
  const [quality, setQuality] = useState(0.75);
  const [targetVal, setTargetVal] = useState(200);
  const [targetUnit, setTargetUnit] = useState<Unit>("KB");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ blob: Blob; url: string; quality?: number } | null>(
    null,
  );
  const [srcUrl, setSrcUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setSrcUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview.url);
    },
    [preview?.url],
  );

  const targetBytes = targetVal * (targetUnit === "MB" ? 1024 * 1024 : 1024);

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    setProgress(0);
    try {
      if (mode === "quality") {
        const blob = await compressImage(file, quality);
        if (preview) URL.revokeObjectURL(preview.url);
        setPreview({ blob, url: URL.createObjectURL(blob), quality });
      } else {
        const r = await compressImageToTargetSize(file, targetBytes, setProgress);
        if (preview) URL.revokeObjectURL(preview.url);
        setPreview({ blob: r.blob, url: URL.createObjectURL(r.blob), quality: r.quality });
        if (!r.exact) {
          setNotice(
            "Exact target size is not possible without major quality loss. Best possible result achieved.",
          );
        }
      }
    } catch (e: any) {
      setError(e?.message || "Failed to compress image.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setPreview(null);
    setError(null);
    setNotice(null);
  }

  if (busy)
    return (
      <ProgressPanel label="Compressing..." value={mode === "target" ? progress : undefined} />
    );

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={run} />}
      {!file ? (
        <FileDropzone
          accept="image/*"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop an image"
          hint="JPG, PNG, or WebP."
        />
      ) : (
        <div className="rounded-2xl border bg-card p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Original — {formatBytes(file.size)}
              </p>
              <div className="rounded-xl border bg-muted/40 overflow-hidden">
                {srcUrl && (
                  <img
                    src={srcUrl}
                    alt="Original image preview"
                    className="w-full max-h-[320px] object-contain"
                  />
                )}
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Compressed {preview ? `— ${formatBytes(preview.blob.size)}` : ""}
              </p>
              <div className="rounded-xl border bg-muted/40 overflow-hidden min-h-[120px] flex items-center justify-center">
                {preview ? (
                  <img
                    src={preview.url}
                    alt="Compressed image preview"
                    className="w-full max-h-[320px] object-contain"
                  />
                ) : (
                  <span className="text-sm text-muted-foreground p-6">
                    Configure options and click Compress
                  </span>
                )}
              </div>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Compression mode</Label>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant={mode === "quality" ? "default" : "outline"}
                className="rounded-full"
                onClick={() => setMode("quality")}
              >
                Quality slider
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mode === "target" ? "default" : "outline"}
                className="rounded-full"
                onClick={() => setMode("target")}
              >
                Target file size
              </Button>
            </div>
          </div>

          {mode === "quality" ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Quality</Label>
                <span className="text-sm text-muted-foreground">{Math.round(quality * 100)}%</span>
              </div>
              <Slider
                min={20}
                max={95}
                step={5}
                value={[Math.round(quality * 100)]}
                onValueChange={(v) => setQuality(v[0] / 100)}
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <Button
                    key={p.label}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => {
                      if (p.bytes >= 1024 * 1024) {
                        setTargetUnit("MB");
                        setTargetVal(p.bytes / (1024 * 1024));
                      } else {
                        setTargetUnit("KB");
                        setTargetVal(p.bytes / 1024);
                      }
                    }}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Label className="mr-1">Target size</Label>
                <Input
                  type="number"
                  min={1}
                  className="w-28 rounded-full"
                  value={targetVal}
                  onChange={(e) => setTargetVal(Math.max(1, Number(e.target.value) || 0))}
                />
                <Select value={targetUnit} onValueChange={(v) => setTargetUnit(v as Unit)}>
                  <SelectTrigger className="w-24 rounded-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="KB">KB</SelectItem>
                    <SelectItem value="MB">MB</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-xs text-muted-foreground ml-2">
                  Original {formatBytes(file.size)} → target {formatBytes(targetBytes)}
                </span>
              </div>
            </div>
          )}

          {notice && (
            <div className="rounded-xl border border-primary/30 bg-primary/10 text-primary px-4 py-3 text-sm">
              {notice}
            </div>
          )}

          <div className="flex flex-wrap gap-2 justify-end">
            <Button variant="outline" className="rounded-full" onClick={reset}>
              Choose another
            </Button>
            <Button className="rounded-full" onClick={run}>
              Compress
            </Button>
            {preview && (
              <Button
                className="rounded-full"
                variant="secondary"
                onClick={() =>
                  downloadBlob(
                    preview.blob,
                    `${stripExt(file.name)}-compressed.${preview.blob.type.split("/")[1] || file.type.split("/")[1] || "jpg"}`,
                  )
                }
              >
                Download
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
