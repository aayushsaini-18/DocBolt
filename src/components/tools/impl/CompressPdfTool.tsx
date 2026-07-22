import { useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { compressPdf } from "@/lib/tools/lib/pdf-ops";
import { downloadBlob, stripExt } from "@/lib/format";

export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.6);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(0);
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setProgress(0);
    try {
      const bytes = await compressPdf(file, quality, setProgress);
      setResult(new Blob([bytes as any], { type: "application/pdf" }));
    } catch (e: any) {
      setError(e?.message || "Failed to compress PDF.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={`${stripExt(file.name)}-compressed.pdf`}
        onDownload={() => downloadBlob(result, `${stripExt(file.name)}-compressed.pdf`)}
        onReset={reset}
      />
    );
  }
  if (busy) return <ProgressPanel label="Compressing PDF..." value={progress} />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={run} />}
      {!file ? (
        <FileDropzone
          accept="application/pdf"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop a PDF file"
          hint="Images inside will be re-encoded to shrink the file."
        />
      ) : (
        <div className="rounded-2xl border bg-card p-6 space-y-6">
          <div>
            <p className="font-medium">{file.name}</p>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Quality</Label>
              <span className="text-sm text-muted-foreground">{Math.round(quality * 100)}%</span>
            </div>
            <Slider min={20} max={95} step={5} value={[Math.round(quality * 100)]} onValueChange={(v) => setQuality(v[0] / 100)} />
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>Smaller file</span>
              <span>Higher quality</span>
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={run} className="rounded-full">Compress PDF</Button>
          </div>
        </div>
      )}
    </div>
  );
}