import { useEffect, useState } from "react";
import { FileDropzone } from "@/components/tools/FileDropzone";
import { ProgressPanel } from "@/components/tools/ProgressPanel";
import { ErrorPanel } from "@/components/tools/ErrorPanel";
import { ResultPanel } from "@/components/tools/ResultPanel";
import { removeBackground } from "@/lib/tools/lib/bg-remove";
import { downloadBlob, stripExt } from "@/lib/format";

export function RemoveBackgroundTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setSrcUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result?.url],
  );

  async function run(f: File) {
    setFile(f);
    setBusy(true);
    setError(null);
    setProgress(0);
    try {
      const blob = await removeBackground(f, setProgress);
      setResult({ blob, url: URL.createObjectURL(blob) });
    } catch (e: any) {
      setError(e?.message || "Failed to remove background.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(0);
  }

  if (result && file) {
    const name = `${stripExt(file.name)}-nobg.png`;
    return (
      <ResultPanel
        originalSize={file.size}
        outputSize={result.blob.size}
        filename={name}
        onDownload={(name) => downloadBlob(result.blob, name)}
        onReset={reset}
      >
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border bg-muted/40 p-2">
            {srcUrl && (
              <img
                src={srcUrl}
                alt="Original image before background removal"
                className="w-full max-h-[280px] object-contain"
              />
            )}
            <p className="mt-1 text-center text-xs text-muted-foreground">Original</p>
          </div>
          <div className="rounded-xl border p-2 bg-[conic-gradient(#e5e7eb_25%,#fff_0_50%,#e5e7eb_0_75%,#fff_0)] [background-size:16px_16px]">
            <img
              src={result.url}
              alt="Image with background removed"
              className="w-full max-h-[280px] object-contain"
            />
            <p className="mt-1 text-center text-xs text-muted-foreground">Background removed</p>
          </div>
        </div>
      </ResultPanel>
    );
  }
  if (busy)
    return (
      <ProgressPanel
        label="Removing background (runs locally, first time downloads the model)..."
        value={progress}
      />
    );

  return (
    <div className="space-y-4">
      {error && <ErrorPanel message={error} onRetry={() => file && run(file)} />}
      <FileDropzone
        accept="image/*"
        multiple={false}
        onFiles={(f) => run(f[0])}
        label="Drop a photo"
        hint="Runs entirely in your browser — nothing is uploaded."
      />
    </div>
  );
}
