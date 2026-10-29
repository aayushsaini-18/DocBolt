import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Download, Pencil, RotateCcw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatBytes, safeFilename, stripExt } from "@/lib/format";
import { trackEvent } from "@/lib/analytics";

interface Props {
  originalSize?: number;
  outputSize: number;
  /** Suggested output filename (user can rename before download). */
  filename: string;
  /** Called with the final (possibly renamed) filename. */
  onDownload: (finalName: string) => void;
  onReset: () => void;
  /** Processed output — rendered as an in-browser preview before download. */
  previewBlob?: Blob | null;
  /** Page count of the processed PDF, shown alongside file info. */
  pageCount?: number | null;
  /** Optional "Back" action returning to the tool options. */
  onBack?: () => void;
  extra?: React.ReactNode;
  children?: React.ReactNode;
}

export function ResultPanel({
  originalSize,
  outputSize,
  filename,
  onDownload,
  onReset,
  previewBlob,
  pageCount,
  onBack,
  extra,
  children,
}: Props) {
  const ext = useMemo(() => {
    const m = filename.match(/\.([^.]+)$/);
    return m ? m[1] : "";
  }, [filename]);
  const [base, setBase] = useState(() => stripExt(filename));
  useEffect(() => setBase(stripExt(filename)), [filename]);

  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const finalName = safeFilename(ext ? `${base}.${ext}` : base, filename);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!previewBlob) return;
    const url = URL.createObjectURL(previewBlob);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreviewUrl(null);
    };
  }, [previewBlob]);
  const previewKind = previewBlob?.type.startsWith("image/")
    ? "image"
    : previewBlob?.type === "application/pdf"
      ? "pdf"
      : null;

  const savings =
    originalSize && originalSize > 0
      ? Math.max(0, Math.round((1 - outputSize / originalSize) * 100))
      : null;

  return (
    <div ref={rootRef} className="rounded-2xl border bg-card p-6 shadow-soft scroll-mt-20">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Check className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Preview your result</p>
          <p className="text-sm text-muted-foreground">
            Check the output below, then download when it looks right.
          </p>
          <div className="mt-2 flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Pencil className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={base}
                onChange={(e) => setBase(e.target.value)}
                className="h-9 pl-8 pr-16 rounded-full"
                aria-label="Output filename"
              />
              {ext && (
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  .{ext}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {originalSize !== undefined && <Stat label="Original" value={formatBytes(originalSize)} />}
        <Stat label="Output" value={formatBytes(outputSize)} />
        {savings !== null && (
          <Stat
            label="Saved"
            value={savings > 0 ? `${savings}% smaller` : "no reduction"}
            positive={savings > 0}
          />
        )}
        {pageCount != null && <Stat label="Pages" value={String(pageCount)} />}
      </div>

      {previewUrl && previewKind && (
        <div className="mt-5 animate-in fade-in duration-300 overflow-hidden rounded-xl border bg-muted/40">
          {previewKind === "image" ? (
            <img
              src={previewUrl}
              alt="Processed result preview"
              className="mx-auto max-h-[420px] w-full object-contain p-2"
            />
          ) : (
            <object
              data={previewUrl}
              type="application/pdf"
              className="h-[480px] w-full"
              aria-label="Processed PDF preview"
            >
              <div className="p-6 text-center text-sm text-muted-foreground">
                Your browser can&apos;t show an inline PDF preview.{" "}
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline"
                >
                  Open the result in a new tab
                </a>
              </div>
            </object>
          )}
        </div>
      )}

      {children && <div className="mt-5">{children}</div>}
      {extra}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button
          onClick={() => {
            trackEvent("tool_download", {
              tool: typeof window !== "undefined" ? window.location.pathname : "unknown",
            });
            onDownload(finalName);
          }}
          className="rounded-full"
        >
          <Download className="h-4 w-4 mr-2" /> Download
        </Button>
        {onBack && (
          <Button onClick={onBack} variant="outline" className="rounded-full">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
        )}
        <Button onClick={onReset} variant="outline" className="rounded-full">
          <RotateCcw className="h-4 w-4 mr-2" /> Process another file
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="rounded-xl border bg-muted/40 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={
          "mt-0.5 font-semibold " + (positive ? "text-emerald-600 dark:text-emerald-400" : "")
        }
      >
        {value}
      </p>
    </div>
  );
}
