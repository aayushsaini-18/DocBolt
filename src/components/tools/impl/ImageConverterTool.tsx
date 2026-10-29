import { useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { convertImage } from "@/lib/tools/lib/image-ops";
import { downloadBlob, stripExt } from "@/lib/format";

type Fmt = "image/jpeg" | "image/png" | "image/webp";

export function ImageConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [fmt, setFmt] = useState<Fmt>("image/webp");
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setResult(await convertImage(file, fmt, quality));
    } catch (e: any) {
      setError(e?.message || "Failed to convert image.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    const ext = fmt.split("/")[1];
    const name = `${stripExt(file.name)}.${ext}`;
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={name}
        previewBlob={result}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      />
    );
  }
  if (busy) return <ProgressPanel label="Converting..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={run} />}
      {!file ? (
        <FileDropzone
          accept="image/*"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop an image"
          hint="We'll convert to JPG, PNG, or WebP."
        />
      ) : (
        <div className="rounded-2xl border bg-card p-6 space-y-6">
          <p className="font-medium">{file.name}</p>
          <div className="flex flex-wrap gap-6">
            <div>
              <Label className="mb-2 block">Convert to</Label>
              <Select value={fmt} onValueChange={(v) => setFmt(v as Fmt)}>
                <SelectTrigger className="w-48 rounded-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="image/jpeg">JPG</SelectItem>
                  <SelectItem value="image/png">PNG (lossless)</SelectItem>
                  <SelectItem value="image/webp">WebP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {fmt !== "image/png" && (
              <div className="flex-1 min-w-[240px]">
                <div className="flex items-center justify-between mb-2">
                  <Label>Quality</Label>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(quality * 100)}%
                  </span>
                </div>
                <Slider
                  min={20}
                  max={100}
                  step={5}
                  value={[Math.round(quality * 100)]}
                  onValueChange={(v) => setQuality(v[0] / 100)}
                />
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <Button className="rounded-full" onClick={run}>
              Convert
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
