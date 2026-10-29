import { useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { pdfToDocx } from "@/lib/tools/lib/word-ops";
import { downloadBlob, stripExt } from "@/lib/format";

export function PdfToWordTool() {
  const [file, setFile] = useState<File | null>(null);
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

  async function run(f: File) {
    setFile(f);
    setBusy(true);
    setError(null);
    setProgress(0);
    try {
      setResult(await pdfToDocx(f, setProgress));
    } catch (e: any) {
      setError(e?.message || "Failed to convert PDF.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    const name = `${stripExt(file.name)}.docx`;
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.size}
        filename={name}
        onDownload={(name) => downloadBlob(result, name)}
        onReset={reset}
      />
    );
  }
  if (busy) return <ProgressPanel label="Extracting text..." value={progress} />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => file && run(file)} />}
      <FileDropzone
        accept="application/pdf"
        multiple={false}
        onFiles={(f) => run(f[0])}
        label="Drop a PDF file"
        hint="We'll extract selectable text into an editable Word document."
      />
    </div>
  );
}
