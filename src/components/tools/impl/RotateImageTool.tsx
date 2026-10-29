import { useEffect, useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { rotateImage } from "@/lib/tools/lib/image-ops";
import { downloadBlob, stripExt } from "@/lib/format";

export function RotateImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [flip, setFlip] = useState<"none" | "h" | "v">("none");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setUrl(null);
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setResult(await rotateImage(file, angle, flip));
    } catch (e: any) {
      setError(e?.message || "Failed to rotate image.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    const name = `${stripExt(file.name)}-rotated.${file.type.split("/")[1] || "png"}`;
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
  if (busy) return <ProgressPanel label="Rotating..." />;

  const previewTransform =
    `rotate(${angle}deg) ` + (flip === "h" ? "scaleX(-1)" : flip === "v" ? "scaleY(-1)" : "");

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone
          accept="image/*"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop an image"
          hint="Rotate by 90° / 180° / 270° or flip."
        />
      ) : (
        <div className="rounded-2xl border bg-card p-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border bg-muted/40 flex items-center justify-center overflow-hidden min-h-[240px]">
            {url && (
              <img
                src={url}
                alt=""
                className="max-w-full max-h-[360px] object-contain transition-transform"
                style={{ transform: previewTransform }}
              />
            )}
          </div>
          <div className="space-y-5">
            <div>
              <Label className="mb-2 block">Rotation</Label>
              <div className="flex gap-2">
                {([90, 180, 270] as const).map((a) => (
                  <button
                    key={a}
                    onClick={() => setAngle(a)}
                    className={
                      "px-4 h-10 rounded-full border text-sm font-medium " +
                      (angle === a
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card hover:bg-muted")
                    }
                  >
                    {a}°
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="mb-2 block">Flip</Label>
              <div className="flex gap-2">
                {(["none", "h", "v"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFlip(f)}
                    className={
                      "px-4 h-10 rounded-full border text-sm font-medium " +
                      (flip === f
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card hover:bg-muted")
                    }
                  >
                    {f === "none" ? "None" : f === "h" ? "Horizontal" : "Vertical"}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" className="rounded-full" onClick={reset}>
                Cancel
              </Button>
              <Button className="rounded-full" onClick={run}>
                Apply
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
