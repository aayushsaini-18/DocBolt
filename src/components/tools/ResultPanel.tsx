import { Check, Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/format";

interface Props {
  originalSize?: number;
  outputSize: number;
  filename: string;
  onDownload: () => void;
  onReset: () => void;
  extra?: React.ReactNode;
  children?: React.ReactNode;
}

export function ResultPanel({
  originalSize,
  outputSize,
  filename,
  onDownload,
  onReset,
  extra,
  children,
}: Props) {
  const savings =
    originalSize && originalSize > 0
      ? Math.max(0, Math.round((1 - outputSize / originalSize) * 100))
      : null;

  return (
    <div className="rounded-2xl border bg-card p-6 shadow-soft">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Check className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold">Ready to download</p>
          <p className="text-sm text-muted-foreground">{filename}</p>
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
      </div>

      {children && <div className="mt-5">{children}</div>}
      {extra}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={onDownload} className="rounded-full">
          <Download className="h-4 w-4 mr-2" /> Download
        </Button>
        <Button onClick={onReset} variant="outline" className="rounded-full">
          <RotateCcw className="h-4 w-4 mr-2" /> Start over
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="rounded-xl border bg-muted/40 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={"mt-0.5 font-semibold " + (positive ? "text-emerald-600 dark:text-emerald-400" : "")}>
        {value}
      </p>
    </div>
  );
}