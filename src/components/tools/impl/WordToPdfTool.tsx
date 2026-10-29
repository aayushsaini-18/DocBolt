import { useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { docxToPdf } from "@/lib/tools/lib/word-ops";
import { downloadBlob, stripExt } from "@/lib/format";

export function WordToPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Blob | null>(null);

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
  }

  async function run(f: File) {
    setFile(f);
    setBusy(true);
    setError(null);
    try {
      setResult(await docxToPdf(f));
    } catch (e: any) {
      setError(e?.message || "Failed to convert Word document.");
    } finally {
      setBusy(false);
    }
  }

  if (result && file) {
    const name = `${stripExt(file.name)}.pdf`;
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
  if (busy) return <ProgressPanel label="Converting to PDF..." />;

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => file && run(file)} />}
      <FileDropzone
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        multiple={false}
        onFiles={(f) => run(f[0])}
        label="Drop a .docx file"
        hint="Word 2007+ (.docx) documents are supported."
      />
    </div>
  );
}
