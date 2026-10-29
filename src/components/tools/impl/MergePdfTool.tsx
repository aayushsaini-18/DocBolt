import { useState } from "react";
import { GripVertical, X } from "lucide-react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { mergePdfs } from "@/lib/tools/lib/pdf-ops";
import { downloadBlob, formatBytes, suggestFilename } from "@/lib/format";

export function MergePdfTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const total = files.reduce((s, f) => s + f.size, 0);

  function reset() {
    setFiles([]);
    setResult(null);
    setError(null);
  }

  async function run() {
    if (files.length < 2) {
      setError("Please add at least two PDF files to merge.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const bytes = await mergePdfs(files);
      setResult(new Blob([bytes as any], { type: "application/pdf" }));
    } catch (e: any) {
      setError(e?.message || "Failed to merge PDFs.");
    } finally {
      setBusy(false);
    }
  }

  function reorder(from: number, to: number) {
    setFiles((arr) => {
      const next = arr.slice();
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  }

  if (result) {
    const suggested = files[0] ? suggestFilename(files[0].name, "Merged", "pdf") : "Merged.pdf";
    return (
      <ResultPanel
        originalSize={total}
        outputSize={result.size}
        filename={suggested}
        previewBlob={result}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      />
    );
  }

  if (busy) return <ProgressPanel label="Merging your PDFs..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => setError(null)} />}
      <FileDropzone
        accept="application/pdf"
        onFiles={(f) =>
          setFiles((prev) => [...prev, ...f.filter((x) => x.type === "application/pdf")])
        }
        label="Drop PDF files or click to browse"
        hint="Add two or more PDFs. Drag to reorder."
      />

      {files.length > 0 && (
        <div className="rounded-2xl border bg-card divide-y">
          {files.map((f, i) => (
            <div
              key={i}
              draggable
              onDragStart={() => setDragIdx(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null && dragIdx !== i) reorder(dragIdx, i);
                setDragIdx(null);
              }}
              className="flex items-center gap-3 px-4 py-3"
            >
              <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium">{f.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(f.size)}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${f.name}`}
                title="Remove file"
                onClick={() => setFiles((arr) => arr.filter((_, j) => j !== i))}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="p-4 flex justify-end">
            <Button className="rounded-full" onClick={run} disabled={files.length < 2}>
              Merge {files.length} PDFs
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
