import { useEffect, useState } from "react";
import JSZip from "jszip";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { splitPdf, parseRanges } from "@/lib/tools/lib/pdf-ops";
import { downloadBlob, stripExt } from "@/lib/format";

export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<number | null>(null);
  const [mode, setMode] = useState<"each" | "range">("each");
  const [range, setRange] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);

  useEffect(() => {
    if (!file) return;
    (async () => {
      try {
        const { PDFDocument } = await import("pdf-lib");
        const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        setPages(doc.getPageCount());
      } catch (e: any) {
        setError(e?.message || "Failed to read PDF.");
      }
    })();
  }, [file]);

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setRange("");
    setPages(null);
  }

  async function run() {
    if (!file || !pages) return;
    setBusy(true);
    setError(null);
    try {
      const ranges =
        mode === "each"
          ? Array.from({ length: pages }, (_, i) => [i + 1])
          : parseRanges(range, pages);
      if (ranges.length === 0) {
        setError("Please enter a valid page range, e.g. 1-3, 5, 7-9.");
        setBusy(false);
        return;
      }
      const parts = await splitPdf(file, ranges);
      const base = stripExt(file.name);
      if (parts.length === 1) {
        const blob = new Blob([parts[0].bytes as any], { type: "application/pdf" });
        setResult({ blob, name: `${base}-${parts[0].label}.pdf` });
      } else {
        const zip = new JSZip();
        parts.forEach((p) => zip.file(`${base}-${p.label}.pdf`, p.bytes));
        const blob = await zip.generateAsync({ type: "blob" });
        setResult({ blob, name: `${base}-split.zip` });
      }
    } catch (e: any) {
      setError(e?.message || "Failed to split PDF.");
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <ResultPanel
        originalSize={file?.size}
        outputSize={result.blob.size}
        filename={result.name}
        previewBlob={result.name.endsWith(".pdf") ? result.blob : null}
        onDownload={(name) => downloadBlob(result.blob, name)}
        onReset={reset}
      />
    );
  }
  if (busy) return <ProgressPanel label="Splitting your PDF..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone
          accept="application/pdf"
          multiple={false}
          onFiles={(f) => setFile(f[0])}
          label="Drop a PDF file"
          hint="We'll split it into pages or a custom range."
        />
      ) : (
        <div className="rounded-2xl border bg-card p-6 space-y-5">
          <div>
            <p className="font-medium">{file.name}</p>
            <p className="text-sm text-muted-foreground">
              {pages ? `${pages} pages` : "Reading..."}
            </p>
          </div>
          <RadioGroup value={mode} onValueChange={(v) => setMode(v as any)} className="space-y-2">
            <div className="flex items-start gap-3 rounded-xl border p-4">
              <RadioGroupItem value="each" id="each" className="mt-1" />
              <div>
                <Label htmlFor="each" className="font-medium">
                  Extract every page
                </Label>
                <p className="text-sm text-muted-foreground">
                  One PDF per page, packaged as a .zip.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border p-4">
              <RadioGroupItem value="range" id="range" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="range" className="font-medium">
                  Custom range
                </Label>
                <p className="text-sm text-muted-foreground">Example: 1-3, 5, 7-9</p>
                <Input
                  className="mt-2"
                  placeholder="1-3, 5, 7-9"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  onFocus={() => setMode("range")}
                />
              </div>
            </div>
          </RadioGroup>
          <div className="flex justify-end">
            <Button onClick={run} className="rounded-full" disabled={!pages}>
              Split PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
