import { useState } from "react";
import { Copy } from "lucide-react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { Button } from "@/components/ui/button";
import { ocrPdf } from "@/lib/tools/lib/ocr";
import { downloadBlob, stripExt } from "@/lib/format";

export function PdfOcrTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);

  function reset() {
    setFile(null);
    setText(null);
    setError(null);
    setProgress(0);
  }

  async function run(f: File) {
    setFile(f);
    setBusy(true);
    setError(null);
    setProgress(0);
    try {
      setText(await ocrPdf(f, setProgress));
    } catch (e: any) {
      setError(e?.message || "OCR failed.");
    } finally {
      setBusy(false);
    }
  }

  if (text !== null && file) {
    const blob = new Blob([text], { type: "text/plain" });
    const name = `${stripExt(file.name)}.txt`;
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={blob.size}
        filename={name}
        onDownload={(name) => downloadBlob(blob, name)}
        onReset={reset}
        extra={
          <Button
            variant="ghost"
            size="sm"
            className="mt-3"
            onClick={() => navigator.clipboard.writeText(text)}
          >
            <Copy className="h-4 w-4 mr-1.5" /> Copy text
          </Button>
        }
      >
        <pre className="whitespace-pre-wrap text-sm rounded-xl border bg-muted/40 p-4 max-h-96 overflow-auto">
          {text || "(no text found)"}
        </pre>
      </ResultPanel>
    );
  }
  if (busy) return <ProgressPanel label="Running OCR on each page..." value={progress} />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => file && run(file)} />}
      <FileDropzone
        accept="application/pdf"
        multiple={false}
        onFiles={(f) => run(f[0])}
        label="Drop a scanned PDF"
        hint="Each page is rendered and OCR'd in your browser."
      />
    </div>
  );
}
