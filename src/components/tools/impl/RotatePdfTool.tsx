import { useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { rotatePdf, parseRanges } from "@/lib/tools/lib/pdf-ops";
import { downloadBlob, suggestFilename } from "@/lib/format";

export function RotatePdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [scope, setScope] = useState<"all" | "range">("all");
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setRange("");
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      let pages: number[] | undefined;
      if (scope === "range") {
        const parsed = parseRanges(range, 10_000).flat();
        if (parsed.length === 0) {
          setError("Enter a valid page range, e.g. 1-3, 5.");
          setBusy(false);
          return;
        }
        pages = parsed;
      }
      const bytes = await rotatePdf(file, angle, pages);
      setResult(new Blob([bytes as any], { type: "application/pdf" }));
    } catch (e: any) {
      setError(e?.message || "Failed to rotate PDF.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file)
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={suggestFilename(file.name, "Rotated", "pdf")}
        previewBlob={result}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      />
    );
  if (busy) return <ProgressPanel label="Rotating PDF..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone
          accept="application/pdf"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop a PDF file"
          hint="We'll rotate every page or the ones you pick."
        />
      ) : (
        <div className="rounded-2xl border bg-card p-6 space-y-6">
          <p className="font-medium">{file.name}</p>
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
            <Label className="mb-2 block">Pages</Label>
            <div className="flex flex-wrap gap-2 items-center">
              {(["all", "range"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setScope(s)}
                  className={
                    "px-4 h-10 rounded-full border text-sm font-medium " +
                    (scope === s
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card hover:bg-muted")
                  }
                >
                  {s === "all" ? "All pages" : "Custom range"}
                </button>
              ))}
              {scope === "range" && (
                <Input
                  className="max-w-xs"
                  placeholder="1-3, 5"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                />
              )}
            </div>
          </div>
          <div className="flex justify-end">
            <Button className="rounded-full" onClick={run}>
              Rotate PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
