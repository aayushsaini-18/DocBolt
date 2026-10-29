import { useState } from "react";
import jsQR from "jsqr";
import { Copy, ExternalLink, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { toast } from "sonner";

function looksLikeUrl(s: string) {
  return /^https?:\/\//i.test(s.trim());
}

async function decodeFromFile(file: File): Promise<string | null> {
  const bitmap = await createImageBitmap(file);
  // Downscale huge images for speed; keep enough detail for scanning.
  const maxDim = 1600;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
  return code?.data ?? null;
}

export function QrScannerTool() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setResult(null);
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
  }

  async function onFiles(files: File[]) {
    const f = files[0];
    if (!f) return;
    setBusy(true);
    setError(null);
    setResult(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(f));
    try {
      const data = await decodeFromFile(f);
      if (!data) {
        setError("Couldn't find a QR code in that image. Try a clearer or higher-contrast photo.");
      } else {
        setResult(data);
      }
    } catch (e: any) {
      setError(e?.message || "Failed to read the image.");
    } finally {
      setBusy(false);
    }
  }

  if (busy) return <ProgressPanel label="Scanning image..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!result && (
        <FileDropzone
          accept="image/*"
          multiple={false}
          onFiles={onFiles}
          label="Drop an image with a QR code"
          hint="PNG, JPG, WebP — decoded instantly on your device."
        />
      )}
      {result && (
        <div className="rounded-2xl border bg-card p-6 shadow-soft">
          <div className="grid gap-6 sm:grid-cols-[160px_minmax(0,1fr)]">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Scanned QR code source"
                className="h-40 w-40 object-contain rounded-xl border bg-muted"
              />
            )}
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Decoded content
              </p>
              <pre className="mt-2 whitespace-pre-wrap break-words text-sm rounded-xl border bg-muted/40 p-3 max-h-64 overflow-auto">
                {result}
              </pre>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  className="rounded-full"
                  onClick={() => {
                    navigator.clipboard.writeText(result);
                    toast.success("Copied to clipboard");
                  }}
                >
                  <Copy className="h-4 w-4 mr-1.5" /> Copy
                </Button>
                {looksLikeUrl(result) && (
                  <a
                    href={result}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-full h-9 px-4 border text-sm font-medium hover:bg-muted"
                  >
                    <ExternalLink className="h-4 w-4 mr-1.5" /> Open link
                  </a>
                )}
                <Button variant="ghost" className="rounded-full" onClick={reset}>
                  <RotateCcw className="h-4 w-4 mr-1.5" /> Scan another
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
