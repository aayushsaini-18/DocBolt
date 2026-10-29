import { useEffect, useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { loadImage, resizeImage } from "@/lib/tools/lib/image-ops";
import { downloadBlob, stripExt } from "@/lib/format";

export function ImageResizeTool() {
  const [file, setFile] = useState<File | null>(null);
  const [orig, setOrig] = useState<{ w: number; h: number; url: string } | null>(null);
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);
  const [lock, setLock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  useEffect(() => {
    if (!file) return;
    loadImage(file)
      .then((img) => {
        setOrig({ w: img.width, h: img.height, url: img.url });
        setW(img.width);
        setH(img.height);
      })
      .catch((e) => setError(e?.message || "Failed to load image."));
  }, [file]);

  useEffect(
    () => () => {
      if (orig) URL.revokeObjectURL(orig.url);
    },
    [orig?.url],
  );

  function reset() {
    setFile(null);
    setOrig(null);
    setResult(null);
    setError(null);
  }

  function onW(v: number) {
    setW(v);
    if (lock && orig) setH(Math.round((v / orig.w) * orig.h));
  }
  function onH(v: number) {
    setH(v);
    if (lock && orig) setW(Math.round((v / orig.h) * orig.w));
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setResult(await resizeImage(file, w, h));
    } catch (e: any) {
      setError(e?.message || "Failed to resize image.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    const name = `${stripExt(file.name)}-${w}x${h}.${file.type.split("/")[1] || "png"}`;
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
  if (busy) return <ProgressPanel label="Resizing..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone
          accept="image/*"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop an image"
          hint="JPG, PNG, or WebP."
        />
      ) : (
        orig && (
          <div className="rounded-2xl border bg-card p-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border bg-muted/40 overflow-hidden">
              <img
                src={orig.url}
                alt="Original image preview"
                className="w-full h-full object-contain max-h-[360px]"
              />
            </div>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Original: {orig.w} × {orig.h}px
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Width (px)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={w}
                    onChange={(e) => onW(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label>Height (px)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={h}
                    onChange={(e) => onH(parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={lock} onCheckedChange={(v) => setLock(Boolean(v))} />
                Lock aspect ratio
              </label>
              <Button className="rounded-full" onClick={run} disabled={!w || !h}>
                Resize
              </Button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
