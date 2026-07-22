import { useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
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
import { compressPdf, compressPdfToTargetSize } from "@/lib/tools/lib/pdf-ops";
import { downloadBlob, formatBytes, stripExt } from "@/lib/format";

type Mode = "quality" | "target";
type Unit = "KB" | "MB";

const PRESETS: { label: string; bytes: number }[] = [
  { label: "100 KB", bytes: 100 * 1024 },
  { label: "200 KB", bytes: 200 * 1024 },
  { label: "500 KB", bytes: 500 * 1024 },
  { label: "1 MB", bytes: 1024 * 1024 },
  { label: "2 MB", bytes: 2 * 1024 * 1024 },
  { label: "5 MB", bytes: 5 * 1024 * 1024 },
];

export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<Mode>("quality");
  const [quality, setQuality] = useState(0.6);
  const [targetVal, setTargetVal] = useState(500);
  const [targetUnit, setTargetUnit] = useState<Unit>("KB");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  const targetBytes = targetVal * (targetUnit === "MB" ? 1024 * 1024 : 1024);

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setNotice(null);
    setProgress(0);
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    setProgress(0);
    try {
      if (mode === "quality") {
        const bytes = await compressPdf(file, quality, setProgress);
        setResult(new Blob([bytes as any], { type: "application/pdf" }));
      } else {
        const r = await compressPdfToTargetSize(file, targetBytes, setProgress);
        setResult(new Blob([r.bytes as any], { type: "application/pdf" }));
        if (!r.exact) {
          setNotice(
            "Exact target size is not possible without major quality loss. Best possible result achieved.",
          );
        }
      }
    } catch (e: any) {
      setError(e?.message || "Failed to compress PDF.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    const pct =
      file.size > 0 ? Math.max(0, Math.round((1 - result.size / file.size) * 100)) : 0;
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={`${stripExt(file.name)}-compressed.pdf`}
        onDownload={() => downloadBlob(result, `${stripExt(file.name)}-compressed.pdf`)}
        onReset={reset}
      >
        <div className="rounded-xl border bg-muted/40 px-4 py-3 text-sm">
          Reduced by <span className="font-semibold text-emerald-600 dark:text-emerald-400">{pct}%</span>
          {notice && (
            <span className="block mt-1 text-amber-600 dark:text-amber-300">{notice}</span>
          )}
        </div>
      </ResultPanel>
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
          <div className="flex items-center justify-between">
            <p className="font-medium truncate mr-2">{file.name}</p>
            <span className="text-sm text-muted-foreground shrink-0">
              {formatBytes(file.size)}
            </span>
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
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>Smaller file</span>
                <span>Higher quality</span>
              </div>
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

          <div className="flex justify-end">
            <Button onClick={run} className="rounded-full">
              Compress PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}