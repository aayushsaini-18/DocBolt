import { useEffect, useState, type ReactNode } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  addPageNumbers,
  deletePages,
  extractPages,
  getPageCount,
  parseRanges,
  reorderPages,
  watermarkPdf,
  type NumberPosition,
} from "@/lib/tools/lib/pdf-ops";
import { downloadBlob, suggestFilename } from "@/lib/format";

/** Shared shell: one PDF in, one PDF out — identical UI for every extra tool. */
function PdfSingleFileTool({
  busyLabel,
  suffix,
  controls,
  run,
  onFile,
}: {
  busyLabel: string;
  suffix: string;
  controls: (pageCount: number | null) => ReactNode;
  run: (file: File, pageCount: number | null) => Promise<Uint8Array>;
  onFile?: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!file) return;
    getPageCount(file)
      .then((n) => !cancelled && setPageCount(n))
      .catch(() => !cancelled && setPageCount(null));
    return () => {
      cancelled = true;
    };
  }, [file]);

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setPageCount(null);
  }

  async function go() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const bytes = await run(file, pageCount);
      setResult(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file)
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={suggestFilename(file.name, suffix, "pdf")}
        previewBlob={result}
        onBack={() => setResult(null)}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      />
    );
  if (busy) return <ProgressPanel label={busyLabel} />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      {!file ? (
        <FileDropzone
          accept="application/pdf"
          multiple={false}
          onFiles={(f) => {
            setFile(f[0]);
            onFile?.();
          }}
          label="Drop a PDF here or click to upload"
          hint="Processed entirely in your browser"
        />
      ) : (
        <div className="space-y-4 rounded-2xl border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm font-medium">{file.name}</p>
            <Button variant="ghost" size="sm" onClick={reset}>
              Change file
            </Button>
          </div>
          {pageCount !== null && <p className="text-xs text-muted-foreground">{pageCount} pages</p>}
          {controls(pageCount)}
          <Button className="w-full rounded-full" onClick={go}>
            Apply
          </Button>
        </div>
      )}
    </div>
  );
}

function RangeField({
  value,
  onChange,
  label,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  id: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. 1-3, 5, 8"
      />
    </div>
  );
}

export function ExtractPagesTool() {
  const [range, setRange] = useState("");
  return (
    <PdfSingleFileTool
      busyLabel="Extracting pages..."
      suffix="Extracted"
      onFile={() => setRange("")}
      controls={() => (
        <RangeField id="extract-range" label="Pages to keep" value={range} onChange={setRange} />
      )}
      run={async (file, count) => {
        const pages = parseRanges(range, count ?? 10_000).flat();
        if (pages.length === 0) throw new Error("Enter a valid page range, e.g. 1-3, 5.");
        return extractPages(file, pages);
      }}
    />
  );
}

export function DeletePagesTool() {
  const [range, setRange] = useState("");
  return (
    <PdfSingleFileTool
      busyLabel="Deleting pages..."
      suffix="Trimmed"
      onFile={() => setRange("")}
      controls={() => (
        <RangeField id="delete-range" label="Pages to remove" value={range} onChange={setRange} />
      )}
      run={async (file, count) => {
        const pages = parseRanges(range, count ?? 10_000).flat();
        if (pages.length === 0) throw new Error("Enter a valid page range, e.g. 2, 4-6.");
        return deletePages(file, pages);
      }}
    />
  );
}

export function ReorderPagesTool() {
  const [order, setOrder] = useState("");
  return (
    <PdfSingleFileTool
      busyLabel="Reordering pages..."
      suffix="Reordered"
      onFile={() => setOrder("")}
      controls={(count) => (
        <div className="space-y-2">
          <Label htmlFor="reorder-order">New page order</Label>
          <Input
            id="reorder-order"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder={
              count
                ? `e.g. ${Array.from({ length: Math.min(count, 4) }, (_, i) => count - i).join(", ")}`
                : "e.g. 3, 1, 2"
            }
          />
          <p className="text-xs text-muted-foreground">
            List page numbers in the order you want them. Ranges like 4-6 work too.
          </p>
        </div>
      )}
      run={async (file, count) => {
        const pages = parseRanges(order, count ?? 10_000).flat();
        if (pages.length === 0) throw new Error("Enter the page order, e.g. 3, 1, 2.");
        return reorderPages(file, pages);
      }}
    />
  );
}

export function WatermarkPdfTool() {
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(20);
  const [size, setSize] = useState(48);
  return (
    <PdfSingleFileTool
      busyLabel="Adding watermark..."
      suffix="Watermarked"
      controls={() => (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2 sm:col-span-3">
            <Label htmlFor="wm-text">Watermark text</Label>
            <Input id="wm-text" value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="wm-opacity">Opacity %</Label>
            <Input
              id="wm-opacity"
              type="number"
              min={5}
              max={100}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="wm-size">Font size</Label>
            <Input
              id="wm-size"
              type="number"
              min={8}
              max={200}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </div>
        </div>
      )}
      run={async (file) => {
        if (!text.trim()) throw new Error("Enter some watermark text.");
        return watermarkPdf(file, text.trim(), Math.min(1, Math.max(0.05, opacity / 100)), size);
      }}
    />
  );
}

const POSITIONS: { value: NumberPosition; label: string }[] = [
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right", label: "Bottom right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "top-right", label: "Top right" },
];

export function PageNumbersTool() {
  const [position, setPosition] = useState<NumberPosition>("bottom-center");
  const [startAt, setStartAt] = useState(1);
  const [size, setSize] = useState(11);
  return (
    <PdfSingleFileTool
      busyLabel="Adding page numbers..."
      suffix="Numbered"
      controls={() => (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2 sm:col-span-3">
            <span className="text-sm font-medium">Position</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Page number position">
              {POSITIONS.map((p) => (
                <Button
                  key={p.value}
                  type="button"
                  size="sm"
                  variant={position === p.value ? "default" : "outline"}
                  className="rounded-full"
                  aria-pressed={position === p.value}
                  onClick={() => setPosition(p.value)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pn-start">Start at</Label>
            <Input
              id="pn-start"
              type="number"
              min={0}
              value={startAt}
              onChange={(e) => setStartAt(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pn-size">Font size</Label>
            <Input
              id="pn-size"
              type="number"
              min={6}
              max={48}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </div>
        </div>
      )}
      run={(file) => addPageNumbers(file, position, startAt, size)}
    />
  );
}
