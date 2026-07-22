import { useEffect, useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { compressImage } from "@/lib/tools/lib/image-ops";
import { downloadBlob, formatBytes, stripExt } from "@/lib/format";

export function ImageCompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.75);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ blob: Blob; url: string } | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file); setSrcUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview?.url]);

  async function run() {
    if (!file) return;
    setBusy(true); setError(null);
    try {
      const blob = await compressImage(file, quality);
      setPreview({ blob, url: URL.createObjectURL(blob) });
    } catch (e: any) { setError(e?.message || "Failed to compress image."); }
    finally { setBusy(false); }
  }

  function reset() { setFile(null); setPreview(null); setError(null); }

  if (busy) return <ProgressPanel label="Compressing..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={run} />}
      {!file ? (
        <FileDropzone accept="image/*" multiple={false} onFiles={(f) => setFile(f[0])}
          label="Drop an image" hint="JPG, PNG, or WebP." />
      ) : (
        <div className="rounded-2xl border bg-card p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Original — {formatBytes(file.size)}</p>
              <div className="rounded-xl border bg-muted/40 overflow-hidden">
                {srcUrl && <img src={srcUrl} alt="original" className="w-full max-h-[320px] object-contain" />}
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Compressed {preview ? `— ${formatBytes(preview.blob.size)}` : ""}
              </p>
              <div className="rounded-xl border bg-muted/40 overflow-hidden min-h-[120px] flex items-center justify-center">
                {preview ? <img src={preview.url} alt="compressed" className="w-full max-h-[320px] object-contain" />
                  : <span className="text-sm text-muted-foreground p-6">Adjust quality and click Compress</span>}
              </div>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Quality</Label>
              <span className="text-sm text-muted-foreground">{Math.round(quality * 100)}%</span>
            </div>
            <Slider min={20} max={95} step={5} value={[Math.round(quality * 100)]} onValueChange={(v) => setQuality(v[0] / 100)} />
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            <Button variant="outline" className="rounded-full" onClick={reset}>Choose another</Button>
            <Button className="rounded-full" onClick={run}>Compress</Button>
            {preview && (
              <Button className="rounded-full" variant="secondary"
                onClick={() => downloadBlob(preview.blob, `${stripExt(file.name)}-compressed.${file.type.split("/")[1] || "jpg"}`)}>
                Download
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}